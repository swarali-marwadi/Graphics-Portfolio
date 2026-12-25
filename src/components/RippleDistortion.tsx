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
import './RippleDistortion.css';

const MAX_WAVES = 100;
const QUALITY_SCALE = { low: 0.4, medium: 0.7, high: 1 } as const;
const START_SCALE = 1.5;
const LIFE_CONSTANT = Math.log(500);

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

const screenVertex = `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const compositeFragment = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTexture;
uniform sampler2D uDisplacement;
uniform vec2 uResolution;
uniform vec2 uTextureSize;
uniform vec2 uTexel;
uniform vec3 uTint;
uniform vec3 uHighlight;
uniform float uStrength;
uniform float uSwirl;
uniform float uDispersion;
uniform float uGlint;
uniform float uTintAmount;
uniform float uGrayscale;
uniform float uWipeProgress;
uniform float uEdgeStrength;

const float TAU = 6.283185307179586;

vec2 coverUV(vec2 uv) {
  vec2 safe = max(uTextureSize, vec2(1.0));
  vec2 s = uResolution / safe;
  vec2 scaledSize = safe * max(s.x, s.y);
  vec2 offset = (uResolution - scaledSize) * 0.5;
  return (uv * uResolution - offset) / scaledSize;
}

void main() {
  float amount = texture2D(uDisplacement, vUv).r;
  float wipe = clamp(uWipeProgress, 0.0, 1.0);

  // Subtle liquid contour along the rising clearing edge (0 when fully covered or fully open)
  float edgeActive = smoothstep(0.0, 0.05, wipe) * smoothstep(1.0, 0.94, wipe);
  float edgeWave =
    sin(vUv.x * 13.0 + wipe * 9.5) * 0.011 +
    cos(vUv.x * 27.0 - wipe * 6.0) * 0.0045;
  float edgeDist = vUv.y - (wipe * 1.06 - 0.03) + edgeWave * edgeActive;

  // Tightly localized ripple band right behind the clearing lip
  float edgeBand = exp(-max(edgeDist, 0.0) * 14.0) * edgeActive;
  float edgeRipple = sin(edgeDist * 42.0 - wipe * 10.0) * edgeBand;

  float combined = amount + edgeRipple * uEdgeStrength;
  vec2 base = coverUV(vUv);

  float theta = combined * uSwirl * TAU;
  vec2 dir = vec2(sin(theta), cos(theta));
  vec2 push = dir * combined * uStrength;
  // Add gentle vertical drag stretch strictly along the clearing edge
  push.y -= edgeBand * uEdgeStrength * 0.045;

  float localDispersion = uDispersion + edgeBand * 0.48;
  vec3 color;
  if (localDispersion > 0.001) {
    float split = localDispersion * 0.28;
    color.r = texture2D(uTexture, clamp(base + push * (1.0 + split), 0.001, 0.999)).r;
    color.g = texture2D(uTexture, clamp(base + push, 0.001, 0.999)).g;
    color.b = texture2D(uTexture, clamp(base + push * (1.0 - split), 0.001, 0.999)).b;
  } else {
    color = texture2D(uTexture, clamp(base + push, 0.001, 0.999)).rgb;
  }

  if (uGrayscale > 0.001) {
    color = mix(color, vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), uGrayscale);
  }

  if (uTintAmount > 0.001) {
    float tintFactor = clamp(amount * 1.6 + edgeBand * 0.85, 0.0, 1.0) * uTintAmount;
    color = mix(color, color * uTint * 1.9, tintFactor);
  }

  if (uGlint > 0.001) {
    float ex = texture2D(uDisplacement, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uDisplacement, vUv - vec2(uTexel.x, 0.0)).r;
    float ey = texture2D(uDisplacement, vUv + vec2(0.0, uTexel.y)).r - texture2D(uDisplacement, vUv - vec2(0.0, uTexel.y)).r;
    vec3 normal = normalize(vec3(-ex * 26.0, -ey * 26.0, 1.0));
    vec3 light = normalize(vec3(-0.35, 0.55, 1.0));
    float raw = pow(max(dot(normal, light), 0.0), 22.0);
    float flatSpec = pow(max(light.z, 0.0), 22.0);
    color += uHighlight * clamp((raw - flatSpec) / max(1.0 - flatSpec, 0.0001), 0.0, 1.0) * uGlint;
  }

  // Soft glass lip highlight riding right along the clearing edge
  float lipHighlight = exp(-abs(edgeDist) * 110.0) * edgeActive * 0.28;
  color += mix(uHighlight, uTint, 0.25) * lipHighlight;

  // Measured atmospheric bottom scrim strictly when Layer 2 is resting (fades out cleanly as wipe begins)
  float bottomShade = smoothstep(0.32, 0.0, vUv.y) * 0.44 * (1.0 - smoothstep(0.0, 0.22, wipe));
  color = mix(color, vec3(0.067, 0.067, 0.063), bottomShade);

  // Clean alpha wipe uncovering razor-sharp Layer 1 directly beneath
  float alpha = wipe <= 0.001 ? 1.0 : smoothstep(-0.022, 0.032, edgeDist);
  if (wipe >= 0.999) {
    alpha = 0.0;
  }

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

export interface RippleDistortionProps {
  src?: string;
  brushSize?: number;
  strength?: number;
  swirl?: number;
  rings?: number;
  spread?: number;
  fade?: number;
  spacing?: number;
  dispersion?: number;
  glint?: number;
  tint?: string;
  tintAmount?: number;
  grayscale?: boolean;
  highlightColor?: string;
  trigger?: 'hover' | 'click' | 'both';
  clickStrength?: number;
  quality?: 'low' | 'medium' | 'high';
  enabled?: boolean;
  /** Subtle distortion amplitude localized strictly along the rising wipe clearing edge. */
  edgeStrength?: number;
  /** Fires once the WebGL texture has uploaded and is ready to render transparently. */
  onReady?: () => void;
  className?: string;
  style?: CSSProperties;
}

export interface RippleDistortionHandle {
  /** Spawn a ripple programmatically at normalized container coords (x: 0..1 left-right, y: 0..1 bottom-top). */
  emitRipple: (normX: number, normY: number, power?: number) => void;
  /** Spawn a gentle multi-wave swell used when launching the forward reveal. */
  triggerBurst: (normX: number, normY: number, power?: number) => void;
  /** Set normalized wipe clearing progress (0 = fully covered, 1 = fully transparent/cleared). */
  setWipeProgress: (value: number) => void;
  /** Clear any lingering wave energy immediately (e.g. before manually restoring the reflection overlay). */
  clearWaves: () => void;
}

interface RippleWave {
  x: number;
  y: number;
  scale: number;
  target: number;
  size: number;
  opacity: number;
}

interface RuntimeConfig {
  brushSize: number;
  spread: number;
  fade: number;
  spacing: number;
  clickStrength: number;
  trigger: 'hover' | 'click' | 'both';
  enabled: boolean;
}

interface UniformHandles {
  wave: { uRings: { value: number } };
  composite: {
    uStrength: { value: number };
    uSwirl: { value: number };
    uDispersion: { value: number };
    uGlint: { value: number };
    uTintAmount: { value: number };
    uGrayscale: { value: number };
    uHighlight: { value: [number, number, number] };
    uTint: { value: [number, number, number] };
    uWipeProgress: { value: number };
    uEdgeStrength: { value: number };
  };
}

const RippleDistortion = forwardRef<RippleDistortionHandle, RippleDistortionProps>(
  function RippleDistortion(
    {
      src = '',
      brushSize = 150,
      strength = 0.2,
      swirl = 1,
      rings = 4,
      spread = 5,
      fade = 3,
      spacing = 15,
      dispersion = 0,
      glint = 0,
      tint = '#a855f7',
      tintAmount = 0.1,
      grayscale = true,
      highlightColor = '#ffffff',
      trigger = 'hover',
      clickStrength = 2,
      quality = 'low',
      enabled = true,
      edgeStrength = 0.6,
      onReady,
      className = '',
      style,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;
    const configRef = useRef<RuntimeConfig>({
      brushSize,
      spread,
      fade,
      spacing,
      clickStrength,
      trigger,
      enabled,
    });
    const uniformsRef = useRef<UniformHandles | null>(null);
    const spawnRef = useRef<((normX: number, normY: number, power?: number) => void) | null>(null);
    const clearWavesRef = useRef<(() => void) | null>(null);
    const wipeProgressRef = useRef(0);
    const burstTimersRef = useRef<number[]>([]);

    configRef.current = { brushSize, spread, fade, spacing, clickStrength, trigger, enabled };

    useImperativeHandle(
      ref,
      () => ({
        emitRipple: (normX: number, normY: number, power = 1.6) => {
          spawnRef.current?.(normX, normY, power);
        },
        triggerBurst: (normX: number, normY: number, power = 2.4) => {
          // Clear any queued burst waves
          burstTimersRef.current.forEach((id) => window.clearTimeout(id));
          burstTimersRef.current = [];

          // Center hero swell
          spawnRef.current?.(normX, normY, power);

          // Staggered concentric caustic waves echoing outward across the canvas
          const ringOffsets: Array<[number, number, number, number]> = [
            [90, -0.09, 0.06, power * 0.85],
            [140, 0.1, -0.05, power * 0.82],
            [210, 0.0, 0.0, power * 1.15],
            [290, -0.14, -0.09, power * 0.72],
            [350, 0.15, 0.1, power * 0.72],
          ];

          ringOffsets.forEach(([delay, dx, dy, p]) => {
            const id = window.setTimeout(() => {
              spawnRef.current?.(
                Math.min(0.95, Math.max(0.05, normX + dx)),
                Math.min(0.95, Math.max(0.05, normY + dy)),
                p
              );
            }, delay);
            burstTimersRef.current.push(id);
          });
        },
        setWipeProgress: (value: number) => {
          const clamped = Math.min(1, Math.max(0, value));
          wipeProgressRef.current = clamped;
          if (uniformsRef.current) {
            uniformsRef.current.composite.uWipeProgress.value = clamped;
          }
        },
        clearWaves: () => {
          burstTimersRef.current.forEach((id) => window.clearTimeout(id));
          burstTimersRef.current = [];
          clearWavesRef.current?.();
        },
      }),
      []
    );

    useEffect(() => {
      const mount = mountRef.current;
      if (!mount) return;

      const mediaQuery =
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
      let reduceMotion = mediaQuery?.matches ?? false;

      const handleMotionChange = () => {
        reduceMotion = mediaQuery?.matches ?? false;
      };
      if (mediaQuery?.addEventListener) {
        mediaQuery.addEventListener('change', handleMotionChange);
      }

      let renderer: Renderer;
      try {
        renderer = new Renderer({
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        });
      } catch {
        if (mediaQuery?.removeEventListener) {
          mediaQuery.removeEventListener('change', handleMotionChange);
        }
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
      let current = 0;

      const geometry = new Geometry(gl, {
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

      const waveUniforms = { uRings: { value: rings } };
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
      const waveMesh = new Mesh(gl, { geometry, program: waveProgram, frustumCulled: false });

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
        uTint: { value: hexToRGB(tint) },
        uHighlight: { value: hexToRGB(highlightColor) },
        uStrength: { value: strength },
        uSwirl: { value: swirl },
        uDispersion: { value: dispersion },
        uGlint: { value: glint },
        uTintAmount: { value: tintAmount },
        uGrayscale: { value: grayscale ? 1 : 0 },
        uWipeProgress: { value: wipeProgressRef.current },
        uEdgeStrength: { value: edgeStrength },
      };

      const compositeMesh = new Mesh(gl, {
        geometry: new Triangle(gl),
        program: new Program(gl, {
          vertex: screenVertex,
          fragment: compositeFragment,
          uniforms: compositeUniforms,
          depthTest: false,
          depthWrite: false,
        }),
      });

      uniformsRef.current = { wave: waveUniforms, composite: compositeUniforms };

      let disposed = false;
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
        canvas.style.opacity = '1';
        onReadyRef.current?.();
      };
      image.src = src;

      let width = 1;
      let height = 1;
      let resizePending = false;

      const resize = () => {
        width = Math.max(1, mount.clientWidth);
        height = Math.max(1, mount.clientHeight);
        renderer.setSize(width, height);
        compositeUniforms.uResolution.value = [width, height];

        const scale = QUALITY_SCALE[quality] || QUALITY_SCALE.high;
        const fieldW = Math.max(2, Math.round(width * scale));
        const fieldH = Math.max(2, Math.round(height * scale));
        displacementTarget.setSize(fieldW, fieldH);
        compositeUniforms.uTexel.value = [1 / fieldW, 1 / fieldH];
      };

      const ro = new ResizeObserver(() => {
        resizePending = true;
      });
      ro.observe(mount);
      resize();

      const setNewWave = (x: number, y: number, power: number) => {
        if (reduceMotion) return;
        const cfg = configRef.current;
        const wave = waves[current];
        current = (current + 1) % MAX_WAVES;
        wave.x = x;
        wave.y = y;
        wave.scale = START_SCALE * power;
        wave.target = START_SCALE * Math.max(1, cfg.spread) * power;
        wave.size = Math.max(1, cfg.brushSize);
        wave.opacity = 1;
      };

      spawnRef.current = (normX: number, normY: number, power = 1.6) => {
        if (!configRef.current.enabled || reduceMotion) return;
        setNewWave(normX * width, normY * height, Math.max(0.5, power));
      };

      clearWavesRef.current = () => {
        for (let i = 0; i < MAX_WAVES; i += 1) {
          waves[i].opacity = 0;
          opacities[i] = 0;
        }
        geometry.attributes.iOpacity.needsUpdate = true;
      };

      const localPoint = (clientX: number, clientY: number): [number, number] | null => {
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

      let previousX = 0;
      let previousY = 0;

      const onMove = (event: PointerEvent) => {
        const cfg = configRef.current;
        if (!cfg.enabled || reduceMotion || cfg.trigger === 'click') return;
        const point = localPoint(event.clientX, event.clientY);
        if (!point) return;
        const step = Math.max(1, cfg.spacing);
        if (Math.abs(point[0] - previousX) > step || Math.abs(point[1] - previousY) > step) {
          setNewWave(point[0], point[1], 1);
          previousX = point[0];
          previousY = point[1];
        }
      };

      const onDown = (event: PointerEvent) => {
        const cfg = configRef.current;
        if (!cfg.enabled || reduceMotion || cfg.trigger === 'hover') return;
        const point = localPoint(event.clientX, event.clientY);
        if (!point) return;
        setNewWave(point[0], point[1], Math.max(1, cfg.clickStrength));
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });

      let raf = 0;
      let previousTime = 0;

      const loop = (now: number) => {
        if (resizePending) {
          resizePending = false;
          resize();
        }
        raf = requestAnimationFrame(loop);
        const delta = previousTime ? Math.min(0.05, (now - previousTime) / 1000) : 0;
        previousTime = now;
        const cfg = configRef.current;

        const growth = reduceMotion ? 0 : 1 - Math.exp(-delta * 1.09);
        const decay = reduceMotion
          ? 1
          : Math.exp((-delta * LIFE_CONSTANT) / Math.max(0.15, cfg.fade));

        for (let i = 0; i < MAX_WAVES; i += 1) {
          const wave = waves[i];
          if (wave.opacity <= 0) {
            opacities[i] = 0;
            continue;
          }

          wave.opacity *= decay;
          wave.scale += (wave.target - wave.scale) * growth;

          if (wave.opacity < 0.002) {
            wave.opacity = 0;
            opacities[i] = 0;
            continue;
          }

          const half = (wave.scale * wave.size) / 2;
          offsets[i * 2] = (wave.x / width) * 2 - 1;
          offsets[i * 2 + 1] = (wave.y / height) * 2 - 1;
          scales[i * 2] = (half / width) * 2;
          scales[i * 2 + 1] = (half / height) * 2;
          opacities[i] = wave.opacity;
        }

        geometry.attributes.iOffset.needsUpdate = true;
        geometry.attributes.iScale.needsUpdate = true;
        geometry.attributes.iOpacity.needsUpdate = true;

        renderer.render({ scene: waveMesh, target: displacementTarget, clear: true });
        renderer.render({ scene: compositeMesh });
      };
      raf = requestAnimationFrame(loop);

      return () => {
        disposed = true;
        burstTimersRef.current.forEach((id) => window.clearTimeout(id));
        burstTimersRef.current = [];
        cancelAnimationFrame(raf);
        ro.disconnect();
        if (mediaQuery?.removeEventListener) {
          mediaQuery.removeEventListener('change', handleMotionChange);
        }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        spawnRef.current = null;
        clearWavesRef.current = null;
        uniformsRef.current = null;
        if (canvas.parentNode === mount) mount.removeChild(canvas);
        const ext = gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [src, quality]);

    useEffect(() => {
      const u = uniformsRef.current;
      if (!u) return;
      u.wave.uRings.value = rings;
      u.composite.uStrength.value = strength;
      u.composite.uSwirl.value = swirl;
      u.composite.uDispersion.value = dispersion;
      u.composite.uGlint.value = glint;
      u.composite.uTintAmount.value = tintAmount;
      u.composite.uGrayscale.value = grayscale ? 1 : 0;
      u.composite.uHighlight.value = hexToRGB(highlightColor);
      u.composite.uTint.value = hexToRGB(tint);
      u.composite.uEdgeStrength.value = edgeStrength;
    }, [rings, strength, swirl, dispersion, glint, tintAmount, grayscale, highlightColor, tint, edgeStrength]);

    return (
      <div
        ref={mountRef}
        className={`ripple-distortion ${className}`.trim()}
        style={style}
      />
    );
  }
);

export default RippleDistortion;
