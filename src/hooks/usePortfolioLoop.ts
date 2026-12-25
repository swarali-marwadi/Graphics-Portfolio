import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { RippleDistortionHandle } from '../components/RippleDistortion';
import type { RippleTransitionConfig } from '../config/rippleConfig';

export type OverlayStage = 'covered' | 'revealing' | 'open' | 'restoring';

interface OriginPoint {
  x: number;
  y: number;
}

interface UsePortfolioLoopOptions {
  rippleRef: RefObject<RippleDistortionHandle | null>;
  overlayRef: RefObject<HTMLDivElement | null>;
  cueRef: RefObject<HTMLDivElement | null>;
  topPullBarRef?: RefObject<HTMLDivElement | null>;
  config: RippleTransitionConfig;
  /** Pause overlay triggers while a modal or lightbox is open. */
  paused?: boolean;
}

interface UsePortfolioLoopResult {
  stage: OverlayStage;
  reducedMotion: boolean;
  /** Advance Layer 2 progress (0 -> 1) to uncover Layer 1 cleanly. */
  revealDetails: (origin?: OriginPoint) => void;
  /** Manual click-only action to slide/restore Layer 2 back over Layer 1 (progress 1 -> 0). */
  showOverlay: () => void;
  /** Smoothly scroll to a section anchor inside Layer 1. */
  scrollToSection: (sectionId: string) => void;
}

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
};

/**
 * Single continuous progress (0 -> 1) controller for the overlapped 2-layer architecture:
 * - Layer 1 (underneath): full portfolio details page in normal document flow.
 * - Layer 2 (directly on top): 100svh interactive reflection/ripple surface.
 *
 * Once progress reaches 1, all scroll interception is completely released so Layer 1
 * scrolls naturally to the footer with zero automatic return or bottom loop.
 */
export function usePortfolioLoop({
  rippleRef,
  overlayRef,
  cueRef,
  topPullBarRef,
  config,
  paused = false,
}: UsePortfolioLoopOptions): UsePortfolioLoopResult {
  const [stage, setStage] = useState<OverlayStage>('covered');
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<OverlayStage>('covered');
  const progressRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const pausedRef = useRef(paused);
  const configRef = useRef(config);
  const rafRef = useRef<number | null>(null);

  // Top-of-page pull-down state & anti-inertia cooldown
  const wasAtTopRef = useRef(true);
  const topCooldownUntilRef = useRef(0);
  const topPullWheelRef = useRef(0);
  const topPullBurstCountRef = useRef(0);
  const topPullLastWheelAtRef = useRef(0);
  const topPullDecayTimerRef = useRef<number | null>(null);

  // Touch scrub state for Layer 2 reveal and Layer 1 top pull-down
  const touchRef = useRef<{
    startY: number;
    startProgress: number;
    dragging: boolean;
    mode: 'reveal' | 'topPull';
  } | null>(null);

  reducedMotionRef.current = reducedMotion;
  pausedRef.current = paused;
  configRef.current = config;

  const setStageSync = useCallback((next: OverlayStage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const setTopPullVisual = useCallback(
    (ratio: number) => {
      const bar = topPullBarRef?.current;
      if (!bar) return;
      const clamped = clamp01(ratio);
      bar.style.transform = `scaleX(${clamped})`;
      bar.style.opacity = clamped > 0.02 ? '1' : '0';
    },
    [topPullBarRef]
  );

  const resetTopPull = useCallback(() => {
    topPullWheelRef.current = 0;
    topPullBurstCountRef.current = 0;
    topPullLastWheelAtRef.current = 0;
    if (topPullDecayTimerRef.current !== null) {
      window.clearTimeout(topPullDecayTimerRef.current);
      topPullDecayTimerRef.current = null;
    }
    setTopPullVisual(0);
  }, [setTopPullVisual]);

  /**
   * Apply a single progress value (0..1) imperatively at 60fps across both the
   * WebGL wipe shader and Layer 2 DOM styles (zero React re-renders per frame).
   */
  const applyProgress = useCallback(
    (p: number) => {
      const clamped = clamp01(p);
      progressRef.current = clamped;

      const overlay = overlayRef.current;
      const cue = cueRef.current;
      const isReduced = reducedMotionRef.current;

      if (overlay) {
        if (clamped >= 0.999) {
          overlay.style.visibility = 'hidden';
          overlay.style.pointerEvents = 'none';
          overlay.style.opacity = '0';
          overlay.style.transform = 'translate3d(0, 0, 0)';
        } else {
          overlay.style.visibility = 'visible';
          overlay.style.pointerEvents = stageRef.current === 'open' ? 'none' : 'auto';

          if (isReduced) {
            // Simple calm slide/fade with zero shader distortion
            overlay.style.transform = `translate3d(0, ${-clamped * 8}%, 0)`;
            overlay.style.opacity = String(1 - clamped);
          } else {
            // Gentle upward slide paired with the GPU clearing-edge ripple wipe
            overlay.style.transform = `translate3d(0, ${-clamped * 3.5}%, 0)`;
            overlay.style.opacity = clamped > 0.92 ? String((1 - clamped) / 0.08) : '1';
          }
        }
      }

      if (cue) {
        const cueOpacity = Math.max(0, 1 - clamped * 5.2);
        cue.style.opacity = String(cueOpacity);
        cue.style.pointerEvents = cueOpacity > 0.25 && stageRef.current === 'covered' ? 'auto' : 'none';
      }

      if (!isReduced) {
        rippleRef.current?.setWipeProgress(clamped);
      }
    },
    [cueRef, overlayRef, rippleRef]
  );

  // Sync body scroll lock strictly while Layer 2 is active (released immediately at progress = 1)
  useEffect(() => {
    if (stage === 'open') {
      document.body.style.overflow = '';
    } else {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [stage]);

  // Observe prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      reducedMotionRef.current = mq.matches;
      applyProgress(progressRef.current);
    };
    sync();

    if (mq.addEventListener) {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, [applyProgress]);

  // Initial sync + cleanup on unmount
  useEffect(() => {
    applyProgress(0);
    return () => {
      stopRaf();
      if (topPullDecayTimerRef.current !== null) {
        window.clearTimeout(topPullDecayTimerRef.current);
        topPullDecayTimerRef.current = null;
      }
    };
  }, [applyProgress, stopRaf]);

  const animateProgressTo = useCallback(
    (
      target: number,
      durationMs: number,
      easing: (t: number) => number,
      onComplete: () => void
    ) => {
      stopRaf();
      const start = progressRef.current;
      const delta = target - start;
      if (Math.abs(delta) < 0.002 || durationMs <= 0) {
        applyProgress(target);
        onComplete();
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / durationMs);
        applyProgress(start + delta * easing(rawT));
        if (rawT < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          applyProgress(target);
          onComplete();
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [applyProgress, stopRaf]
  );

  const revealDetails = useCallback(
    (origin?: OriginPoint) => {
      if (stageRef.current === 'open' || stageRef.current === 'revealing' || pausedRef.current) {
        return;
      }

      const cfg = configRef.current;
      const isReduced = reducedMotionRef.current;

      setStageSync('revealing');

      // Keep Layer 1 anchored at top while Layer 2 clears away
      if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }

      if (!isReduced) {
        const ox = origin ? Math.min(0.95, Math.max(0.05, origin.x)) : 0.5;
        const oy = origin ? Math.min(0.95, Math.max(0.05, origin.y)) : 0.35;
        rippleRef.current?.emitRipple(ox, oy, cfg.burstPower);
      }

      const remaining = Math.max(0.15, 1 - progressRef.current);
      const duration = isReduced
        ? Math.round(320 * remaining)
        : Math.round(cfg.durationMs * remaining);

      animateProgressTo(1, duration, easeInOutCubic, () => {
        resetTopPull();
        wasAtTopRef.current = true;
        topCooldownUntilRef.current = performance.now() + cfg.topCooldownMs;
        setStageSync('open');
      });
    },
    [animateProgressTo, resetTopPull, rippleRef, setStageSync]
  );

  const showOverlay = useCallback(() => {
    if (stageRef.current === 'covered' || stageRef.current === 'restoring') return;

    const cfg = configRef.current;
    const isReduced = reducedMotionRef.current;

    resetTopPull();
    rippleRef.current?.clearWaves();
    setStageSync('restoring');

    const duration = isReduced ? 320 : cfg.restoreDurationMs;
    animateProgressTo(0, duration, easeOutCubic, () => {
      // Silently park Layer 1 back at top once Layer 2 fully covers the viewport
      if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      wasAtTopRef.current = true;
      setStageSync('covered');
    });
  }, [animateProgressTo, resetTopPull, rippleRef, setStageSync]);

  const scrollToSection = useCallback((sectionId: string) => {
    const cleanId = sectionId.replace(/^#/, '');
    const el = document.getElementById(cleanId);
    if (!el) return;
    el.scrollIntoView({
      behavior: reducedMotionRef.current ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  // Intercept downward entry while covered, plus intentional upward pull-down at scrollY <= 2.
  // Bottom of page is never intercepted and stays resting cleanly at the footer.
  useEffect(() => {
    const handleScroll = () => {
      if (stageRef.current !== 'open') return;
      const atTop = window.scrollY <= configRef.current.topEdgeTolerancePx;
      if (atTop && !wasAtTopRef.current) {
        // Just scrolled back up to the top: start anti-inertia cooldown so momentum never yanks overlay down
        wasAtTopRef.current = true;
        topCooldownUntilRef.current = performance.now() + configRef.current.topCooldownMs;
        resetTopPull();
      } else if (!atTop && wasAtTopRef.current) {
        wasAtTopRef.current = false;
        resetTopPull();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (pausedRef.current) return;
      const cfg = configRef.current;

      if (stageRef.current === 'revealing' || stageRef.current === 'restoring') {
        e.preventDefault();
        return;
      }

      if (stageRef.current === 'covered') {
        if (e.deltaY > cfg.enterWheelThreshold) {
          e.preventDefault();
          revealDetails({
            x: e.clientX ? e.clientX / Math.max(window.innerWidth, 1) : 0.5,
            y: e.clientY ? 1 - e.clientY / Math.max(window.innerHeight, 1) : 0.35,
          });
        }
        return;
      }

      // Stage === 'open': normal scrolling everywhere except intentional upward pull at scrollY <= 2
      const atTop = window.scrollY <= cfg.topEdgeTolerancePx;
      if (!atTop || e.deltaY >= 0) {
        if (topPullWheelRef.current > 0 || topPullBurstCountRef.current > 0) {
          resetTopPull();
        }
        return;
      }

      const now = performance.now();
      if (!wasAtTopRef.current) {
        wasAtTopRef.current = true;
        topCooldownUntilRef.current = now + cfg.topCooldownMs;
        resetTopPull();
        return;
      }

      // Block trailing trackpad inertia right after reaching scrollY = 0
      if (now < topCooldownUntilRef.current) {
        return;
      }

      // Reset accumulator if previous upward wheel was outside the intent window
      if (
        topPullLastWheelAtRef.current > 0 &&
        now - topPullLastWheelAtRef.current > cfg.topPullWindowMs
      ) {
        topPullWheelRef.current = 0;
        topPullBurstCountRef.current = 0;
      } else if (
        topPullLastWheelAtRef.current > 0 &&
        now - topPullLastWheelAtRef.current > 110
      ) {
        // Distinct second intentional upward wheel burst
        topPullBurstCountRef.current += 1;
      } else if (topPullLastWheelAtRef.current === 0) {
        topPullBurstCountRef.current = 1;
      }

      topPullLastWheelAtRef.current = now;
      topPullWheelRef.current += Math.abs(e.deltaY);

      const ratio = Math.max(
        topPullWheelRef.current / Math.max(1, cfg.topPullWheelThreshold),
        topPullBurstCountRef.current >= 2 ? 1 : 0
      );
      setTopPullVisual(ratio);

      if (topPullDecayTimerRef.current !== null) {
        window.clearTimeout(topPullDecayTimerRef.current);
      }
      topPullDecayTimerRef.current = window.setTimeout(() => {
        resetTopPull();
      }, cfg.topPullWindowMs);

      if (
        topPullWheelRef.current > cfg.topPullWheelThreshold ||
        topPullBurstCountRef.current >= 2
      ) {
        e.preventDefault();
        showOverlay();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (pausedRef.current || stageRef.current === 'restoring' || stageRef.current === 'revealing') {
        return;
      }
      const touch = e.touches[0];
      if (!touch) return;

      if (stageRef.current === 'covered') {
        stopRaf();
        touchRef.current = {
          startY: touch.clientY,
          startProgress: progressRef.current,
          dragging: false,
          mode: 'reveal',
        };
        return;
      }

      // Stage === 'open': allow pull-down only when gesture begins already at scrollY <= 2
      if (
        stageRef.current === 'open' &&
        window.scrollY <= configRef.current.topEdgeTolerancePx &&
        performance.now() >= topCooldownUntilRef.current
      ) {
        touchRef.current = {
          startY: touch.clientY,
          startProgress: 1,
          dragging: false,
          mode: 'topPull',
        };
      } else {
        touchRef.current = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (pausedRef.current || stageRef.current === 'restoring' || stageRef.current === 'revealing') {
        return;
      }
      const state = touchRef.current;
      const touch = e.touches[0];
      if (!state || !touch) return;

      if (state.mode === 'reveal' && stageRef.current === 'covered') {
        const dy = state.startY - touch.clientY; // positive = finger dragged up
        if (Math.abs(dy) > 6) {
          state.dragging = true;
        }
        if (!state.dragging) return;

        const dragRange = Math.max(window.innerHeight * 0.48, 220);
        applyProgress(clamp01(state.startProgress + dy / dragRange));
        return;
      }

      if (state.mode === 'topPull' && stageRef.current === 'open') {
        const pullDown = touch.clientY - state.startY; // positive = finger pulled down
        if (pullDown <= 0 || window.scrollY > configRef.current.topEdgeTolerancePx) {
          setTopPullVisual(0);
          return;
        }
        state.dragging = true;
        const threshold = configRef.current.topPullTouchThreshold;
        setTopPullVisual(pullDown / Math.max(1, threshold));
        if (pullDown > threshold) {
          touchRef.current = null;
          showOverlay();
        }
      }
    };

    const handleTouchEnd = () => {
      const state = touchRef.current;
      touchRef.current = null;
      if (!state) {
        setTopPullVisual(0);
        return;
      }

      if (state.mode === 'topPull') {
        setTopPullVisual(0);
        return;
      }

      if (!state.dragging || stageRef.current !== 'covered') {
        return;
      }

      if (progressRef.current >= configRef.current.touchCommitProgress) {
        revealDetails();
      } else {
        const isReduced = reducedMotionRef.current;
        animateProgressTo(0, isReduced ? 220 : 320, easeOutCubic, () => {
          setStageSync('covered');
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current || isEditableElement(e.target)) return;
      if (stageRef.current !== 'covered') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        revealDetails({ x: 0.5, y: 0.35 });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    animateProgressTo,
    applyProgress,
    resetTopPull,
    revealDetails,
    setStageSync,
    setTopPullVisual,
    showOverlay,
    stopRaf,
  ]);

  return {
    stage,
    reducedMotion,
    revealDetails,
    showOverlay,
    scrollToSection,
  };
}
