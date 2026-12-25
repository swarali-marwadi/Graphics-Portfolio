import type { RippleDistortionProps } from '../components/RippleDistortion';

/**
 * Centralized typed configuration for the React Bits <RippleDistortion /> (ogl)
 * reflection overlay (Layer 2) and its single-progress wipe/reveal transition over Layer 1.
 */
export interface RippleTransitionConfig
  extends Omit<RippleDistortionProps, 'src' | 'className' | 'style'> {
  /** Reveal transition duration (progress 0 -> 1) in milliseconds. */
  durationMs: number;
  /** Manual overlay restore duration (progress 1 -> 0, click only) in milliseconds. */
  restoreDurationMs: number;
  /** Ripple wave scale multiplier fired on initial reveal intent. */
  burstPower: number;
  /** Downward wheel delta (px) while Layer 2 covers Layer 1 required to trigger reveal. */
  enterWheelThreshold: number;
  /** Fraction of viewport height to drag on touch before committing the wipe to progress = 1. */
  touchCommitProgress: number;
  /** Upward wheel delta (px) while resting at scrollY <= topEdgeTolerancePx to drop Layer 2 back down. */
  topPullWheelThreshold: number;
  /** Downward touch drag distance (px) while resting at scrollY <= topEdgeTolerancePx to drop Layer 2 back down. */
  topPullTouchThreshold: number;
  /** Time window (ms) for accumulating upward wheel pull at the top edge before resetting. */
  topPullWindowMs: number;
  /** Distance from top (px) considered "at the top of the details page". */
  topEdgeTolerancePx: number;
  /** Cooldown (ms) after arriving at scrollY <= 2 or opening details so inertia never yanks the overlay down. */
  topCooldownMs: number;
}

export const RIPPLE_TRANSITION_CONFIG: RippleTransitionConfig = {
  brushSize: 165,
  strength: 0.22,
  swirl: 1,
  rings: 4,
  spread: 5.5,
  fade: 2.8,
  spacing: 16,
  dispersion: 0.22,
  glint: 0.35,
  tint: '#1d4ed8',
  tintAmount: 0.12,
  highlightColor: '#ffffff',
  grayscale: false,
  trigger: 'both',
  clickStrength: 2.2,
  quality: 'medium',
  enabled: true,
  edgeStrength: 0.55,
  durationMs: 980,
  restoreDurationMs: 680,
  burstPower: 2.1,
  enterWheelThreshold: 6,
  touchCommitProgress: 0.2,
  topPullWheelThreshold: 110,
  topPullTouchThreshold: 90,
  topPullWindowMs: 600,
  topEdgeTolerancePx: 2,
  topCooldownMs: 700,
};
