import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { portfolioData } from '../data/portfolioData';
import { MapPin, FileDown, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TopBar() {
  const { t } = useLanguage();
  const { addToast } = useToast();
  const { profile } = portfolioData;

  const handleDownloadCV = () => {
    // Trigger confetti celebration
    confetti({
      particleCount: 75,
      spread: 60,
      origin: { y: 0.2 }
    });

    addToast(t({ en: `Downloading ${t(profile.name)} CV...`, km: `កំពុងទាញយក CV របស់ ${t(profile.name)}...` }), 'info');

    // Open CV in new tab
    setTimeout(() => {
      window.open(profile.cvUrl, '_blank', 'noopener,noreferrer');
    }, 500);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 px-4 sm:px-8 border-b border-border bg-card/30 backdrop-blur-sm">
      {/* Location & Status Pill */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Location Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-secondary/80 text-foreground/80 border border-border">
          <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>{t(profile.location)}</span>
        </div>

        {/* Live Availability Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{t(profile.status)}</span>
        </div>
      </div>

      {/* Download CV CTA */}
      <button
        onClick={handleDownloadCV}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-foreground text-background hover:opacity-90 active:scale-95 transition-all duration-200 shadow-sm glow-on-hover"
      >
        <FileDown className="w-4 h-4" />
        <span>{t({ en: 'Download CV', km: 'ទាញយក CV' })}</span>
      </button>
    </div>
  );
}
