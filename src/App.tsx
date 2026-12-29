import { useCallback, useEffect, useRef, useState } from 'react';
import { Layers } from 'lucide-react';
import MeltOverlay, { type MeltOverlayHandle } from './components/MeltOverlay';
import { StoriesPage } from './components/StoriesPage';
import { TiltedCard } from './components/TiltedCard';
import { MELT_TRANSITION_CONFIG } from './config/meltConfig';
import { CANVAS_ARTWORK } from './data/portfolio';
import { usePortfolioLoop } from './hooks/usePortfolioLoop';

type AppRoute = 'home' | 'stories';

const getRouteFromLocation = (): AppRoute => {
  if (typeof window === 'undefined') return 'home';
  return window.location.pathname.startsWith('/stories') ? 'stories' : 'home';
};

const skeletonCardClass = 'rounded-[22px] border sm:rounded-[26px]';

const cardLabelWrapClass = 'p-5 sm:p-6 lg:p-7';

const cardLabelClass =
  'font-tall-label pointer-events-none select-none whitespace-nowrap';

const cardLabelStyle = {
  fontSize: 'clamp(2.35rem, 4.4vw, 4rem)',
  color: 'var(--details-ink)',
};

const tiltConfig = {
  perspective: 800,
  rotateAmplitude: 7,
  scaleOnHover: 1.025,
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getRouteFromLocation);
  const [canvasReady, setCanvasReady] = useState(false);

  const meltRef = useRef<MeltOverlayHandle | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLDivElement | null>(null);
  const topPullBarRef = useRef<HTMLDivElement | null>(null);

  const { stage, reducedMotion, showOverlay } = usePortfolioLoop({
    meltRef,
    overlayRef,
    heroTitleRef,
    topPullBarRef,
    config: MELT_TRANSITION_CONFIG,
    paused: route === 'stories',
    initialStage: route === 'stories' ? 'open' : 'covered',
  });

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((path: '/' | '/stories') => {
    const nextRoute: AppRoute = path === '/stories' ? 'stories' : 'home';
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      {route === 'stories' && <StoriesPage onBack={() => navigateTo('/')} />}

      <div
        className={route === 'stories' ? 'hidden' : 'relative w-full'}
        style={{ backgroundColor: 'var(--details-bg)', color: 'var(--details-ink)' }}
      >
      {/* Subtle 2px top edge indicator responding to upward pull intent while resting at scrollY <= 2 */}
      <div
        ref={topPullBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left opacity-0 transition-[transform,opacity] duration-150 ease-out"
        style={{ backgroundColor: 'var(--details-ink)', transform: 'scaleX(0)' }}
      />

      {/* Layer 2 (overlay, 100svh fixed): Unified melt dissolve + additive interactive water ripples */}
      <div
        ref={overlayRef}
        aria-hidden={stage === 'open'}
        role="region"
        aria-label="Full-bleed interactive canvas artwork"
        className={`fixed inset-0 z-40 h-[100svh] w-full overflow-hidden ${
          stage === 'open' ? 'pointer-events-none' : ''
        }`}
      >
        {/* Static fallback rendered only before WebGL upload or under prefers-reduced-motion */}
        {(!canvasReady || reducedMotion) && (
          <img
            src={CANVAS_ARTWORK.src}
            alt={CANVAS_ARTWORK.alt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {!reducedMotion && (
          <MeltOverlay
            ref={meltRef}
            src={CANVAS_ARTWORK.src}
            mode={MELT_TRANSITION_CONFIG.mode}
            scale={MELT_TRANSITION_CONFIG.scale}
            intensity={MELT_TRANSITION_CONFIG.intensity}
            aberration={MELT_TRANSITION_CONFIG.aberration}
            drift={MELT_TRANSITION_CONFIG.drift}
            rippleEnabled={stage !== 'open'}
            rippleBrushSize={MELT_TRANSITION_CONFIG.rippleBrushSize}
            rippleStrength={MELT_TRANSITION_CONFIG.rippleStrength}
            rippleSwirl={MELT_TRANSITION_CONFIG.rippleSwirl}
            rippleRings={MELT_TRANSITION_CONFIG.rippleRings}
            rippleSpread={MELT_TRANSITION_CONFIG.rippleSpread}
            rippleFade={MELT_TRANSITION_CONFIG.rippleFade}
            rippleSpacing={MELT_TRANSITION_CONFIG.rippleSpacing}
            rippleClickStrength={MELT_TRANSITION_CONFIG.rippleClickStrength}
            rippleDispersion={MELT_TRANSITION_CONFIG.rippleDispersion}
            rippleGlint={MELT_TRANSITION_CONFIG.rippleGlint}
            rippleTint={MELT_TRANSITION_CONFIG.rippleTint}
            rippleTintAmount={MELT_TRANSITION_CONFIG.rippleTintAmount}
            rippleHighlightColor={MELT_TRANSITION_CONFIG.rippleHighlightColor}
            rippleQuality={MELT_TRANSITION_CONFIG.rippleQuality}
            onReady={() => setCanvasReady(true)}
            className="relative z-10 h-full w-full"
          />
        )}

        {/* Editorial Display Hero Title Overlay (pointer-events: none so canvas ripples remain unobstructed) */}
        <div
          ref={heroTitleRef}
          aria-hidden={stage === 'open'}
          className="pointer-events-none absolute inset-0 z-20 flex select-none flex-col items-center justify-center px-4 text-center will-change-[opacity,transform] sm:px-8"
        >
          {/* Soft edgeless warm ambient vignette for strong contrast across bright gold mosaic highlights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 48% at 50% 50%, rgba(20, 12, 3, 0.56) 0%, rgba(20, 12, 3, 0.24) 50%, transparent 78%)',
            }}
          />

          <div className="relative flex w-full max-w-[94vw] flex-col items-center">
            <h2
              className="font-display-hero"
              style={{
                fontSize: 'clamp(1.75rem, 6.4vw, 5.75rem)',
                lineHeight: 1.3,
                letterSpacing: '0.01em',
                color: '#fcfaf2',
                textShadow:
                  '0 2px 12px rgba(18, 10, 2, 0.62), 0 12px 38px rgba(18, 10, 2, 0.48)',
              }}
            >
              <span className="block">Hello,</span>
              <span className="block">I'm Swarali</span>
            </h2>

            <p
              className="font-body mt-5 text-[11px] font-medium uppercase tracking-[0.26em] sm:mt-7 sm:text-xs"
              style={{
                color: 'rgba(252, 250, 242, 0.94)',
                textShadow: '0 1px 10px rgba(18, 10, 2, 0.72)',
              }}
            >
              Graphic Design · Zurich &amp; Vienna
            </p>
          </div>
        </div>
      </div>

      {/* Layer 1 (underneath): Stripped-down Pineapple & Crimson rounded-card skeleton in normal document flow */}
      <div
        id="portfolio-layer"
        className="relative z-10 min-h-[100svh] w-full"
        style={{ backgroundColor: 'var(--details-bg)', color: 'var(--details-ink)' }}
      >
        {/* Minimal manual Canvas / Reflection toggle header */}
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--details-bg) 88%, transparent)',
            borderColor: 'var(--details-border)',
          }}
        >
          <div
            className="mx-auto flex h-16 max-w-[1440px] items-center justify-between"
            style={{ paddingInline: 'var(--grid-gap)' }}
          >
            <button
              type="button"
              onClick={showOverlay}
              className="font-display cursor-pointer whitespace-nowrap text-sm font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-75"
              style={{ color: 'var(--details-ink)' }}
            >
              Swarali
            </button>

            <button
              type="button"
              onClick={showOverlay}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors hover:bg-[var(--details-card-bg)]"
              style={{
                borderColor: 'var(--details-border-strong)',
                color: 'var(--details-ink)',
              }}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Reflection
            </button>
          </div>
        </header>

        {/* 12-column x 4-row uniform-gap bento mosaic reproducing Title.png */}
        <main
          className="mx-auto w-full max-w-[1440px]"
          style={{ padding: 'var(--grid-gap)' }}
        >
          <div className="bento-mosaic" aria-label="Portfolio bento layout">
            {/* 1. Left tall card: col 1 / span 4, row 1 / span 2 */}
            <button
              type="button"
              onClick={() => navigateTo('/stories')}
              aria-label="Open Stories gallery"
              className="bento-slot-1 block h-full w-full cursor-pointer rounded-[22px] text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--details-ink)] sm:rounded-[26px]"
            >
              <TiltedCard
                className={`${skeletonCardClass} ${cardLabelWrapClass} flex h-full w-full items-end justify-start`}
                {...tiltConfig}
              >
                <span className={cardLabelClass} style={cardLabelStyle}>
                  Stories
                </span>
              </TiltedCard>
            </button>

            {/* 2. Top-center wide card: col 5 / span 5, row 1 / span 1 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-2 flex items-start justify-start`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                Instagram Posts
              </span>
            </TiltedCard>

            {/* 3. Top-right square-ish card: col 10 / span 3, row 1 / span 1 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-3 flex items-end justify-end`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                Posters
              </span>
            </TiltedCard>

            {/* 4. Mid-left small card: col 5 / span 3, row 2 / span 1 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-4 flex items-start justify-end`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                Stickers
              </span>
            </TiltedCard>

            {/* 5. Mid-right wide card: col 8 / span 5, row 2 / span 1 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-5 flex items-end justify-end`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                Brand Design
              </span>
            </TiltedCard>

            {/* 6. Lower-left landscape card: col 1 / span 6, row 3 / span 1 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-6 flex items-end justify-end`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                Presentations
              </span>
            </TiltedCard>

            {/* 7. Lower-right tall card: col 7 / span 3, row 3 / span 2 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-7 flex items-end justify-center`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                T-Shirts
              </span>
            </TiltedCard>

            {/* 8. Bottom-left wide card: col 1 / span 6, row 4 / span 1 */}
            <TiltedCard
              className={`${skeletonCardClass} ${cardLabelWrapClass} bento-slot-8 flex items-start justify-start`}
              {...tiltConfig}
            >
              <span className={cardLabelClass} style={cardLabelStyle}>
                Tickets
              </span>
            </TiltedCard>

            {/* 9. Bottom-right stacked pair: left intentionally blank/empty */}
            <div className="bento-slot-9">
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} h-full min-h-[160px] lg:min-h-0`}
                {...tiltConfig}
              />
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} h-full min-h-[160px] lg:min-h-0`}
                {...tiltConfig}
              />
            </div>
          </div>
        </main>

        {/* Minimal quiet footer (no bottom-of-page loop) */}
        <footer
          className="border-t"
          style={{ borderColor: 'var(--details-border)' }}
        >
          <div
            className="mx-auto flex max-w-[1440px] items-center justify-between py-6 text-xs uppercase tracking-[0.14em]"
            style={{ paddingInline: 'var(--grid-gap)' }}
          >
            <span style={{ color: 'var(--details-ink-muted)' }}>Swarali</span>
            <button
              type="button"
              onClick={showOverlay}
              className="cursor-pointer font-medium transition-opacity hover:opacity-70"
              style={{ color: 'var(--details-ink)' }}
            >
              Canvas
            </button>
          </div>
        </footer>
      </div>
      </div>
    </>
  );
}
