import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, IcedChain, Rain, easeInOut, ramp} from '../../components/fx';
import {Walker80} from '../../empire/parts';
import {MaskedFront, PufferCollar, PufferFront} from '../../drill/parts';
import {N} from '../../night/scenes';

export const W = 1080;
export const H = 1920;
export type ShotProps = {dur: number};

/** Masked man in hood + puffer + iced chains, full-frame coordinates (eye slit centre ≈ 540,731). */
export const Hooded: React.FC<{id: string; f: number; light: number; lookX?: number; glint?: number; rimRed?: number; rimColor?: string; rimKey?: string; chains?: boolean; swing?: number}> = ({
  id,
  f,
  light,
  lookX = 0,
  glint = 0.8,
  rimRed = 0,
  rimColor = N.red,
  rimKey = '#ff8a94',
  chains = true,
  swing = 0,
}) => (
  <g>
    <PufferFront id={`${id}-pf`} key1={N.steel} light={light * 0.8} />
    <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030 Z" fill="#0d1116" />
    <path d="M330 1030 C300 800 360 500 540 466 C720 500 780 800 750 1030" stroke={N.steel} strokeOpacity={0.35 * light} strokeWidth={4} fill="none" />
    {rimRed > 0 && <path d="M330 1030 C300 800 360 500 540 466" stroke={rimColor} strokeOpacity={rimRed * 0.85} strokeWidth={9} fill="none" style={{filter: 'blur(2px)'}} />}
    <path d="M400 1000 C380 800 420 560 540 532 C660 560 700 800 680 1000 Z" fill="#030407" />
    <g transform="translate(540 1000) scale(1.08) translate(-540 -1000)">
      <MaskedFront id={`${id}-m`} key1={rimRed > 0.3 ? rimKey : N.steel} light={light * 0.85} lookX={lookX} glint={glint} />
    </g>
    <PufferCollar key1={N.steel} light={light * 0.7} />
    {chains && (
      <>
        <IcedChain p0={[452, 1060]} c={[540 + swing * 14, 1260]} p1={[628, 1060]} links={22} r={10} light={0.3 + light * 0.6} sparkleSeed={`${id}c1`} frame={f} tint={N.ice} />
        <IcedChain p0={[436, 1066]} c={[540 + swing * 20, 1390]} p1={[644, 1066]} links={28} r={12} light={0.3 + light * 0.6} sparkleSeed={`${id}c2`} frame={f} tint={N.ice} />
      </>
    )}
  </g>
);

/* 1 ─ extreme close-up on the eyes */
export const Eyes: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const s = ramp(f, [0, dur], [2.7, 3.15]);
  const sweep = ramp(f, [6, 44], [-500, 1500], easeInOut);
  const lookX = ramp(f, [34, 44], [1, 0]);
  return (
    <AbsoluteFill style={{background: N.black}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={H} fill="#05070a" />
        <g transform={`translate(540 ${900 + Math.sin(f / 9) * 4}) scale(${s}) translate(-540 -731)`}>
          <Hooded id="ey" f={f} light={0.55} lookX={lookX} chains={false} />
        </g>
        <rect x={sweep} y={0} width={280} height={H} fill={N.red} opacity={0.28} style={{mixBlendMode: 'screen', filter: 'blur(60px)'}} />
      </svg>
      <Rain seed="ey" count={60} speed={30} length={120} angle={6} width={2.5} opacity={0.22} blur={2} frame={f} color={N.ice} />
    </AbsoluteFill>
  );
};

/* 2 ─ trainers splashing through wet pavement, ground-level tracking */
const Trainer: React.FC = () => (
  <g>
    <path d="M-10 0 L210 0 Q244 -4 238 -34 Q222 -74 150 -84 L66 -116 L6 -118 Q-14 -64 -10 0 Z" fill="#dfe6ec" />
    <path d="M-10 -4 L238 -4" stroke="#8c98a4" strokeWidth={14} />
    <path d="M70 -100 L140 -76" stroke="#5d6874" strokeWidth={6} strokeDasharray="10 8" />
    <path d="M30 -40 L190 -60" stroke={N.red} strokeWidth={10} opacity={0.85} />
    <path d="M6 -118 Q-10 -150 20 -170 L70 -160 L66 -116 Z" fill="#c4ccd4" />
  </g>
);

export const Feet: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const GY = 1330;
  const dp = (Math.PI * 1.1) / 30;
  const scroll = f * 14;
  const push = ramp(f, [0, dur], [1.0, 1.08]);
  const feet = [1, 0].map((i) => {
    const p = f * dp + i * Math.PI;
    const x = 480 + Math.sin(p) * 190;
    const lift = Math.max(0, Math.cos(p)) * 80;
    const since = ((((p - Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / dp;
    return {i, x, y: GY - lift, since};
  });
  const leg = (x: number, y: number, i: number) => {
    const hx = 470 + i * 30;
    return (
      <g key={`leg${i}`}>
        <path d={`M${hx} -200 Q${(hx + x) / 2 + 70} ${(y - 100) / 2} ${x + 60} ${y - 190}`} stroke={i ? '#141920' : '#20262f'} strokeWidth={190} fill="none" strokeLinecap="round" />
        <path d={`M${hx + 70} -200 Q${(hx + x) / 2 + 140} ${(y - 100) / 2} ${x + 150} ${y - 200}`} stroke={N.ice} strokeOpacity={i ? 0.15 : 0.4} strokeWidth={5} fill="none" />
      </g>
    );
  };
  const subject = (
    <g>
      {feet.map((ft) => (
        <g key={ft.i}>
          {leg(ft.x, ft.y, ft.i)}
          <g transform={`translate(${ft.x} ${ft.y}) scale(1.5)`} opacity={ft.i ? 0.75 : 1}>
            <Trainer />
          </g>
        </g>
      ))}
    </g>
  );
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={push} originX={540} originY={GY} y={Math.sin(f / 4.5) * 4}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect width={W} height={GY} fill="#080b10" />
          {/* far street bokeh, parallax */}
          {[...Array(16)].map((_, i) => {
            const x = ((random(`fb${i}`) * 1600 - f * 4) % 1600 + 1600) % 1600 - 250;
            return <circle key={i} cx={x} cy={1000 + random(`fby${i}`) * 260} r={30 + random(`fbr${i}`) * 50} fill={random(`fbc${i}`) < 0.25 ? N.red : random(`fbd${i}`) < 0.3 ? N.sodium : N.steel} opacity={0.18} style={{filter: 'blur(14px)'}} />;
          })}
          {/* wet pavement */}
          <rect y={GY} width={W} height={H - GY} fill="#10151b" />
          {[...Array(6)].map((_, k) => {
            const x = ((k * 260 - scroll) % 1560 + 1560) % 1560 - 240;
            return <line key={k} x1={x} y1={GY} x2={540 + (x - 540) * 3.2} y2={H} stroke="#05070a" strokeWidth={6} />;
          })}
          {[0, 1, 2].map((k) => (
            <line key={`h${k}`} x1={0} y1={GY + 60 + k * k * 80} x2={W} y2={GY + 60 + k * k * 80} stroke="#05070a" strokeWidth={4} />
          ))}
          {/* reflection */}
          <g transform={`translate(0 ${2 * GY}) scale(1 -1)`} opacity={0.28} style={{filter: 'blur(3px)'}}>
            {subject}
          </g>
          <rect y={GY} width={W} height={H - GY} fill="#10151b" opacity={0.3} />
          {/* rain rings on the ground */}
          {[...Array(18)].map((_, i) => {
            const t = ((f + random(`rr${i}`) * 20) % 20) / 20;
            const x = ((random(`rx${i}`) * 1400 - scroll) % 1400 + 1400) % 1400 - 160;
            return <ellipse key={i} cx={x} cy={GY + 30 + random(`ry${i}`) * 500} rx={6 + t * 50} ry={2 + t * 12} fill="none" stroke={N.ice} strokeOpacity={0.35 * (1 - t)} strokeWidth={2} />;
          })}
          {subject}
          {/* splashes on landing */}
          {feet.map((ft) =>
            ft.since < 12
              ? [...Array(10)].map((_, k) => {
                  const tt = ft.since / 12;
                  const dx = (random(`sp${ft.i}${k}`) - 0.5) * 320 * tt;
                  const dy = -170 * tt * (0.5 + random(`sq${ft.i}${k}`)) + 300 * tt * tt;
                  return <circle key={`${ft.i}${k}`} cx={ft.x + 160 + dx} cy={GY - 6 + dy} r={5 + random(`sr${k}`) * 5} fill={N.ice} opacity={0.7 * (1 - tt)} />;
                })
              : null,
          )}
        </svg>
      </CameraRig>
      <Rain seed="ft" count={60} speed={34} length={90} angle={4} width={2} opacity={0.2} frame={f} color={N.ice} />
    </AbsoluteFill>
  );
};

/* 3 ─ tiled underpass, he walks toward camera */
export const Underpass: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const VPX = 540;
  const VPY = 860;
  const F = 900;
  const P = (x: number, y: number, z: number) => [VPX + (x * F) / z, VPY - (y * F) / z];
  const q = (pts: number[][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const travel = f * 0.05;
  const manZ = 7.5 - f * 0.07;
  const [mx, my] = P(0, -1.5, manZ);
  const msc = (1.8 * F) / manZ / 1016;
  const panel = (z: number, i: number) => (random(`up${i}-${Math.floor(f / 2)}`) > (i === 2 ? 0.45 : 0.95) ? 0.15 : 1);
  return (
    <AbsoluteFill style={{background: N.black}}>
      <CameraRig scale={ramp(f, [0, dur], [1.0, 1.1])} originX={540} originY={860} rotate={ramp(f, [0, dur], [-1.2, 0.6])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect width={W} height={H} fill="#0d1218" />
          {/* walls, ceiling, floor */}
          <polygon points={q([P(-2, 1.3, 0.4), P(-2, 1.3, 60), P(-2, -1.5, 60), P(-2, -1.5, 0.4)])} fill="#1b232c" />
          <polygon points={q([P(2, 1.3, 0.4), P(2, 1.3, 60), P(2, -1.5, 60), P(2, -1.5, 0.4)])} fill="#18202a" />
          <polygon points={q([P(-2, 1.3, 0.4), P(-2, 1.3, 60), P(2, 1.3, 60), P(2, 1.3, 0.4)])} fill="#0e1319" />
          <polygon points={q([P(-2, -1.5, 0.4), P(-2, -1.5, 60), P(2, -1.5, 60), P(2, -1.5, 0.4)])} fill="#141a21" />
          {/* tile courses along the walls */}
          {[-1.1, -0.7, -0.3, 0.1, 0.5, 0.9].map((y) =>
            [-2, 2].map((x) => {
              const [a, b] = P(x, y, 0.5);
              const [c, d] = P(x, y, 60);
              return <line key={`${x}${y}`} x1={a} y1={b} x2={c} y2={d} stroke="#0a0e13" strokeWidth={3} />;
            }),
          )}
          {[...Array(40)].map((_, k) => {
            const z = 0.6 + k * 0.6 - (travel % 0.6);
            return [-2, 2].map((x) => {
              const [a, b] = P(x, 1.3, z);
              const [c, d] = P(x, -1.5, z);
              return <line key={`${k}${x}`} x1={a} y1={b} x2={c} y2={d} stroke="#0a0e13" strokeWidth={Math.max(1, 6 / z)} />;
            });
          })}
          {/* jagged tags on the left wall */}
          {[0, 1].map((i) => {
            const z = 2.4 + i * 4 - travel;
            if (z < 0.7) return null;
            const pts = [...Array(9)].map((_, k) => P(-2, -0.4 + (random(`tg${i}${k}`) - 0.5) * 0.6, z + k * 0.18));
            return <polyline key={i} points={q(pts)} stroke={i ? N.red : '#9aa6b0'} strokeOpacity={0.35} strokeWidth={Math.max(2, 18 / z)} fill="none" />;
          })}
          {/* ceiling panels */}
          {[...Array(14)].map((_, k) => {
            const z = 2.6 + k * 2.5 - (travel % 2.5);
            const lit = panel(z, k);
            const [fx, fy] = P(0, -1.5, z + 0.4);
            return (
              <g key={`p${k}`}>
                <polygon points={q([P(-0.45, 1.29, z), P(0.45, 1.29, z), P(0.45, 1.29, z + 0.8), P(-0.45, 1.29, z + 0.8)])} fill={lit > 0.5 ? '#eef5ff' : '#2a333d'} />
                <ellipse cx={fx} cy={fy} rx={Math.min(400, 1100 / z)} ry={Math.min(90, 220 / z)} fill={N.steel} opacity={0.12 * lit} style={{filter: 'blur(10px)'}} />
              </g>
            );
          })}
          <circle cx={VPX} cy={VPY} r={140} fill={N.steel} opacity={0.2} style={{filter: 'blur(40px)'}} />
          {/* him */}
          <g transform={`translate(${mx} ${my}) scale(${msc})`}>
            <Walker80 f={f} rim={N.ice} rimStrength={0.7} variant="hood" tone="cold" />
          </g>
          <ellipse cx={mx} cy={my + 4} rx={150 * msc * 1.4} ry={18 * msc} fill="#000" opacity={0.6} />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 4 ─ tilt up from the chains to the mask */
export const Chain: React.FC<ShotProps> = ({dur}) => {
  const f = useCurrentFrame();
  const cy = ramp(f, [0, dur], [1330, 900], easeInOut);
  const s = ramp(f, [0, dur], [2.4, 2.0]);
  const swing = Math.sin(f / 9);
  const sweep = ramp(f, [10, 50], [-600, 1600]);
  return (
    <AbsoluteFill style={{background: N.black}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={H} fill="#080b10" />
        <g transform={`translate(540 960) scale(${s}) translate(-540 ${-cy}) rotate(${swing * 0.6} 540 1000)`}>
          <Hooded id="ch" f={f * 2} light={0.75} swing={swing} glint={1} />
        </g>
        <polygon points={`${sweep},0 ${sweep + 260},0 ${sweep - 340},${H} ${sweep - 600},${H}`} fill={N.ice} opacity={0.12} style={{mixBlendMode: 'screen', filter: 'blur(40px)'}} />
      </svg>
    </AbsoluteFill>
  );
};
