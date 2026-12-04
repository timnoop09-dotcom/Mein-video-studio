import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {BG, amber, ink, shade} from '../theme';

export const VP = {x: 540, y: 900}; // vanishing point

// Night sky + ground with a warm horizon glow from the approaching train.
export const Sky: React.FC<{glow?: number}> = ({glow = 0.25}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={BG} /><stop offset="0.47" stopColor="#151B27" /><stop offset="0.48" stopColor="#0D121B" /><stop offset="1" stopColor={BG} />
      </linearGradient>
      <radialGradient id="hz" cx="0.5" cy="0.47" r="0.5"><stop offset="0" stopColor={amber(glow)} /><stop offset="1" stopColor={amber(0)} /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    <rect width={1080} height={1920} fill="url(#hz)" />
    {/* distant poles and tree line */}
    <path d="M0 905 L60 880 L110 895 L170 860 L230 890 L300 870 L380 895 L460 885 L620 888 L700 870 L780 893 L860 862 L940 890 L1010 872 L1080 895 L1080 910 L0 910 Z" fill={shade(0.9)} />
    {[120, 300, 820, 1000].map((x, i) => (
      <g key={i} stroke={shade(1)} strokeWidth={6 - i % 2 * 2}>
        <line x1={x} y1={700 + i * 20} x2={x} y2={910} />
        <line x1={x - 30} y1={720 + i * 20} x2={x + 30} y2={720 + i * 20} />
      </g>
    ))}
    <path d="M0 720 Q 300 760 540 735 T 1080 730" stroke={shade(0.9)} strokeWidth={2} fill="none" />
  </svg>
);

// Perspective tracks. split = 0..1 draws the branch towards the right (track B).
export const Tracks: React.FC<{split?: number; branchLit?: number; jitter?: number}> = ({split = 0, branchLit = 0, jitter = 0}) => {
  const f = useCurrentFrame();
  const j = jitter * Math.sin(f * 2.3);
  const railX = (side: number, y: number) => {
    const p = (y - VP.y) / (1920 - VP.y);
    return VP.x + side * (8 + p * 250);
  };
  const ties = Array.from({length: 26}, (_, i) => VP.y + 1020 / (1 + i * 0.55));
  const bx = 900, by = 905; // branch vanishing point
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateY(${j}px)`}}>
      <defs>
        <linearGradient id="rail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ink(0.15)} /><stop offset="1" stopColor={ink(0.75)} /></linearGradient>
      </defs>
      {/* gravel bed */}
      <path d={`M${VP.x - 20} ${VP.y} L${VP.x + 20} ${VP.y} L${VP.x + 420} 1920 L${VP.x - 420} 1920 Z`} fill={ink(0.04)} />
      {ties.map((y, i) => {
        const l = railX(-1.35, y), r = railX(1.35, y), h = Math.max(2, (y - VP.y) * 0.05);
        return <rect key={i} x={l} y={y} width={r - l} height={h} fill={ink(0.09)} stroke={shade(0.9)} strokeWidth={1} />;
      })}
      {[-1, 1].map((s) => (
        <g key={s}>
          <line x1={railX(s, VP.y)} y1={VP.y} x2={railX(s, 1920)} y2={1920} stroke="url(#rail)" strokeWidth={9} />
          <line x1={railX(s, VP.y) - 1} y1={VP.y} x2={railX(s, 1920) - 3} y2={1920} stroke={amber(0.35)} strokeWidth={2} />
        </g>
      ))}
      {split > 0 && (
        <g opacity={split}>
          <path d={`M${railX(1, 1500)} 1500 Q ${720} 1150 ${bx} ${by}`} stroke={branchLit ? amber(0.4 + 0.6 * branchLit) : ink(0.5)} strokeWidth={8} fill="none" />
          <path d={`M${railX(1, 1700) + 120} 1700 Q ${830} 1180 ${bx + 14} ${by}`} stroke={branchLit ? amber(0.4 + 0.6 * branchLit) : ink(0.5)} strokeWidth={8} fill="none" />
        </g>
      )}
    </svg>
  );
};

// Train headlight at the vanishing point, with a beam cone down the tracks.
export const Headlight: React.FC<{r: number; x?: number; y?: number; beam?: number}> = ({r, x = VP.x, y = VP.y - 12, beam = 0.18}) => {
  const f = useCurrentFrame();
  const flick = 1 + 0.04 * Math.sin(f * 1.9) + 0.03 * Math.sin(f * 4.1);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id="hl"><stop offset="0" stopColor="#FFF6E0" /><stop offset="0.12" stopColor={amber(0.95)} /><stop offset="0.45" stopColor={amber(0.25)} /><stop offset="1" stopColor={amber(0)} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={amber(beam)} /><stop offset="1" stopColor={amber(0)} /></linearGradient>
      </defs>
      <path d={`M${x - r * 0.3} ${y} L${x + r * 0.3} ${y} L${x + 520} 1920 L${x - 520} 1920 Z`} fill="url(#beam)" />
      <circle cx={x} cy={y} r={r * 6 * flick} fill="url(#hl)" />
      <circle cx={x} cy={y} r={r * 0.55} fill="#FFF6E0" />
    </svg>
  );
};

// Fine diagonal rain, deterministic per frame.
export const Rain: React.FC<{n?: number; opacity?: number}> = ({n = 150, opacity = 0.35}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, i) => {
        const sp = 38 + random(`s${i}`) * 30, len = 26 + random(`l${i}`) * 40;
        const x = (random(`x${i}`) * 1300 - 110 + f * 6) % 1300 - 110;
        const y = ((random(`y${i}`) * 2100 + f * sp) % 2100) - 120;
        return <line key={i} x1={x} y1={y} x2={x - len * 0.22} y2={y + len} stroke={ink(opacity * (0.4 + random(`o${i}`) * 0.6))} strokeWidth={1.6} />;
      })}
    </svg>
  );
};

export const Fog: React.FC<{y?: number; o?: number}> = ({y = 900, o = 0.12}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs><filter id="fb"><feGaussianBlur stdDeviation="40" /></filter></defs>
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={300 + i * 280 + Math.sin(f / 40 + i) * 60} cy={y + i * 30} rx={420} ry={60 + i * 15} fill={ink(o)} filter="url(#fb)" />
      ))}
    </svg>
  );
};

export const Vignette: React.FC<{o?: number}> = ({o = 0.85}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, ${shade(0)} 40%, ${shade(o)} 100%)`}} />
);

export const Grain = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 12} /></filter>
      <rect width={1080} height={1920} filter="url(#gr)" />
    </svg>
  );
};

// Spark particles flying from a point.
export const Sparks: React.FC<{x: number; y: number; at: number[]}> = ({x, y, at}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      {at.flatMap((t0, k) => Array.from({length: 12}, (_, i) => {
        const age = f - t0; if (age < 0 || age > 14) return null;
        const a = -Math.PI * (0.1 + random(`a${k}${i}`) * 0.8), v = 14 + random(`v${k}${i}`) * 18;
        const px = x + Math.cos(a) * v * age, py = y + Math.sin(a) * v * age + 1.2 * age * age;
        return <line key={`${k}${i}`} x1={px} y1={py} x2={px - Math.cos(a) * 14} y2={py - Math.sin(a) * 14} stroke={amber(1 - age / 14)} strokeWidth={3} strokeLinecap="round" />;
      }))}
    </svg>
  );
};
