import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  X,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Layers,
  Code2,
  Calendar,
  Building
} from 'lucide-react';
import { GitHubIcon } from './Icons';

export default function ProjectModal({ project, onClose }) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  if (!project) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl glass-panel shadow-2xl p-6 sm:p-8 animate-fade-in border border-border"
        style={{ backgroundColor: 'var(--popover)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 end-5 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Section */}
        <div className="space-y-3 pb-6 border-b border-border">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t(project.badge)}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            {t(project.title)}
          </h2>
          <p className="text-base text-muted-foreground font-medium">
            {t(project.subtitle)}
          </p>
        </div>

        {/* Visual Banner */}
        <div
          className="my-6 rounded-2xl p-8 sm:p-12 text-white relative overflow-hidden flex flex-col justify-end min-h-[180px] shadow-inner"
          style={{ background: project.imageBg }}
        >
          <div className="absolute top-4 end-4 opacity-15">
            <Code2 className="w-28 h-28" />
          </div>
          <div className="relative z-10 space-y-2">
            <span className="text-xs uppercase font-mono tracking-widest text-white/70">
              Case Study & Architecture
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              {t(project.title)}
            </h3>
          </div>
        </div>

        {/* Project Description */}
        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
              {t({ en: 'Overview', km: 'ទិដ្ឋភាពទូទៅ' })}
            </h4>
            <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
              {t(project.description)}
            </p>
          </div>

          {/* Key Engineering Highlights */}
          {project.highlights && (
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                {t({ en: 'Key Engineering Highlights', km: 'ចំណុចលេចធ្លោនៃគម្រោង' })}
              </h4>
              <ul className="space-y-2.5">
                {(project.highlights[lang] || project.highlights.en || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-foreground/80">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tech Stack Chips */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
              {t({ en: 'Technologies & Tools', km: 'បច្ចេកវិទ្យា & ឧបករណ៍' })}
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl text-xs font-mono font-medium bg-secondary text-foreground border border-border"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Action Links */}
          <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-border">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition-all shadow-sm glow-on-hover"
              >
                <span>{t({ en: 'Visit Live Site', km: 'មើលគេហទំព័រផ្ទាល់' })}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-secondary text-foreground hover:bg-secondary/80 active:scale-95 transition-all border border-border"
              >
                <GitHubIcon className="w-4 h-4" />
                <span>{t({ en: 'Source Code', km: 'កូដប្រភព' })}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
