import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolio';
import { MediaFrame } from './MediaFrame';

interface PortfolioLightboxProps {
  project: PortfolioProject | null;
  totalProjects: number;
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PortfolioLightbox({
  project,
  totalProjects,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: PortfolioLightboxProps) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onPrev();
      } else if (event.key === 'ArrowRight') {
        onNext();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onPrev, onNext]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
      style={{ backgroundColor: 'rgba(17, 17, 16, 0.78)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="relative max-h-[90svh] w-full max-w-5xl overflow-y-auto rounded-[var(--radius-card)] border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-rule)',
          color: 'var(--color-ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar inside lightbox */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b px-6 py-4"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-rule)',
          }}
        >
          <div
            className="flex items-center gap-2 text-xs tabular-nums"
            style={{ color: 'var(--color-muted)' }}
          >
            <span>
              {project.index} / {String(totalProjects).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.discipline}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label={`Previous project (${currentIndex === 0 ? totalProjects : currentIndex})`}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border transition-colors hover:bg-black/5"
              style={{ borderColor: 'var(--color-rule)', color: 'var(--color-ink)' }}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next project"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border transition-colors hover:bg-black/5"
              style={{ borderColor: 'var(--color-rule)', color: 'var(--color-ink)' }}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project viewer"
              className="ml-1 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border transition-colors hover:bg-black/5"
              style={{ borderColor: 'var(--color-rule)', color: 'var(--color-ink)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Media + case study narrative */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <MediaFrame
              src={project.image}
              alt={project.imageAlt}
              title={project.title}
              className="aspect-[4/3] w-full rounded-[var(--radius-media)] border"
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <div>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                {project.client} · {project.location}
              </p>
              <h2
                id="lightbox-project-title"
                className="font-display text-balance mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
                style={{ color: 'var(--color-ink)' }}
              >
                {project.title}
              </h2>
            </div>

            <p className="text-[15px] leading-relaxed" style={{ color: 'var(--color-ink-secondary)' }}>
              {project.overview}
            </p>

            <dl className="border-t text-sm" style={{ borderColor: 'var(--color-rule)' }}>
              <div className="flex justify-between gap-4 border-b py-3" style={{ borderColor: 'var(--color-rule)' }}>
                <dt style={{ color: 'var(--color-muted)' }}>Format</dt>
                <dd className="text-right font-medium" style={{ color: 'var(--color-ink)' }}>
                  {project.specifications}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b py-3" style={{ borderColor: 'var(--color-rule)' }}>
                <dt style={{ color: 'var(--color-muted)' }}>Typography</dt>
                <dd className="text-right font-medium" style={{ color: 'var(--color-ink)' }}>
                  {project.typefaces}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b py-3" style={{ borderColor: 'var(--color-rule)' }}>
                <dt style={{ color: 'var(--color-muted)' }}>Stock & Ink</dt>
                <dd className="text-right font-medium" style={{ color: 'var(--color-ink)' }}>
                  {project.paperOrMedium}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b py-3" style={{ borderColor: 'var(--color-rule)' }}>
                <dt style={{ color: 'var(--color-muted)' }}>Deliverables</dt>
                <dd className="text-right font-medium" style={{ color: 'var(--color-ink)' }}>
                  {project.deliverables.join(' · ')}
                </dd>
              </div>
            </dl>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              Outcome: <span style={{ color: 'var(--color-ink)' }}>{project.outcome}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
