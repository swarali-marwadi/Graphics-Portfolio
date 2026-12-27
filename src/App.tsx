import { useRef, useState } from 'react';
import { Layers } from 'lucide-react';
import MeltOverlay, { type MeltOverlayHandle } from './components/MeltOverlay';
import { TiltedCard } from './components/TiltedCard';
import { MELT_TRANSITION_CONFIG } from './config/meltConfig';
import { CANVAS_ARTWORK } from './data/portfolio';
import { usePortfolioLoop } from './hooks/usePortfolioLoop';

const skeletonCardClass = 'rounded-[22px] border sm:rounded-[26px]';

const tiltConfig = {
  perspective: 800,
  rotateAmplitude: 8,
  scaleOnHover: 1.025,
};

export default function App() {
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
  });

  return (
    <div
      className="relative w-full"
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
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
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

        {/* Modular Asymmetric Rounded-Card Bento Skeleton */}
        <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
          {/* Upper staggered bento band matching reference proportions */}
          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
            {/* Left rail: narrow vertical anchor card + quiet open margin with subtle drafting line-art */}
            <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-2">
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} min-h-[200px] lg:h-[300px]`}
                {...tiltConfig}
              />

              {/* Low-contrast geometric margin line-art accent visible on desktop */}
              <div
                aria-hidden="true"
                className="relative hidden flex-1 overflow-hidden lg:flex lg:items-center lg:justify-center"
              >
                <svg
                  viewBox="0 0 180 320"
                  fill="none"
                  className="h-full max-h-[340px] w-full opacity-[0.18]"
                  style={{ color: 'var(--details-ink)' }}
                >
                  <path
                    d="M28 48 L48 48 M38 38 L38 58"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                  <rect
                    x="104"
                    y="72"
                    width="34"
                    height="34"
                    rx="8"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                  <circle
                    cx="54"
                    cy="154"
                    r="20"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeDasharray="4 5"
                  />
                  <path
                    d="M34 236 C68 208, 114 256, 146 218"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                  <path
                    d="M118 278 L138 278 M128 268 L128 288"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                  <circle cx="42" cy="276" r="3" fill="currentColor" />
                  <circle cx="140" cy="46" r="2.5" fill="currentColor" />
                </svg>
              </div>
            </div>

            {/* Center column: wide top card + large showcase card below */}
            <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-7">
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} min-h-[240px] lg:h-[300px]`}
                {...tiltConfig}
              />
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} min-h-[300px] lg:h-[400px]`}
                {...tiltConfig}
              />
            </div>

            {/* Right column: tall portrait card + compact card below */}
            <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-3">
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} min-h-[300px] lg:h-[430px]`}
                {...tiltConfig}
              />
              <TiltedCard
                aria-hidden={true}
                className={`${skeletonCardClass} min-h-[190px] lg:h-[270px]`}
                {...tiltConfig}
              />
            </div>
          </div>

          {/* Lower dual horizontal rounded-card band */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5 md:grid-cols-2">
            <TiltedCard
              aria-hidden={true}
              className={`${skeletonCardClass} min-h-[240px] lg:h-[300px]`}
              {...tiltConfig}
            />
            <TiltedCard
              aria-hidden={true}
              className={`${skeletonCardClass} min-h-[240px] lg:h-[300px]`}
              {...tiltConfig}
            />
          </div>
        </main>

        {/* Minimal quiet footer (no bottom-of-page loop) */}
        <footer
          className="mt-2 border-t"
          style={{ borderColor: 'var(--details-border)' }}
        >
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-6 text-xs uppercase tracking-[0.14em] sm:px-6 lg:px-8">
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
  );
}
