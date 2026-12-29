import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

export interface TiltedCardProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Maximum tilt angle in degrees (default 8deg). */
  rotateAmplitude?: number;
  /** Subtle hover scale lift (default 1.025). */
  scaleOnHover?: number;
  /** CSS perspective distance in px (default 800px). */
  perspective?: number;
  /** Accessible hidden flag for bare layout cards. */
  'aria-hidden'?: boolean;
}

interface TiltState {
  rx: number;
  ry: number;
  s: number;
  targetRx: number;
  targetRy: number;
  targetS: number;
}

/**
 * Subtle editorial 3D pointer tilt card modeled on React Bits Tilted Card.
 * Strictly no flipping, no back face, no glare, and no reflective/shader overlays.
 * Respects `prefers-reduced-motion` (renders completely flat).
 */
export function TiltedCard({
  children,
  className = '',
  style,
  rotateAmplitude = 5,
  scaleOnHover = 1.025,
  perspective = 800,
  'aria-hidden': ariaHidden,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stateRef = useRef<TiltState>({
    rx: 0,
    ry: 0,
    s: 1,
    targetRx: 0,
    targetRy: 0,
    targetS: 1,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches && cardRef.current) {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        stateRef.current = { rx: 0, ry: 0, s: 1, targetRx: 0, targetRy: 0, targetS: 1 };
        cardRef.current.style.transform = '';
      }
    };
    sync();

    if (mq.addEventListener) {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const scheduleFrame = () => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const el = cardRef.current;
      const st = stateRef.current;
      if (!el) {
        rafRef.current = null;
        return;
      }

      // Smooth exponential damping (crisp follow on move, calm settle on leave)
      const ease = 0.14;
      st.rx += (st.targetRx - st.rx) * ease;
      st.ry += (st.targetRy - st.ry) * ease;
      st.s += (st.targetS - st.s) * ease;

      const settled =
        Math.abs(st.targetRx - st.rx) < 0.02 &&
        Math.abs(st.targetRy - st.ry) < 0.02 &&
        Math.abs(st.targetS - st.s) < 0.0005;

      if (settled) {
        st.rx = st.targetRx;
        st.ry = st.targetRy;
        st.s = st.targetS;
      }

      if (st.rx === 0 && st.ry === 0 && st.s === 1) {
        el.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      } else {
        el.style.transform = `perspective(${perspective}px) rotateX(${st.rx.toFixed(
          2
        )}deg) rotateY(${st.ry.toFixed(2)}deg) scale3d(${st.s.toFixed(4)}, ${st.s.toFixed(
          4
        )}, 1)`;
      }

      if (settled) {
        rafRef.current = null;
      } else {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handlePointerEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    setHovered(true);
    stateRef.current.targetS = scaleOnHover;
    scheduleFrame();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    const normX = Math.max(-1, Math.min(1, offsetX / (rect.width / 2)));
    const normY = Math.max(-1, Math.min(1, offsetY / (rect.height / 2)));

    // Tilt gently toward cursor (no flip, no glare)
    stateRef.current.targetRx = -normY * rotateAmplitude;
    stateRef.current.targetRy = normX * rotateAmplitude;
    stateRef.current.targetS = scaleOnHover;
    scheduleFrame();
  };

  const handlePointerLeave = () => {
    setHovered(false);
    if (reducedMotion) return;
    stateRef.current.targetRx = 0;
    stateRef.current.targetRy = 0;
    stateRef.current.targetS = 1;
    scheduleFrame();
  };

  return (
    <div
      ref={cardRef}
      aria-hidden={ariaHidden}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`transform-gpu transition-[box-shadow,border-color,background-color] duration-300 ease-out will-change-transform ${className}`.trim()}
      style={{
        ...style,
        backgroundColor: hovered
          ? 'var(--details-card-bg-hover)'
          : style?.backgroundColor ?? 'var(--details-card-bg)',
        borderColor: hovered
          ? 'var(--details-border-strong)'
          : style?.borderColor ?? 'var(--details-border)',
        boxShadow: hovered
          ? 'var(--details-card-shadow-hover)'
          : style?.boxShadow ?? 'var(--details-card-shadow)',
      }}
    >
      {children}
    </div>
  );
}
