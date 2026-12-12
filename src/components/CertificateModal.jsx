import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  X,
  Award,
  Calendar,
  Building,
  CheckCircle2,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

export default function CertificateModal({ certificate, onClose }) {
  const { t } = useLanguage();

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

  if (!certificate) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl glass-panel shadow-2xl p-6 sm:p-8 animate-fade-in border border-border"
        style={{ backgroundColor: 'var(--popover)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 end-5 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-4 pb-6 border-b border-border">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-sm">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
              {certificate.badge}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {t(certificate.title)}
            </h2>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              {certificate.issuer}
            </p>
          </div>
        </div>

        <div className="py-6 space-y-5">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/50 border border-border text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4 text-sky-400" />
              <span>{t({ en: 'Issued On:', km: 'កាលបរិច្ឆេទចេញ៖' })}</span>
            </div>
            <span className="font-semibold text-foreground">{certificate.date}</span>
          </div>

          {certificate.skills && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                {t({ en: 'Skills & Competencies Verified', km: 'ជំនាញ & សមត្ថភាពដែលបានផ្ទៀងផ្ទាត់' })}
              </h4>
              <div className="flex flex-wrap gap-2">
                {certificate.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-secondary text-foreground border border-border"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15 flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
            <p className="text-xs text-foreground/80 leading-relaxed">
              {t({
                en: 'This credential is authentic and verified as part of LEAT Sokhorn professional development record.',
                km: 'វិញ្ញាបនបត្រនេះត្រូវបានផ្ទៀងផ្ទាត់ត្រឹមត្រូវជាផ្នែកមួយនៃកំណត់ត្រាអភិវឌ្ឍន៍វិជ្ជាជីវៈរបស់ LEAT Sokhorn។'
              })}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-border flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-secondary hover:bg-secondary/80 text-foreground transition-colors cursor-pointer"
          >
            {t({ en: 'Close', km: 'បិទ' })}
          </button>
        </div>
      </div>
    </div>
  );
}
