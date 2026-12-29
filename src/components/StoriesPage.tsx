import { ArrowLeft } from 'lucide-react';
import { Masonry } from './Masonry';
import { STORIES_ITEMS } from '../data/storiesItems';

interface StoriesPageProps {
  onBack: () => void;
}

export function StoriesPage({ onBack }: StoriesPageProps) {
  return (
    <div
      className="min-h-[100svh] w-full"
      style={{ backgroundColor: 'var(--details-bg)', color: 'var(--details-ink)' }}
    >
      {/* Compact sticky gallery header matching the Pineapple & Crimson palette */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--details-bg) 90%, transparent)',
          borderColor: 'var(--details-border)',
        }}
      >
        <div
          className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 py-3.5"
          style={{ paddingInline: 'var(--grid-gap)' }}
        >
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors hover:bg-[var(--details-card-bg)]"
            style={{
              borderColor: 'var(--details-border-strong)',
              color: 'var(--details-ink)',
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Details
          </button>

          <h1
            className="font-tall-label select-none"
            style={{
              fontSize: 'clamp(2rem, 3.2vw, 2.75rem)',
              color: 'var(--details-ink)',
            }}
          >
            Stories
          </h1>
        </div>
      </header>

      {/* Natural-scroll Masonry gallery */}
      <main
        className="mx-auto w-full max-w-[1440px]"
        style={{ padding: 'var(--grid-gap)' }}
      >
        <p
          className="font-body mb-6 max-w-[54ch] text-sm leading-relaxed"
          style={{ color: 'var(--details-ink-muted)' }}
        >
          Placeholder archive — drag tiles to reorder or click any frame to inspect full size.
          Use arrow keys to step through and Escape to close.
        </p>

        <Masonry
          items={STORIES_ITEMS}
          columnWidth={240}
          gap={12}
          radius={12}
          animateFrom="bottom"
          hoverEffect="zoom"
          captions="hover"
          lightbox
          draggable
        />
      </main>
    </div>
  );
}
