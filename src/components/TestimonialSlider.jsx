import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { portfolioData } from '../data/portfolioData';
import { Quote, CheckCircle2, Star, Sparkles, X } from 'lucide-react';

export default function TestimonialSlider() {
  const { t } = useLanguage();
  const { testimonials } = portfolioData;
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);

  // Duplicate for seamless infinite loop
  const loopTestimonials = [...testimonials, ...testimonials, ...testimonials];

  return (
    <>
      <div className="border-border bg-card overflow-hidden rounded-2xl border p-6 flex flex-col justify-between group">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="space-y-1">
            <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-foreground group-hover:scale-110 transition-transform">
              <Quote className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors mt-2">
              {t({ en: 'Testimonials', km: 'ការវាយតម្លៃ & មតិ' })}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t({ en: 'What clients and colleagues say about working with me.', km: 'អ្វីដែលអតិថិជន និងសហការីនិយាយអំពីការធ្វើការជាមួយខ្ញុំ។' })}
            </p>
          </div>
        </div>

        {/* Vertical Infinite Scrolling Container */}
        <div className="relative h-48 sm:h-52 overflow-hidden mask-fade-y my-2">
          <div className="flex flex-col gap-3 py-2 animate-vertical-marquee pause-hover cursor-pointer">
            {loopTestimonials.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedTestimonial(item)}
                className="p-3.5 rounded-xl bg-secondary/50 hover:bg-secondary border border-border/70 text-start transition-all duration-200 hover:border-primary/40 hover:scale-[1.01]"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Quote className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs font-bold text-foreground">{item.name}</span>
                    {item.verified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-2.5 h-2.5 fill-amber-400" />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-foreground/80 line-clamp-2 italic leading-relaxed">
                  "{t(item.quote)}"
                </p>

                <div className="text-[10px] text-muted-foreground mt-1.5 font-mono">
                  {t(item.role)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 text-[11px] text-muted-foreground flex items-center justify-between border-t border-border/50">
          <span>{t({ en: 'Hover to pause · Click to read full', km: 'ដាក់កណ្ដុរលើដើម្បីផ្អាក · ចុចដើម្បីអានពេញ' })}</span>
          <span className="text-primary font-medium">{testimonials.length} {t({ en: 'Reviews', km: 'ការវាយតម្លៃ' })}</span>
        </div>
      </div>

      {/* Modal for full testimonial */}
      {selectedTestimonial && (
        <div className="modal-overlay" onClick={() => setSelectedTestimonial(null)}>
          <div
            className="relative w-full max-w-lg rounded-2xl glass-panel shadow-2xl p-6 sm:p-8 animate-fade-in border border-border"
            style={{ backgroundColor: 'var(--popover)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedTestimonial(null)}
              className="absolute top-5 end-5 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center font-bold text-white text-sm">
                {selectedTestimonial.avatar}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-base text-foreground">{selectedTestimonial.name}</h3>
                  {selectedTestimonial.verified && (
                    <CheckCircle2 className="w-4 h-4 text-blue-400" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{t(selectedTestimonial.role)}</p>
              </div>
            </div>

            <div className="py-6 space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-foreground/90 italic leading-relaxed">
                "{t(selectedTestimonial.quote)}"
              </p>
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <button
                onClick={() => setSelectedTestimonial(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-secondary hover:bg-secondary/80 text-foreground transition-colors cursor-pointer"
              >
                {t({ en: 'Close', km: 'បិទ' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
