import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { portfolioData } from '../data/portfolioData';
import { buildKHQRPayload } from '../utils/khqr';
import {
  Heart,
  Coffee,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Send,
  Download,
  MessageCircle,
  Target,
  X,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function DonatePage() {
  const { t } = useLanguage();
  const { addToast } = useToast();
  const { profile, donation } = portfolioData;

  const [currency, setCurrency] = useState('USD');
  const [selectedAmount, setSelectedAmount] = useState(5);
  const [customAmount, setCustomAmount] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [qrImgError, setQrImgError] = useState(false);
  const [generatedQrUrl, setGeneratedQrUrl] = useState('');

  const [supporterName, setSupporterName] = useState('');
  const [supporterMessage, setSupporterMessage] = useState('');
  const [thankYouSent, setThankYouSent] = useState(false);
  const [isSendingBot, setIsSendingBot] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [thankYouReceipt, setThankYouReceipt] = useState(null);
  const [listenerOnline, setListenerOnline] = useState(false);
  const lastServerTimeRef = useRef(null);
  const handledRefsRef = useRef((() => {
    try {
      const saved = sessionStorage.getItem('portfolio_handled_payments');
      return new Set(saved ? JSON.parse(saved) : []);
    } catch {
      return new Set();
    }
  })());

  const apiBase = (import.meta.env.VITE_DONATION_API_URL || '').replace(/\/$/, '');

  const [supporters, setSupporters] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_supporters');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('portfolio_supporters', JSON.stringify(supporters));
  }, [supporters]);

  useEffect(() => {
    if (!thankYouReceipt && !pendingVerification) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setThankYouReceipt(null);
        setPendingVerification(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [thankYouReceipt, pendingVerification]);

  const triggerThankYou = useCallback(
    (payment) => {
      if (!payment?.ref || handledRefsRef.current.has(payment.ref)) return;
      handledRefsRef.current.add(payment.ref);
      try {
        sessionStorage.setItem(
          'portfolio_handled_payments',
          JSON.stringify(Array.from(handledRefsRef.current).slice(-30))
        );
      } catch {
        // Ignore storage errors
      }

      const entry = {
        id: payment.id || Date.now(),
        ref: payment.ref,
        name: payment.name || t({ en: 'KHQR Supporter', km: 'អ្នកគាំទ្រ KHQR' }),
        amount: payment.amount || '',
        message: payment.message || '',
        date: payment.date || new Date().toLocaleDateString()
      };

      setPendingVerification(null);
      setSupporters((prev) => [entry, ...prev].slice(0, 8));
      setThankYouSent(true);
      setThankYouReceipt(entry);
      setSupporterName('');
      setSupporterMessage('');

      confetti({
        particleCount: 95,
        spread: 75,
        origin: { y: 0.6 }
      });

      addToast(
        t({
          en: 'Payment confirmed! Thank you so much!',
          km: 'ការទូទាត់ត្រូវបានបញ្ជាក់! សូមអរគុណច្រើន!'
        }),
        'success'
      );
    },
    [addToast, t]
  );

  // Poll Telegram Bot verification server while waiting for owner confirmation
  useEffect(() => {
    if (!pendingVerification) return;
    let active = true;

    const checkStatus = async () => {
      try {
        const res = await fetch(`${apiBase}/api/donations/${pendingVerification.ref}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        if (data.status === 'approved') {
          triggerThankYou(data);
        } else if (data.status === 'rejected') {
          setPendingVerification(null);
          addToast(
            t({
              en: 'Payment was not confirmed yet. Please check your transfer or send your slip.',
              km: 'ការទូទាត់មិនទាន់ត្រូវបានបញ្ជាក់ទេ។ សូមពិនិត្យការផ្ទេរ ឬផ្ញើវិក្កយបត្រ។'
            }),
            'error'
          );
        }
      } catch {
        // Keep polling on transient network blip
      }
    };

    const interval = setInterval(checkStatus, 2500);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [pendingVerification, apiBase, addToast, t, triggerThankYou]);

  // Passive live listener: triggers Thank You automatically even if user only scans static QR
  useEffect(() => {
    let active = true;

    const checkLatest = async () => {
      try {
        // First poll uses server-synced 15s lookback window to prevent phone/PC clock skew
        const sinceParam = lastServerTimeRef.current ?? 0;
        const res = await fetch(`${apiBase}/api/donations/latest?since=${sinceParam}`);
        if (!res.ok) {
          if (active) setListenerOnline(false);
          return;
        }
        const data = await res.json();
        if (!active) return;
        setListenerOnline(true);

        const serverNow = Number(data?.serverNow || 0);
        if (lastServerTimeRef.current === null && serverNow > 0) {
          lastServerTimeRef.current = serverNow - 15000;
        }

        if (data?.payment) {
          const paidAt = Number(data.payment.verifiedAtMs || serverNow || Date.now());
          if (lastServerTimeRef.current === null || paidAt >= lastServerTimeRef.current) {
            lastServerTimeRef.current = Math.max(lastServerTimeRef.current || 0, paidAt);
            triggerThankYou(data.payment);
          }
        } else if (serverNow > 0) {
          lastServerTimeRef.current = Math.max(lastServerTimeRef.current || 0, serverNow - 1000);
        }
      } catch {
        if (active) setListenerOnline(false);
      }
    };

    checkLatest();
    const interval = setInterval(checkLatest, 2500);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [apiBase, triggerThankYou]);

  const tiers = currency === 'USD' ? donation.tiersUsd : donation.tiersKhr;
  const activeAmount = customAmount ? Number(customAmount) : selectedAmount;

  const khqr = useMemo(
    () =>
      buildKHQRPayload({
        basePayload: donation.aba.khqrBasePayload,
        bakongId: donation.aba.bakongId,
        accountName: donation.aba.accountName,
        city: 'Siem Reap',
        currency,
        amount: activeAmount
      }),
    [donation.aba.khqrBasePayload, donation.aba.bakongId, donation.aba.accountName, currency, activeAmount]
  );

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(khqr.payload, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 320,
      color: {
        dark: '#111111',
        light: '#ffffff'
      }
    })
      .then((url) => {
        if (!cancelled) setGeneratedQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setGeneratedQrUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [khqr.payload]);

  const goalPct = donation.monthlyGoal?.targetUsd
    ? Math.min(100, Math.round((donation.monthlyGoal.currentUsd / donation.monthlyGoal.targetUsd) * 100))
    : 0;

  const formatAmount = (val, curr) => {
    const num = Number(val) || 0;
    if (curr === 'KHR') {
      return `${num.toLocaleString()} ៛`;
    }
    return `$${num.toFixed(2)}`;
  };

  const handleCurrencyChange = (nextCurrency) => {
    setCurrency(nextCurrency);
    setCustomAmount('');
    setSelectedAmount(nextCurrency === 'USD' ? 5 : 20000);
  };

  const handleCopy = (id, text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast(
      t({
        en: `Copied ${label} to clipboard!`,
        km: `បានចម្លង ${label} ទៅកាន់ clipboard!`
      }),
      'success'
    );
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleDownloadKHQR = async () => {
    const downloadSrc = donation.aba.khqrDownloadImage || donation.aba.khqrImage;

    // If real KHQR download image (or display image) exists, download it directly
    if (downloadSrc && (!qrImgError || donation.aba.khqrDownloadImage)) {
      const ext = downloadSrc.split('.').pop()?.split('?')[0] || 'jpg';
      const link = document.createElement('a');
      link.href = downloadSrc;
      link.download = donation.aba.khqrDownloadFilename || `LEAT_SOKHORN_ABA_KHQR.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast(
        t({ en: 'Saving KHQR image...', km: 'កំពុងរក្សាទុករូបភាព KHQR...' }),
        'success'
      );
      return;
    }

    // Export a crisp KHQR Standee Card PNG with the generated QR code
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Red KHQR Banner
      ctx.fillStyle = '#E1232E';
      ctx.fillRect(0, 0, canvas.width, 108);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText('KHQR', 42, 68);
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`ABA Bank · ${currency}`, 430, 64);

      // Merchant & Amount
      ctx.fillStyle = '#171717';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(donation.aba.accountName, 42, 168);

      ctx.font = 'bold 34px monospace';
      ctx.fillText(formatAmount(activeAmount, currency), 42, 218);

      // Dashed divider
      ctx.strokeStyle = '#d4d4d4';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(42, 248);
      ctx.lineTo(598, 248);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw QR code image
      if (generatedQrUrl) {
        const img = new Image();
        img.src = generatedQrUrl;
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        const qrSize = 390;
        const qrX = (canvas.width - qrSize) / 2;
        const qrY = 280;
        ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

        // Center currency circle badge
        const cx = canvas.width / 2;
        const cy = qrY + qrSize / 2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 32, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E1232E';
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(currency === 'KHR' ? '៛' : '$', cx, cy + 1);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }

      ctx.fillStyle = '#525252';
      ctx.font = '18px monospace';
      ctx.fillText(`Bakong ID: ${donation.aba.bakongId}`, 42, 735);
      ctx.fillText(`CRC-16: ${khqr.crc}`, 42, 768);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `LEAT-Sokhorn-KHQR-${currency}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast(
        t({ en: 'Saved KHQR card!', km: 'បានរក្សាទុកកាត KHQR!' }),
        'success'
      );
    }
  };

  const slipMessage = encodeURIComponent(
    `Hi ${t(profile.name)}, I just sent ${formatAmount(activeAmount, currency)} to support your work!`
  );
  const slipHref = donation.telegramUrl
    ? donation.telegramUrl
    : `${profile.whatsapp}?text=${slipMessage}`;

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    if (!activeAmount || activeAmount <= 0) {
      addToast(
        t({
          en: 'Please select or enter a valid amount.',
          km: 'សូមជ្រើសរើស ឬបញ្ចូលចំនួនទឹកប្រាក់ត្រឹមត្រូវ។'
        }),
        'error'
      );
      return;
    }

    const payload = {
      name: supporterName.trim() || t({ en: 'Anonymous Supporter', km: 'អ្នកគាំទ្រអនាមិក' }),
      amount: formatAmount(activeAmount, currency),
      currency,
      message: supporterMessage.trim()
    };

    setIsSendingBot(true);
    try {
      const res = await fetch(`${apiBase}/api/donations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Bot verification server unavailable');
      }

      setPendingVerification({
        id: Date.now(),
        ref: data.ref,
        name: data.name || payload.name,
        amount: data.amount || payload.amount,
        message: data.message || payload.message,
        date: data.date || new Date().toLocaleDateString()
      });

      addToast(
        t({
          en: 'Verification request sent to Telegram Bot! Waiting for confirmation...',
          km: 'បានផ្ញើសំណើផ្ទៀងផ្ទាត់ទៅ Telegram Bot! កំពុងរង់ចាំការបញ្ជាក់...'
        }),
        'info'
      );
    } catch (err) {
      addToast(
        err.message && err.message.includes('TELEGRAM_BOT_TOKEN')
          ? t({
              en: 'Telegram Bot is not configured in .env yet (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).',
              km: 'Telegram Bot មិនទាន់បានកំណត់ក្នុង .env នៅឡើយទេ។'
            })
          : t({
              en: 'Telegram Bot server is offline. Run "npm run bot" or send your slip directly.',
              km: 'Server Telegram Bot មិនទាន់បើកទេ។ សូមដំណើរការ "npm run bot" ឬផ្ញើវិក្កយបត្រដោយផ្ទាល់។'
            }),
        'error'
      );
    } finally {
      setIsSendingBot(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 text-foreground">
      {/* Page Header */}
      <section className="space-y-2 pb-4 border-b border-border flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Heart className="w-3.5 h-3.5 fill-rose-400/30" />
            <span>{t({ en: 'Support My Work', km: 'គាំទ្រការងាររបស់ខ្ញុំ' })}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t({ en: 'Buy Me a Coffee / Donate', km: 'បរិច្ចាគ & លើកទឹកចិត្ត' })}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
            {t(donation.goal)}
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="bg-secondary/80 flex items-center rounded-full p-1 border border-border/60 self-start sm:self-auto shrink-0">
          {['USD', 'KHR'].map((code) => (
            <button
              key={code}
              onClick={() => handleCurrencyChange(code)}
              className={`rounded-full px-3.5 py-1 text-xs font-bold transition-all cursor-pointer ${currency === code
                  ? 'bg-foreground text-background shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              {code === 'USD' ? '$ USD' : '៛ KHR'}
            </button>
          ))}
        </div>
      </section>

      {/* Monthly Goal Progress Bar */}
      {donation.monthlyGoal && (
        <section className="p-4 sm:p-5 rounded-2xl bg-card border border-border/80 space-y-2.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-foreground inline-flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>{t(donation.monthlyGoal.label)}</span>
            </span>
            <span className="font-mono font-semibold text-muted-foreground">
              <strong className="text-foreground">${donation.monthlyGoal.currentUsd}</strong> / ${donation.monthlyGoal.targetUsd} ({goalPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-sky-500 to-rose-500 transition-all duration-500"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </section>
      )}

      {/* Main Grid: Left (Amount + Note) | Right (ABA / KHQR Card) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Preset Tiers + Encouragement Form */}
        <div className="lg:col-span-7 space-y-5">
          {/* Amount Selection Card */}
          <div className="p-6 rounded-3xl bg-card border border-border/80 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Coffee className="w-4 h-4 text-amber-400" />
                <span>{t({ en: 'Choose Support Amount', km: 'ជ្រើសរើសចំនួនទឹកប្រាក់' })}</span>
              </h2>
              <span className="text-xs font-mono font-bold text-primary">
                {formatAmount(activeAmount, currency)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {tiers.map((tier) => {
                const isSelected = !customAmount && selectedAmount === tier.amount;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(tier.amount);
                      setCustomAmount('');
                      setThankYouSent(false);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${isSelected
                        ? 'bg-primary text-primary-foreground border-primary shadow-md scale-[1.02]'
                        : 'bg-secondary/50 hover:bg-secondary text-foreground border-border/70'
                      }`}
                  >
                    <span className="text-xl">{tier.emoji}</span>
                    <div>
                      <p className="text-sm font-extrabold font-mono">
                        {formatAmount(tier.amount, currency)}
                      </p>
                      <p
                        className={`text-[11px] truncate ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
                          }`}
                      >
                        {t(tier.label)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Amount Input */}
            <div className="space-y-1.5 pt-1">
              <label className="text-xs text-muted-foreground font-medium block">
                {t({
                  en: `Or enter custom amount (${currency})`,
                  km: `ឬបញ្ចូលចំនួនទឹកប្រាក់ផ្ទាល់ខ្លួន (${currency})`
                })}
              </label>
              <input
                type="number"
                min="1"
                step={currency === 'KHR' ? '1000' : '1'}
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setThankYouSent(false);
                }}
                placeholder={currency === 'USD' ? 'e.g. 15' : 'e.g. 50000'}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Supporter Note Form */}
          <form
            onSubmit={handleSupportSubmit}
            className="p-6 rounded-3xl bg-card border border-border/80 space-y-4 shadow-xs"
          >
            <div>
              <h2 className="text-base font-bold">
                {t({ en: 'Leave an Encouragement Note', km: 'ផ្ញើសារលើកទឹកចិត្ត' })}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t({
                  en: 'After scanning KHQR or transferring, drop your name & a kind note!',
                  km: 'បន្ទាប់ពីស្កេន KHQR ឬផ្ទេរប្រាក់រួច សូមទុកឈ្មោះ និងសារលើកទឹកចិត្តរបស់អ្នក!'
                })}
              </p>
            </div>

            {thankYouSent && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2.5 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {t({
                    en: `Thank you! Your ${formatAmount(activeAmount, currency)} support note has been added below.`,
                    km: `សូមអរគុណ! កំណត់ត្រាគាំទ្រ ${formatAmount(activeAmount, currency)} របស់អ្នកត្រូវបានបន្ថែមខាងក្រោម។`
                  })}
                </span>
              </div>
            )}

            <input
              type="text"
              value={supporterName}
              onChange={(e) => setSupporterName(e.target.value)}
              placeholder={t({ en: 'Your Name (optional)', km: 'ឈ្មោះរបស់អ្នក (មិនបង្ខំ)' })}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary"
            />

            <textarea
              rows="3"
              value={supporterMessage}
              onChange={(e) => setSupporterMessage(e.target.value)}
              placeholder={t({
                en: 'Say something nice (optional)...',
                km: 'សរសេរសារលើកទឹកចិត្ត (មិនបង្ខំ)...'
              })}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary resize-y"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={isSendingBot}
                className="bg-primary text-primary-foreground font-semibold px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSendingBot ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSendingBot
                    ? t({ en: 'Sending to Telegram Bot...', km: 'កំពុងផ្ញើទៅ Telegram Bot...' })
                    : t({
                        en: `I Sent ${formatAmount(activeAmount, currency)} ❤️`,
                        km: `ខ្ញុំបានផ្ញើ ${formatAmount(activeAmount, currency)} ❤️`
                      })}
                </span>
              </button>

              <a
                href={slipHref}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-secondary hover:bg-secondary/80 text-foreground font-semibold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 border border-border transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {donation.telegramUrl
                    ? t({ en: 'Send Slip on Telegram', km: 'ផ្ញើវិក្កយបត្រតាម Telegram' })
                    : t({ en: 'Send Slip on WhatsApp', km: 'ផ្ញើវិក្កយបត្រតាម WhatsApp' })}
                </span>
              </a>
            </div>
          </form>
        </div>

        {/* Right Column: ABA Bank / KHQR Standee Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl overflow-hidden border border-border bg-card shadow-lg">
            {/* KHQR Top Red Header */}
            <div className="bg-[#E1232E] px-5 py-3.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <span className="font-black tracking-wider text-base">KHQR</span>
                <span className="text-[11px] font-medium text-white/85">• ABA Bank</span>
              </div>
              <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-white/20 font-bold">
                {currency}
              </span>
            </div>

            <div className="p-6 space-y-5">
              {/* Account Owner & Live Listener Status */}
              <div className="flex items-center justify-between gap-3 border-b border-dashed border-border pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white p-1.5 border border-border shrink-0 flex items-center justify-center">
                    <img
                      src="/assets/aboutme/ABA_Logo.png"
                      alt="ABA Bank"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">
                      {donation.aba.accountName}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      @{profile.handle}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono border shrink-0 ${
                    listenerOnline
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                      : 'bg-secondary text-muted-foreground border-border'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      listenerOnline ? 'bg-emerald-400 animate-pulse' : 'bg-muted-foreground/50'
                    }`}
                  />
                  <span>{listenerOnline ? 'Live' : 'Offline'}</span>
                </span>
              </div>

              {/* QR Display Area */}
              <div className="flex flex-col items-center justify-center gap-3">
                {!qrImgError && donation.aba.khqrImage ? (
                  <div className="w-full max-w-[260px] rounded-2xl overflow-hidden bg-white p-2 border border-border shadow-inner flex items-center justify-center">
                    <img
                      src={donation.aba.khqrImage}
                      alt="ABA KHQR Code"
                      className="w-full h-auto object-contain rounded-xl"
                      onError={() => setQrImgError(true)}
                    />
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center gap-2.5">
                    <div className="relative w-56 h-56 rounded-2xl overflow-hidden bg-white p-3 border border-border shadow-inner flex items-center justify-center">
                      {generatedQrUrl ? (
                        <>
                          <img
                            src={generatedQrUrl}
                            alt="KHQR Code"
                            className="w-full h-full object-contain"
                          />
                          <div className="absolute w-10 h-10 rounded-full bg-[#E1232E] text-white font-black text-sm flex items-center justify-center shadow-md border-[3px] border-white">
                            {currency === 'KHR' ? '៛' : '$'}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-neutral-500 font-mono">Generating KHQR...</div>
                      )}
                    </div>

                    <div className="flex items-center justify-between w-full px-1 text-[10px] font-mono text-muted-foreground">
                      <span>
                        {khqr.isDemo
                          ? t({ en: 'Preview KHQR (Sample)', km: 'KHQR គំរូ' })
                          : t({ en: 'Dynamic KHQR Active', km: 'KHQR ដំណើរការផ្ទាល់' })}
                      </span>
                      <span>CRC: {khqr.crc}</span>
                    </div>

                    {khqr.isDemo && (
                      <p className="text-[11px] text-center text-muted-foreground leading-relaxed bg-secondary/40 border border-border/60 rounded-xl px-3 py-2">
                        {t(donation.aba.note)}
                      </p>
                    )}
                  </div>
                )}

                <div className={`w-full grid grid-cols-1 ${qrImgError || !donation.aba.khqrImage ? 'sm:grid-cols-2' : ''} gap-2`}>
                  <button
                    type="button"
                    onClick={handleDownloadKHQR}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-secondary hover:bg-secondary/80 text-foreground border border-border transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t({ en: 'Save KHQR Image', km: 'រក្សាទុករូបភាព KHQR' })}</span>
                  </button>

                  {(qrImgError || !donation.aba.khqrImage) && (
                    <button
                      type="button"
                      onClick={() => handleCopy('khqr-tlv', khqr.payload, 'KHQR payload')}
                      className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-secondary hover:bg-secondary/80 text-foreground border border-border transition-colors cursor-pointer"
                    >
                      {copiedId === 'khqr-tlv' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{t({ en: 'Copy KHQR String', km: 'ចម្លងកូដ KHQR' })}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* International & Direct Support Links */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-foreground">
          {t({ en: 'Other Ways to Support', km: 'វិធីផ្សេងទៀតដើម្បីគាំទ្រ' })}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {donation.externalLinks.map((item) => {
            const hasUrl = Boolean(item.href);
            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-card border border-border/80 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">{item.name}</h3>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {item.handle}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t(item.description)}
                  </p>
                </div>

                {hasUrl ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-secondary hover:bg-primary hover:text-primary-foreground transition-all"
                  >
                    <span>{t({ en: `Open ${item.name}`, km: `បើក ${item.name}` })}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono bg-secondary/50 text-muted-foreground border border-border/50">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t({ en: 'Add link in portfolioData.js', km: 'បន្ថែមតំណក្នុង portfolioData.js' })}</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Supporter Notes Wall */}
      {supporters.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-bold text-foreground">
            {t({ en: 'Recent Supporter Notes', km: 'សារលើកទឹកចិត្តថ្មីៗ' })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {supporters.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-card border border-border/80 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">{s.name}</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {s.amount}
                  </span>
                </div>
                {s.message && (
                  <p className="text-xs text-foreground/80 leading-relaxed">"{s.message}"</p>
                )}
                <p className="text-[10px] font-mono text-muted-foreground">{s.date}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Voluntary Disclaimer */}
      {donation.disclaimer && (
        <p className="text-[11px] text-center text-muted-foreground pt-2">
          {t(donation.disclaimer)}
        </p>
      )}

      {/* Pending Telegram Bot Verification Modal */}
      {pendingVerification && (
        <div className="modal-overlay" onClick={() => setPendingVerification(null)}>
          <div
            className="relative w-full max-w-md rounded-3xl glass-panel shadow-2xl p-6 sm:p-8 animate-fade-in border border-border text-center space-y-5"
            style={{ backgroundColor: 'var(--popover)' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Waiting for Telegram payment verification"
          >
            <button
              type="button"
              onClick={() => setPendingVerification(null)}
              className="absolute top-4 end-4 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Cancel verification"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-16 h-16 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>#{pendingVerification.ref}</span>
              </span>
              <h2 className="text-xl font-extrabold text-foreground tracking-tight pt-1">
                {t({ en: 'Checking Transaction...', km: 'កំពុងត្រួតពិនិត្យប្រតិបត្តិការ...' })}
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t({
                  en: `Sent ${pendingVerification.amount} verification to Telegram Bot. The Thank You receipt will pop up automatically once confirmed.`,
                  km: `បានផ្ញើសំណើផ្ទៀងផ្ទាត់ ${pendingVerification.amount} ទៅ Telegram Bot រួចហើយ។ ផ្ទាំងអរគុណនឹងលោតឡើងដោយស្វ័យប្រវត្តិពេលបញ្ជាក់រួច។`
                })}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={slipHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-secondary hover:bg-secondary/80 text-foreground border border-border transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t({ en: 'Send Slip', km: 'ផ្ញើវិក្កយបត្រ' })}</span>
              </a>
              <button
                type="button"
                onClick={() => setPendingVerification(null)}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground border border-border transition-colors cursor-pointer"
              >
                {t({ en: 'Cancel', km: 'បោះបង់' })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thank You Receipt Modal */}
      {thankYouReceipt && (
        <div className="modal-overlay" onClick={() => setThankYouReceipt(null)}>
          <div
            className="relative w-full max-w-md rounded-3xl glass-panel shadow-2xl p-6 sm:p-8 animate-fade-in border border-border text-center space-y-5"
            style={{ backgroundColor: 'var(--popover)' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Thank you confirmation"
          >
            <button
              type="button"
              onClick={() => setThankYouReceipt(null)}
              className="absolute top-4 end-4 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Close thank you modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm">
              <Heart className="w-8 h-8 fill-rose-500 text-rose-500 animate-pulse-soft" />
            </div>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t({ en: 'Support Confirmed', km: 'បានបញ្ជាក់ការគាំទ្រ' })}</span>
              </span>
              <h2 className="text-2xl font-extrabold text-foreground tracking-tight pt-1">
                {t({ en: 'Thank You So Much!', km: 'សូមអរគុណច្រើន!' })}
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t({
                  en: 'Your generosity truly motivates me to keep building and sharing open-source projects.',
                  km: 'ទឹកចិត្តដ៏ល្អរបស់អ្នកគឺជាកម្លាំងចិត្តដ៏ធំធេងសម្រាប់ខ្ញុំក្នុងការបន្តបង្កើត និងចែករំលែកគម្រោងថ្មីៗ។'
                })}
              </p>
            </div>

            {/* Receipt Details Box */}
            <div className="p-4 rounded-2xl bg-secondary/50 border border-border text-left space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t({ en: 'Reference', km: 'លេខយោង' })}</span>
                <span className="font-mono font-semibold text-foreground">#{thankYouReceipt.ref}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t({ en: 'Supporter', km: 'អ្នកគាំទ្រ' })}</span>
                <span className="font-semibold text-foreground truncate">{thankYouReceipt.name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t({ en: 'Recipient', km: 'អ្នកទទួល' })}</span>
                <span className="font-semibold text-foreground">{donation.aba.accountName}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-border">
                <span className="text-muted-foreground">{t({ en: 'Amount', km: 'ចំនួនទឹកប្រាក់' })}</span>
                <span className="text-base font-extrabold font-mono text-emerald-400">
                  {thankYouReceipt.amount}
                </span>
              </div>
              {thankYouReceipt.message && (
                <div className="pt-2 border-t border-dashed border-border">
                  <span className="text-[11px] text-muted-foreground block mb-1">
                    {t({ en: 'Your Note', km: 'សាររបស់អ្នក' })}
                  </span>
                  <p className="text-xs text-foreground/90 italic">"{thankYouReceipt.message}"</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={slipHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-secondary hover:bg-secondary/80 text-foreground border border-border transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {donation.telegramUrl
                    ? t({ en: 'Send Slip on Telegram', km: 'ផ្ញើវិក្កយបត្រ Telegram' })
                    : t({ en: 'Send Slip on WhatsApp', km: 'ផ្ញើវិក្កយបត្រ WhatsApp' })}
                </span>
              </a>

              <button
                type="button"
                onClick={() => setThankYouReceipt(null)}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                {t({ en: 'Done', km: 'រួចរាល់' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
