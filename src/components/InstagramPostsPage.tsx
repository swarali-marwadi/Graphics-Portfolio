import { useMemo, useState } from 'react';
import {
  Bookmark,
  Clapperboard,
  Copy,
  Grid3x3,
  Heart,
  LayoutGrid,
  MessageCircle,
  Send,
} from 'lucide-react';
import { INSTAGRAM_POSTS, INSTAGRAM_PROFILE } from '../data/instagramPosts';
import { InstagramPostModal } from './InstagramPostModal';

export function InstagramPostsPage() {
  const [activePostIndex, setActivePostIndex] = useState<number | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);

  const visiblePosts = useMemo(
    () => INSTAGRAM_POSTS.filter((p) => p.tab === 'posts'),
    []
  );

  return (
    <div
      className="min-h-[100svh] w-full"
      style={{ backgroundColor: 'var(--details-bg)', color: 'var(--details-ink)' }}
    >
      {/* Seamless opaque header matching the Details Page and /stories */}
      <header
        className="sticky top-0 z-30"
        style={{
          backgroundColor: 'var(--details-bg)',
          borderBottom: 'none',
          boxShadow: 'none',
        }}
      >
        <div
          className="mx-auto flex h-16 max-w-[1440px] items-center justify-between"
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

          <button
            type="button"
            onClick={() => setQuickNoteOpen((v) => !v)}
            title="Share / Messages preview"
            aria-label="Share or Messages preview"
            className="cursor-pointer p-1.5 transition-opacity hover:opacity-70"
            style={{ color: '#6E1619' }}
          >
            <Send className="h-[19px] w-[19px]" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Split Desktop Layout: sticky left profile sidebar | scrollable 3-col grid | right micro-rail */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row">
        {/* Left Profile Sidebar — Instagram wordmark directly above the avatar */}
        <aside
          aria-label="Profile sidebar"
          className="w-full shrink-0 border-b px-5 pb-8 pt-6 sm:px-8 lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)] lg:w-[292px] lg:overflow-y-auto lg:border-b-0 lg:px-8 lg:pb-8 lg:pt-[var(--grid-top-gap)] xl:w-[312px]"
          style={{
            backgroundColor: 'var(--details-bg)',
            borderColor: 'var(--details-border)',
            scrollbarWidth: 'none',
          }}
        >
          {/* Seamless Instagram wordmark centered above avatar */}
          <div className="mb-7 flex items-center justify-center">
            <div
              className="relative aspect-[4/1] h-[34px] select-none overflow-hidden sm:h-[36px]"
              aria-label={INSTAGRAM_PROFILE.brandWordmark}
              role="img"
            >
              <img
                src="/assets/aistudio/image_2c2a0f2f.png"
                alt={INSTAGRAM_PROFILE.brandWordmark}
                draggable={false}
                className="pointer-events-none absolute max-w-none grayscale contrast-[1.45] brightness-[1.06] mix-blend-multiply"
                style={{
                  width: '133.036%',
                  height: '532.143%',
                  left: '-16.964%',
                  top: '-226.19%',
                }}
              />
            </div>
          </div>

          {/* Avatar with crisp crimson-accented ring */}
          <div className="flex items-center justify-center">
            <div
              className="rounded-full p-[2.5px]"
              style={{
                background: 'linear-gradient(135deg, #6E1619 0%, #B8421B 55%, #E0A626 100%)',
              }}
            >
              <div
                className="rounded-full p-[2.5px]"
                style={{ backgroundColor: 'var(--details-bg)' }}
              >
                <img
                  src={INSTAGRAM_PROFILE.avatar}
                  alt={INSTAGRAM_PROFILE.avatarAlt}
                  referrerPolicy="no-referrer"
                  className="h-[78px] w-[78px] rounded-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 3-column stats row */}
          <div className="mt-6 grid grid-cols-3 gap-2 text-center">
            <div>
              <p
                className="tabular-nums text-[15px] font-semibold leading-tight"
                style={{ color: '#6E1619' }}
              >
                {INSTAGRAM_PROFILE.postsStat}
              </p>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--details-ink-muted)' }}>
                posts
              </p>
            </div>
            <div>
              <p
                className="tabular-nums text-[15px] font-semibold leading-tight"
                style={{ color: '#6E1619' }}
              >
                {INSTAGRAM_PROFILE.followersStat}
              </p>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--details-ink-muted)' }}>
                followers
              </p>
            </div>
            <div>
              <p
                className="tabular-nums text-[15px] font-semibold leading-tight"
                style={{ color: '#6E1619' }}
              >
                {INSTAGRAM_PROFILE.followingStat}
              </p>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--details-ink-muted)' }}>
                following
              </p>
            </div>
          </div>

          {/* Full-width primary action button */}
          <button
            type="button"
            onClick={() => setIsFollowing((prev) => !prev)}
            className="mt-5 w-full cursor-pointer rounded-[6px] py-2 text-[13px] font-semibold transition-opacity hover:opacity-90"
            style={
              isFollowing
                ? {
                    backgroundColor: 'var(--details-card-bg)',
                    color: '#6E1619',
                    border: '1px solid var(--details-border-strong)',
                  }
                : {
                    backgroundColor: '#6E1619',
                    color: '#FCF3DC',
                    border: '1px solid #6E1619',
                  }
            }
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>

          {/* Name & handle */}
          <div className="mt-6 space-y-1 text-left">
            <h1 className="text-[13.5px] font-semibold leading-snug" style={{ color: '#6E1619' }}>
              {INSTAGRAM_PROFILE.displayName}
            </h1>
            <p className="text-[12px] font-medium" style={{ color: 'var(--details-ink-muted)' }}>
              @{INSTAGRAM_PROFILE.handle}
            </p>
          </div>
        </aside>

        {/* Main Scrollable 3-Column Post Grid (flush edge-to-edge, zero gaps, 3:4 portrait tiles) */}
        <main
          className="min-w-0 flex-1 px-0 pb-0"
          style={{ paddingTop: 'var(--grid-top-gap)' }}
        >
          <section
            aria-label="Posts gallery grid"
            className="grid grid-cols-3 gap-0"
            style={{ columnGap: 0, rowGap: 0 }}
          >
            {visiblePosts.map((post, idx) => {
              const isCarousel = post.slides.length > 1;
              const thumbSrc = post.gridThumb ?? post.slides[0]?.src;
              const isLastCol = idx % 3 === 2;
              const totalRows = Math.ceil(visiblePosts.length / 3);
              const rowIndex = Math.floor(idx / 3);
              const isLastRow = rowIndex === totalRows - 1;

              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActivePostIndex(idx)}
                  aria-label={`Open ${post.shortLabel}`}
                  className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6E1619]"
                  style={{ backgroundColor: 'var(--details-card-bg)' }}
                >
                  <div className="relative aspect-[3/4] h-full w-full overflow-hidden">
                    {post.panoramicSlice ? (
                      <div
                        className="absolute inset-y-0 h-full w-[300%] max-w-none transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                        style={{
                          left: `-${post.panoramicSlice.colIndex * 100}%`,
                        }}
                      >
                        <img
                          src={post.panoramicSlice.bannerSrc}
                          alt={post.shortLabel}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <img
                        src={thumbSrc}
                        alt={post.shortLabel}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    )}
                  </div>

                  {/* Non-edge 1px hairline overlay partition (avoids double borders & keeps gap: 0) */}
                  {(!isLastCol || !isLastRow) && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{
                        borderRight: isLastCol
                          ? 'none'
                          : '1px solid var(--grid-divider-color)',
                        borderBottom: isLastRow
                          ? 'none'
                          : '1px solid var(--grid-divider-color)',
                      }}
                    />
                  )}

                  {/* Top-right subtle multi-slide carousel badge */}
                  {isCarousel && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-3 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
                    >
                      <Copy className="h-4 w-4 rotate-180" />
                    </span>
                  )}

                  {/* Subtle hover engagement scrim */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-5 bg-black/38 opacity-0 transition-opacity duration-150 group-hover:opacity-100 motion-reduce:transition-none">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
                      {post.likesCount}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                      <MessageCircle className="h-4 w-4 fill-white" aria-hidden="true" />
                      {post.comments?.length ?? 0}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Quiet themed footer */}
          <footer
            className="mt-10 border-t px-4 py-6 text-center text-[11px] sm:px-6"
            style={{
              borderColor: 'var(--details-border)',
              color: 'var(--details-ink-muted)',
            }}
          >
            <p>
              @{INSTAGRAM_PROFILE.handle} · Placeholder editorial feed — swap artwork anytime in{' '}
              <span className="font-medium" style={{ color: '#6E1619' }}>
                src/data/instagramPosts.ts
              </span>
            </p>
          </footer>
        </main>

        {/* Far-right vertical micro-rail (static decorative icons) */}
        <aside
          aria-hidden="true"
          className="hidden w-[68px] shrink-0 flex-col items-center justify-center py-8 lg:sticky lg:top-16 lg:flex lg:h-[calc(100svh-4rem)]"
        >
          <div className="flex flex-col items-center gap-6">
            <span className="p-1.5" style={{ color: '#6E1619' }}>
              <Grid3x3 className="h-[19px] w-[19px]" />
            </span>
            <span className="p-1.5" style={{ color: 'rgba(110, 22, 25, 0.34)' }}>
              <LayoutGrid className="h-[19px] w-[19px]" />
            </span>
            <span className="p-1.5" style={{ color: 'rgba(110, 22, 25, 0.34)' }}>
              <Clapperboard className="h-[19px] w-[19px]" />
            </span>
            <span className="p-1.5" style={{ color: 'rgba(110, 22, 25, 0.34)' }}>
              <Bookmark className="h-[19px] w-[19px]" />
            </span>
          </div>
        </aside>
      </div>

      {/* Subtle transient showcase popover for Share icon */}
      {quickNoteOpen && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 w-[260px] rounded-xl border border-[#e5e5e5] bg-white p-4 text-xs text-[#4a4a4a] shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-[#111111]">Portfolio Showcase</p>
              <p className="mt-1 leading-relaxed text-[#737373]">
                Click any tile to browse carousel slides, captions, and keyboard navigation inside
                the detail lightbox.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuickNoteOpen(false)}
              className="cursor-pointer text-[11px] font-medium text-[#6E1619] hover:underline"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Existing split post-detail carousel lightbox modal (crisp light theme intact) */}
      {activePostIndex !== null && (
        <InstagramPostModal
          posts={visiblePosts}
          activeIndex={activePostIndex}
          profile={INSTAGRAM_PROFILE}
          onClose={() => setActivePostIndex(null)}
          onChangePost={(nextIdx) => setActivePostIndex(nextIdx)}
        />
      )}
    </div>
  );
}
