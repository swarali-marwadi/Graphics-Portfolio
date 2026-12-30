import { Masonry } from './Masonry';
import { STORIES_ITEMS } from '../data/storiesItems';

export function StoriesPage() {
  return (
    <div
      className="min-h-[100svh] w-full"
      style={{ backgroundColor: 'var(--details-bg)', color: 'var(--details-ink)' }}
    >
      {/* Seamless opaque header matching the Details Page */}
      <header
        className="sticky top-0 z-30"
        style={{
          backgroundColor: 'var(--details-bg)',
          borderBottom: 'none',
          boxShadow: 'none',
        }}
      >
        <div
          className="mx-auto flex h-16 max-w-[1440px] items-center justify-start"
          style={{ paddingInline: 'var(--grid-gap)' }}
        >
          <span
            className="font-tall-label select-none whitespace-nowrap leading-none"
            style={{
              fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)',
              color: '#6E1619',
            }}
          >
            SWARALI
          </span>
        </div>
      </header>

      {/* Natural-scroll Masonry gallery */}
      <main
        className="mx-auto w-full max-w-[1440px]"
        style={{ padding: 'var(--grid-gap)' }}
      >
        <h1
          className="font-tall-label mb-8 select-none text-center leading-none sm:mb-10"
          style={{
            fontSize: 'clamp(3.75rem, 9vw, 7.5rem)',
            color: '#6E1619',
          }}
        >
          STORIES
        </h1>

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
