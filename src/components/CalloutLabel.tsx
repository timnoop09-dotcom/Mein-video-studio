import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {ACCENT, FONT, INK, amber, shade} from '../theme';

// Callout box with an animated leader line pointing at (tx, ty).
export const CalloutLabel: React.FC<{x: number; y: number; tx: number; ty: number; title: string; sub?: string; at?: number}> = ({x, y, tx, ty, title, sub, at = 0}) => {
  const f = useCurrentFrame() - at;
  const p = interpolate(f, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const q = interpolate(f, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={tx} y1={ty} x2={tx + (x - tx) * p} y2={ty + (y - ty) * p} stroke={ACCENT} strokeWidth={3} />
        <circle cx={tx} cy={ty} r={9 * p} fill={ACCENT} />
        <circle cx={tx} cy={ty} r={22 * p} fill="none" stroke={amber(0.5)} strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: x, top: y - 40, opacity: q, transform: `translateY(${(1 - q) * 12}px)`, fontFamily: FONT,
        background: shade(0.85), border: `2px solid ${ACCENT}`, borderRadius: 10, padding: '12px 22px'}}>
        <div style={{color: ACCENT, fontWeight: 800, fontSize: 38}}>{title}</div>
        {sub && <div style={{color: INK, fontWeight: 500, fontSize: 28, opacity: 0.85}}>{sub}</div>}
      </div>
    </>
  );
};
