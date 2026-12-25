import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Layers,
} from 'lucide-react';
import { Header } from './components/Header';
import { InquiryModal } from './components/InquiryModal';
import { MediaFrame } from './components/MediaFrame';
import { PortfolioLightbox } from './components/PortfolioLightbox';
import RippleDistortion, { type RippleDistortionHandle } from './components/RippleDistortion';
import { RIPPLE_TRANSITION_CONFIG } from './config/rippleConfig';
import { usePortfolioLoop } from './hooks/usePortfolioLoop';
import {
  ARCHIVE_ENTRIES,
  CAPABILITIES,
  HERO_ARTWORK,
  PORTFOLIO_PROJECTS,
  RECOGNITION_LIST,
  STUDIO_EMAIL,
  STUDIO_METRICS,
  TESTIMONIAL,
  type Discipline,
  type PortfolioProject,
} from './data/portfolio';

const FILTER_OPTIONS: Discipline[] = ['All', 'Identity', 'Editorial', 'Packaging', 'Poster'];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<Discipline>('All');
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number | null>(null);
  const [expandedArchiveId, setExpandedArchiveId] = useState<string | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const rippleRef = useRef<RippleDistortionHandle | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const topPullBarRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const isModalOpen = selectedProjectIndex !== null || inquiryOpen;

  const {
    stage,
    reducedMotion,
    revealDetails,
    showOverlay,
    scrollToSection,
  } = usePortfolioLoop({
    rippleRef,
    overlayRef,
    cueRef,
    topPullBarRef,
    config: RIPPLE_TRANSITION_CONFIG,
    paused: isModalOpen,
  });

  // Filtered projects list
  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter((project) => project.discipline === activeFilter);
  }, [activeFilter]);

  const activeLightboxProject: PortfolioProject | null =
    selectedProjectIndex !== null ? PORTFOLIO_PROJECTS[selectedProjectIndex] ?? null : null;

  const openProjectLightbox = (projectId: string) => {
    const idx = PORTFOLIO_PROJECTS.findIndex((p) => p.id === projectId);
    if (idx !== -1) setSelectedProjectIndex(idx);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // Fallback for restricted clipboard contexts
      const temp = document.createElement('textarea');
      temp.value = STUDIO_EMAIL;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setEmailCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setEmailCopied(false), 2400);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <div
      className="relative w-full"
      style={{ backgroundColor: 'var(--color-canvas)', color: 'var(--color-ink)' }}
    >
      {/* Subtle 2px top edge indicator responding to upward pull intent while resting at scrollY <= 2 */}
      <div
        ref={topPullBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left opacity-0 transition-[transform,opacity] duration-150 ease-out"
        style={{ backgroundColor: 'var(--color-accent)', transform: 'scaleX(0)' }}
      />

      {/* Layer 2 (directly on top): Full-bleed 100svh reflection surface with pointer ripples & clearing-edge wipe */}
      <div
        ref={overlayRef}
        aria-hidden={stage === 'open'}
        role="region"
        aria-label="Full-bleed interactive reflection artwork"
        className="fixed inset-0 z-40 h-[100svh] w-full overflow-hidden will-change-transform"
        onClick={(e) => {
          revealDetails({
            x: e.clientX / Math.max(window.innerWidth, 1),
            y: 1 - e.clientY / Math.max(window.innerHeight, 1),
          });
        }}
      >
        {/* Static fallback rendered only before WebGL upload or under prefers-reduced-motion */}
        {(!canvasReady || reducedMotion) && (
          <>
            <img
              src={HERO_ARTWORK.src}
              alt={HERO_ARTWORK.alt}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-56"
              style={{
                background:
                  'linear-gradient(to top, rgba(17, 17, 16, 0.56) 0%, rgba(17, 17, 16, 0.16) 55%, transparent 100%)',
              }}
            />
          </>
        )}

        {!reducedMotion && (
          <RippleDistortion
            ref={rippleRef}
            src={HERO_ARTWORK.src}
            brushSize={RIPPLE_TRANSITION_CONFIG.brushSize}
            strength={RIPPLE_TRANSITION_CONFIG.strength}
            swirl={RIPPLE_TRANSITION_CONFIG.swirl}
            rings={RIPPLE_TRANSITION_CONFIG.rings}
            spread={RIPPLE_TRANSITION_CONFIG.spread}
            fade={RIPPLE_TRANSITION_CONFIG.fade}
            spacing={RIPPLE_TRANSITION_CONFIG.spacing}
            dispersion={RIPPLE_TRANSITION_CONFIG.dispersion}
            glint={RIPPLE_TRANSITION_CONFIG.glint}
            tint={RIPPLE_TRANSITION_CONFIG.tint}
            tintAmount={RIPPLE_TRANSITION_CONFIG.tintAmount}
            highlightColor={RIPPLE_TRANSITION_CONFIG.highlightColor}
            grayscale={RIPPLE_TRANSITION_CONFIG.grayscale}
            trigger={RIPPLE_TRANSITION_CONFIG.trigger}
            clickStrength={RIPPLE_TRANSITION_CONFIG.clickStrength}
            quality={RIPPLE_TRANSITION_CONFIG.quality}
            edgeStrength={RIPPLE_TRANSITION_CONFIG.edgeStrength}
            enabled={RIPPLE_TRANSITION_CONFIG.enabled && stage !== 'open'}
            onReady={() => setCanvasReady(true)}
            className="relative z-10 h-full w-full"
          />
        )}

        {/* Subtle clickable enter / scroll cue fading away as wipe begins */}
        <div
          ref={cueRef}
          className="absolute inset-x-0 bottom-0 z-30 flex justify-center pb-8 transition-opacity duration-150 sm:pb-11"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              revealDetails({
                x: (rect.left + rect.width / 2) / Math.max(window.innerWidth, 1),
                y: 1 - (rect.top + rect.height / 2) / Math.max(window.innerHeight, 1),
              });
            }}
            className="group flex min-h-[44px] cursor-pointer flex-col items-center gap-2.5 px-4 py-2 text-center transition-opacity duration-200 hover:opacity-100"
            style={{ color: '#f5f5f2' }}
          >
            <span className="text-sm font-medium tracking-wide drop-shadow-sm">
              Scroll to enter
            </span>
            <span className="animate-cue-drift flex flex-col items-center">
              <span className="h-6 w-px bg-white/75" aria-hidden="true" />
              <ArrowDown className="h-3.5 w-3.5 -mt-1 text-white/90" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>

      {/* Layer 1 (underneath): Full portfolio details page in normal document flow */}
      <div
        id="portfolio-layer"
        className="relative z-10 w-full"
        style={{ backgroundColor: 'var(--color-canvas)' }}
      >
        <Header
          visible={true}
          onWordmarkClick={showOverlay}
          onOpenInquiry={() => setInquiryOpen(true)}
          onNavigateSection={scrollToSection}
        />

        <main>
          {/* Editorial Hero Split */}
          <section className="border-b" style={{ borderColor: 'var(--color-rule)' }}>
            <div className="container-editorial py-12 sm:py-16 lg:py-20">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
                {/* Left Column: Hierarchy, discipline line, display title, primary CTA */}
                <div className="flex flex-col justify-between gap-8 lg:col-span-6">
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      Graphic Design · Editorial Identity &amp; Type Direction
                    </p>

                    <h1
                      className="font-display text-balance mt-5 font-semibold tracking-tight"
                      style={{
                        fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)',
                        lineHeight: 1.04,
                        color: 'var(--color-ink)',
                      }}
                    >
                      Form, rhythm, and printed restraint.
                    </h1>

                    <p
                      className="mt-6 max-w-[54ch] text-base leading-relaxed sm:text-[17px]"
                      style={{ color: 'var(--color-ink-secondary)' }}
                    >
                      Independent graphic design practice crafting visual identities, architectural
                      monographs, packaging, and Weltformat posters for cultural institutions and
                      makers across Zurich and Vienna.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#work"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('#work');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-[var(--radius-control)] px-6 py-3 text-sm font-medium transition-colors duration-200"
                      style={{
                        backgroundColor: 'var(--color-ink)',
                        color: 'var(--color-surface)',
                      }}
                    >
                      View selected work
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={showOverlay}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[var(--radius-control)] px-4 py-2.5 text-sm font-medium transition-colors duration-200 hover:bg-black/5"
                      style={{ color: 'var(--color-ink-secondary)' }}
                    >
                      <Layers className="h-4 w-4" aria-hidden="true" />
                      Reflection
                    </button>
                  </div>
                </div>

                {/* Right Column: Matching-height editorial artwork inset */}
                <div className="lg:col-span-6">
                  <button
                    type="button"
                    onClick={() => openProjectLightbox(PORTFOLIO_PROJECTS[0].id)}
                    aria-label="Inspect featured monograph artwork"
                    className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-[var(--radius-media)] border text-left"
                    style={{ borderColor: 'var(--color-rule)' }}
                  >
                    <MediaFrame
                      src={HERO_ARTWORK.src}
                      alt={HERO_ARTWORK.alt}
                      title="Study IV — Cobalt Arcs & Halftone Grid"
                      className="aspect-[16/10] w-full lg:aspect-auto lg:h-full"
                      imgClassName="group-hover:scale-[1.025]"
                    />
                    <div
                      className="flex items-center justify-between gap-4 border-t px-4 py-3 text-xs"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-rule)',
                        color: 'var(--color-muted)',
                      }}
                    >
                      <span className="truncate">{HERO_ARTWORK.caption}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium" style={{ color: 'var(--color-ink)' }}>
                        Selected Work
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Full-width editorial studio figures row below hero split */}
              <dl
                className="mt-12 grid grid-cols-2 gap-6 border-t pt-8 sm:mt-16 lg:grid-cols-4 lg:gap-8"
                style={{ borderColor: 'var(--color-rule)' }}
              >
                {STUDIO_METRICS.map((item) => (
                  <div key={item.label}>
                    <dt className="sr-only">{item.label}</dt>
                    <dd
                      className="font-display tabular-nums text-2xl font-semibold tracking-tight sm:text-3xl"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      {item.value}
                    </dd>
                    <p className="mt-1.5 text-sm" style={{ color: 'var(--color-muted)' }}>
                      {item.label}
                    </p>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Selected Work Section */}
          <section
            id="work"
            className="border-b"
            style={{
              paddingBlock: 'var(--space-section)',
              borderColor: 'var(--color-rule)',
            }}
          >
            <div className="container-editorial">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2
                    className="font-display text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    Selected work
                  </h2>
                  <p className="mt-2 max-w-[54ch] text-[15px]" style={{ color: 'var(--color-muted)' }}>
                    Identity systems, publications, packaging, and exhibition graphics produced with
                    attention to paper stock, ink density, and typographic longevity.
                  </p>
                </div>

                {/* Interactive discipline filter segmented control */}
                <div
                  role="tablist"
                  aria-label="Filter projects by discipline"
                  className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-control)] p-1"
                  style={{ backgroundColor: 'var(--color-surface-subtle)' }}
                >
                  {FILTER_OPTIONS.map((discipline) => {
                    const active = activeFilter === discipline;
                    return (
                      <button
                        key={discipline}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveFilter(discipline)}
                        className="cursor-pointer whitespace-nowrap shrink-0 rounded-[6px] px-3.5 py-2 text-xs font-medium transition-colors duration-200"
                        style={{
                          backgroundColor: active ? 'var(--color-surface)' : 'transparent',
                          color: active ? 'var(--color-ink)' : 'var(--color-muted)',
                          boxShadow: active ? '0 1px 2px rgba(17,17,16,0.06)' : 'none',
                        }}
                      >
                        {discipline === 'All' ? 'All work' : discipline}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Asymmetric Editorial Portfolio Grid */}
              <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-12">
                {filteredProjects.map((project, idx) => {
                  const isHeroWide = activeFilter === 'All' && idx === 0;
                  const isTallCompanion = activeFilter === 'All' && idx === 1;
                  const spanClass = isHeroWide
                    ? 'lg:col-span-7'
                    : isTallCompanion
                    ? 'lg:col-span-5'
                    : 'lg:col-span-4';

                  return (
                    <article key={project.id} className={spanClass}>
                      <button
                        type="button"
                        onClick={() => openProjectLightbox(project.id)}
                        className="group block w-full cursor-pointer text-left"
                      >
                        <MediaFrame
                          src={project.image}
                          alt={project.imageAlt}
                          title={project.title}
                          className={`w-full rounded-[var(--radius-media)] border ${
                            isHeroWide
                              ? 'aspect-[4/3]'
                              : isTallCompanion
                              ? 'aspect-[4/3] lg:aspect-[4/4.3]'
                              : 'aspect-[4/3]'
                          }`}
                          imgClassName="group-hover:scale-[1.03]"
                        />

                        <div className="mt-4 flex items-baseline justify-between gap-4">
                          <div
                            className="flex items-center gap-2 text-xs tabular-nums"
                            style={{ color: 'var(--color-muted)' }}
                          >
                            <span>{project.index}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.discipline}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.year}</span>
                          </div>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            style={{ color: 'var(--color-muted)' }}
                            aria-hidden="true"
                          />
                        </div>

                        <h3
                          className="font-serif-editorial mt-1.5 text-xl font-normal tracking-tight sm:text-[22px]"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          {project.title}
                        </h3>
                        <p
                          className="mt-1.5 max-w-[48ch] text-sm leading-relaxed"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {project.summary}
                        </p>
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Scannable Archive Index Ledger */}
          <section
            id="index"
            className="border-b"
            style={{
              paddingBlock: 'var(--space-section)',
              borderColor: 'var(--color-rule)',
            }}
          >
            <div className="container-editorial">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <h2
                  className="font-display text-3xl font-semibold tracking-tight"
                  style={{ color: 'var(--color-ink)' }}
                >
                  Commission index
                </h2>
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                  Select any row to inspect project specifications
                </p>
              </div>

              <div className="mt-8 border-t" style={{ borderColor: 'var(--color-rule-strong)' }}>
                {ARCHIVE_ENTRIES.map((entry) => {
                  const isExpanded = expandedArchiveId === entry.id;
                  return (
                    <div
                      key={entry.id}
                      className="border-b transition-colors duration-150"
                      style={{
                        borderColor: 'var(--color-rule)',
                        backgroundColor: isExpanded ? 'var(--color-surface)' : 'transparent',
                      }}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedArchiveId((prev) => (prev === entry.id ? null : entry.id))
                        }
                        className="grid w-full cursor-pointer grid-cols-12 items-center gap-4 px-2 py-5 text-left transition-colors hover:bg-black/[0.02] sm:px-3"
                      >
                        <span
                          className="col-span-2 text-xs tabular-nums sm:col-span-1 sm:text-sm"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {entry.year}
                        </span>
                        <span
                          className="font-serif-editorial col-span-8 text-base sm:col-span-4 sm:text-lg"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          {entry.title}
                        </span>
                        <span
                          className="hidden text-sm sm:col-span-3 sm:block"
                          style={{ color: 'var(--color-ink-secondary)' }}
                        >
                          {entry.client}
                        </span>
                        <span
                          className="hidden text-sm md:col-span-3 md:block"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {entry.discipline} · {entry.format}
                        </span>
                        <span className="col-span-2 flex justify-end sm:col-span-1">
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            style={{ color: 'var(--color-muted)' }}
                            aria-hidden="true"
                          />
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="grid grid-cols-1 gap-4 px-2 pb-6 sm:grid-cols-12 sm:px-3">
                          <div className="sm:col-start-2 sm:col-span-7">
                            <p
                              className="max-w-[62ch] text-sm leading-relaxed"
                              style={{ color: 'var(--color-ink-secondary)' }}
                            >
                              {entry.note}
                            </p>
                          </div>
                          <div
                            className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:col-span-4 sm:justify-end sm:text-right"
                            style={{ color: 'var(--color-muted)' }}
                          >
                            <span>{entry.client}</span>
                            <span aria-hidden="true">·</span>
                            <span>{entry.location}</span>
                            <span aria-hidden="true">·</span>
                            <span>{entry.format}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Practice, Capabilities & Recognition */}
          <section
            id="practice"
            className="border-b"
            style={{
              paddingBlock: 'var(--space-section)',
              borderColor: 'var(--color-rule)',
            }}
          >
            <div className="container-editorial">
              <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
                {/* Left: Statement & Testimonial */}
                <div className="flex flex-col justify-between gap-12 lg:col-span-5">
                  <div>
                    <h2
                      className="font-display text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      Practice rooted in clarity and material craft.
                    </h2>
                    <p
                      className="mt-5 max-w-[50ch] text-[15px] leading-relaxed"
                      style={{ color: 'var(--color-ink-secondary)' }}
                    >
                      Trained in visual communication in Basel, Nadia Kovács collaborates directly
                      with curators, architects, publishers, and independent founders. Every
                      engagement pairs rigorous editorial structure with hands-on production—from
                      optical typography to press-checking unbound signatures.
                    </p>
                  </div>

                  <blockquote
                    className="border-t pt-8"
                    style={{ borderColor: 'var(--color-rule-strong)' }}
                  >
                    <p
                      className="font-serif-editorial text-lg leading-relaxed"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      “{TESTIMONIAL.quote}”
                    </p>
                    <footer className="mt-4 text-sm" style={{ color: 'var(--color-muted)' }}>
                      <strong className="font-medium" style={{ color: 'var(--color-ink)' }}>
                        {TESTIMONIAL.author}
                      </strong>{' '}
                      · {TESTIMONIAL.role}
                    </footer>
                  </blockquote>
                </div>

                {/* Right: Disciplined Capabilities & Recognition */}
                <div className="flex flex-col gap-12 lg:col-span-7">
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                    {CAPABILITIES.map((cap) => (
                      <div
                        key={cap.number}
                        className="border-t pt-5"
                        style={{ borderColor: 'var(--color-rule)' }}
                      >
                        <h3
                          className="font-display text-base font-semibold tracking-tight"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          <span
                            className="mr-2 tabular-nums font-medium"
                            style={{ color: 'var(--color-muted)' }}
                          >
                            {cap.number}
                          </span>
                          {cap.title}
                        </h3>
                        <p
                          className="mt-2.5 text-sm leading-relaxed"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          {cap.description}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-6" style={{ borderColor: 'var(--color-rule)' }}>
                    <h3
                      className="font-display text-sm font-semibold"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      Selected recognition
                    </h3>
                    <ul className="mt-4 border-t" style={{ borderColor: 'var(--color-rule)' }}>
                      {RECOGNITION_LIST.map((item) => (
                        <li
                          key={item.honor}
                          className="flex flex-col justify-between gap-1 border-b py-3 text-sm sm:flex-row sm:items-center"
                          style={{ borderColor: 'var(--color-rule)' }}
                        >
                          <span style={{ color: 'var(--color-ink)' }}>
                            <span
                              className="mr-3 inline-block w-10 tabular-nums"
                              style={{ color: 'var(--color-muted)' }}
                            >
                              {item.year}
                            </span>
                            {item.honor}
                          </span>
                          <span className="text-xs sm:text-sm" style={{ color: 'var(--color-muted)' }}>
                            {item.project}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section
            id="contact"
            style={{ paddingBlock: 'clamp(4.5rem, 8vw, 7rem)' }}
          >
            <div className="container-editorial">
              <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
                <div>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    Commissions &amp; collaborations · Zurich / Vienna
                  </p>
                  <h2
                    className="font-display text-balance mt-3 text-3xl font-semibold tracking-tight sm:text-5xl"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    Let’s build something worth keeping in print.
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(true)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap shrink-0 rounded-[var(--radius-control)] px-6 py-3 text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-ink)',
                    }}
                  >
                    Start an inquiry
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[var(--radius-control)] border px-5 py-3 text-sm font-medium transition-colors hover:bg-black/5"
                    style={{
                      borderColor: 'var(--color-rule-strong)',
                      color: 'var(--color-ink)',
                    }}
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Copied email
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        {STUDIO_EMAIL}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="border-t" style={{ borderColor: 'var(--color-rule)' }}>
          <div className="container-editorial flex flex-col items-start justify-between gap-4 py-8 text-sm sm:flex-row sm:items-center">
            <p style={{ color: 'var(--color-muted)' }}>
              © 2026 Nadia Kovács Graphic Design. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-6" style={{ color: 'var(--color-muted)' }}>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#work');
                }}
                className="hover:underline hover:underline-offset-4"
              >
                Work
              </a>
              <a
                href="#index"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#index');
                }}
                className="hover:underline hover:underline-offset-4"
              >
                Index
              </a>
              <a
                href="#practice"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#practice');
                }}
                className="hover:underline hover:underline-offset-4"
              >
                Practice
              </a>
              <button
                type="button"
                onClick={showOverlay}
                className="cursor-pointer font-medium hover:underline hover:underline-offset-4"
                style={{ color: 'var(--color-ink)' }}
              >
                Reflection
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Fullscreen Portfolio Lightbox */}
      <PortfolioLightbox
        project={activeLightboxProject}
        totalProjects={PORTFOLIO_PROJECTS.length}
        currentIndex={selectedProjectIndex ?? 0}
        onClose={() => setSelectedProjectIndex(null)}
        onPrev={() =>
          setSelectedProjectIndex((prev) =>
            prev === null ? 0 : (prev - 1 + PORTFOLIO_PROJECTS.length) % PORTFOLIO_PROJECTS.length
          )
        }
        onNext={() =>
          setSelectedProjectIndex((prev) =>
            prev === null ? 0 : (prev + 1) % PORTFOLIO_PROJECTS.length
          )
        }
      />

      {/* Inquiry Modal */}
      <InquiryModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </div>
  );
}
