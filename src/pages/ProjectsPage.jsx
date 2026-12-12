import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { portfolioData } from '../data/portfolioData';
import {
  ExternalLink,
  ArrowUpRight
} from 'lucide-react';
import { GitHubIcon } from '../components/Icons';

export default function ProjectsPage({ setSelectedProject }) {
  const { t } = useLanguage();
  const { projects } = portfolioData;

  const getImageSrc = (id) => {
    switch (id) {
      case 'holme-engineering': return '/assets/projects/holme/1.webp';
      case 'cureway': return '/assets/projects/cureway/1.webp';
      case 'devaura': return '/assets/projects/devaura/1.webp';
      case 'portfolio': return '/assets/projects/portfolio/1.webp';
      case 'select-ai': return '/assets/projects/selectai/1.webp';
      case 'nexus-social': return '/assets/projects/nexus.webp';
      case 'multiverse-atlas': return '/assets/projects/multiverse.webp';
      default: return '/assets/projects/portfolio/1.webp';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Page Header */}
      <section className="space-y-2 pb-4 border-b border-border">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          {t({ en: 'Featured Projects', km: 'គម្រោងលេចធ្លោ' })}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t({
            en: 'A curated selection of projects I have worked on, showcasing my skills in web development.',
            km: 'បណ្តុំគម្រោងដែលខ្ញុំបានបង្កើតឡើង ដែលបង្ហាញពីជំនាញក្នុងការអភិវឌ្ឍគេហទំព័រ។'
          })}
        </p>
      </section>

      {/* Projects Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {projects.map((project) => (
          <div
            key={project.id}
            onClick={() => setSelectedProject(project)}
            className="border border-border bg-card hover:bg-card-hover rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group transition-all duration-300 hover:scale-[1.01]"
          >
            {/* Visual Header Image Banner */}
            <div className="h-44 sm:h-52 relative overflow-hidden bg-muted">
              <img
                src={getImageSrc(project.id)}
                alt={t(project.title)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-black/50 backdrop-blur-md border border-white/20">
                    {project.category.toUpperCase()}
                  </span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white font-medium">
                    {t(project.badge).split('·')[0]}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-primary-foreground transition-colors">
                    {t(project.title)}
                  </h3>
                  <p className="text-xs text-white/80 line-clamp-1">
                    {t(project.subtitle)}
                  </p>
                </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-foreground/80 line-clamp-2 leading-relaxed">
                {t(project.description)}
              </p>

              <div className="space-y-3 pt-3 border-t border-border">
                {/* Tech Stack Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-secondary text-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
                    <span>{t({ en: 'Show details', km: 'បង្ហាញព័ត៌មានលម្អិត' })}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>

                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        title="GitHub Repository"
                        aria-label="GitHub Repository"
                      >
                        <GitHubIcon className="w-4 h-4" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-secondary text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                        title="Live Demo"
                        aria-label="Live Demo"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}