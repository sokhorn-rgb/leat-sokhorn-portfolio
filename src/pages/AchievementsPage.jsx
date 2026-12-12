import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { portfolioData } from '../data/portfolioData';
import {
  Building,
  ExternalLink
} from 'lucide-react';

export default function AchievementsPage({ setSelectedCert }) {
  const { t } = useLanguage();
  const { achievements } = portfolioData;

  const getImageSrc = (id) => {
    switch (id) {
      case 'efe-freelance': return '/assets/achievements/howtoenterthefreelanceworkplace.webp';
      case 'build-with-ai': return '/assets/achievements/buildwithai.webp';
      case 'c2c-frontend': return '/assets/achievements/code2carrer.webp';
      case 'backend-laravel-shifra': return '/assets/achievements/backend_codecenter.webp';
      default: return null;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Page Header */}
      <section className="space-y-2 pb-4 border-b border-border">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          {t({ en: 'Achievements & Certifications', km: 'សមិទ្ធផល & វិញ្ញាបនបត្រ' })}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t({
            en: "A curated collection of certificates and badges I've earned throughout my professional and academic journey.",
            km: 'បណ្តុំវិញ្ញាបនបត្រ និងសមិទ្ធផលដែលខ្ញុំទទួលបានក្នុងដំណើរការវិជ្ជាជីវៈ និងការសិក្សា។'
          })}
        </p>
      </section>

      {/* Achievements Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((cert) => {
          const imageSrc = getImageSrc(cert.id);
          return (
            <div
              key={cert.id}
              onClick={() => setSelectedCert(cert)}
              className="border border-border bg-card hover:bg-card-hover rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group transition-all duration-300 hover:scale-[1.01]"
            >
              {imageSrc && (
                <div className="h-36 relative overflow-hidden bg-muted">
                  <img
                    src={imageSrc}
                    alt={t(cert.title)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute top-3 end-3">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white border border-white/20">
                      {cert.badge}
                    </span>
                  </div>
                </div>
              )}

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  {!imageSrc && (
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-secondary text-foreground">
                        {cert.badge}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {cert.date}
                      </span>
                    </div>
                  )}

                  <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {t(cert.title)}
                  </h3>

                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{cert.issuer}</span>
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Issued on {cert.date}</span>
                    <span className="text-xs font-semibold text-primary group-hover:underline">
                      {t({ en: 'View Certificate', km: 'មើលវិញ្ញាបនបត្រ' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}