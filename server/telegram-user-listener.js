import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions/index.js';
import { NewMessage } from 'telegram/events/index.js';

const API_ID = Number(process.env.TELEGRAM_API_ID || 0);
const API_HASH = String(process.env.TELEGRAM_API_HASH || '').trim();
const SESSION_STR = String(process.env.TELEGRAM_SESSION || '').trim();
const GROUP_ID = String(process.env.TELEGRAM_GROUP_ID || '').trim();
const BOT_PORT = Number(process.env.BOT_SERVER_PORT || 8787);

if (!API_ID || !API_HASH) {
  console.error('\n[Telegram User Listener] Missing TELEGRAM_API_ID or TELEGRAM_API_HASH in .env');
  console.error('1. Visit https://my.telegram.org and log in with your phone number.');
  console.error('2. Open "API development tools" to get App api_id and App api_hash.');
  console.error('3. Put TELEGRAM_API_ID and TELEGRAM_API_HASH into your .env file and run: npm run listener\n');
  process.exit(1);
}

function saveSessionToEnv(sessionString) {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  if (/^TELEGRAM_SESSION=/m.test(content)) {
    const updated = content.replace(/^TELEGRAM_SESSION=.*$/m, `TELEGRAM_SESSION=${sessionString}`);
    fs.writeFileSync(envPath, updated, 'utf8');
  } else {
    const sep = content.endsWith('\n') ? '' : '\n';
    fs.writeFileSync(envPath, `${content}${sep}TELEGRAM_SESSION=${sessionString}\n`, 'utf8');
  }
}

function matchesGroup(rawChatId, targetGroupId) {
  if (!targetGroupId) return true;
  const actual = String(rawChatId || '');
  const target = String(targetGroupId);
  if (actual === target) return true;
  // Normalize Telegram supergroup/channel -100 prefix differences
  const strip100 = (id) => id.replace(/^-100/, '').replace(/^-/, '');
  return strip100(actual) === strip100(target);
}

async function forwardAlertToBackend(text) {
  const res = await fetch(`http://127.0.0.1:${BOT_PORT}/api/payment-alert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, skipTelegramEcho: true })
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.payment) {
    console.log(
      `[Payment Triggered] Ref: #${data.payment.ref} | Amount: ${data.payment.amount} | Sender: ${data.payment.name}`
    );
  } else {
    console.error(`[Backend Rejected Alert ${res.status}]`, data.error || data);
  }
}

async function main() {
  const stringSession = new StringSession(SESSION_STR);
  const client = new TelegramClient(stringSession, API_ID, API_HASH, {
    connectionRetries: 5
  });

  const rl = readline.createInterface({ input, output });

  try {
    await client.start({
      phoneNumber: async () => (await rl.question('Enter your Telegram phone (e.g. +855...): ')).trim(),
      password: async () => (await rl.question('Enter 2FA password (if enabled, else press Enter): ')).trim(),
      phoneCode: async () => (await rl.question('Enter the OTP code sent to your Telegram app: ')).trim(),
      onError: (err) => console.error('[Login Error]', err.message)
    });
  } finally {
    rl.close();
  }

  const savedSession = client.session.save();
  if (!SESSION_STR && savedSession) {
    saveSessionToEnv(savedSession);
    console.log('[Saved] TELEGRAM_SESSION saved automatically to .env!');
  }

  console.log('[Telegram User Listener] Connected! Watching for ABA / KHQR group alerts...');
  if (!GROUP_ID) {
    console.log('[Tip] TELEGRAM_GROUP_ID is empty — watching all chats. Copy your group Chat ID below into .env to filter.');
  } else {
    console.log(`[Filter] Watching group ID: ${GROUP_ID}`);
  }

  client.addEventHandler(async (event) => {
    const msg = event.message;
    const text = msg?.message || '';
    if (!text) return;

    const chatId = msg.chatId ? String(msg.chatId) : '';
    if (!matchesGroup(chatId, GROUP_ID)) return;

    const looksLikePayment =
      /(\$|USD|KHR|៛|paid|received|payment|payway|bakong|approved|settled|khqr|aba|trx|transaction|amount|ទទួល|ជោគជ័យ)/i.test(
        text
      );
    if (!looksLikePayment) return;

    console.log(`[Group Alert chatId=${chatId}] ${text.replace(/\s+/g, ' ').slice(0, 120)}`);
    try {
      await forwardAlertToBackend(text);
    } catch (err) {
      console.error('[Forward Error] Is "npm run bot" running on port', BOT_PORT, '?', err.message);
    }
  }, new NewMessage({}));
}

main().catch((err) => {
  console.error('[Fatal Listener Error]', err);
  process.exit(1);
});
