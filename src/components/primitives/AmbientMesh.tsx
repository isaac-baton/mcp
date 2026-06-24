import { useEffect, useRef, useState, type CSSProperties } from 'react';

export interface AmbientMeshProps {
  /** Mesh opacity. Default 0.05. */
  opacity?: number;
  className?: string;
}

/**
 * A faint, slow-drifting dot-grid + connection-line mesh that sits behind the
 * hero, evoking a live network without noise. CSS transform drift,
 * pointer-events:none, aria-hidden. Frozen under prefers-reduced-motion via the
 * media query in the injected keyframe block.
 *
 * The drift loop is paused (via a class toggle driven by IntersectionObserver)
 * whenever the mesh is scrolled out of view, so the compositor idles instead of
 * running a 40s keyframe forever off-screen.
 *
 * GPU-friendly: animates only transform on a single layer.
 */
export default function AmbientMesh({ opacity = 0.05, className }: AmbientMeshProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { rootMargin: '0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const style: CSSProperties = {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    opacity,
  };

  return (
    <div ref={ref} className={className} style={style} aria-hidden>
      <div className={`rds-mesh-layer ${visible ? 'rds-mesh-layer--active' : 'rds-mesh-layer--paused'}`}>
        <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
          <defs>
            <pattern id="rds-mesh-dots" width="44" height="44" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="var(--color-ink)" />
            </pattern>
            <pattern id="rds-mesh-lines" width="132" height="132" patternUnits="userSpaceOnUse">
              <path
                d="M0 66 H132 M66 0 V132"
                stroke="var(--color-ink)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect x="-20%" y="-20%" width="140%" height="140%" fill="url(#rds-mesh-lines)" opacity="0.5" />
          <rect x="-20%" y="-20%" width="140%" height="140%" fill="url(#rds-mesh-dots)" />
        </svg>
      </div>
      <style>{MESH_CSS}</style>
    </div>
  );
}

const MESH_CSS = `
.rds-mesh-layer {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  animation: rds-mesh-drift 40s linear infinite alternate;
}
/* Promote a compositor layer ONLY while the mesh is on-screen and drifting.
   Scrolled-away the hint is dropped so the layer idles clean — no page-life
   compositor promotion. */
.rds-mesh-layer--active {
  will-change: transform;
}
.rds-mesh-layer--paused {
  animation-play-state: paused;
}
@keyframes rds-mesh-drift {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-32px, -24px, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .rds-mesh-layer { animation: none; }
}
`;
