import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { portfolioData } from '../data/portfolioData';
import {
  Mail,
  MessageCircle,
  ArrowUpRight,
  Copy,
  Check,
  Send,
  Camera,
  Video,
  Globe,
  Briefcase,
  Layers,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import {
  GmailIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  TelegramIcon,
  TikTokIcon,
  WhatsAppIcon
} from '../components/Icons';
import confetti from 'canvas-confetti';

export default function ContactPage() {
  const { t } = useLanguage();
  const { addToast } = useToast();
  const { profile, contactLinks } = portfolioData;

  const [copiedId, setCopiedId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const apiBase = (import.meta.env.VITE_API_URL || import.meta.env.VITE_DONATION_API_URL || '').replace(/\/$/, '');

  // Fallback brand icons helper if custom icons aren't in portfolioData
  const getIcon = (iconName) => {
    switch (iconName) {
      case 'mail': return GmailIcon;
      case 'message-circle': return WhatsAppIcon;
      case 'telegram': return TelegramIcon;
      case 'github': return GitHubIcon;
      case 'linkedin': return LinkedInIcon;
      case 'camera': return InstagramIcon;
      case 'video': return TikTokIcon;
      case 'briefcase': return Briefcase;
      case 'globe': return Globe;
      case 'layers': return Layers;
      default: return Sparkles;
    }
  };

  // Dedicated gradient theme mapping per platform ID
  const cardThemes = {
    email: {
      bg: 'bg-gradient-to-r from-red-800 via-red-900 to-red-950',
      btnBg: 'bg-red-100 hover:bg-white text-red-950',
      copyBtnBg: 'bg-red-900/60 border border-red-700/50 text-white hover:bg-red-800',
      iconColor: 'text-red-900',
      isFullWidth: true
    },
    whatsapp: {
      bg: 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900',
      btnBg: 'bg-emerald-100 hover:bg-white text-emerald-950',
      copyBtnBg: 'bg-emerald-800/60 border border-emerald-600/50 text-white hover:bg-emerald-700',
      iconColor: 'text-emerald-800'
    },
    github: {
      bg: 'bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950',
      btnBg: 'bg-slate-200 hover:bg-white text-slate-950',
      iconColor: 'text-slate-900'
    },
    instagram: {
      bg: 'bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500',
      btnBg: 'bg-white/90 hover:bg-white text-slate-900',
      iconColor: 'text-pink-600'
    },
    tiktok: {
      bg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-black',
      btnBg: 'bg-white hover:bg-slate-100 text-slate-950',
      iconColor: 'text-slate-950'
    },
    linkedin: {
      bg: 'bg-gradient-to-br from-sky-700 via-sky-800 to-blue-950',
      btnBg: 'bg-sky-100 hover:bg-white text-sky-950',
      iconColor: 'text-sky-800'
    },
    telegram: {
      bg: 'bg-gradient-to-br from-sky-500 via-sky-600 to-sky-800',
      btnBg: 'bg-sky-100 hover:bg-white text-sky-950',
      iconColor: 'text-sky-500'
    },
    upwork: {
      bg: 'bg-gradient-to-br from-green-600 via-emerald-600 to-green-800',
      btnBg: 'bg-emerald-100 hover:bg-white text-emerald-950',
      iconColor: 'text-emerald-700'
    }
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
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      addToast(
        t({
          en: 'Please fill in all required fields.',
          km: 'សូមបំពេញព័ត៌មានគ្រប់ប្រអប់ដែលត្រូវការ។'
        }),
        'error'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message');
      }

      setIsSuccess(true);
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 }
      });
      addToast(
        t({
          en: 'Message sent successfully! I will reply shortly.',
          km: 'សារត្រូវបានផ្ញើដោយជោគជ័យ! ខ្ញុំនឹងឆ្លើយតបក្នុងពេលឆាប់ៗ។'
        }),
        'success'
      );
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      addToast(
        t({
          en: err.message || 'Could not send your message. Please try again.',
          km: 'មិនអាចផ្ញើសាររបស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។'
        }),
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 text-foreground">
      {/* Page Header */}
      <section className="space-y-1.5 pb-4 border-b border-border/60">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t({ en: 'Find me on social media', km: 'ស្វែងរកខ្ញុំនៅលើបណ្ដាញសង្គម' })}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t({
            en: "I'm currently open to new opportunities and collaborations.",
            km: 'ខ្ញុំបើកចំហទទួលយកឱកាសការងារថ្មីៗ និងការសហការគម្រោងផ្សេងៗ។'
          })}
        </p>
      </section>

      {/* Social Media Grid */}
      <section className="space-y-5">
        <h2 className="text-base font-semibold text-foreground/90">
          {t({ en: 'Connect With Me', km: 'ទំនាក់ទំនងជាមួយខ្ញុំ' })}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          {contactLinks.map((item) => {
            const Icon = getIcon(item.icon);
            const isCopyable = item.id === 'email' || item.id === 'whatsapp';
            const theme = cardThemes[item.id] || {
              bg: 'bg-gradient-to-br from-slate-800 to-slate-900',
              btnBg: 'bg-white text-slate-900',
              iconColor: 'text-slate-900'
            };

            return (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 text-white shadow-lg transition-transform duration-300 hover:scale-[1.01] ${theme.bg
                  } ${theme.isFullWidth ? 'md:col-span-2' : ''}`}
              >
                {/* Large tilted brand watermark behind the content */}
                <div
                  className="absolute -right-10 -bottom-14 z-0 w-56 h-56 text-white pointer-events-none select-none"
                  style={{ opacity: 0.10, transform: 'rotate(-14deg)' }}
                  aria-hidden="true"
                >
                  <Icon className="w-full h-full" />
                </div>

                <div className="relative z-10 flex flex-col justify-between h-full min-h-[140px] space-y-6">
                  {/* Card Content Top */}
                  <div className="space-y-1.5 pr-14">
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                      {t(item.label)}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                      {t(item.description)}
                    </p>
                  </div>

                  {/* Card Actions Bottom */}
                  <div className="flex items-center gap-2 pt-2">
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 ${theme.btnBg}`}
                    >
                      <span>{t(item.actionText)}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>

                    {isCopyable && (
                      <button
                        onClick={() => handleCopy(item.id, item.value, item.name)}
                        className={`p-2.5 rounded-xl transition-all cursor-pointer ${theme.copyBtnBg || 'bg-white/20 hover:bg-white/30 text-white'
                          }`}
                        title="Copy to clipboard"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4 text-emerald-300" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Icon Card Badge (Bottom Right) */}
                  <div className="absolute bottom-5 right-5 sm:bottom-6 sm:right-6 w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center shrink-0">
                    <Icon className={`w-7 h-7 ${theme.iconColor}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Direct Contact Form */}
      <section className="p-6 sm:p-8 rounded-2xl bg-card border border-border/80 shadow-xs space-y-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {t({ en: 'Send a Message', km: 'ផ្ញើសារ' })}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t({
              en: 'Fill out this form and I will get back to you promptly.',
              km: 'បំពេញទម្រង់បែបបទនេះ ហើយខ្ញុំនឹងឆ្លើយតបទៅអ្នកវិញយ៉ាងឆាប់រហ័ស។'
            })}
          </p>
        </div>

        {isSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2.5 text-xs text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {t({
                en: 'Message sent successfully! Thank you.',
                km: 'សារត្រូវបានផ្ញើដោយជោគជ័យ! សូមអរគុណ។'
              })}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t({ en: 'Your Name *', km: 'ឈ្មោះរបស់អ្នក *' })}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={t({ en: 'Your Email *', km: 'អ៊ីមែលរបស់អ្នក *' })}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder={t({ en: 'Subject', km: 'ប្រធានបទ' })}
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary"
          />

          <textarea
            required
            rows="4"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder={t({ en: 'Your Message *', km: 'សាររបស់អ្នក *' })}
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-secondary/60 text-foreground border border-border focus:outline-none focus:ring-1 focus:ring-primary resize-y"
          ></textarea>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary text-primary-foreground font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {isSubmitting
                ? t({ en: 'Sending...', km: 'កំពុងផ្ញើ...' })
                : t({ en: 'Send Message', km: 'ផ្ញើសារ' })}
            </span>
          </button>
        </form>
      </section>
    </div>
  );
}