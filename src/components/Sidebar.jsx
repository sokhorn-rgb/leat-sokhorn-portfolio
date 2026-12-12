import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { portfolioData } from '../data/portfolioData';
import {
  Home,
  User,
  Briefcase,
  FolderOpen,
  Award,
  Heart,
  BookOpen,
  BadgeCheck,
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { lang, toggleLanguage, isRtl, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { profile } = portfolioData;
  const [imgError, setImgError] = useState(false);

  const navItems = [
    { id: 'home', label: { en: 'Home', km: 'ទំព័រដើម' }, icon: Home },
    { id: 'about', label: { en: 'About', km: 'អំពីខ្ញុំ' }, icon: User },
    { id: 'career', label: { en: 'Career', km: 'បទពិសោធន៍' }, icon: Briefcase },
    { id: 'projects', label: { en: 'Projects', km: 'គម្រោង' }, icon: FolderOpen },
    { id: 'achievements', label: { en: 'Achievements', km: 'វិញ្ញាបនបត្រ' }, icon: Award },
    { id: 'donate', label: { en: 'Donate', km: 'បរិច្ចាគ' }, icon: Heart },
    { id: 'contact', label: { en: 'Contact', km: 'ទំនាក់ទំនង' }, icon: BookOpen }
  ];

  const getInitials = (nameObj) => {
    const nameStr = typeof nameObj === 'string' ? nameObj : nameObj?.en || '';
    return nameStr
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'LS';
  };

  const ArrowIcon = ArrowRight;

  return (
    <header className="hidden lg:flex lg:w-1/5 lg:flex-col lg:justify-between lg:h-full lg:overflow-y-auto lg:py-8 lg:px-6 lg:border-r border-border/60 shrink-0 select-none">
      <div>
        {/* Centered Profile Section */}
        <div className="flex flex-col items-center text-center pb-5">
          <div className="relative mb-3">
            {!imgError ? (
              <img
                src="assets/images/brand-logo.jpg"
                alt={t(profile.name)}
                className="w-20 h-20 rounded-full object-cover bg-white shadow-sm border border-border/40"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-20 h-20 rounded-full border border-border/40 bg-muted flex items-center justify-center font-bold text-primary text-lg shadow-sm">
                {getInitials(profile.name)}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 mb-0.5">
            <h2 className="font-bold text-base text-foreground tracking-tight">
              {t(profile.name)}
            </h2>
            <BadgeCheck className="w-4 h-4 text-blue-500 fill-blue-500/10 shrink-0" />
          </div>

          <span className="text-muted-foreground/80 text-xs font-mono" dir="ltr">
            @{profile.handle}
          </span>

          {/* Centered Controls: Language Pill + Theme Toggle */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {/* Language Switcher */}
            <div className="bg-secondary/80 flex items-center rounded-full p-1 border border-border/40">
              {['en', 'km'].map((code) => (
                <button
                  key={code}
                  onClick={() => lang !== code && toggleLanguage()}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer ${lang === code
                    ? 'bg-foreground text-background shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="bg-secondary/80 hover:bg-secondary p-2 rounded-full text-foreground border border-border/40 transition-all cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Divider above navigation */}
        <div className="border-t border-border/50 my-2" />

        {/* Navigation Links */}
        <nav className="space-y-1 mt-4" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between py-2.5 px-4 rounded-xl group transition-all duration-300 cursor-pointer text-sm ${isActive
                  ? 'bg-secondary/80 text-foreground font-medium shadow-xs'
                  : 'text-foreground/70 hover:text-foreground hover:bg-secondary hover:scale-105'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className="transition-all duration-300 group-hover:-rotate-12">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{t(item.label)}</span>
                </div>
                {isActive && (
                  <ArrowIcon className="w-4 h-4 text-muted-foreground/70 shrink-0" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Section */}
      <div>
        <div className="border-t border-border/50 my-4" />
        <div className="text-muted-foreground/70 flex flex-col items-center justify-center text-center text-xs space-y-1">
          <p>© {new Date().getFullYear()}</p>
          <p>{t(profile.name)}. All rights reserved.</p>
        </div>
      </div>
    </header>
  );
}