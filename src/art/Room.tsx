import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {flicker, noise1} from '../anim';
import {BG, SIL, ink} from '../theme';

/** Dim wall with a narrow rainy window (cool light) and wandering rain shadows. */
export const Wall: React.FC<{p: string; lamp?: number}> = ({p, lamp = 1}) => {
  const f = useCurrentFrame();
  const wx = 110, wy = 300, ww = 230, wh = 760;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1200} fill={BG} />
      {/* cool window light spilling on the wall */}
      <path d={`M ${wx + ww} ${wy} L ${wx + ww + 520} ${wy + 260} L ${wx + ww + 560} ${wy + wh + 200} L ${wx + ww} ${wy + wh} Z`} fill={ink(0.05)} filter={`url(#${p}-blur30)`} />
      {/* rain shadows wandering down the lit wall */}
      <g opacity={0.5} filter={`url(#${p}-blur12)`}>
        {new Array(14).fill(0).map((_, i) => {
          const x = wx + ww + 60 + random(`rs${i}`) * 420;
          const y = wy + ((random(`ry${i}`) * 900 + f * (1.2 + random(`rv${i}`) * 1.4)) % 900);
          return <ellipse key={i} cx={x} cy={y} rx={6 + random(`rw${i}`) * 8} ry={18 + random(`rh${i}`) * 26} fill={SIL} opacity={0.7} />;
        })}
      </g>
      {/* window */}
      <rect x={wx - 16} y={wy - 16} width={ww + 32} height={wh + 32} rx={6} fill={SIL} />
      <rect x={wx} y={wy} width={ww} height={wh} fill={`url(#${p}-cool)`} />
      {/* distant city glow through the glass */}
      {new Array(18).fill(0).map((_, i) => (
        <circle key={i} cx={wx + 20 + random(`cg${i}`) * (ww - 40)} cy={wy + wh * 0.55 + random(`cgy${i}`) * wh * 0.4} r={4 + random(`cgr${i}`) * 10}
          fill={ink(0.12 + 0.12 * random(`cga${i}`))} filter={`url(#${p}-blur4)`} />
      ))}
      {/* drops and runs on the glass */}
      {new Array(36).fill(0).map((_, i) => {
        const x = wx + 8 + random(`wd${i}`) * (ww - 16);
        const sp = random(`wv${i}`) < 0.3 ? 3 + random(`wvv${i}`) * 4 : 0.15;
        const y = wy + ((random(`wy${i}`) * wh + f * sp) % wh);
        const r = 2 + random(`wr${i}`) * 4;
        return (
          <g key={i}>
            {sp > 1 && <line x1={x} y1={Math.max(wy, y - 60)} x2={x} y2={y} stroke={ink(0.12)} strokeWidth={r * 0.6} />}
            <ellipse cx={x} cy={y} rx={r * 0.8} ry={r} fill={ink(0.3)} />
          </g>
        );
      })}
      <rect x={wx + ww / 2 - 5} y={wy} width={10} height={wh} fill={SIL} />
      <rect x={wx} y={wy + wh * 0.42} width={ww} height={10} fill={SIL} />
      {/* faint lamp warmth on the wall */}
      <ellipse cx={850} cy={900} rx={420} ry={340} fill={`url(#${p}-warm)`} opacity={0.35 * lamp * flicker('lampw', f, 0.06)} />
    </g>
  );
};

/** Dark wooden desk top with glossy grain, lit by the lamp. */
export const Desk: React.FC<{p: string; top?: number; lampX?: number}> = ({p, top = 1150, lampX = 860}) => {
  const f = useCurrentFrame();
  const lines = new Array(46).fill(0).map((_, i) => {
    const t = i / 45;
    const y = top + 8 + Math.pow(t, 1.5) * (1980 - top);
    const a = (random(`ga${i}`) - 0.5) * 40 * (0.3 + t);
    const b = (random(`gb${i}`) - 0.5) * 50 * (0.3 + t);
    return {y, a, b, o: 0.025 + random(`go${i}`) * 0.05, w: 1 + t * 2.5};
  });
  return (
    <g>
      <rect x={0} y={top} width={1080} height={1920 - top + 100} fill="#0E1016" />
      {lines.map((l, i) => (
        <path key={i} d={`M -60 ${l.y} C 280 ${l.y + l.a}, 640 ${l.y - l.b}, 1140 ${l.y + l.a * 0.6}`} stroke={ink(l.o)} strokeWidth={l.w} fill="none" />
      ))}
      {/* knot */}
      <ellipse cx={260} cy={top + 420} rx={70} ry={16} stroke={ink(0.05)} strokeWidth={2} fill="none" />
      <ellipse cx={260} cy={top + 420} rx={40} ry={8} stroke={ink(0.05)} strokeWidth={2} fill="none" />
      {/* lamp pool + window sheen */}
      <ellipse cx={lampX - 120} cy={top + 300} rx={560} ry={260} fill={`url(#${p}-warm)`} opacity={0.55 * flicker('lampd', f, 0.07)} />
      <path d={`M 120 ${top} L 420 ${top} L 760 1920 L 0 1920 L 0 ${top + 300} Z`} fill={ink(0.025)} filter={`url(#${p}-blur30)`} />
      {/* back edge */}
      <rect x={0} y={top - 6} width={1080} height={10} fill={ink(0.09)} />
      <rect x={0} y={top + 4} width={1080} height={40} fill={SIL} opacity={0.35} filter={`url(#${p}-blur12)`} />
      {/* moving rain shadow across desk */}
      <g opacity={0.25} filter={`url(#${p}-blur30)`}>
        {new Array(6).fill(0).map((_, i) => (
          <ellipse key={i} cx={200 + i * 120 + noise1(`dsx${i}`, f / 40) * 40} cy={top + 200 + ((f * 1.5 + i * 160) % 700)} rx={30} ry={70} fill={SIL} />
        ))}
      </g>
    </g>
  );
};

/** Small desk lamp with a warm, slightly unsteady glow. */
export const Lamp: React.FC<{p: string; x?: number; y?: number; on?: number}> = ({p, x = 900, y = 1180, on = 1}) => {
  const f = useCurrentFrame();
  const fl = flicker('lamp', f, 0.08) * on;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={-90} cy={-380} rx={330} ry={300} fill={`url(#${p}-warm)`} opacity={0.6 * fl} />
      <path d="M -60 -470 L 60 -470 L 0 0" fill="none" />
      <ellipse cx={0} cy={0} rx={70} ry={16} fill={SIL} />
      <rect x={-6} y={-300} width={12} height={300} fill={SIL} transform="rotate(8)" />
      <line x1={42} y1={-297} x2={-100} y2={-420} stroke={SIL} strokeWidth={12} strokeLinecap="round" />
      <path d="M -170 -470 L -40 -470 L -10 -380 L -200 -380 Z" fill={SIL} transform="rotate(-14, -100, -420)" />
      <ellipse cx={-118} cy={-372} rx={78} ry={12} fill={ink(0.85 * fl)} transform="rotate(-14, -100, -420)" filter={`url(#${p}-blur4)`} />
      {/* light cone */}
      <path d="M -190 -370 L -40 -390 L 120 120 L -520 120 Z" fill={ink(0.05 * fl)} filter={`url(#${p}-blur30)`} />
    </g>
  );
};
