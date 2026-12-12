import React, { createContext, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('portfolio_lang');
    if (saved === 'km') return saved;
    return 'en';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', 'ltr');
    if (lang === 'km') {
      root.classList.add('font-km');
    } else {
      root.classList.remove('font-km');
    }
    localStorage.setItem('portfolio_lang', lang);
  }, [lang]);

  const toggleLanguage = () => {
    setLang(prev => (prev === 'en' ? 'km' : 'en'));
  };

  const t = (bilingualObj) => {
    if (!bilingualObj) return '';
    if (typeof bilingualObj === 'string') return bilingualObj;
    return bilingualObj[lang] || bilingualObj.km || bilingualObj.en || '';
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, isRtl: false, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
