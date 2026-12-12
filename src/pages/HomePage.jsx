import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { portfolioData } from '../data/portfolioData';
import {
  Folder,
  User,
  Code2,
  Award,
  Briefcase,
  Quote,
  ArrowUpRight,
  MapPin,
  FileDown,
  Heart
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function HomePage({ setActiveTab, setSelectedProject, setSelectedCert }) {
  const { t } = useLanguage();
  const { profile, projects, skills, career, achievements, testimonials } = portfolioData;

  const handleDownloadCV = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.25 }
    });
    window.open(profile.cvUrl, '_blank', 'noopener,noreferrer');
  };

  // 6 Authentic Profile Photos (khorn1 to khorn6)
  const khornPhotos = [
    '/assets/images/khorn1.jpg',
    '/assets/images/khorn.jpg',
    '/assets/images/khorn2.jpg',
    '/assets/images/khorn3.jpg',
    '/assets/images/khorn4.jpg',
    '/assets/images/khorn5.jpg',
    '/assets/images/khorn6.jpg'
  ];

  const [photoIndex, setPhotoIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [flyOutState, setFlyOutState] = useState(null); // { x, y, rot }
  const dragStartRef = useRef({ x: 0, y: 0, moved: false, time: 0 });

  // Advance to next photo with smooth card throw animation
  const triggerNextPhoto = (direction = 'right') => {
    if (flyOutState) return;
    const throwX = direction === 'left' ? -150 : 150;
    const throwY = -38;
    const throwRot = direction === 'left' ? -14 : 14;

    setFlyOutState({ x: throwX, y: throwY, rot: throwRot });

    setTimeout(() => {
      setPhotoIndex((prev) => (prev + 1) % khornPhotos.length);
      setDragOffset({ x: 0, y: 0 });
      setFlyOutState(null);
    }, 360);
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragStartRef.current = { x: clientX, y: clientY, moved: false, time: Date.now() };
    setIsDragging(true);
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDragging || flyOutState) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const dx = clientX - dragStartRef.current.x;
      const dy = clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 4) {
        dragStartRef.current.moved = true;
      }
      setDragOffset({ x: dx, y: dy });
    };

    const handlePointerUp = () => {
      if (!isDragging || flyOutState) return;
      setIsDragging(false);
      const distance = Math.hypot(dragOffset.x, dragOffset.y);
      const elapsed = Date.now() - dragStartRef.current.time;

      if (dragStartRef.current.moved && (distance > 35 || (distance > 15 && elapsed < 200))) {
        // Swiped past threshold
        const dir = dragOffset.x < 0 ? 'left' : 'right';
        triggerNextPhoto(dir);
      } else if (!dragStartRef.current.moved && elapsed < 300) {
        // Clean click: lift and settle with a compact motion
        setFlyOutState({ x: 12, y: -18, rot: 8 });
        setTimeout(() => {
          setPhotoIndex((prev) => (prev + 1) % khornPhotos.length);
          setDragOffset({ x: 0, y: 0 });
          setFlyOutState(null);
        }, 260);
      } else {
        // Spring back smoothly to center
        setDragOffset({ x: 0, y: 0 });
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('mouseup', handlePointerUp);
      window.addEventListener('touchmove', handlePointerMove, { passive: false });
      window.addEventListener('touchend', handlePointerUp);
    }
    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [isDragging, dragOffset, flyOutState]);

  // Split skills into two halves for continuous infinite marquee rows
  const halfLength = Math.ceil(skills.length / 2);
  const row1Skills = skills.slice(0, halfLength);
  const row2Skills = skills.slice(halfLength);

  const loopRow1 = [...row1Skills, ...row1Skills, ...row1Skills, ...row1Skills];
  const loopRow2 = [...row2Skills, ...row2Skills, ...row2Skills, ...row2Skills];

  const projectMockups = [
    { id: 'portfolio', title: 'Portfolio', img: '/assets/projects/portfolio/1.webp' },
    { id: 'cureway', title: 'CureWay', img: '/assets/projects/cureway/1.webp' },
    { id: 'multiverse-atlas', title: 'Multiverse Atlas', img: '/assets/projects/multiverse.webp' },
    { id: 'devaura', title: 'DevAura', img: '/assets/projects/devaura/1.webp' },
    { id: 'holme-engineering', title: 'HOLME Engineering', img: '/assets/projects/holme/1.webp' },
    { id: 'select-ai', title: 'Select AI', img: '/assets/projects/selectai/1.webp' }
  ];

  // Dynamically mapped from portfolioData.career to reflect current experiences (e.g. Tiny Home Hotel)
  const companyLogos = (career || []).map((item) => ({
    name: item.company,
    logo: item.logo
  }));
  const loopCompanies = [...companyLogos, ...companyLogos, ...companyLogos, ...companyLogos];

  const loopTestimonials = [...testimonials, ...testimonials, ...testimonials, ...testimonials];

  // Helper for layered photo stack
  const currentPhoto = khornPhotos[photoIndex];
  const nextPhoto1 = khornPhotos[(photoIndex + 1) % khornPhotos.length];
  const nextPhoto2 = khornPhotos[(photoIndex + 2) % khornPhotos.length];

  return (
    <div className="space-y-6 sm:space-y-7 animate-fade-in pb-12">

      {/* Top Hero Section */}
      <section className="space-y-3 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            {t({ en: `Hi, I'm ${t(profile.name)}`, km: `សួស្តី ខ្ញុំគឺ ${t(profile.name)}` })}
          </h1>

          {/* Hero CTA Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('donate')}
              className="inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs sm:text-sm border border-rose-500/25 shadow-xs transition-all cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-rose-400/20" />
              <span>{t({ en: 'Support / Donate', km: 'គាំទ្រ / បរិច្ចាគ' })}</span>
            </button>

            <button
              onClick={handleDownloadCV}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-secondary/80 hover:bg-secondary text-foreground font-semibold text-xs sm:text-sm border border-border/60 shadow-xs hover:shadow-sm transition-all cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>{t({ en: 'Download CV', km: 'ទាញយក CV' })}</span>
            </button>
          </div>
        </div>

        {/* Subtitle meta row */}
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-foreground/80 font-medium">
          <span>• {t(profile.role)}</span>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t({ en: `Based in ${t(profile.location)}`, km: `រស់នៅ ${t(profile.location)}` })}</span>
          </div>
        </div>

        {/* Tagline */}
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-4xl pt-1">
          {t(profile.tagline)}
        </p>

        {/* Secondary subtitle */}
        <p className="text-xs sm:text-sm font-medium text-foreground/90 pt-1">
          {t({
            en: "Explore everything I've crafted, contributed, and accomplished.",
            km: "ស្វែងយល់ពីអ្វីគ្រប់យ៉ាងដែលខ្ញុំបានបង្កើត រួមចំណែក និងសម្រេចបាន។"
          })}
        </p>
      </section>

      {/* Bento Grid (Row 1 & Row 2) */}
      <section className="space-y-4 sm:space-y-5">

        {/* Row 1: Projects Showcase + About Me + Skills & Tools */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">

          {/* 1. Projects Showcase Card */}
          <div
            onClick={() => setActiveTab('projects')}
            className="md:col-span-5 border border-border/80 bg-card hover:bg-card-hover overflow-hidden rounded-3xl p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-[1fr_1.15fr] gap-4 cursor-pointer group transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
          >
            {/* Left Info */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="bg-secondary text-foreground p-3 rounded-2xl w-fit group-hover:scale-105 transition-transform shadow-2xs">
                  <Folder className="w-5 h-5 stroke-[1.8]" />
                </div>
                <h2 className="text-sm sm:text-base font-bold text-foreground mt-4 mb-1 leading-snug">
                  {t({ en: 'Projects', km: 'គម្រោង' })}<br />{t({ en: 'Showcase', km: 'លេចធ្លោ' })}
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  {t({
                    en: 'A selection of real apps built to solve real problems.',
                    km: 'បណ្តុំកម្មវិធីពិតដែលបង្កើតឡើងដើម្បីដោះស្រាយបញ្ហាជាក់ស្តែង។'
                  })}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 text-xs font-bold text-primary group-hover:translate-x-1 transition-transform pt-4">
                <span>{t({ en: 'Explore Work', km: 'រុករកស្នាដៃ' })}</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            {/* Right Mockup Stack */}
            <div
              className="relative h-64 overflow-y-auto mask-fade-y my-auto pe-1 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border/60 hover:[&::-webkit-scrollbar-thumb]:bg-primary/50"
              onClick={(e) => e.stopPropagation()}
            >
              {projectMockups.map((m) => {
                const fullProj = projects.find((p) => p.id === m.id) || projects[0];
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelectedProject(fullProj)}
                    className="rounded-2xl overflow-hidden bg-muted border border-border/70 shadow-xs hover:border-primary/50 hover:shadow-md hover:scale-[1.02] transition-all duration-200 cursor-pointer aspect-[16/10] shrink-0 group/item relative"
                  >
                    <img
                      src={m.img}
                      alt={m.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = '/assets/projects/portfolio/1.webp'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity flex items-end p-2.5">
                      <span className="text-[11px] font-bold text-white tracking-wide">{m.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. About Me Card */}
          <div
            className="md:col-span-3 border border-border/80 bg-card hover:bg-card-hover overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between items-center text-center group transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 active:scale-[0.98] active:shadow-md select-none"
          >
            <div
              onClick={() => setActiveTab('about')}
              className="cursor-pointer rounded-2xl transition-all duration-200 ease-out active:scale-95 active:opacity-80"
            >
              <div className="bg-secondary text-foreground p-3 rounded-2xl w-fit mx-auto group-hover:scale-110 group-hover:-rotate-3 group-active:scale-90 group-active:rotate-6 transition-transform duration-300 ease-out shadow-2xs">
                <User className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-foreground mt-4 mb-1 transition-transform duration-300 group-hover:translate-y-[-2px] group-active:scale-95">
                {t({ en: 'About Me', km: 'អំពីខ្ញុំ' })}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t({ en: 'Who I am and what I do.', km: 'ខ្ញុំជានរណា និងអ្វីដែលខ្ញុំធ្វើ។' })}
              </p>
            </div>

            {/* Photo Deck */}
            <div
              className="relative w-36 h-48 my-2 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none"
              onMouseDown={handlePointerDown}
              onTouchStart={handlePointerDown}
            >
              {/* Back Card 3 */}
              <div
                className="absolute w-28 h-36 rounded-2xl bg-neutral-200 dark:bg-neutral-800 border-2 border-border/70 shadow-2xs overflow-hidden pointer-events-none transition-all duration-420 ease-out"
                style={{
                  transform: flyOutState
                    ? 'rotate(-9deg) translate(-6px, 1px) scale(1)'
                    : 'rotate(9deg) translate(4px, 2px) scale(0.90)',
                  opacity: flyOutState ? 0.75 : 0.45
                }}
              >
                <img src={nextPhoto2} alt="Deck 3" draggable="false" className="w-full h-full object-cover select-none pointer-events-none" />
              </div>

              {/* Back Card 2 */}
              <div
                className="absolute w-28 h-36 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border-2 border-border/80 shadow-xs overflow-hidden pointer-events-none transition-all duration-420 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                style={{
                  transform: flyOutState
                    ? 'rotate(0deg) translate(0px, 0px) scale(1.04)'
                    : 'rotate(-5deg) translate(-3px, 0px) scale(0.95)',
                  opacity: flyOutState ? 1 : 0.75
                }}
              >
                <img src={nextPhoto1} alt="Deck 2" draggable="false" className="w-full h-full object-cover select-none pointer-events-none" />
              </div>

              {/* Front Main Card */}
              <div
                className={`relative w-28 h-36 rounded-2xl overflow-hidden border-2 border-border/90 bg-muted shadow-xl select-none ${isDragging
                  ? 'transition-none shadow-2xl scale-[1.04]'
                  : flyOutState
                    ? 'transition-all duration-260 cubic-bezier(0.34, 1.56, 0.64, 1) opacity-100 shadow-2xl'
                    : 'transition-transform duration-300 cubic-bezier(0.34, 1.56, 0.64, 1)'
                  }`}
                style={{
                  transform: isDragging
                    ? `translate(${dragOffset.x * 0.8}px, ${dragOffset.y * 0.35}px) rotate(${dragOffset.x * 0.045}deg)`
                    : flyOutState
                      ? `translate(${flyOutState.x}px, ${flyOutState.y}px) rotate(${flyOutState.rot}deg) scale(0.85)`
                      : 'translate(0px, 0px) rotate(0deg) scale(1)'
                }}
              >
                <img
                  src={currentPhoto}
                  alt={`LEAT Sokhorn ${photoIndex + 1}`}
                  draggable="false"
                  className="w-full h-full object-cover select-none pointer-events-none"
                  onError={(e) => { e.target.src = '/assets/images/profile.webp'; }}
                />
              </div>

              {/* Hint */}
              <div className="absolute -bottom-1 inset-x-0 flex items-center justify-center gap-1 text-[10px] font-mono text-muted-foreground bg-secondary/85 py-0.5 px-2.5 rounded-full mx-auto w-fit border border-border/40 pointer-events-none shadow-2xs">
                <span className="font-semibold text-primary">{photoIndex + 1}/{khornPhotos.length}</span>
                <span>•</span>
                <span>{t({ en: 'Click or drag', km: 'ចុច ឬអូស' })}</span>
              </div>
            </div>
          </div>

          {/* 3. Skills & Tools Card */}
          <div
            onClick={() => setActiveTab('about')}
            className="md:col-span-4 border border-border/80 bg-card hover:bg-card-hover overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between items-center text-center cursor-pointer group transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
          >
            <div>
              <div className="bg-secondary text-foreground p-3 rounded-2xl w-fit mx-auto group-hover:scale-105 transition-transform shadow-2xs">
                <Code2 className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-foreground mt-4 mb-1">
                {t({ en: 'Skills & Tools', km: 'ជំនាញ & ឧបករណ៍' })}
              </h2>
              <p className="text-xs text-muted-foreground max-w-[240px]">
                {t({
                  en: 'Covering web, frontend, and backend technologies.',
                  km: 'គ្របដណ្តប់បច្ចេកវិទ្យាគេហទំព័រ frontend និង backend។'
                })}
              </p>
            </div>

            {/* Skill Marquee Rows */}
            <div className="w-full overflow-hidden mask-fade-x py-3 space-y-2.5">
              <div className="flex gap-2.5 animate-marquee-right-to-left w-max">
                {loopRow1.map((skill, idx) => (
                  <div
                    key={`sk1-${idx}`}
                    className="px-4 py-2 rounded-full text-xs font-semibold bg-secondary/85 text-foreground flex items-center gap-2 border border-border/50 shrink-0 shadow-2xs cursor-default"
                  >
                    <img
                      src={skill.logo || skill.icon}
                      alt={skill.name}
                      className="w-4 h-4 object-contain shrink-0"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <span>{skill.name}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2.5 animate-marquee-left-to-right w-max">
                {loopRow2.map((skill, idx) => (
                  <div
                    key={`sk2-${idx}`}
                    className="px-4 py-2 rounded-full text-xs font-semibold bg-secondary/85 text-foreground flex items-center gap-2 border border-border/50 shrink-0 shadow-2xs cursor-default"
                  >
                    <img
                      src={skill.logo || skill.icon}
                      alt={skill.name}
                      className="w-4 h-4 object-contain shrink-0"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <span>{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Row 2: Achievements + Career + Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">

          {/* 4. Achievements Card */}
          <div
            onClick={() => setActiveTab('achievements')}
            className="md:col-span-3 border border-border/80 bg-card hover:bg-card-hover overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between items-center text-center cursor-pointer group transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
          >
            <div>
              <div className="bg-secondary text-foreground p-3 rounded-2xl w-fit mx-auto group-hover:scale-105 transition-transform shadow-2xs">
                <Award className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-foreground mt-4 mb-1">
                {t({ en: 'Achievements', km: 'សមិទ្ធផល' })}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t({
                  en: 'Milestones from programs, projects, and communities.',
                  km: 'ដំណាក់កាលសំខាន់ៗពីកម្មវិធី គម្រោង និងសហគមន៍។'
                })}
              </p>
            </div>

            {/* Certificates Graphic */}
            <div className="relative w-48 h-32 my-1 flex items-end justify-center">
              <div className="absolute bottom-6 -rotate-12 -translate-x-7 w-22 h-15 rounded-md bg-white p-1 shadow-md border border-neutral-300 overflow-hidden group-hover:-translate-y-1 transition-transform">
                <img src="/assets/achievements/buildwithai.webp" alt="Cert 1" className="w-full h-full object-cover" />
              </div>
              <div className="absolute bottom-8 rotate-0 w-24 h-16 rounded-md bg-white p-1 shadow-md border border-neutral-300 overflow-hidden group-hover:-translate-y-2 transition-transform z-10">
                <img src="/assets/achievements/code2carrer.webp" alt="Cert 2" className="w-full h-full object-cover" />
              </div>
              <div className="absolute bottom-6 rotate-12 translate-x-7 w-22 h-15 rounded-md bg-white p-1 shadow-md border border-neutral-300 overflow-hidden group-hover:-translate-y-1 transition-transform">
                <img src="/assets/achievements/howtoenterthefreelanceworkplace.webp" alt="Cert 3" className="w-full h-full object-cover" />
              </div>

              {/* Folder Pocket */}
              <div className="relative z-20 w-36 h-18 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-500 rounded-2xl rounded-tr-3xl shadow-lg border border-amber-300/80 flex items-center justify-center">
                <div className="w-12 h-1.5 rounded-full bg-amber-600/40 mb-2"></div>
              </div>
            </div>
          </div>

          {/* 5. Career Card (Dynamic Company Logos Marquee) */}
          <div
            onClick={() => setActiveTab('career')}
            className="md:col-span-3 border border-border/80 bg-card hover:bg-card-hover overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between items-center text-center cursor-pointer group transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
          >
            <div>
              <div className="bg-secondary text-foreground p-3 rounded-2xl w-fit mx-auto group-hover:scale-105 transition-transform shadow-2xs">
                <Briefcase className="w-5 h-5 stroke-[1.8]" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-foreground mt-4 mb-1">
                {t({ en: 'Career', km: 'បទពិសោធន៍ការងារ' })}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t({
                  en: 'My professional journey and work experience.',
                  km: 'ដំណើរអាជីពវិជ្ជាជីវៈ និងបទពិសោធន៍ការងាររបស់ខ្ញុំ។'
                })}
              </p>
            </div>

            {/* Continuous Infinite Marquee of Dynamic Career Logos */}
            <div className="w-full overflow-hidden mask-fade-x py-3 my-2">
              <div className="flex gap-3 animate-career-marquee w-max">
                {loopCompanies.map((c, idx) => (
                  <div
                    key={idx}
                    className="w-13 h-13 rounded-2xl bg-white dark:bg-neutral-800 p-2.5 border border-border/80 shadow-xs flex items-center justify-center shrink-0 cursor-default"
                  >
                    <img
                      src={c.logo}
                      alt={c.name}
                      className="w-full h-full object-contain"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Testimonials Card */}
          <div
            onClick={() => setActiveTab('contact')}
            className="md:col-span-6 border border-border/80 bg-card hover:bg-card-hover overflow-hidden rounded-3xl p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-[1fr_1.35fr] gap-4 cursor-pointer group transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
          >
            {/* Left Info */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="bg-secondary text-foreground p-3 rounded-2xl w-fit group-hover:scale-105 transition-transform shadow-2xs">
                  <Quote className="w-5 h-5 stroke-[1.8]" />
                </div>
                <h2 className="text-sm sm:text-base font-bold text-foreground mt-4 mb-1">
                  {t({ en: 'Testimonials', km: 'ការវាយតម្លៃ & មតិ' })}
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  {t({
                    en: 'What clients and colleagues say about working with me.',
                    km: 'អ្វីដែលអតិថិជន និងសហការីនិយាយអំពីការធ្វើការជាមួយខ្ញុំ។'
                  })}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 text-xs font-bold text-primary group-hover:translate-x-1 transition-transform pt-4">
                <span>{t({ en: 'Connect on LinkedIn', km: 'ភ្ជាប់ទំនាក់ទំនងតាម LinkedIn' })}</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            {/* Right Scrolling Speech Cards */}
            <div className="relative h-64 overflow-hidden mask-fade-y my-auto">
              <div className="flex flex-col gap-2.5 animate-vertical-marquee-smooth">
                {loopTestimonials.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-secondary/50 hover:bg-secondary border border-border/60 text-start transition-all duration-200"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Quote className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="text-xs font-bold text-foreground truncate">{item.name}</span>
                      </div>
                      <span className="text-[10px] text-sky-500 font-semibold shrink-0 ps-1">LinkedIn</span>
                    </div>
                    <p className="text-[11px] text-foreground/80 line-clamp-3 leading-relaxed">
                      "{t(item.quote)}"
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1 truncate font-mono">
                      {t(item.role)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </section>

    </div>
  );
}