import React, { useState, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { portfolioData } from '../data/portfolioData';

export default function AboutPage() {
  const { t } = useLanguage();
  const { profile, skills } = portfolioData;
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', label: { en: 'All', km: 'ទាំងអស់' }, count: skills.length },
    { id: 'main', label: { en: 'Main', km: 'ចម្បង' }, count: skills.filter(s => s.isMain).length },
    { id: 'frontend', label: { en: 'Frontend', km: 'ផ្នែកខាងមុខ' }, count: skills.filter(s => s.category === 'frontend').length },
    { id: 'backend', label: { en: 'Backend', km: 'ផ្នែកខាងក្រោយ' }, count: skills.filter(s => s.category === 'backend').length },
    { id: 'database', label: { en: 'Database', km: 'មូលដ្ឋានទិន្នន័យ' }, count: skills.filter(s => s.category === 'database').length },
    { id: 'tools', label: { en: 'Tools', km: 'ឧបករណ៍' }, count: skills.filter(s => s.category === 'tools').length }
  ];

  const filteredSkills = useMemo(() => {
    return skills.filter(skill => {
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'main') return skill.isMain;
      return skill.category === selectedCategory;
    });
  }, [skills, selectedCategory]);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Page Header */}
      <section className="space-y-2 pb-4 border-b border-border">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          {t({ en: 'About Me', km: 'អំពីខ្ញុំ' })}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t({
            en: 'Learn more about my background, skills, and journey as a freelance developer.',
            km: 'ស្វែងយល់បន្ថែមអំពីប្រវត្តិ ជំនាញ និងដំណើរការរបស់ខ្ញុំក្នុងនាមអ្នកអភិវឌ្ឍន៍ឯករាជ។'
          })}
        </p>
      </section>

      {/* Quote Banner */}
      <section className="p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-foreground leading-relaxed">
          {t(profile.bioQuote)}
        </h2>
        <span className="text-xs text-muted-foreground block font-mono">— {t(profile.name)}</span>

        <div className="space-y-3 pt-2 text-xs sm:text-sm text-foreground/85 leading-relaxed">
          {t(profile.bioParagraphs).map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="pt-2 text-xs text-muted-foreground">
          <p>{t({ en: 'Best regards,', km: 'ដោយសេចក្ដីគោរពរាប់អាន,' })}</p>
          <p className="font-semibold text-foreground mt-0.5">{t(profile.name)}</p>
        </div>
      </section>

      {/* Skills & Tools Section */}
      <section className="space-y-4 pt-2">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {t({ en: 'Skills & Tools', km: 'ជំនាញ & ឧបករណ៍' })}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t({
              en: 'Technologies and tools I use to bring ideas to life.',
              km: 'បច្ចេកវិទ្យា និងឧបករណ៍ដែលខ្ញុំប្រើប្រាស់ដើម្បីបង្កើតផលិតផលជាក់ស្តែង។'
            })}
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary/70 text-muted-foreground hover:text-foreground hover:bg-secondary'
                }`}
              >
                <span>{t(cat.label)}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-black/20 text-white' : 'bg-background text-muted-foreground'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Skills Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredSkills.map((skill, idx) => {
            const iconSrc = skill.logo || skill.icon;
            return (
              <div
                key={idx}
                className="p-3 rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-card-hover transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {iconSrc && (
                    <img
                      src={iconSrc}
                      alt={skill.name}
                      className="w-4 h-4 object-contain shrink-0"
                      onError={(e) => {
                        if (skill.icon && e.target.src !== skill.icon) {
                          e.target.src = skill.icon;
                        } else {
                          e.target.style.display = 'none';
                        }
                      }}
                    />
                  )}
                  <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                    {skill.name}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground shrink-0 ps-1">
                  {skill.category}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
