import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';
import type { MeltOverlayHandle } from '../components/MeltOverlay';
import type { MeltTransitionConfig } from '../config/meltConfig';

export type OverlayStage = 'covered' | 'revealing' | 'open' | 'restoring';

interface UsePortfolioLoopOptions {
  meltRef: RefObject<MeltOverlayHandle | null>;
  overlayRef: RefObject<HTMLDivElement | null>;
  heroTitleRef?: RefObject<HTMLDivElement | null>;
  cueRef?: RefObject<HTMLDivElement | null>;
  topPullBarRef?: RefObject<HTMLDivElement | null>;
  config: MeltTransitionConfig;
  /** Pause overlay triggers while a modal, lightbox, or sub-route is open. */
  paused?: boolean;
  /** Initial overlay stage on mount (defaults to 'covered'). */
  initialStage?: OverlayStage;
}

interface UsePortfolioLoopResult {
  stage: OverlayStage;
  reducedMotion: boolean;
  /** Trigger GSAP melt reveal (uProgress 0 -> 1) to expose Layer 1 underneath. */
  revealDetails: () => void;
  /** Trigger GSAP melt return (uProgress 1 -> 0) to melt Canvas Hero back over Layer 1. */
  showOverlay: () => void;
  /** Smoothly scroll to a section anchor inside Layer 1. */
  scrollToSection: (sectionId: string) => void;
}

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
 * Single continuous progress (0 -> 1) GSAP controller for the overlapped 2-layer architecture:
 * - Layer 1 (underneath): live, interactive portfolio details page in normal document flow.
 * - Layer 2 (overlay, 100svh fixed): Canvas Hero rendered through the ogl melt shader.
 *
 * Once progress reaches 1, pointer-events become none and all scroll interception is released
 * so Layer 1 scrolls naturally to the footer with zero bottom-of-page loop.
 */
export function usePortfolioLoop({
  meltRef,
  overlayRef,
  heroTitleRef,
  cueRef,
  topPullBarRef,
  config,
  paused = false,
  initialStage = 'covered',
}: UsePortfolioLoopOptions): UsePortfolioLoopResult {
  const [stage, setStage] = useState<OverlayStage>(initialStage);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<OverlayStage>(initialStage);
  const progressProxyRef = useRef<{ value: number }>({
    value: initialStage === 'open' ? 1 : 0,
  });
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const reducedMotionRef = useRef(false);
  const pausedRef = useRef(paused);
  const configRef = useRef(config);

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

  const stopTween = useCallback(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
      tweenRef.current = null;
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
   * Apply normalized melt progress (0..1) imperatively to both the WebGL melt shader
   * uniform (`uProgress`) and Layer 2 DOM styles (zero React re-renders per frame).
   */
  const applyProgress = useCallback(
    (p: number) => {
      const clamped = clamp01(p);
      progressProxyRef.current.value = clamped;

      const overlay = overlayRef.current;
      const heroTitle = heroTitleRef?.current;
      const cue = cueRef?.current;
      const isReduced = reducedMotionRef.current;

      if (overlay) {
        if (clamped >= 0.999) {
          overlay.style.visibility = 'hidden';
          overlay.style.pointerEvents = 'none';
          overlay.style.opacity = '0';
        } else {
          overlay.style.visibility = 'visible';
          overlay.style.pointerEvents = stageRef.current === 'open' ? 'none' : 'auto';
          // Simple opacity crossfade for reduced motion; pure WebGL alpha melt otherwise
          overlay.style.opacity = isReduced ? String(1 - clamped) : '1';
        }
      }

      if (heroTitle) {
        // Visible at progress = 0, completely dissolved by progress >= 0.45
        const rawFade = Math.max(0, 1 - clamped / 0.45);
        const easedOpacity = rawFade * rawFade;
        if (rawFade <= 0.001) {
          heroTitle.style.visibility = 'hidden';
          heroTitle.style.opacity = '0';
        } else {
          heroTitle.style.visibility = 'visible';
          heroTitle.style.opacity = String(easedOpacity);
          heroTitle.style.transform = isReduced
            ? 'none'
            : `translate3d(0, ${(1 - rawFade) * -14}px, 0) scale(${1 + (1 - rawFade) * 0.03})`;
        }
      }

      if (cue) {
        const cueOpacity = Math.max(0, 1 - clamped * 5.2);
        cue.style.opacity = String(cueOpacity);
        cue.style.pointerEvents =
          cueOpacity > 0.25 && stageRef.current === 'covered' ? 'auto' : 'none';
      }

      if (!isReduced) {
        meltRef.current?.setProgress(clamped);
      }
    },
    [cueRef, heroTitleRef, meltRef, overlayRef]
  );

  // Sync scroll lock on both html and body strictly while Layer 2 is active and unpaused
  useEffect(() => {
    if (stage === 'open' || paused) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    } else {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [stage, paused]);

  // Observe prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      reducedMotionRef.current = mq.matches;
      applyProgress(progressProxyRef.current.value);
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
    applyProgress(progressProxyRef.current.value);
    return () => {
      stopTween();
      if (topPullDecayTimerRef.current !== null) {
        window.clearTimeout(topPullDecayTimerRef.current);
        topPullDecayTimerRef.current = null;
      }
    };
  }, [applyProgress, stopTween]);

  const animateProgressTo = useCallback(
    (target: number, durationSec: number, ease: string, onComplete: () => void) => {
      stopTween();
      const start = progressProxyRef.current.value;
      const delta = target - start;
      if (Math.abs(delta) < 0.002 || durationSec <= 0) {
        applyProgress(target);
        onComplete();
        return;
      }

      tweenRef.current = gsap.to(progressProxyRef.current, {
        value: target,
        duration: durationSec,
        ease,
        onUpdate: () => {
          applyProgress(progressProxyRef.current.value);
        },
        onComplete: () => {
          tweenRef.current = null;
          applyProgress(target);
          onComplete();
        },
      });
    },
    [applyProgress, stopTween]
  );

  const revealDetails = useCallback(() => {
    if (stageRef.current === 'open' || stageRef.current === 'revealing' || pausedRef.current) {
      return;
    }

    const cfg = configRef.current;
    const isReduced = reducedMotionRef.current;

    setStageSync('revealing');

    // Keep Layer 1 anchored at top while Layer 2 melts away
    if (window.scrollY !== 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const remaining = Math.max(0.15, 1 - progressProxyRef.current.value);
    const duration = isReduced
      ? cfg.reducedMotionDuration * remaining
      : cfg.duration * remaining;

    animateProgressTo(1, duration, cfg.ease, () => {
      resetTopPull();
      meltRef.current?.clearRipples();
      wasAtTopRef.current = true;
      topCooldownUntilRef.current = performance.now() + cfg.topCooldownMs;
      setStageSync('open');
    });
  }, [animateProgressTo, meltRef, resetTopPull, setStageSync]);

  const showOverlay = useCallback(() => {
    if (stageRef.current === 'covered' || stageRef.current === 'restoring') return;

    const cfg = configRef.current;
    const isReduced = reducedMotionRef.current;

    resetTopPull();
    setStageSync('restoring');

    const remaining = Math.max(0.15, progressProxyRef.current.value);
    const duration = isReduced
      ? cfg.reducedMotionDuration * remaining
      : cfg.duration * remaining;

    animateProgressTo(0, duration, cfg.ease, () => {
      // Silently park Layer 1 back at top once Canvas Hero fully covers the viewport
      if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      wasAtTopRef.current = true;
      setStageSync('covered');
    });
  }, [animateProgressTo, resetTopPull, setStageSync]);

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
          revealDetails();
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
        stopTween();
        touchRef.current = {
          startY: touch.clientY,
          startProgress: progressProxyRef.current.value,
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

      const cfg = configRef.current;
      if (progressProxyRef.current.value >= cfg.touchCommitProgress) {
        revealDetails();
      } else {
        const duration = reducedMotionRef.current ? 0.22 : 0.36;
        animateProgressTo(0, duration, 'power2.out', () => {
          setStageSync('covered');
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current || isEditableElement(e.target)) return;
      if (stageRef.current !== 'covered') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        revealDetails();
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
    stopTween,
  ]);

  return {
    stage,
    reducedMotion,
    revealDetails,
    showOverlay,
    scrollToSection,
  };
}
