/**
 * Centralized typed configuration for the unified WebGL overlay (Layer 2)
 * combining:
 * 1. Liquid fBm melt dissolve driven by GSAP (`uTransitionProgress`: 0 <-> 1)
 * 2. Decaying interactive water ripples (hover, click, drag) applied additively to UV displacement
 */
export interface MeltTransitionConfig {
  /** Shader transition mode (0 = melt). */
  mode: number;
  /** FBM noise spatial scale (`uScale`). */
  scale: number;
  /** Melt displacement warp & gradient strength (`uIntensity`). */
  intensity: number;
  /** Melt chromatic aberration RGB split strength (`uAberration`, peaks at sin(p * PI)). */
  aberration: number;
  /** Idle breathing and organic drift amount while Canvas Hero is visible (`uDrift`). */
  drift: number;
  /** GSAP transition duration in seconds (both 0 -> 1 reveal and 1 -> 0 melt return). */
  duration: number;
  /** GSAP easing string. */
  ease: string;
  /** Opacity crossfade duration in seconds when prefers-reduced-motion is active. */
  reducedMotionDuration: number;

  // Interactive additive water ripple settings (decoupled from uTransitionProgress)
  /** Diameter of each ripple impulse in px. */
  rippleBrushSize: number;
  /** Maximum additive UV push amplitude from ripples. */
  rippleStrength: number;
  /** Rotational swirl turns inside each ripple wave. */
  rippleSwirl: number;
  /** Concentric ring swells inside each ripple impulse. */
  rippleRings: number;
  /** Expansion multiplier relative to brush size. */
  rippleSpread: number;
  /** Decay lifetime in seconds (smaller = faster settle). */
  rippleFade: number;
  /** Minimum pointer travel distance (px) between hover ripple spawns. */
  rippleSpacing: number;
  /** Impulse strength multiplier on click/tap. */
  rippleClickStrength: number;
  /** Subtle chromatic split strictly on active ripple slopes. */
  rippleDispersion: number;
  /** Specular glossy water glint intensity on ripple crests. */
  rippleGlint: number;
  /** Subtle tint color applied across ripple swells. */
  rippleTint: string;
  /** Opacity of the subtle ripple tint (0..1). */
  rippleTintAmount: number;
  /** Highlight color for ripple glints. */
  rippleHighlightColor: string;
  /** Offscreen displacement buffer resolution scale. */
  rippleQuality: 'low' | 'medium' | 'high';

  // Scroll & pull-down transition thresholds
  /** Downward wheel delta (px) while Layer 2 covers Layer 1 required to trigger reveal. */
  enterWheelThreshold: number;
  /** Fraction of drag range on touch before committing the melt to progress = 1. */
  touchCommitProgress: number;
  /** Upward wheel delta (px) while resting at scrollY <= topEdgeTolerancePx to melt Layer 2 back down. */
  topPullWheelThreshold: number;
  /** Downward touch drag distance (px) while resting at scrollY <= topEdgeTolerancePx to melt Layer 2 back down. */
  topPullTouchThreshold: number;
  /** Time window (ms) for accumulating upward wheel pull at the top edge before resetting. */
  topPullWindowMs: number;
  /** Distance from top (px) considered "at the top of the details page". */
  topEdgeTolerancePx: number;
  /** Cooldown (ms) after arriving at scrollY <= 2 or opening details so inertia never yanks the overlay down. */
  topCooldownMs: number;
}

export const MELT_TRANSITION_CONFIG: MeltTransitionConfig = {
  mode: 0,
  scale: 3.4,
  intensity: 0.9,
  aberration: 0.35,
  drift: 0.4,
  duration: 1.1,
  ease: 'power2.inOut',
  reducedMotionDuration: 0.35,

  // Additive interactive ripples (tuned for crisp 60fps & subtle idle dispersion)
  rippleBrushSize: 155,
  rippleStrength: 0.16,
  rippleSwirl: 1.0,
  rippleRings: 4,
  rippleSpread: 4.8,
  rippleFade: 2.35,
  rippleSpacing: 18,
  rippleClickStrength: 1.85,
  rippleDispersion: 0.18,
  rippleGlint: 0.32,
  rippleTint: '#1d4ed8',
  rippleTintAmount: 0.09,
  rippleHighlightColor: '#ffffff',
  rippleQuality: 'medium',

  enterWheelThreshold: 6,
  touchCommitProgress: 0.2,
  topPullWheelThreshold: 110,
  topPullTouchThreshold: 90,
  topPullWindowMs: 600,
  topEdgeTolerancePx: 2,
  topCooldownMs: 700,
};
