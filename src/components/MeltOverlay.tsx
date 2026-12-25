import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from 'react';
import {
  Geometry,
  Mesh,
  Program,
  Renderer,
  RenderTarget,
  Texture,
  Triangle,
} from 'ogl';

const MAX_WAVES = 72;
const QUALITY_SCALE = { low: 0.4, medium: 0.65, high: 0.95 } as const;
const START_SCALE = 1.45;
const LIFE_CONSTANT = Math.log(400);

const waveVertex = `
precision highp float;

attribute vec2 position;
attribute vec2 uv;
attribute vec2 iOffset;
attribute vec2 iScale;
attribute float iOpacity;

varying vec2 vUv;
varying float vOpacity;

void main() {
  vUv = uv;
  vOpacity = iOpacity;
  gl_Position = vec4(iOffset + position * iScale, 0.0, 1.0);
}
`;

const waveFragment = `
precision highp float;

varying vec2 vUv;
varying float vOpacity;

uniform float uRings;

const float PI = 3.141592653589793;
const float EDGE = 0.006737947;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;

  float brush = (exp(-r * 5.0) - EDGE) / (1.0 - EDGE);
  brush *= 0.55 + 0.45 * cos(sqrt(r) * PI * 2.0 * uRings);

  gl_FragColor = vec4(vec3(brush * vOpacity * vOpacity), 1.0);
}
`;

const compositeVertex = `
precision highp float;

attribute vec2 position;
attribute vec2 uv;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Unified single-pass composite shader:
// 1. Decaying interactive water ripples (additive UV push, subtle dispersion & specular glint)
// 2. Liquid fBm melt dissolve driven independently by uTransitionProgress (0 -> 1 -> 0)
const compositeFragment = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTexture;
uniform sampler2D uDisplacement;
uniform vec2 uResolution;
uniform vec2 uTextureSize;
uniform vec2 uTexel;

// Transition & melt uniforms
uniform float uTransitionProgress;
uniform float uTime;
uniform float uIntensity;
uniform float uScale;
uniform float uAberration;
uniform float uDrift;
uniform int uMode;

// Additive ripple uniforms
uniform float uRippleStrength;
uniform float uRippleSwirl;
uniform float uRippleDispersion;
uniform float uRippleGlint;
uniform vec3 uRippleTint;
uniform float uRippleTintAmount;
uniform vec3 uRippleHighlight;

const float PI = 3.14159265359;
const float TAU = 6.283185307179586;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = rot * p * 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec2 coverUV(vec2 uv) {
  vec2 safe = max(uTextureSize, vec2(1.0));
  vec2 s = uResolution / safe;
  vec2 scaledSize = safe * max(s.x, s.y);
  vec2 offset = (uResolution - scaledSize) * 0.5;
  return (uv * uResolution - offset) / scaledSize;
}

void main() {
  float p = clamp(uTransitionProgress, 0.0, 1.0);
  if (p >= 0.9999) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 uv = vUv;
  vec2 baseUv = coverUV(uv);

  // Subtle idle breathing & drift while the Canvas Hero is visible
  float breath = 1.0 + sin(uTime * 0.35) * 0.012 * uDrift;
  vec2 driftOffset = vec2(
    fbm(uv * 1.4 + uTime * 0.05) - 0.5,
    fbm(uv * 1.4 + vec2(4.2, 1.9) - uTime * 0.04) - 0.5
  ) * 0.016 * uDrift;
  vec2 driftedBase = (baseUv - 0.5) / breath + 0.5 + driftOffset;

  // --- 1. Interactive water ripples (additive, decoupled from uTransitionProgress) ---
  // Smoothly clamped so overlapping clicks/drags never tear the texture or exceed frame budgets.
  float rawRipple = texture2D(uDisplacement, uv).r;
  float rippleAmount = min(rawRipple, 1.25);
  float rippleWeight = 1.0 - smoothstep(0.65, 1.0, p);

  float theta = rippleAmount * uRippleSwirl * TAU;
  vec2 rippleDir = vec2(sin(theta), cos(theta));
  vec2 ripplePush = rippleDir * rippleAmount * uRippleStrength * rippleWeight;

  // --- 2. Liquid fBm melt dissolve (uMode == 0) ---
  float env = sin(p * PI);
  float m = p;
  vec2 meltWarp = vec2(0.0);
  vec2 meltGrad = vec2(0.0);

  if (uMode == 0 && p > 0.0001) {
    float nn = fbm(uv * uScale + uTime * 0.03);
    float n2 = fbm(uv * uScale * 1.7 - uTime * 0.02);
    float nClamped = clamp(nn, 0.16, 0.84);

    meltWarp = (vec2(nn, n2) - 0.5) * uIntensity * 0.24 * env;
    float nx = fbm((uv + vec2(0.02, 0.0)) * uScale + uTime * 0.03);
    float ny = fbm((uv + vec2(0.0, 0.02)) * uScale + uTime * 0.03);
    meltGrad = vec2(nx - nn, ny - nn) * uIntensity * 2.2 * env;
    meltGrad.y -= env * uIntensity * 0.028 * n2;

    m = smoothstep(nClamped - 0.15, nClamped + 0.15, p);
  }

  // --- 3. Combine displacements additively + subtle chromatic dispersion ---
  vec2 dispUv = driftedBase + ripplePush + meltWarp + meltGrad;

  float meltCa = uAberration * 0.036 * env;
  float rippleCa = clamp(rippleAmount, 0.0, 1.0) * uRippleDispersion * 0.022 * rippleWeight;
  vec2 meltDir = normalize(meltGrad + (uv - 0.5) * 0.002 + vec2(0.0001, 0.0));
  vec2 caShift = meltDir * meltCa + ripplePush * (rippleCa / max(length(ripplePush), 0.002));
  // Hard cap total RGB shift so fast drags stay refined and legible
  float caLen = length(caShift);
  if (caLen > 0.026) {
    caShift = caShift * (0.026 / caLen);
  }

  vec3 color;
  if (caLen > 0.0002) {
    color.r = texture2D(uTexture, clamp(dispUv + caShift, 0.001, 0.999)).r;
    color.g = texture2D(uTexture, clamp(dispUv, 0.001, 0.999)).g;
    color.b = texture2D(uTexture, clamp(dispUv - caShift, 0.001, 0.999)).b;
  } else {
    color = texture2D(uTexture, clamp(dispUv, 0.001, 0.999)).rgb;
  }

  // Subtle cobalt water tint on active ripple swells
  if (uRippleTintAmount > 0.001 && rippleAmount > 0.002) {
    float tintFactor = clamp(rippleAmount * 1.15, 0.0, 0.85) * uRippleTintAmount * rippleWeight;
    color = mix(color, color * uRippleTint * 1.85, tintFactor);
  }

  // Specular surface glint strictly where water ripple slope is active
  if (uRippleGlint > 0.001 && rippleAmount > 0.002) {
    float ex = texture2D(uDisplacement, uv + vec2(uTexel.x, 0.0)).r
             - texture2D(uDisplacement, uv - vec2(uTexel.x, 0.0)).r;
    float ey = texture2D(uDisplacement, uv + vec2(0.0, uTexel.y)).r
             - texture2D(uDisplacement, uv - vec2(0.0, uTexel.y)).r;
    vec3 normal = normalize(vec3(-ex * 24.0, -ey * 24.0, 1.0));
    vec3 light = normalize(vec3(-0.35, 0.55, 1.0));
    float rawSpec = pow(max(dot(normal, light), 0.0), 22.0);
    float flatSpec = pow(max(light.z, 0.0), 22.0);
    float spec = clamp((rawSpec - flatSpec) / max(1.0 - flatSpec, 0.0001), 0.0, 1.0);
    color += uRippleHighlight * spec * uRippleGlint * rippleWeight;
  }

  // Subtle bottom gradient scrim for cue legibility (dissolves cleanly as melt opens)
  float bottomShade = smoothstep(0.32, 0.0, uv.y) * 0.44 * (1.0 - smoothstep(0.0, 0.28, p));
  color = mix(color, vec3(0.067, 0.067, 0.063), bottomShade);

  // Soft liquid edge sheen strictly along the melting contour
  if (p > 0.0001) {
    float meltEdge = 4.0 * m * (1.0 - m) * env;
    color += vec3(0.94, 0.96, 1.0) * meltEdge * 0.09;
  }

  float alpha = p <= 0.0001 ? 1.0 : 1.0 - m;
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

const hexToRGB = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [1, 1, 1];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export interface MeltOverlayProps {
  src: string;
  mode?: number;
  scale?: number;
  intensity?: number;
  aberration?: number;
  drift?: number;

  // Interactive additive ripple props
  rippleEnabled?: boolean;
  rippleBrushSize?: number;
  rippleStrength?: number;
  rippleSwirl?: number;
  rippleRings?: number;
  rippleSpread?: number;
  rippleFade?: number;
  rippleSpacing?: number;
  rippleClickStrength?: number;
  rippleDispersion?: number;
  rippleGlint?: number;
  rippleTint?: string;
  rippleTintAmount?: number;
  rippleHighlightColor?: string;
  rippleQuality?: 'low' | 'medium' | 'high';

  /** Fires once the WebGL texture is uploaded and ready to display. */
  onReady?: () => void;
  className?: string;
  style?: CSSProperties;
}

export interface MeltOverlayHandle {
  /** Update normalized melt progress (0 = solid Canvas Hero, 1 = completely melted away). */
  setProgress: (value: number) => void;
  /** Read current normalized melt progress. */
  getProgress: () => number;
  /** Clear any active water ripple impulses immediately. */
  clearRipples: () => void;
}

interface RippleWave {
  x: number;
  y: number;
  scale: number;
  target: number;
  size: number;
  opacity: number;
}

interface RuntimeRippleConfig {
  enabled: boolean;
  brushSize: number;
  spread: number;
  fade: number;
  spacing: number;
  clickStrength: number;
}

interface UniformHandles {
  wave: { uRings: { value: number } };
  composite: {
    uTexture: { value: Texture };
    uDisplacement: { value: Texture };
    uResolution: { value: [number, number] };
    uTextureSize: { value: [number, number] };
    uTexel: { value: [number, number] };
    uTransitionProgress: { value: number };
    uTime: { value: number };
    uIntensity: { value: number };
    uScale: { value: number };
    uAberration: { value: number };
    uDrift: { value: number };
    uMode: { value: number };
    uRippleStrength: { value: number };
    uRippleSwirl: { value: number };
    uRippleDispersion: { value: number };
    uRippleGlint: { value: number };
    uRippleTint: { value: [number, number, number] };
    uRippleTintAmount: { value: number };
    uRippleHighlight: { value: [number, number, number] };
  };
}

const MeltOverlay = forwardRef<MeltOverlayHandle, MeltOverlayProps>(function MeltOverlay(
  {
    src,
    mode = 0,
    scale = 3.4,
    intensity = 0.9,
    aberration = 0.35,
    drift = 0.4,
    rippleEnabled = true,
    rippleBrushSize = 155,
    rippleStrength = 0.16,
    rippleSwirl = 1.0,
    rippleRings = 4,
    rippleSpread = 4.8,
    rippleFade = 2.35,
    rippleSpacing = 18,
    rippleClickStrength = 1.85,
    rippleDispersion = 0.18,
    rippleGlint = 0.32,
    rippleTint = '#1d4ed8',
    rippleTintAmount = 0.09,
    rippleHighlightColor = '#ffffff',
    rippleQuality = 'medium',
    onReady,
    className = '',
    style,
  },
  ref
) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const progressRef = useRef(0);
  const uniformsRef = useRef<UniformHandles | null>(null);
  const clearRipplesRef = useRef<(() => void) | null>(null);

  const rippleConfigRef = useRef<RuntimeRippleConfig>({
    enabled: rippleEnabled,
    brushSize: rippleBrushSize,
    spread: rippleSpread,
    fade: rippleFade,
    spacing: rippleSpacing,
    clickStrength: rippleClickStrength,
  });

  rippleConfigRef.current = {
    enabled: rippleEnabled,
    brushSize: rippleBrushSize,
    spread: rippleSpread,
    fade: rippleFade,
    spacing: rippleSpacing,
    clickStrength: rippleClickStrength,
  };

  useImperativeHandle(
    ref,
    () => ({
      setProgress: (value: number) => {
        const clamped = Math.min(1, Math.max(0, value));
        progressRef.current = clamped;
        if (uniformsRef.current) {
          uniformsRef.current.composite.uTransitionProgress.value = clamped;
        }
      },
      getProgress: () => progressRef.current,
      clearRipples: () => {
        clearRipplesRef.current?.();
      },
    }),
    []
  );

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.opacity = '0';
    canvas.style.transition = 'opacity 220ms ease';
    mount.appendChild(canvas);

    const imageTexture = new Texture(gl, {
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    // Instanced ring-wave pass for additive interactive ripples
    const offsets = new Float32Array(MAX_WAVES * 2);
    const scales = new Float32Array(MAX_WAVES * 2);
    const opacities = new Float32Array(MAX_WAVES);

    const waves: RippleWave[] = Array.from({ length: MAX_WAVES }, () => ({
      x: 0,
      y: 0,
      scale: START_SCALE,
      target: START_SCALE,
      size: 1,
      opacity: 0,
    }));
    let currentWave = 0;
    let displacementDirty = false;
    let hasActiveWaves = false;

    const waveGeometry = new Geometry(gl, {
      position: {
        size: 2,
        data: new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      },
      uv: {
        size: 2,
        data: new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
      },
      iOffset: { instanced: 1, size: 2, data: offsets },
      iScale: { instanced: 1, size: 2, data: scales },
      iOpacity: { instanced: 1, size: 1, data: opacities },
    });

    const waveUniforms = { uRings: { value: rippleRings } };
    const waveProgram = new Program(gl, {
      vertex: waveVertex,
      fragment: waveFragment,
      uniforms: waveUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
    });
    waveProgram.setBlendFunc(gl.ONE, gl.ONE);
    const waveMesh = new Mesh(gl, {
      geometry: waveGeometry,
      program: waveProgram,
      frustumCulled: false,
    });

    const displacementTarget = new RenderTarget(gl, {
      width: 2,
      height: 2,
      depth: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    const compositeUniforms = {
      uTexture: { value: imageTexture },
      uDisplacement: { value: displacementTarget.texture },
      uResolution: { value: [1, 1] as [number, number] },
      uTextureSize: { value: [1, 1] as [number, number] },
      uTexel: { value: [1, 1] as [number, number] },
      uTransitionProgress: { value: progressRef.current },
      uTime: { value: 0 },
      uIntensity: { value: intensity },
      uScale: { value: scale },
      uAberration: { value: aberration },
      uDrift: { value: drift },
      uMode: { value: mode },
      uRippleStrength: { value: rippleStrength },
      uRippleSwirl: { value: rippleSwirl },
      uRippleDispersion: { value: rippleDispersion },
      uRippleGlint: { value: rippleGlint },
      uRippleTint: { value: hexToRGB(rippleTint) },
      uRippleTintAmount: { value: rippleTintAmount },
      uRippleHighlight: { value: hexToRGB(rippleHighlightColor) },
    };

    const compositeMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: new Program(gl, {
        vertex: compositeVertex,
        fragment: compositeFragment,
        uniforms: compositeUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    });

    uniformsRef.current = { wave: waveUniforms, composite: compositeUniforms };

    let disposed = false;
    let textureReady = false;
    let clearedAtOne = false;
    let width = 1;
    let height = 1;

    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      if (disposed) return;
      imageTexture.image = image;
      compositeUniforms.uTextureSize.value = [
        image.naturalWidth || 1,
        image.naturalHeight || 1,
      ];
      textureReady = true;
      canvas.style.opacity = '1';
      onReadyRef.current?.();
      if (progressRef.current < 0.9999) {
        renderer.render({ scene: compositeMesh });
      }
    };
    image.src = src;

    let resizePending = false;
    const resize = () => {
      width = Math.max(1, mount.clientWidth);
      height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height);
      compositeUniforms.uResolution.value = [width, height];

      const qScale = QUALITY_SCALE[rippleQuality] || QUALITY_SCALE.medium;
      const fieldW = Math.max(2, Math.round(width * qScale));
      const fieldH = Math.max(2, Math.round(height * qScale));
      displacementTarget.setSize(fieldW, fieldH);
      compositeUniforms.uTexel.value = [1 / fieldW, 1 / fieldH];
      displacementDirty = true;

      if (textureReady && progressRef.current < 0.9999) {
        renderer.render({ scene: compositeMesh });
      }
    };

    const ro = new ResizeObserver(() => {
      resizePending = true;
    });
    ro.observe(mount);
    resize();

    const spawnWave = (x: number, y: number, power: number) => {
      const cfg = rippleConfigRef.current;
      const wave = waves[currentWave];
      currentWave = (currentWave + 1) % MAX_WAVES;
      wave.x = x;
      wave.y = y;
      const clampedPower = Math.min(2.4, Math.max(0.5, power));
      wave.scale = START_SCALE * clampedPower;
      wave.target = START_SCALE * Math.max(1, cfg.spread) * clampedPower;
      wave.size = Math.max(1, cfg.brushSize);
      wave.opacity = 1;
      hasActiveWaves = true;
      displacementDirty = true;
    };

    clearRipplesRef.current = () => {
      for (let i = 0; i < MAX_WAVES; i += 1) {
        waves[i].opacity = 0;
        opacities[i] = 0;
      }
      hasActiveWaves = false;
      displacementDirty = true;
      waveGeometry.attributes.iOpacity.needsUpdate = true;
    };

    const toLocalPoint = (clientX: number, clientY: number): [number, number] | null => {
      const rect = mount.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      return [clientX - rect.left, rect.height - (clientY - rect.top)];
    };

    let previousX = -9999;
    let previousY = -9999;

    const handlePointerMove = (event: PointerEvent) => {
      const cfg = rippleConfigRef.current;
      // Interactive ripples run strictly independently of uTransitionProgress; skip only when hidden
      if (!cfg.enabled || progressRef.current >= 0.92) return;
      const pt = toLocalPoint(event.clientX, event.clientY);
      if (!pt) return;
      const step = Math.max(1, cfg.spacing);
      if (Math.abs(pt[0] - previousX) > step || Math.abs(pt[1] - previousY) > step) {
        spawnWave(pt[0], pt[1], 1);
        previousX = pt[0];
        previousY = pt[1];
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const cfg = rippleConfigRef.current;
      if (!cfg.enabled || progressRef.current >= 0.92) return;
      const pt = toLocalPoint(event.clientX, event.clientY);
      if (!pt) return;
      spawnWave(pt[0], pt[1], cfg.clickStrength);
      previousX = pt[0];
      previousY = pt[1];
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let raf = 0;
    let startTime = 0;
    let previousTime = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (resizePending) {
        resizePending = false;
        resize();
      }
      if (!textureReady) return;

      if (!startTime) startTime = now;
      const delta = previousTime ? Math.min(0.05, (now - previousTime) / 1000) : 0;
      previousTime = now;
      compositeUniforms.uTime.value = (now - startTime) * 0.001;

      const p = progressRef.current;
      if (p >= 0.9999) {
        if (!clearedAtOne) {
          gl.clear(gl.COLOR_BUFFER_BIT);
          clearedAtOne = true;
        }
        return;
      }
      clearedAtOne = false;

      // Advance decaying ripple field only when waves exist or need clearing
      if (hasActiveWaves || displacementDirty) {
        const cfg = rippleConfigRef.current;
        const growth = 1 - Math.exp(-delta * 1.15);
        const decay = Math.exp((-delta * LIFE_CONSTANT) / Math.max(0.2, cfg.fade));

        let anyAlive = false;
        for (let i = 0; i < MAX_WAVES; i += 1) {
          const wave = waves[i];
          if (wave.opacity <= 0) {
            opacities[i] = 0;
            continue;
          }

          wave.opacity *= decay;
          wave.scale += (wave.target - wave.scale) * growth;

          if (wave.opacity < 0.003) {
            wave.opacity = 0;
            opacities[i] = 0;
            continue;
          }

          anyAlive = true;
          const half = (wave.scale * wave.size) / 2;
          offsets[i * 2] = (wave.x / width) * 2 - 1;
          offsets[i * 2 + 1] = (wave.y / height) * 2 - 1;
          scales[i * 2] = (half / width) * 2;
          scales[i * 2 + 1] = (half / height) * 2;
          opacities[i] = wave.opacity;
        }

        hasActiveWaves = anyAlive;
        displacementDirty = false;

        waveGeometry.attributes.iOffset.needsUpdate = true;
        waveGeometry.attributes.iScale.needsUpdate = true;
        waveGeometry.attributes.iOpacity.needsUpdate = true;

        renderer.render({ scene: waveMesh, target: displacementTarget, clear: true });
      }

      renderer.render({ scene: compositeMesh });
    };

    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      clearRipplesRef.current = null;
      uniformsRef.current = null;
      if (canvas.parentNode === mount) {
        mount.removeChild(canvas);
      }
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, rippleQuality]);

  useEffect(() => {
    const u = uniformsRef.current;
    if (!u) return;
    u.wave.uRings.value = rippleRings;
    u.composite.uMode.value = mode;
    u.composite.uScale.value = scale;
    u.composite.uIntensity.value = intensity;
    u.composite.uAberration.value = aberration;
    u.composite.uDrift.value = drift;
    u.composite.uRippleStrength.value = rippleStrength;
    u.composite.uRippleSwirl.value = rippleSwirl;
    u.composite.uRippleDispersion.value = rippleDispersion;
    u.composite.uRippleGlint.value = rippleGlint;
    u.composite.uRippleTint.value = hexToRGB(rippleTint);
    u.composite.uRippleTintAmount.value = rippleTintAmount;
    u.composite.uRippleHighlight.value = hexToRGB(rippleHighlightColor);
  }, [
    mode,
    scale,
    intensity,
    aberration,
    drift,
    rippleRings,
    rippleStrength,
    rippleSwirl,
    rippleDispersion,
    rippleGlint,
    rippleTint,
    rippleTintAmount,
    rippleHighlightColor,
  ]);

  return (
    <div
      ref={mountRef}
      className={`relative h-full w-full overflow-hidden bg-transparent ${className}`.trim()}
      style={style}
    />
  );
});

export default MeltOverlay;
