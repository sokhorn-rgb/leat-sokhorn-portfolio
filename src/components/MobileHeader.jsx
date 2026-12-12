import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { portfolioData } from '../data/portfolioData';
import {
  Menu,
  X,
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

export default function MobileHeader({ activeTab, setActiveTab }) {
  const [isOpen, setIsOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { lang, toggleLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { profile } = portfolioData;

  const navItems = [
    { id: 'home', label: { en: 'Home', km: 'ទំព័រដើម' }, icon: Home },
    { id: 'about', label: { en: 'About', km: 'អំពីខ្ញុំ' }, icon: User },
    { id: 'career', label: { en: 'Career', km: 'បទពិសោធន៍' }, icon: Briefcase },
    { id: 'projects', label: { en: 'Projects', km: 'គម្រោង' }, icon: FolderOpen },
    { id: 'achievements', label: { en: 'Achievements', km: 'វិញ្ញាបនបត្រ' }, icon: Award },
    { id: 'donate', label: { en: 'Donate', km: 'បរិច្ចាគ' }, icon: Heart },
    { id: 'contact', label: { en: 'Contact', km: 'ទំនាក់ទំនង' }, icon: BookOpen }
  ];

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelect = (tabId) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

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
    <>
      <header className="bg-card/80 border-border sticky top-0 z-40 flex h-14 items-center justify-between border-b px-3 backdrop-blur-md sm:h-16 sm:px-6 lg:hidden">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="hover:bg-secondary flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-300 sm:h-11 sm:w-11 cursor-pointer"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5">
            {!imgError ? (
              <img
                src="assets/images/brand-logo.jpg"
                alt={t(profile.name)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-border/60 bg-white object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-border/60 bg-muted flex items-center justify-center font-bold text-xs text-primary">
                {getInitials(profile.name)}
              </div>
            )}
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-xs sm:text-sm font-semibold text-foreground">
                  {t(profile.name)}
                </span>
                <BadgeCheck className="w-3.5 h-3.5 text-blue-500 fill-blue-500/10 shrink-0" />
              </div>
              <span className="text-muted-foreground text-[11px] font-mono" dir="ltr">
                @{profile.handle}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Language Switcher */}
          <div className="bg-secondary/80 flex items-center rounded-full p-0.5 border border-border/40">
            {['en', 'km'].map((code) => (
              <button
                key={code}
                onClick={() => lang !== code && toggleLanguage()}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-all cursor-pointer ${lang === code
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
            className="bg-secondary/80 hover:bg-secondary p-1.5 rounded-full text-foreground border border-border/40 transition-all cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-muted-foreground hover:text-foreground" />}
          </button>
        </div>
      </header>

      {/* Backdrop Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Slide-out Left Side Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-card border-r border-border shadow-2xl flex flex-col justify-between p-5 transition-transform duration-300 ease-in-out lg:hidden ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        aria-label="Mobile Navigation Drawer"
      >
        <div className="flex flex-col h-full justify-between overflow-y-auto">
          <div>
            {/* Drawer Top Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div className="flex items-center gap-2.5">
                {!imgError ? (
                  <img
                    src="assets/images/brand-logo.jpg"
                    alt={t(profile.name)}
                    className="w-9 h-9 rounded-full border border-border/60 bg-white object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full border border-border/60 bg-muted flex items-center justify-center font-bold text-xs text-primary">
                    {getInitials(profile.name)}
                  </div>
                )}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-semibold text-foreground">
                      {t(profile.name)}
                    </span>
                    <BadgeCheck className="w-3.5 h-3.5 text-blue-500 fill-blue-500/10 shrink-0" />
                  </div>
                  <span className="text-muted-foreground text-[11px] font-mono" dir="ltr">
                    @{profile.handle}
                  </span>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-secondary flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1.5 mt-4" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between py-2.5 px-3.5 rounded-xl transition-all duration-200 text-sm cursor-pointer ${isActive
                      ? 'bg-secondary text-foreground font-semibold shadow-xs'
                      : 'text-foreground/75 hover:text-foreground hover:bg-secondary'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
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

          {/* Drawer Footer */}
          <div className="pt-4 border-t border-border/60 space-y-3">
            {/* Quick Controls inside Drawer */}
            <div className="flex items-center justify-between">
              {/* Language Switcher */}
              <div className="bg-secondary/80 flex items-center rounded-full p-0.5 border border-border/40">
                {['en', 'km'].map((code) => (
                  <button
                    key={code}
                    onClick={() => lang !== code && toggleLanguage()}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-all cursor-pointer ${lang === code
                      ? 'bg-foreground text-background shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="bg-secondary/80 hover:bg-secondary p-1.5 rounded-full text-foreground border border-border/40 transition-all cursor-pointer"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                )}
              </button>
            </div>

            <div className="text-muted-foreground/70 text-[11px] text-center">
              <p>© {new Date().getFullYear()} {t(profile.name)}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
