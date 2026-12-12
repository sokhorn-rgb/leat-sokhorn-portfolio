import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { portfolioData } from '../data/portfolioData';
import {
  GraduationCap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function CareerPage() {
  const { t } = useLanguage();
  const { career, education } = portfolioData;
  const [expandedRoles, setExpandedRoles] = useState({ besterra: true, 'holme-engineering': true });

  const toggleRole = (id) => {
    setExpandedRoles(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getCompanyLogo = (job) => {
    if (job.logo) return job.logo;
    switch (job.id) {
      case 'besterra': return '/assets/aboutme/besterra.webp';
      case 'ucas-incubator': return '/assets/aboutme/ucas.webp';
      case 'holme-engineering': return '/assets/aboutme/holme-engineering.webp';
      case 'merchant-support': return '/assets/aboutme/ABA_Logo.png';
      case 'aba': return '/assets/aboutme/aba.jpg';
      default: return null;
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-12">
      {/* Page Header */}
      <section className="space-y-2 pb-4 border-b border-border">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          {t({ en: 'Career', km: 'បទពិសោធន៍ការងារ' })}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t({
            en: 'My professional journey, work experience, and educational background.',
            km: 'ដំណើរអាជីពវិជ្ជាជីវៈ បទពិសោធន៍ការងារ និងប្រវត្តិអប់រំរបស់ខ្ញុំ។'
          })}
        </p>
      </section>

      {/* Experience Roles List */}
      <section className="space-y-4">
        {career.map((job) => {
          const isExpanded = !!expandedRoles[job.id];
          const logo = getCompanyLogo(job);

          return (
            <div
              key={job.id}
              className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-4 hover:border-primary/40 transition-all group"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  {logo && (
                    <div className="w-10 h-10 rounded-xl bg-secondary/80 p-1 shrink-0 flex items-center justify-center border border-border overflow-hidden">
                      <img
                        src={logo}
                        alt={job.company}
                        className="w-full h-full object-contain"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {t(job.title)}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="font-semibold text-foreground/90">{job.company}</span>
                      <span>•</span>
                      <span>{t(job.location)}</span>
                      <span>•</span>
                      <span className="font-mono">{t(job.period)}</span>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded-md bg-secondary text-foreground text-[11px] font-medium">
                        {t(job.type)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => toggleRole(job.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline self-start sm:self-auto cursor-pointer"
                >
                  <span>{isExpanded ? t({ en: 'Hide details', km: 'លាក់ព័ត៌មានលម្អិត' }) : t({ en: 'Show details', km: 'បង្ហាញព័ត៌មានលម្អិត' })}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed ps-0 sm:ps-13">
                {t(job.description)}
              </p>

              {/* Expandable Key Deliverables */}
              {isExpanded && job.achievements && (
                <div className="pt-3 border-t border-border space-y-2 animate-fade-in ps-0 sm:ps-13">
                  <ul className="space-y-1.5">
                    {(job.achievements[t({ en: 'en', km: 'km' })] || job.achievements.en).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-foreground/80">
                        <span className="text-primary mt-0.5 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1 ps-0 sm:ps-13">
                {job.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-secondary text-foreground/80 border border-border/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* Education Section */}
      <section className="space-y-4 pt-4 border-t border-border">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {t({ en: 'Education', km: 'ការសិក្សាអប់រំ' })}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t({
              en: 'My academic background and certifications.',
              km: 'ប្រវត្តិសិក្សា និងវិញ្ញាបនបត្ររបស់ខ្ញុំ។'
            })}
          </p>
        </div>

        <div className="space-y-4">
          {education.map((edu, idx) => (
            <div key={edu.id || idx} className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-3">
              <div className="flex items-start gap-3.5">

                {/* Dynamic School Logo */}
                <div className="w-10 h-10 rounded-xl bg-secondary/80 p-1 shrink-0 flex items-center justify-center border border-border overflow-hidden">
                  {edu.logo ? (
                    <img
                      src={edu.logo}
                      alt={t(edu.institution)}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) {
                          e.target.nextSibling.style.display = 'block';
                        }
                      }}
                    />
                  ) : (
                    <GraduationCap className="w-5 h-5 text-primary" />
                  )}
                  {/* Fallback Icon */}
                  <GraduationCap className="w-5 h-5 text-primary hidden" />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-foreground">
                      {t(edu.institution)}
                    </h3>
                    <span className="text-xs text-muted-foreground font-mono">
                      {edu.period}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-primary mt-0.5">
                    {t(edu.degree)} {edu.gpa ? `— GPA: ${edu.gpa}` : ''}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {t(edu.location)}
                  </p>

                  {edu.project && (
                    <div className="mt-2 p-2.5 rounded-lg bg-secondary/40 border border-border/50 text-xs text-foreground/90">
                      {t(edu.project)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}