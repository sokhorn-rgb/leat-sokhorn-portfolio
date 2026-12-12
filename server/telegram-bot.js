import http from 'node:http';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.BOT_SERVER_PORT || 8787);
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const CHAT_ID = String(process.env.TELEGRAM_CHAT_ID || '');
const GROUP_ID = String(process.env.TELEGRAM_GROUP_ID || CHAT_ID);
const SMTP_HOST = process.env.SMTP_HOST || '';
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_SECURE = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true';
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'sokhornleat168@gmail.com';

// In-memory donation store (ref -> donation object)
const donations = new Map();
let latestApproved = null;
let updateOffset = 0;

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function telegramApi(method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.description || `Telegram API error on ${method}`);
  }
  return data.result;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatTelegramNotice(d) {
  const lines = [
    `💸 <b>New Donation Verification Request</b>`,
    ``,
    `🔖 <b>Ref:</b> <code>#${d.ref}</code>`,
    `💰 <b>Amount:</b> <b>${d.amount}</b> (${d.currency})`,
    `👤 <b>Supporter:</b> ${escapeHtml(d.name)}`,
    d.message ? `💬 <b>Note:</b> "${escapeHtml(d.message)}"` : null,
    `🕒 <b>Time:</b> ${d.date}`,
    ``,
    `Check your ABA Mobile / Bakong app and tap below:`
  ].filter(Boolean);
  return lines.join('\n');
}

function parsePaymentMessage(text) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.trim();

  // Check for explicit #SUP-xxxxxx reference
  const refMatch = clean.match(/#?(SUP-\d{4,})/i);

  // Match USD ($5.00, 5.00$, 5.00 USD, USD 5.00) or KHR (20,000 KHR, KHR 20,000.00, 20000 ៛)
  const usdSymbolBefore = clean.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);
  const usdSymbolAfter = clean.match(/([\d,]+(?:\.\d{1,2})?)\s*\$/);
  const usdPrefix = clean.match(/\bUSD\s*([\d,]+(?:\.\d{1,2})?)/i);
  const usdSuffix = clean.match(/([\d,]+(?:\.\d{1,2})?)\s*USD\b/i);
  const khrPrefix = clean.match(/\bKHR\s*([\d,]+(?:\.\d{1,2})?)/i);
  const khrSuffix = clean.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:KHR|៛)/i);

  let amount = '';
  let currency = 'USD';

  if (usdSymbolBefore || usdSymbolAfter || usdPrefix || usdSuffix) {
    const numStr = (
      usdSymbolBefore?.[1] ||
      usdSymbolAfter?.[1] ||
      usdPrefix?.[1] ||
      usdSuffix?.[1] ||
      '0'
    ).replace(/,/g, '');
    amount = `$${Number(numStr).toFixed(2)}`;
    currency = 'USD';
  } else if (khrPrefix || khrSuffix) {
    const numStr = (khrPrefix?.[1] || khrSuffix?.[1] || '0').replace(/,/g, '');
    amount = `${Math.round(Number(numStr)).toLocaleString()} ៛`;
    currency = 'KHR';
  }

  // Must look like a payment/transfer confirmation message
  const hasKeyword =
    /(received|paid|payment|completed|success|approved|settled|credited|deposited|payway|abapay|bakong|khqr|aba|trx|transaction|transfer|amount|ទទួល|ជោគជ័យ|បានបង់|ប្រតិបត្តិការ|ចំនួនទឹកប្រាក់)/i.test(
      clean
    );
  if (!hasKeyword && !refMatch) return null;
  if (!amount && !refMatch) return null;

  const fromMatch = clean.match(
    /(?:from|by|payer|customer)\s*:?\s*([A-Za-z0-9 ._-]{2,40})/i
  );

  return {
    ref: refMatch ? refMatch[1].toUpperCase() : null,
    amount,
    currency,
    sender: fromMatch ? fromMatch[1].trim() : 'KHQR Supporter'
  };
}

function markApproved(record) {
  record.status = 'approved';
  record.verifiedAt = new Date().toISOString();
  record.verifiedAtMs = Date.now();
  latestApproved = record;
  donations.set(record.ref, record);
  return record;
}

async function handleIncomingPaymentText(text, sourceChatId) {
  const parsed = parsePaymentMessage(text);
  if (!parsed) return null;

  // 1. Try exact ref match first
  if (parsed.ref && donations.has(parsed.ref)) {
    const existing = donations.get(parsed.ref);
    if (existing.status === 'pending') {
      markApproved(existing);
      return existing;
    }
  }

  // 2. Otherwise match latest pending donation with same amount
  if (parsed.amount) {
    const pendingList = Array.from(donations.values())
      .filter((d) => d.status === 'pending' && d.amount === parsed.amount)
      .sort((a, b) => b.createdAt - a.createdAt);

    if (pendingList.length > 0) {
      return markApproved(pendingList[0]);
    }
  }

  // 3. No prior form submitted (e.g. direct static QR scan) — create auto-approved record
  const autoRef = parsed.ref || `PAY-${String(Date.now()).slice(-6)}`;
  const record = markApproved({
    ref: autoRef,
    name: parsed.sender || 'KHQR Supporter',
    amount: parsed.amount || 'Confirmed',
    currency: parsed.currency || 'USD',
    message: '',
    date: new Date().toLocaleDateString(),
    status: 'approved',
    source: sourceChatId ? 'telegram-group' : 'webhook',
    createdAt: Date.now()
  });

  if (BOT_TOKEN && sourceChatId) {
    try {
      await telegramApi('sendMessage', {
        chat_id: sourceChatId,
        parse_mode: 'HTML',
        text: `✅ <b>Payment detected & Thank You triggered!</b>\n🔖 Ref: <code>#${record.ref}</code>\n💰 Amount: <b>${record.amount}</b>`
      });
    } catch {
      // Ignore reply failure
    }
  }

  return record;
}

async function pollTelegramCallbacks() {
  if (!BOT_TOKEN) return;

  while (true) {
    try {
      const updates = await telegramApi('getUpdates', {
        offset: updateOffset,
        timeout: 25,
        allowed_updates: ['callback_query', 'message', 'channel_post']
      });

      for (const upd of updates) {
        updateOffset = upd.update_id + 1;

        const msg = upd.message || upd.channel_post;
        if (msg?.text) {
          const txt = msg.text.trim();
          const msgChatId = String(msg.chat.id);

          if (txt === '/start' || txt.startsWith('/id')) {
            await telegramApi('sendMessage', {
              chat_id: msg.chat.id,
              parse_mode: 'HTML',
              text: `👋 <b>Bot connected!</b>\n\nChat ID: <code>${msg.chat.id}</code>\nType: <code>${msg.chat.type}</code>\n\nSet <code>TELEGRAM_CHAT_ID</code> or <code>TELEGRAM_GROUP_ID</code> in <code>.env</code> and restart <code>npm run bot</code>.`
            });
            continue;
          }

          // Check if message comes from our allowed chat/group
          const allowedChats = [CHAT_ID, GROUP_ID].filter(Boolean);
          if (allowedChats.length === 0 || allowedChats.includes(msgChatId)) {
            await handleIncomingPaymentText(txt, msg.chat.id);
          }
          continue;
        }

        const cq = upd.callback_query;
        if (!cq?.data) continue;

        const fromChat = String(cq.message?.chat?.id || '');
        const allowedChats = [CHAT_ID, GROUP_ID].filter(Boolean);
        if (allowedChats.length > 0 && !allowedChats.includes(fromChat)) {
          await telegramApi('answerCallbackQuery', {
            callback_query_id: cq.id,
            text: 'Unauthorized chat.',
            show_alert: true
          });
          continue;
        }

        const [action, ref] = cq.data.split(':');
        const donation = donations.get(ref);

        if (!donation) {
          await telegramApi('answerCallbackQuery', {
            callback_query_id: cq.id,
            text: `Donation #${ref} expired or not found.`,
            show_alert: true
          });
          continue;
        }

        if (action === 'approve') {
          markApproved(donation);
          await telegramApi('answerCallbackQuery', {
            callback_query_id: cq.id,
            text: `Approved #${ref}! Thank You screen triggered.`
          });
          await telegramApi('editMessageText', {
            chat_id: cq.message.chat.id,
            message_id: cq.message.message_id,
            parse_mode: 'HTML',
            text: `${formatTelegramNotice(donation)}\n\n✅ <b>APPROVED</b> — Thank You receipt shown to supporter.`
          });
        } else if (action === 'reject') {
          donation.status = 'rejected';
          await telegramApi('answerCallbackQuery', {
            callback_query_id: cq.id,
            text: `Marked #${ref} as not received.`
          });
          await telegramApi('editMessageText', {
            chat_id: cq.message.chat.id,
            message_id: cq.message.message_id,
            parse_mode: 'HTML',
            text: `${formatTelegramNotice(donation)}\n\n❌ <b>NOT RECEIVED</b>`
          });
        }
      }
    } catch (err) {
      console.error('[Telegram Bot Poll Error]', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  // Health check
  if (req.method === 'GET' && url.pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      telegramConfigured: Boolean(BOT_TOKEN && (CHAT_ID || GROUP_ID)),
      emailConfigured: Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS)
    });
    return;
  }

  // Contact form delivery
  if (req.method === 'POST' && url.pathname === '/api/contact') {
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      sendJson(res, 503, {
        error: 'Email delivery is not configured on the server'
      });
      return;
    }

    try {
      const body = await readBody(req);
      const name = String(body.name || '').trim().slice(0, 100);
      const email = String(body.email || '').trim().slice(0, 180);
      const subject = String(body.subject || 'Portfolio website message').trim().slice(0, 200);
      const message = String(body.message || '').trim().slice(0, 5000);

      if (!name || !email || !message) {
        sendJson(res, 400, { error: 'Name, email, and message are required' });
        return;
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_SECURE,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS
        }
      });

      await transporter.sendMail({
        from: `"Portfolio Contact" <${SMTP_USER}>`,
        to: CONTACT_TO_EMAIL,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        html: `
          <h2>New portfolio message</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <hr>
          <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
        `
      });

      sendJson(res, 200, { ok: true });
    } catch (err) {
      console.error('[Contact] Email delivery failed:', err);
      sendJson(res, 500, { error: 'Failed to send message. Please try again.' });
    }
    return;
  }

  // Latest approved transaction since timestamp (supports direct QR scan without form submit)
  if (req.method === 'GET' && url.pathname === '/api/donations/latest') {
    const since = Number(url.searchParams.get('since') || 0);
    const serverNow = Date.now();
    if (latestApproved && latestApproved.verifiedAtMs > since) {
      sendJson(res, 200, { payment: latestApproved, serverNow });
    } else {
      sendJson(res, 200, { payment: null, serverNow });
    }
    return;
  }

  // Webhook endpoint for bank/SMS/notification forwarders -> alerts Telegram Group + triggers Thank You
  if (req.method === 'POST' && url.pathname === '/api/payment-alert') {
    try {
      const body = await readBody(req);
      const rawText = String(body.text || body.message || '');
      const targetChat = GROUP_ID || CHAT_ID;
      console.log('[Payment Alert]', rawText.replace(/\s+/g, ' ').slice(0, 140));

      if (!body.skipTelegramEcho && BOT_TOKEN && targetChat && rawText) {
        await telegramApi('sendMessage', {
          chat_id: targetChat,
          parse_mode: 'HTML',
          text: `🔔 <b>Incoming Payment Alert</b>\n${escapeHtml(rawText)}`
        });
      }

      const record = await handleIncomingPaymentText(
        rawText || `Received ${body.amount || '$1.00'} from ${body.sender || 'Supporter'}`,
        null
      );

      if (!record) {
        console.warn('[Parse Failed] Could not extract payment amount/keyword from alert.');
        sendJson(res, 400, { error: 'Could not parse payment amount from alert text' });
        return;
      }

      console.log(`[Approved] #${record.ref} | ${record.amount} | ${record.name}`);
      sendJson(res, 200, { ok: true, payment: record });
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Webhook error' });
    }
    return;
  }

  // Create pending donation & notify owner/group on Telegram
  if (req.method === 'POST' && url.pathname === '/api/donations') {
    const targetChat = GROUP_ID || CHAT_ID;
    if (!BOT_TOKEN || !targetChat) {
      sendJson(res, 503, {
        error: 'TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are not set in .env'
      });
      return;
    }

    try {
      const body = await readBody(req);
      const ref = `SUP-${String(Date.now()).slice(-6)}`;
      const record = {
        ref,
        name: String(body.name || 'Anonymous Supporter').slice(0, 60),
        amount: String(body.amount || ''),
        currency: String(body.currency || 'USD'),
        message: String(body.message || '').slice(0, 300),
        date: new Date().toLocaleDateString(),
        status: 'pending',
        createdAt: Date.now()
      };

      donations.set(ref, record);

      await telegramApi('sendMessage', {
        chat_id: targetChat,
        parse_mode: 'HTML',
        text: formatTelegramNotice(record),
        reply_markup: {
          inline_keyboard: [
            [
              { text: '✅ Confirm Payment', callback_data: `approve:${ref}` },
              { text: '❌ Not Received', callback_data: `reject:${ref}` }
            ]
          ]
        }
      });

      sendJson(res, 201, record);
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Failed to send Telegram request' });
    }
    return;
  }

  // Check donation status by reference
  const match = url.pathname.match(/^\/api\/donations\/([A-Za-z0-9-]+)$/);
  if (req.method === 'GET' && match) {
    const record = donations.get(match[1]);
    if (!record) {
      sendJson(res, 404, { error: 'Donation reference not found' });
      return;
    }
    sendJson(res, 200, record);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Donation Telegram Server] Listening on http://127.0.0.1:${PORT}`);
  if (!BOT_TOKEN) {
    console.warn('[Warning] Set TELEGRAM_BOT_TOKEN in .env to enable Telegram polling.');
  } else {
    if (!CHAT_ID && !GROUP_ID) {
      console.warn('[Info] TELEGRAM_CHAT_ID is empty — send /id to your bot on Telegram to get it!');
    }
    pollTelegramCallbacks();
  }
});
