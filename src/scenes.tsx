import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';

const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.45, 0, 0.55, 1);

// ---------- shared bits ----------
export const Dust: React.FC<{n?: number; seed: string; x0?: number; x1?: number; y0?: number; y1?: number; color?: string}> = ({
  n = 40, seed, x0 = 0, x1 = W, y0 = 0, y1 = H, color = '#fff3dc',
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const x = x0 + ((r('x') * (x1 - x0) + Math.sin(f / (40 + r('s') * 60) + r('p') * 6) * 30 + f * (r('vx') - 0.5) * 0.6) % (x1 - x0));
        const y = y0 + ((r('y') * (y1 - y0) - f * (0.2 + r('vy') * 0.6) + (y1 - y0) * 4) % (y1 - y0));
        const size = 1.2 + r('r') * 3.5;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 20 + r('t') * 10));
        return <circle key={i} cx={x} cy={y} r={size} fill={color} opacity={(0.25 + r('o') * 0.6) * tw} filter={size > 3.5 ? 'url(#soft)' : undefined} />;
      })}
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" /></filter>
    <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40" /></filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="glowBig" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="22" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
);

// ---------- 1. Arena drone push-in ----------
export const SceneArena: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 180], [1, 1.75], {...clamp, easing: Easing.in(Easing.quad)});
  const ty = interpolate(f, [0, 180], [0, -60], clamp);
  const sway = Math.sin(f / 37) * 6;
  const cx = 540, gy = 1180;
  const buildings = new Array(26).fill(0).map((_, i) => {
    const r = (k: string) => random(`b-${i}-${k}`);
    const w = 40 + r('w') * 70;
    const x = (i / 26) * W - 20 + r('x') * 30;
    const h = 120 + r('h') * (Math.abs(x - cx) > 330 ? 520 : 180);
    return {x, w, h, i};
  });
  const ring = (k: number) => {
    const ry = 30 + k * 26;
    const rx = 420 - k * 34;
    return {rx, ry, y: gy - 40 - k * 70};
  };
  const ArenaShape = (
    <g>
      {/* dome */}
      <path d={`M ${cx - 440} ${gy} C ${cx - 430} ${gy - 260}, ${cx - 220} ${gy - 360}, ${cx} ${gy - 368} C ${cx + 220} ${gy - 360}, ${cx + 430} ${gy - 260}, ${cx + 440} ${gy} Z`} fill="url(#domeG)" />
      {[0, 1, 2, 3].map((k) => {
        const r = ring(k);
        const dash = (f * (k % 2 ? -4 : 3)) % 200;
        return (
          <g key={k}>
            <ellipse cx={cx} cy={r.y} rx={r.rx} ry={r.ry} fill="none" stroke="#ff1a3d" strokeWidth={k === 0 ? 7 : 4} opacity={0.9} filter="url(#glow)" strokeDasharray={k === 1 ? '60 22' : undefined} strokeDashoffset={dash} />
          </g>
        );
      })}
      {/* facade LED band */}
      <rect x={cx - 300} y={gy - 120} width={600} height={46} fill="#0b1220" />
      {new Array(30).fill(0).map((_, i) => (
        <rect key={i} x={cx - 296 + i * 20} y={gy - 116} width={14} height={38} fill={i % 3 === Math.floor(f / 6) % 3 ? '#ff2b4a' : '#3aa7c9'} opacity={0.55 + 0.45 * Math.sin(i + f / 5)} />
      ))}
      {/* entrances */}
      {new Array(9).fill(0).map((_, i) => (
        <rect key={i} x={cx - 360 + i * 85} y={gy - 54} width={50} height={54} fill="#7fd6ff" opacity={0.35} />
      ))}
    </g>
  );
  return (
    <AbsoluteFill style={{background: '#02040a'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#010205" />
            <stop offset="0.5" stopColor="#06101f" />
            <stop offset="0.62" stopColor="#14263f" />
            <stop offset="0.64" stopColor="#3a0f1c" />
          </linearGradient>
          <linearGradient id="domeG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a2a40" />
            <stop offset="1" stopColor="#060b14" />
          </linearGradient>
          <linearGradient id="groundG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1220" />
            <stop offset="1" stopColor="#010204" />
          </linearGradient>
          <linearGradient id="beamG" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#9fe3ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#9fe3ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform={`translate(${cx + sway} ${gy + ty}) scale(${s}) translate(${-cx} ${-gy})`}>
          <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#skyG)" />
          {/* search beams */}
          {[-1, 1].map((d) => (
            <polygon key={d} points={`${cx + d * 200},${gy - 300} ${cx + d * 200 + Math.sin(f / 30 + d) * 400 * d - 90},-300 ${cx + d * 200 + Math.sin(f / 30 + d) * 400 * d + 90},-300`} fill="url(#beamG)" filter="url(#blur14)" />
          ))}
          {/* skyline */}
          {buildings.map((b) => (
            <g key={b.i}>
              <rect x={b.x} y={gy - b.h} width={b.w} height={b.h} fill="#050a14" />
              {new Array(Math.floor(b.h / 26)).fill(0).map((_, j) =>
                [0, 1, 2].map((c) =>
                  random(`w${b.i}-${j}-${c}`) > 0.72 ? (
                    <rect key={`${j}-${c}`} x={b.x + 8 + c * (b.w / 3.2)} y={gy - b.h + 12 + j * 26} width={6} height={9} fill={random(`wc${b.i}${j}${c}`) > 0.8 ? '#ff4d5e' : '#8fd3ff'} opacity={0.5} />
                  ) : null,
                ),
              )}
            </g>
          ))}
          {/* ground + reflection */}
          <rect x={-400} y={gy} width={W + 800} height={H} fill="url(#groundG)" />
          <g transform={`translate(0 ${2 * gy}) scale(1 -1)`} opacity={0.38} filter="url(#blur6)">{ArenaShape}</g>
          {[...new Array(14)].map((_, i) => (
            <rect key={i} x={cx - 420 + i * 62} y={gy + 10} width={6} height={260 + random(`rf${i}`) * 300} fill={i % 2 ? '#ff1a3d' : '#2fa3d6'} opacity={0.22} filter="url(#blur6)" />
          ))}
          {ArenaShape}
          {/* fog */}
          {new Array(9).fill(0).map((_, i) => {
            const r = (k: string) => random(`fog${i}${k}`);
            const x = ((r('x') * 1600 + f * (0.6 + r('v'))) % 1700) - 300;
            return <ellipse key={i} cx={x} cy={gy - 60 + r('y') * 200} rx={300 + r('w') * 300} ry={60 + r('h') * 60} fill={i % 3 ? '#1b4f86' : '#123456'} opacity={0.35} filter="url(#blur40)" />;
          })}
        </g>
        {/* foreground fog wash */}
        <rect x={0} y={1250} width={W} height={700} fill="#0d2a4a" opacity={0.25} filter="url(#blur40)" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 2. FBI hallway tracking ----------
const Agent: React.FC<{x: number; phase: number; scale: number}> = ({x, phase, scale}) => {
  const f = useCurrentFrame();
  const t = f / 7.5 + phase;
  const swing = Math.sin(t) * 0.32;
  const bob = Math.abs(Math.sin(t)) * 10;
  const glint = Math.max(0, Math.sin(f / 9 + phase * 3)) ** 12;
  return (
    <g transform={`translate(${x} ${1920 - bob}) scale(${scale})`}>
      {/* legs */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 55} -560) rotate(${s * swing * 25})`}>
          <path d="M -42 0 L 42 0 L 36 560 L -36 560 Z" fill="#05070b" />
          <path d="M 36 0 L 42 0 L 36 560 L 30 560 Z" fill="#3c6f8a" opacity={0.35} />
        </g>
      ))}
      {/* jacket */}
      <path d="M -170 -1080 Q -190 -1060 -175 -880 L -150 -520 L 150 -520 L 175 -880 Q 190 -1060 170 -1080 Q 0 -1120 -170 -1080 Z" fill="#070a10" />
      <path d="M 0 -1090 L 0 -520" stroke="#0f141c" strokeWidth={4} />
      {/* rim light */}
      <path d="M 170 -1080 Q 190 -1060 175 -880 L 150 -520" stroke="#7fc8e8" strokeWidth={5} fill="none" opacity={0.45} filter="url(#soft)" />
      <path d="M -170 -1080 Q -190 -1060 -175 -880 L -150 -520" stroke="#7fc8e8" strokeWidth={3} fill="none" opacity={0.25} />
      {/* arms */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 172} -1060) rotate(${-s * swing * 20})`}>
          <path d="M -32 0 L 32 0 L 26 470 L -26 470 Z" fill="#06080d" />
        </g>
      ))}
      {/* belt + badge */}
      <rect x={-152} y={-540} width={304} height={22} fill="#020304" />
      <g transform="translate(118 -560)">
        <path d="M 0 -18 L 16 -6 L 12 16 L -12 16 L -16 -6 Z" fill="#d9a531" />
        <path d="M 0 -18 L 16 -6 L 12 16 L -12 16 L -16 -6 Z" fill="#fff2b0" opacity={glint} />
        <g opacity={glint} filter="url(#glow)">
          <rect x={-70} y={-2} width={140} height={4} fill="#fff6d0" />
          <rect x={-2} y={-40} width={4} height={80} fill="#fff6d0" />
        </g>
      </g>
      {/* neck + head */}
      <rect x={-34} y={-1150} width={68} height={70} fill="#0a0c10" />
      <rect x={-50} y={-1100} width={100} height={20} fill="#d6dde6" opacity={0.25} />
      <ellipse cx={0} cy={-1225} rx={78} ry={96} fill="#07090d" />
      <path d="M 70 -1270 Q 82 -1220 66 -1160" stroke="#8fd0ee" strokeWidth={4} fill="none" opacity={0.4} />
    </g>
  );
};

export const SceneHallway: React.FC = () => {
  const f = useCurrentFrame();
  const vx = 540 + Math.sin(f / 23) * 8, vy = 820 + Math.sin(f / 11) * 4;
  const halfW = 1100, ceilH = 1000, floorH = 1300, focal = 1;
  const proj = (d: number, sx: number, sy: number) => [vx + (sx * halfW) / d, vy + (sy) / d];
  const L = 14, speed = 0.09;
  const panels = new Array(L).fill(0).map((_, i) => {
    const d = 1 + ((i * 1.1 - f * speed) % (L * 1.1) + L * 1.1) % (L * 1.1);
    return {d, i};
  }).sort((a, b) => b.d - a.d);
  const quad = (d0: number, d1: number, pts: (d: number) => number[][]) => {
    const a = pts(d0), b = pts(d1);
    return `${a[0].join(',')} ${a[1].join(',')} ${b[1].join(',')} ${b[0].join(',')}`;
  };
  const flick = random(`fl${Math.floor(f / 3)}`) > 0.85 ? 0.3 : 1;
  return (
    <AbsoluteFill style={{background: '#03060a'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <radialGradient id="hallFog" cx="0.5" cy="0.43" r="0.5">
            <stop offset="0" stopColor="#3d7d96" stopOpacity="0.55" />
            <stop offset="1" stopColor="#03060a" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* walls */}
        <polygon points={`0,0 ${vx - 90},${vy - 80} ${vx - 90},${vy + 110} 0,${H}`} fill="#0a141c" />
        <polygon points={`${W},0 ${vx + 90},${vy - 80} ${vx + 90},${vy + 110} ${W},${H}`} fill="#081018" />
        <polygon points={`0,0 ${W},0 ${vx + 90},${vy - 80} ${vx - 90},${vy - 80}`} fill="#050a10" />
        <polygon points={`0,${H} ${W},${H} ${vx + 90},${vy + 110} ${vx - 90},${vy + 110}`} fill="#060b10" />
        {/* far end + exit sign */}
        <rect x={vx - 90} y={vy - 80} width={180} height={190} fill="#122a36" />
        <rect x={vx - 22} y={vy - 66} width={44} height={14} fill="#ff2340" filter="url(#glow)" opacity={0.9} />
        {panels.map(({d, i}) => {
          const op = interpolate(d, [1, 4, 15], [1, 0.8, 0.05], clamp) * (i === 5 ? flick : 1);
          const ceil = quad(d, d + 0.35, (dd) => [proj(dd, -0.25, -ceilH), proj(dd, 0.25, -ceilH)]);
          const flo = quad(d, d + 0.35, (dd) => [proj(dd, -0.22, floorH), proj(dd, 0.22, floorH)]);
          const doorL = quad(d + 0.4, d + 0.75, (dd) => [proj(dd, -1, -ceilH * 0.45), proj(dd, -1, floorH)]);
          const doorR = quad(d + 0.4, d + 0.75, (dd) => [proj(dd, 1, -ceilH * 0.45), proj(dd, 1, floorH)]);
          return (
            <g key={i}>
              {i % 3 === 0 && <polygon points={doorL} fill="#02040a" opacity={op} />}
              {i % 4 === 1 && <polygon points={doorR} fill="#02040a" opacity={op} />}
              <polygon points={ceil} fill="#cfefff" opacity={op} filter="url(#glow)" />
              <polygon points={flo} fill="#9fd8f0" opacity={op * 0.25} filter="url(#blur14)" />
            </g>
          );
        })}
        <rect x={0} y={0} width={W} height={H} fill="url(#hallFog)" />
        <Agent x={330} phase={0} scale={0.98} />
        <Agent x={770} phase={Math.PI} scale={1.04} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 3. Macro documents ----------
export const SceneDocs: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 120], [1.0, 1.18], clamp);
  const focusBlur = interpolate(f, [0, 15, 35], [9, 3, 0], clamp);
  const draw = interpolate(f, [28, 100], [0, 1], {...clamp, easing: ease});
  const cx = 600, cy = 1060, rx = 330, ry = 70;
  const ang = -Math.PI * 0.95 + draw * Math.PI * 2.15;
  const penX = cx + Math.cos(ang) * rx, penY = cy + Math.sin(ang) * ry;
  const penIn = interpolate(f, [12, 28], [0, 1], clamp);
  const circ = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.08;
  const lines: [string, string, boolean?][] = [
    ['CONSULTING SERVICES AGREEMENT', '', true],
    ['Player', '█████████'],
    ['Term', '4 YEARS'],
    ['Base compensation', '$ 7,000,000.00'],
    ['Deferred bonus (ext.)', '$ 21,000,000.00'],
    ['Routing', 'HARBOR VISTA HLDGS · KY'],
    ['Disclosed to league office', 'NO'],
  ];
  return (
    <AbsoluteFill style={{background: '#050403'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <radialGradient id="spot" cx="0.55" cy="0.53" r="0.42">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="0.6" stopColor="#000" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000" stopOpacity="0.97" />
          </radialGradient>
          <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#120b08" />
            <stop offset="1" stopColor="#060403" />
          </linearGradient>
          <linearGradient id="pen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4a0610" />
            <stop offset="0.5" stopColor="#c0162e" />
            <stop offset="1" stopColor="#3a050c" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#desk)" />
        <g transform={`translate(540 1000) scale(${push}) rotate(-7) translate(-540 -1000)`}>
          {/* bank statement behind */}
          <g transform="translate(140 1260) rotate(9)" filter="url(#blur6)">
            <rect width={900} height={900} fill="#bdb7a8" />
            <text x={40} y={70} fontFamily="DejaVu Sans Mono" fontSize={34} fill="#222">OFFSHORE ACCOUNT STATEMENT · ****4471</text>
            {new Array(12).fill(0).map((_, i) => (
              <g key={i}>
                <text x={40} y={150 + i * 56} fontFamily="DejaVu Sans Mono" fontSize={28} fill="#333">{`2025-0${(i % 9) + 1}-1${i % 9}  WIRE IN  REF ${4400 + i * 37}`}</text>
                <text x={860} y={150 + i * 56} textAnchor="end" fontFamily="DejaVu Sans Mono" fontSize={28} fill={i === 4 || i === 9 ? '#8a0f1f' : '#333'}>{`$ ${(1.2 + random(`amt${i}`) * 3).toFixed(2)}M`}</text>
              </g>
            ))}
          </g>
          {/* main contract */}
          <g style={{filter: focusBlur > 0.2 ? `blur(${focusBlur}px)` : undefined}}>
            <rect x={80} y={560} width={960} height={1000} fill="#d9d3c4" />
            <rect x={80} y={560} width={960} height={10} fill="#8a0f1f" />
            <text x={140} y={660} fontFamily="DejaVu Serif" fontWeight="bold" fontSize={40} fill="#1a1a1a">{lines[0][0]}</text>
            <text x={140} y={710} fontFamily="DejaVu Sans Mono" fontSize={24} fill="#8a0f1f" letterSpacing={6}>CONFIDENTIAL · SIDE LETTER</text>
            {lines.slice(1).map(([a, b], i) => (
              <g key={i}>
                <text x={140} y={820 + i * 80} fontFamily="DejaVu Sans Mono" fontSize={32} fill="#2a2a2a">{a}</text>
                <line x1={140} x2={980} y1={836 + i * 80} y2={836 + i * 80} stroke="#9a9384" strokeDasharray="4 6" />
                <text x={980} y={820 + i * 80} textAnchor="end" fontFamily="DejaVu Sans Mono" fontWeight="bold" fontSize={34} fill="#111">{b}</text>
              </g>
            ))}
            {new Array(5).fill(0).map((_, i) => (
              <rect key={i} x={140} y={1340 + i * 34} width={820 - random(`ln${i}`) * 300} height={12} fill="#9e978a" />
            ))}
          </g>
          {/* red circle */}
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#c8102e" strokeWidth={9} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - draw)} transform={`rotate(-2 ${cx} ${cy})`} opacity={0.92} />
          {/* pen */}
          <g transform={`translate(${penX + (1 - penIn) * 300} ${penY - (1 - penIn) * 300}) rotate(-38)`} opacity={penIn}>
            <ellipse cx={-30} cy={30} rx={260} ry={30} fill="#000" opacity={0.45} filter="url(#blur14)" />
            <polygon points="0,0 34,-12 34,12" fill="#c9c2b0" />
            <rect x={34} y={-18} width={520} height={36} rx={14} fill="url(#pen)" />
            <rect x={60} y={-14} width={480} height={5} fill="#ff8a96" opacity={0.6} />
          </g>
        </g>
        <rect width={W} height={H} fill="url(#spot)" />
        <Dust seed="docs" n={55} x0={150} x1={950} y0={500} y1={1500} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 4. VIP skybox ----------
export const SceneSkybox: React.FC = () => {
  const f = useCurrentFrame();
  const dx = interpolate(f, [0, 180], [40, -60], clamp);
  const s = interpolate(f, [0, 180], [1.05, 1.15], clamp);
  const buzz = f > 70 && f < 95 ? Math.sin(f * 3) * 3 : 0;
  const screenOn = interpolate(f, [8, 20], [0.3, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#020305'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#040810" />
            <stop offset="1" stopColor="#0b1a2a" />
          </linearGradient>
          <radialGradient id="phoneGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#bfe6ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#bfe6ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(${540 + dx} 960) scale(${s}) translate(-540 -960)`}>
          {/* view through window: arena bowl */}
          <rect x={-200} y={300} width={1500} height={1200} fill="url(#bowl)" />
          {new Array(12).fill(0).map((_, i) => (
            <path key={i} d={`M -200 ${420 + i * 38} Q 540 ${560 + i * 42} 1300 ${420 + i * 38}`} stroke="#0f1d2c" strokeWidth={14} fill="none" />
          ))}
          {/* court */}
          <polygon points="250,1150 830,1150 1010,1420 70,1420" fill="#1d1712" />
          <polygon points="250,1150 830,1150 1010,1420 70,1420" fill="none" stroke="#6e8ea0" strokeWidth={3} opacity={0.6} />
          <line x1={540} y1={1150} x2={540} y2={1420} stroke="#6e8ea0" strokeWidth={3} opacity={0.6} />
          <ellipse cx={540} cy={1275} rx={95} ry={30} fill="none" stroke="#6e8ea0" strokeWidth={3} opacity={0.6} />
          <ellipse cx={540} cy={1280} rx={420} ry={140} fill="#b8452a" opacity={0.08} filter="url(#blur40)" />
          {/* players shooting around below */}
          {[[330, 1300, 0], [610, 1240, 1], [760, 1360, 2], [470, 1380, 3]].map(([x, y, i]) => {
            const jump = i === 1 ? Math.max(0, Math.sin(f / 12)) * 22 : Math.abs(Math.sin(f / 9 + i)) * 4;
            return (
              <g key={i} transform={`translate(${x + Math.sin(f / 30 + i) * 20} ${y - jump}) scale(1.8)`}>
                <ellipse cx={0} cy={jump + 2} rx={16} ry={4} fill="#000" opacity={0.6} />
                <rect x={-9} y={-62} width={18} height={44} rx={6} fill="#060a10" />
                <rect x={-8} y={-20} width={6} height={20} fill="#060a10" />
                <rect x={2} y={-20} width={6} height={20} fill="#060a10" />
                <circle cx={0} cy={-70} r={8} fill="#060a10" />
                <rect x={-9} y={-62} width={18} height={20} fill="#c8102e" opacity={0.5} />
              </g>
            );
          })}
          {(() => {
            const ph = (f % 45) / 45;
            const x = 610 + ph * (540 - 610), y = 1170 - Math.sin(ph * Math.PI) * 180 - ph * 60;
            return <circle cx={x} cy={y} r={7} fill="#d8763a" />;
          })()}
          <g transform="translate(540 1150) scale(0.18)"><ellipse cx={0} cy={0} rx={80} ry={14} fill="none" stroke="#e2461f" strokeWidth={14} /><rect x={-210} y={-300} width={420} height={260} fill="none" stroke="#cfefff" strokeWidth={10} strokeOpacity={0.5} /></g>
          {/* scoreboard dark */}
          <rect x={470} y={330} width={140} height={90} fill="#05080c" stroke="#203040" />
          <rect x={485} y={345} width={110} height={8} fill="#ff2340" opacity={0.6} filter="url(#glow)" />
          {/* glass reflections */}
          <polygon points="80,300 260,300 -100,1500 -280,1500" fill="#9fd8ff" opacity={0.05} />
          <polygon points="700,300 760,300 420,1500 360,1500" fill="#9fd8ff" opacity={0.04} />
          {/* window frame */}
          <rect x={-200} y={240} width={1500} height={70} fill="#010203" />
          <rect x={-200} y={1480} width={1500} height={600} fill="#010203" />
          {[-60, 340, 760, 1160].map((x) => <rect key={x} x={x} y={240} width={28} height={1260} fill="#010203" />)}
          {/* lounge chair hints */}
          <rect x={-100} y={1560} width={420} height={60} rx={20} fill="#0a0808" />
          <rect x={-100} y={1560} width={420} height={4} fill="#5a1b22" opacity={0.6} />
        </g>
        {/* executive silhouette foreground */}
        <g transform={`translate(${860 + dx * 0.4} 0)`}>
          <path d="M -60 760 Q -140 760 -150 900 Q -150 1000 -100 1040 Q -330 1100 -380 1300 L -420 1920 L 420 1920 L 380 1300 Q 330 1100 120 1040 Q 160 1000 160 900 Q 150 760 60 760 Q 0 740 -60 760 Z" fill="#000" />
          {/* face rim from phone */}
          <path d="M -140 880 Q -150 960 -110 1030" stroke="#bfe6ff" strokeWidth={6} fill="none" opacity={0.7 * screenOn} filter="url(#soft)" />
          <path d="M -150 905 L -172 935 L -150 945" stroke="#bfe6ff" strokeWidth={4} fill="none" opacity={0.6 * screenOn} />
          {/* hand + phone */}
          <g transform={`translate(${-230 + buzz} 1260) rotate(-14)`}>
            <circle cx={0} cy={0} r={260} fill="url(#phoneGlow)" opacity={screenOn} />
            <rect x={-62} y={-120} width={124} height={240} rx={16} fill="#0a0d12" />
            <rect x={-55} y={-110} width={110} height={220} rx={10} fill="#d7eefc" opacity={screenOn} />
            <rect x={-48} y={-70} width={96} height={52} rx={8} fill="#13202c" opacity={screenOn} />
            <text x={0} y={-48} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={13} fill="#7cf0a6" opacity={f > 72 ? 1 : 0}>TRANSFER SENT</text>
            <text x={0} y={-28} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={17} fill="#fff" opacity={f > 72 ? 1 : 0}>$3,500,000</text>
            <rect x={-48} y={-5} width={80} height={7} fill="#8aa0b0" opacity={screenOn * 0.6} />
            <rect x={-48} y={12} width={60} height={7} fill="#8aa0b0" opacity={screenOn * 0.6} />
            <path d="M -80 60 Q -110 140 -40 160 L 70 140 Q 100 100 70 60 Z" fill="#000" />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 5. Evidence board ----------
export const SceneBoard: React.FC = () => {
  const f = useCurrentFrame();
  const pan = interpolate(f, [0, 180], [-80, 90], {...clamp, easing: ease});
  const s = interpolate(f, [0, 180], [1.0, 1.12], clamp);
  const flick = random(`bf${Math.floor(f / 2)}`) > 0.9 ? 0.55 : 1;
  const pins: [number, number][] = [[240, 620], [780, 560], [520, 980], [190, 1280], [860, 1220], [560, 1520]];
  const links: [number, number][] = [[0, 2], [1, 2], [2, 3], [2, 4], [4, 5], [3, 5], [0, 1]];
  const card = (x: number, y: number, label: string, i: number) => (
    <g key={label} transform={`translate(${x - 95} ${y - 20}) rotate(${(random(`cr${i}`) - 0.5) * 8} 95 115)`}>
      <rect width={190} height={230} fill="#c9c5ba" />
      <rect x={12} y={12} width={166} height={160} fill="#1a1f26" />
      <ellipse cx={95} cy={75} rx={34} ry={40} fill="#05070a" />
      <path d="M 30 172 Q 95 100 160 172 Z" fill="#05070a" />
      <text x={95} y={104} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#c8102e" opacity={0.85}>?</text>
      <text x={95} y={208} textAnchor="middle" fontFamily="DejaVu Sans Mono" fontWeight="bold" fontSize={20} fill="#111">{label}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{background: '#04080a'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9fe0ee" stopOpacity="0.10" />
            <stop offset="0.5" stopColor="#9fe0ee" stopOpacity="0.03" />
            <stop offset="1" stopColor="#9fe0ee" stopOpacity="0.09" />
          </linearGradient>
          <radialGradient id="roomLight" cx="0.5" cy="0.1" r="0.8">
            <stop offset="0" stopColor="#2b6a78" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#roomLight)" opacity={flick} />
        <g transform={`translate(${540 + pan} 960) scale(${s}) translate(-540 -960)`} opacity={0.6 + 0.4 * flick}>
          <rect x={40} y={400} width={1000} height={1300} fill="url(#glass)" stroke="#5fa6b8" strokeOpacity={0.4} strokeWidth={4} />
          {/* bar chart */}
          <g transform="translate(560 640)">
            {[60, 90, 70, 150, 230, 300].map((h, i) => (
              <rect key={i} x={i * 50} y={-h} width={34} height={h} fill={i > 3 ? '#c8102e' : '#6fb8c9'} opacity={0.75} />
            ))}
            <line x1={-10} x2={300} y1={0} y2={0} stroke="#9fd0dc" />
            <text x={0} y={34} fontFamily="DejaVu Sans Mono" fontSize={20} fill="#9fd0dc">PAYROLL vs CAP</text>
          </g>
          {/* line chart */}
          <g transform="translate(110 1100)">
            <polyline points="0,120 60,110 120,118 180,90 240,96 300,40 360,-30" fill="none" stroke="#ff3550" strokeWidth={5} strokeDasharray={800} strokeDashoffset={interpolate(f, [10, 90], [800, 0], clamp)} filter="url(#glow)" />
            <line x1={0} y1={60} x2={380} y2={60} stroke="#9fd0dc" strokeDasharray="8 8" />
            <text x={0} y={52} fontFamily="DejaVu Sans Mono" fontSize={18} fill="#9fd0dc">CAP LIMIT</text>
          </g>
          {/* half-court play diagram */}
          <g transform="translate(610 1330)">
            <rect x={0} y={0} width={380} height={300} fill="none" stroke="#9fd0dc" strokeWidth={3} />
            <rect x={130} y={0} width={120} height={150} fill="none" stroke="#9fd0dc" strokeWidth={3} />
            <circle cx={190} cy={150} r={60} fill="none" stroke="#9fd0dc" strokeWidth={3} />
            <path d="M 25 0 L 25 70 Q 190 330 355 70 L 355 0" fill="none" stroke="#9fd0dc" strokeWidth={3} />
            <circle cx={190} cy={30} r={12} fill="none" stroke="#ff6b7d" strokeWidth={3} />
            {[[80, 200], [300, 210], [190, 250], [60, 90], [330, 90]].map(([x, y], i) => (
              <text key={i} x={x} y={y} textAnchor="middle" fontFamily="DejaVu Sans Mono" fontWeight="bold" fontSize={30} fill="#cfe9f0">O</text>
            ))}
            <path d="M 80 190 Q 120 120 170 60" stroke="#ff3550" strokeWidth={4} fill="none" strokeDasharray="10 8" strokeDashoffset={-f} />
            <path d="M 300 200 Q 260 140 210 70" stroke="#ff3550" strokeWidth={4} fill="none" strokeDasharray="10 8" strokeDashoffset={-f} />
            <text x={0} y={-14} fontFamily="DejaVu Sans Mono" fontSize={20} fill="#9fd0dc">ROSTER / CAP SHEET 25-26</text>
          </g>
          {/* red strings */}
          {links.map(([a, b], i) => {
            const [x1, y1] = pins[a], [x2, y2] = pins[b];
            const len = Math.hypot(x2 - x1, y2 - y1) + 60;
            const p = interpolate(f, [5 + i * 10, 35 + i * 10], [0, 1], clamp);
            return <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + 40} ${x2} ${y2}`} stroke="#d1112f" strokeWidth={4} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
          })}
          {card(pins[0][0], pins[0][1], 'SUBJECT A', 0)}
          {card(pins[1][0] - 40, pins[1][1] + 120, 'SHELL CO.', 1)}
          {card(pins[3][0], pins[3][1], 'SUBJECT B', 2)}
          {/* notes */}
          {[[460, 900, 'FOLLOW THE\nMONEY'], [820, 1100, 'CAP ROOM?'], [450, 1500, 'WHO\nSIGNED?']].map(([x, y, t], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(i - 1) * 5})`}>
              <rect x={-90} y={-60} width={180} height={130} fill="#c8a63a" opacity={0.85} />
              {String(t).split('\n').map((l, j) => (
                <text key={j} x={0} y={-10 + j * 36} textAnchor="middle" fontFamily="DejaVu Sans Mono" fontWeight="bold" fontSize={24} fill="#1a1205">{l}</text>
              ))}
            </g>
          ))}
          {pins.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#ff2340" filter="url(#glow)" />)}
          <text x={80} y={470} fontFamily="DejaVu Sans Mono" fontSize={26} fill="#9fd0dc" letterSpacing={4}>CASE 26-LA-0417 · TASK FORCE</text>
        </g>
        {/* foreground investigator shoulder, out of focus */}
        <path d={`M ${-120 + pan * 0.3} 1920 Q ${-60 + pan * 0.3} 1450 ${260 + pan * 0.3} 1380 Q ${420 + pan * 0.3} 1400 ${430 + pan * 0.3} 1920 Z`} fill="#010203" filter="url(#blur14)" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 6. Courthouse flashes ----------
export const SceneCourthouse: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 90], [1.0, 1.1], clamp);
  const flashes = new Array(16).fill(0).map((_, i) => ({
    t: Math.floor(random(`ft${i}`) * 82),
    x: 80 + random(`fx${i}`) * 920,
    y: 1350 + random(`fy${i}`) * 300,
  }));
  let exposure = 0;
  const bursts = flashes.map((fl, i) => {
    const age = f - fl.t;
    if (age < 0 || age > 14) return null;
    const a = Math.exp(-age / 4);
    exposure = Math.max(exposure, a * 0.55);
    return (
      <g key={i} opacity={a}>
        <circle cx={fl.x} cy={fl.y} r={160} fill="#ffffff" filter="url(#blur40)" />
        <circle cx={fl.x} cy={fl.y} r={18} fill="#fff" filter="url(#glow)" />
        <rect x={fl.x - 300} y={fl.y - 3} width={600} height={6} fill="#dff4ff" filter="url(#soft)" />
      </g>
    );
  });
  return (
    <AbsoluteFill style={{background: '#020409'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <linearGradient id="col" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1b2c3a" />
            <stop offset="0.45" stopColor="#6f8fa3" />
            <stop offset="1" stopColor="#101a24" />
          </linearGradient>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#010205" />
            <stop offset="1" stopColor="#0d1a2a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#nightSky)" />
        <g transform={`translate(540 1100) scale(${s}) translate(-540 -1100)`}>
          {/* pediment */}
          <polygon points="40,560 540,330 1040,560" fill="#24384a" />
          <polygon points="110,545 540,365 970,545" fill="#132230" />
          <rect x={40} y={560} width={1000} height={110} fill="#2a4256" />
          <text x={540} y={632} textAnchor="middle" fontFamily="DejaVu Serif" fontWeight="bold" fontSize={44} fill="#0b141d" letterSpacing={8}>UNITED STATES COURTHOUSE</text>
          {/* columns */}
          {new Array(8).fill(0).map((_, i) => (
            <g key={i}>
              <rect x={90 + i * 122} y={670} width={70} height={560} fill="url(#col)" />
              <rect x={80 + i * 122} y={670} width={90} height={24} fill="#3a556b" />
            </g>
          ))}
          <rect x={60} y={1230} width={960} height={30} fill="#33495c" />
          {/* steps */}
          {new Array(7).fill(0).map((_, i) => <rect key={i} x={20 - i * 30} y={1260 + i * 28} width={1040 + i * 60} height={28} fill={i % 2 ? '#1a2836' : '#22323f'} />)}
          {/* doors glow */}
          <rect x={455} y={980} width={170} height={250} fill="#c9a256" opacity={0.25} filter="url(#blur14)" />
        </g>
        {/* police light wash */}
        <rect width={W} height={H} fill={Math.floor(f / 8) % 2 ? '#c8102e' : '#1340a0'} opacity={0.07} />
        {bursts}
        {/* press crowd */}
        {new Array(14).fill(0).map((_, i) => {
          const x = -40 + i * 85 + random(`px${i}`) * 30;
          const y = 1540 + random(`py${i}`) * 110;
          const raise = random(`pr${i}`) > 0.45;
          return (
            <g key={i} transform={`translate(${x} ${y + Math.sin(f / 10 + i) * 3})`}>
              <ellipse cx={0} cy={0} rx={48} ry={58} fill="#010204" stroke="#5d7f96" strokeOpacity={0.55} strokeWidth={3} />
              <path d="M -110 70 Q 0 20 110 70 L 130 500 L -130 500 Z" fill="#010204" stroke="#5d7f96" strokeOpacity={0.4} strokeWidth={3} />
              {raise && (
                <g transform={`translate(${random(`ax${i}`) * 60 - 30} -120)`}>
                  <rect x={-6} y={20} width={14} height={150} fill="#010204" transform="rotate(10)" />
                  <rect x={-40} y={-20} width={80} height={52} rx={6} fill="#020306" />
                  <circle cx={0} cy={6} r={16} fill="#0b1520" stroke="#2c4a5e" strokeWidth={3} />
                </g>
              )}
            </g>
          );
        })}
        <rect width={W} height={H} fill="#e8f6ff" opacity={exposure} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 7. Ball center court ----------
export const SceneBall: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 150], [1.0, 1.22], {...clamp, easing: Easing.out(Easing.quad)});
  const lightOn = interpolate(f, [0, 4, 8, 12], [0, 1, 0.4, 1], clamp);
  const fade = interpolate(f, [80, 122], [1, 0], clamp);
  const bx = 540, by = 1170;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#b88a5c" stopOpacity="0.9" />
            <stop offset="0.55" stopColor="#5a3f28" stopOpacity="0.6" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id="ballG" cx="0.4" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#e07a3a" />
            <stop offset="0.6" stopColor="#7a3412" />
            <stop offset="1" stopColor="#1a0904" />
          </radialGradient>
          <clipPath id="ballClip"><circle cx={bx} cy={by - 100} r={100} /></clipPath>
        </defs>
        <g transform={`translate(${bx} ${by}) scale(${s}) translate(${-bx} ${-by})`} opacity={lightOn * fade}>
          {/* floor */}
          <ellipse cx={bx} cy={by + 10} rx={620} ry={190} fill="url(#pool)" />
          {new Array(18).fill(0).map((_, i) => (
            <line key={i} x1={bx - 700 + i * 80} y1={by - 180} x2={bx - 1100 + i * 130} y2={by + 260} stroke="#000" strokeOpacity={0.25} strokeWidth={2} />
          ))}
          <ellipse cx={bx} cy={by + 10} rx={330} ry={95} fill="none" stroke="#efe6d8" strokeOpacity={0.55} strokeWidth={6} />
          <line x1={bx - 900} y1={by + 10} x2={bx + 900} y2={by + 10} stroke="#efe6d8" strokeOpacity={0.3} strokeWidth={6} />
          {/* cone */}
          <polygon points={`${bx - 40},-200 ${bx + 40},-200 ${bx + 560},${by + 10} ${bx - 560},${by + 10}`} fill="url(#cone)" filter="url(#blur14)" />
          {/* ball */}
          <ellipse cx={bx} cy={by + 8} rx={130} ry={26} fill="#000" opacity={0.85} filter="url(#blur6)" />
          <circle cx={bx} cy={by - 100} r={100} fill="url(#ballG)" />
          <g clipPath="url(#ballClip)" stroke="#120603" strokeWidth={5} fill="none">
            <line x1={bx - 100} y1={by - 100} x2={bx + 100} y2={by - 100} />
            <path d={`M ${bx} ${by - 200} Q ${bx + 30} ${by - 100} ${bx} ${by}`} />
            <path d={`M ${bx - 70} ${by - 172} Q ${bx - 10} ${by - 100} ${bx - 70} ${by - 28}`} />
            <path d={`M ${bx + 70} ${by - 172} Q ${bx + 130} ${by - 100} ${bx + 70} ${by - 28}`} />
          </g>
          <ellipse cx={bx - 30} cy={by - 160} rx={40} ry={18} fill="#fff" opacity={0.18} filter="url(#soft)" />
          <Dust seed="ball" n={45} x0={bx - 420} x1={bx + 420} y0={0} y1={by} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ================= BASKETBALL INSERTS =================
const Limb: React.FC<{pts: number[][]; w: number; color: string; filter?: string; opacity?: number}> = ({pts, w, color, filter, opacity = 1}) => (
  <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter={filter} opacity={opacity} />
);

const BallSvg: React.FC<{x: number; y: number; r: number; rot?: number; id: string; dark?: boolean}> = ({x, y, r, rot = 0, id, dark}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <defs>
      <radialGradient id={`bg-${id}`} cx="0.38" cy="0.3" r="0.8">
        <stop offset="0" stopColor={dark ? '#5a2a12' : '#e98a45'} />
        <stop offset="0.6" stopColor={dark ? '#2a1006' : '#8a3b14'} />
        <stop offset="1" stopColor="#140602" />
      </radialGradient>
      <clipPath id={`bc-${id}`}><circle r={r} /></clipPath>
    </defs>
    <circle r={r} fill={`url(#bg-${id})`} />
    <g clipPath={`url(#bc-${id})`} stroke="#120603" strokeWidth={r * 0.05} fill="none">
      <line x1={-r} y1={0} x2={r} y2={0} />
      <path d={`M 0 ${-r} Q ${r * 0.3} 0 0 ${r}`} />
      <path d={`M ${-r * 0.7} ${-r * 0.72} Q ${-r * 0.1} 0 ${-r * 0.7} ${r * 0.72}`} />
      <path d={`M ${r * 0.7} ${-r * 0.72} Q ${r * 1.3} 0 ${r * 0.7} ${r * 0.72}`} />
    </g>
  </g>
);

const Hoop: React.FC<{x: number; y: number; s: number; netWave?: number; glow?: boolean}> = ({x, y, s, netWave = 0, glow}) => {
  const f = useCurrentFrame();
  const strands = 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* backboard */}
      <rect x={-210} y={-300} width={420} height={260} fill="#9fd8ff" opacity={0.06} stroke="#cfefff" strokeWidth={6} strokeOpacity={0.55} filter={glow ? 'url(#glow)' : undefined} />
      <rect x={-75} y={-180} width={150} height={110} fill="none" stroke="#cfefff" strokeWidth={6} strokeOpacity={0.55} />
      <rect x={-12} y={-40} width={24} height={40} fill="#5a1b10" />
      {/* net */}
      {new Array(strands).fill(0).map((_, i) => {
        const u = i / (strands - 1) - 0.5;
        const top = u * 150, bot = u * 80;
        const wv = Math.sin(f / 3 + i) * netWave * 18;
        return <path key={i} d={`M ${top} 0 Q ${top * 0.8 + wv} 60 ${bot + wv * 1.4} 130`} stroke="#e8eef2" strokeWidth={3} fill="none" opacity={0.75} />;
      })}
      {[30, 65, 100].map((yy, j) => (
        <path key={j} d={`M ${-75 + yy * 0.27} ${yy} Q 0 ${yy + 12 + netWave * Math.sin(f / 3 + j) * 12} ${75 - yy * 0.27} ${yy}`} stroke="#e8eef2" strokeWidth={2.5} fill="none" opacity={0.55} />
      ))}
      {/* rim */}
      <ellipse cx={0} cy={0} rx={80} ry={14} fill="none" stroke="#e2461f" strokeWidth={9} />
    </g>
  );
};

// ---------- Slow-motion dunk (backlit silhouette) ----------
export const SceneDunk: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 70], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const slam = interpolate(f, [70, 82], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const px = 470 + p * 40, py = 1500 - p * 430 + slam * 40;
  const s = interpolate(f, [0, 105], [1.0, 1.12], clamp);
  const ballX = px + 175 - slam * 120, ballY = py - 470 + slam * 160;
  const netWave = f > 78 ? Math.exp(-(f - 78) / 12) : 0;
  const silh = '#010204';
  const rim = '#8fd8f5';
  const body = (color: string, filter?: string, op = 1) => (
    <g opacity={op}>
      {/* legs: one tucked, one trailing */}
      <Limb pts={[[px - 30, py - 40], [px - 120, py + 90], [px - 70, py + 230]]} w={62} color={color} filter={filter} />
      <Limb pts={[[px + 30, py - 40], [px + 90, py + 60], [px + 40, py + 120]]} w={62} color={color} filter={filter} />
      {/* torso */}
      <Limb pts={[[px, py - 60], [px + 40, py - 300]]} w={130} color={color} filter={filter} />
      {/* dunking arm */}
      <Limb pts={[[px + 70, py - 330], [px + 140, py - 420], [px + 170 - slam * 110, py - 450 + slam * 140]]} w={44} color={color} filter={filter} />
      {/* off arm */}
      <Limb pts={[[px - 10, py - 320], [px - 120, py - 260], [px - 170, py - 170]]} w={42} color={color} filter={filter} />
      <circle cx={px + 55} cy={py - 395} r={56} fill={color} filter={filter} />
    </g>
  );
  return (
    <AbsoluteFill style={{background: '#010306'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <radialGradient id="dunkBack" cx="0.6" cy="0.33" r="0.55">
            <stop offset="0" stopColor="#cfefff" stopOpacity="0.95" />
            <stop offset="0.25" stopColor="#3f8fb0" stopOpacity="0.6" />
            <stop offset="1" stopColor="#010306" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(540 960) scale(${s}) translate(-540 -960)`}>
          <rect width={W} height={H} fill="url(#dunkBack)" />
          {/* god rays */}
          {new Array(7).fill(0).map((_, i) => (
            <polygon key={i} points={`${640},${620} ${-200 + i * 220},${2000} ${-120 + i * 220},${2000}`} fill="#bfe6ff" opacity={0.05 + 0.03 * Math.sin(f / 15 + i)} filter="url(#blur14)" />
          ))}
          {/* crowd bokeh */}
          {new Array(40).fill(0).map((_, i) => {
            const r = (k: string) => random(`bk${i}${k}`);
            const on = random(`bko${i}-${Math.floor(f / 8)}`) > 0.6;
            return <circle key={i} cx={r('x') * W} cy={300 + r('y') * 700} r={14 + r('r') * 28} fill={r('c') > 0.7 ? '#ff3b52' : '#cfefff'} opacity={on ? 0.35 : 0.08} filter="url(#blur6)" />;
          })}
          <Hoop x={700} y={830} s={1.25} netWave={netWave} />
          {/* rim light pass then silhouette */}
          <g transform="translate(-7 -5)">{body(rim, 'url(#blur6)', 0.9)}</g>
          {body(silh)}
          <BallSvg x={ballX} y={ballY} r={58} rot={f * 3} id="dunk" dark />
          <circle cx={ballX - 14} cy={ballY - 20} r={58} fill="none" stroke={rim} strokeWidth={4} opacity={0.5} filter="url(#soft)" />
          {/* floor haze */}
          <rect x={0} y={1500} width={W} height={420} fill="#1b4f86" opacity={0.25} filter="url(#blur40)" />
        </g>
        <Dust seed="dunk" n={40} color="#cfefff" />
        <rect width={W} height={H} fill="#e8f6ff" opacity={f >= 80 && f < 86 ? (86 - f) / 14 : 0} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Dribble macro on hardwood ----------
export const SceneDribble: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 15; // frames per bounce (0.5 s)
  const ph = (f % beat) / beat;
  const h = 1 - (2 * ph - 1) ** 2; // 0 at floor
  const floorY = 1380;
  const by = floorY - 85 - h * 620;
  const squash = h < 0.06 ? 1 - (0.06 - h) * 3 : 1;
  const bx = 560 + Math.sin(f / 20) * 30;
  const dx = interpolate(f, [0, 75], [30, -40], clamp);
  const contact = ph < 0.08 || ph > 0.96;
  return (
    <AbsoluteFill style={{background: '#030202'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a1a0e" />
            <stop offset="0.4" stopColor="#6b4524" />
            <stop offset="1" stopColor="#1a0f07" />
          </linearGradient>
          <radialGradient id="dribSpot" cx="0.52" cy="0.68" r="0.5">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.92" />
          </radialGradient>
        </defs>
        <g transform={`translate(${dx} 0)`}>
          {/* background arena blur */}
          {new Array(24).fill(0).map((_, i) => (
            <circle key={i} cx={random(`db${i}`) * W} cy={500 + random(`dby${i}`) * 500} r={30 + random(`dbr${i}`) * 40} fill={i % 4 ? '#3fa0c9' : '#ff3b52'} opacity={0.18} filter="url(#blur14)" />
          ))}
          {/* floor */}
          <polygon points={`-200,${floorY - 260} ${W + 200},${floorY - 260} ${W + 600},${H} -600,${H}`} fill="url(#wood)" />
          {new Array(22).fill(0).map((_, i) => {
            const u = (i / 21 - 0.5);
            return <line key={i} x1={540 + u * 1500} y1={floorY - 260} x2={540 + u * 4200} y2={H} stroke="#000" strokeOpacity={0.3} strokeWidth={3} />;
          })}
          {/* painted court line */}
          <polygon points={`-200,${floorY - 120} ${W + 200},${floorY - 160} ${W + 200},${floorY - 140} -200,${floorY - 96}`} fill="#eee6d6" opacity={0.7} />
          {/* reflection of ball */}
          <ellipse cx={bx} cy={floorY + 40 + h * 300} rx={70} ry={30} fill="#e98a45" opacity={0.12 * (1 - h)} filter="url(#blur14)" />
          {/* shadow */}
          <ellipse cx={bx} cy={floorY} rx={90 - h * 40} ry={22 - h * 10} fill="#000" opacity={0.85 - h * 0.5} filter="url(#blur6)" />
          {/* sneakers */}
          {[[300, 0], [820, 1]].map(([sx, k]) => {
            const lift = k === 1 ? Math.max(0, Math.sin(f / 9)) * 30 : 0;
            return (
              <g key={k} transform={`translate(${sx} ${floorY + 120 - lift}) scale(${k ? -1 : 1} 1)`}>
                <path d="M -170 0 Q -180 -70 -120 -90 L -20 -110 Q 40 -170 110 -150 Q 150 -90 170 -40 L 175 0 Z" fill="#06070a" />
                <path d="M -175 0 L 178 0 L 175 24 L -172 24 Z" fill="#d9dde2" />
                <path d="M -170 0 Q -180 -70 -120 -90 L -20 -110" stroke="#8fd8f5" strokeWidth={4} fill="none" opacity={0.5} />
                <path d="M -60 -60 L 60 -95" stroke="#c8102e" strokeWidth={10} />
                {/* leg */}
                <rect x={30} y={-560} width={110} height={420} fill="#020306" />
              </g>
            );
          })}
          {/* dribbling hand */}
          <g opacity={interpolate(h, [0.6, 1], [0, 1], clamp)}>
            <path d={`M ${bx - 70} ${by - 95} Q ${bx} ${by - 150} ${bx + 75} ${by - 95} L ${bx + 140} ${by - 400} L ${bx + 20} ${by - 420} Z`} fill="#020306" />
            <path d={`M ${bx - 70} ${by - 95} Q ${bx} ${by - 150} ${bx + 75} ${by - 95}`} stroke="#8fd8f5" strokeWidth={4} fill="none" opacity={0.4} />
          </g>
          {/* ball */}
          <g transform={`translate(${bx} ${by + 85}) scale(${1 / squash} ${squash}) translate(${-bx} ${-(by + 85)})`}>
            <BallSvg x={bx} y={by} r={85} rot={-f * 6} id="drib" />
          </g>
          {/* impact dust */}
          {contact && new Array(14).fill(0).map((_, i) => (
            <circle key={i} cx={bx + (random(`imp${i}${Math.floor(f / beat)}`) - 0.5) * 260} cy={floorY - 10 - random(`impy${i}`) * 50} r={3 + random(`impr${i}`) * 4} fill="#f2e2c8" opacity={0.6} />
          ))}
        </g>
        <rect width={W} height={H} fill="url(#dribSpot)" />
        <Dust seed="drib" n={30} y0={700} y1={1500} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Locker room: jersey as evidence ----------
export const SceneLocker: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 90], [1.0, 1.14], {...clamp, easing: ease});
  const sway = Math.sin(f / 18) * 1.6;
  const flick = random(`lk${Math.floor(f / 2)}`) > 0.93 ? 0.6 : 1;
  return (
    <AbsoluteFill style={{background: '#020304'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <linearGradient id="beam2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6f6ff" stopOpacity="0.4" />
            <stop offset="1" stopColor="#e6f6ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="jersey" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1d3f8f" />
            <stop offset="0.5" stopColor="#13285e" />
            <stop offset="1" stopColor="#070d22" />
          </linearGradient>
          <radialGradient id="lockSpot" cx="0.5" cy="0.45" r="0.45">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.9" />
          </radialGradient>
        </defs>
        <g transform={`translate(540 960) scale(${s}) translate(-540 -960)`} opacity={flick}>
          {/* lockers */}
          {new Array(7).fill(0).map((_, i) => (
            <g key={i}>
              <rect x={-150 + i * 210} y={300} width={200} height={1300} fill={i === 3 ? '#0f1a22' : '#070b10'} stroke="#13202a" strokeWidth={6} />
              {[0, 1, 2, 3].map((v) => <rect key={v} x={-120 + i * 210} y={340 + v * 22} width={140} height={8} fill="#020304" />)}
              <text x={-50 + i * 210} y={440} textAnchor="middle" fontFamily="DejaVu Sans Mono" fontSize={22} fill="#2a3a46">{`#${(i * 7 + 3) % 40}`}</text>
            </g>
          ))}
          <polygon points="490,150 590,150 860,1650 220,1650" fill="url(#beam2)" filter="url(#blur14)" />
          {/* hanger + jersey */}
          <g transform={`rotate(${sway} 540 560)`}>
            <path d="M 540 520 q 0 -40 30 -40" stroke="#9aa6ae" strokeWidth={6} fill="none" />
            <path d="M 400 600 L 540 540 L 680 600" stroke="#9aa6ae" strokeWidth={8} fill="none" />
            <path d="M 400 600 Q 430 600 455 590 Q 540 660 625 590 Q 650 600 680 600 L 700 720 Q 660 760 660 820 L 680 1180 L 400 1180 L 420 820 Q 420 760 380 720 Z" fill="url(#jersey)" />
            <path d="M 455 590 Q 540 660 625 590" stroke="#c8102e" strokeWidth={14} fill="none" />
            <path d="M 400 600 L 380 720 M 680 600 L 700 720" stroke="#c8102e" strokeWidth={10} />
            <text x={540} y={790} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#e8edf2" letterSpacing={6}>LOS ANGELES</text>
            <text x={540} y={1000} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={210} fill="none" stroke="#e8edf2" strokeWidth={8}>00</text>
            {/* evidence tag */}
            <g transform={`rotate(${8 + sway * 2} 640 640)`}>
              <line x1={640} y1={620} x2={700} y2={760} stroke="#d9cfa8" strokeWidth={3} />
              <rect x={660} y={760} width={170} height={100} fill="#d8c88a" />
              <text x={745} y={800} textAnchor="middle" fontFamily="DejaVu Sans Mono" fontWeight="bold" fontSize={22} fill="#1a1205">EVIDENCE</text>
              <text x={745} y={835} textAnchor="middle" fontFamily="DejaVu Sans Mono" fontSize={20} fill="#8a0f1f">EX. 22-C</text>
            </g>
          </g>
          {/* bench, ball, sneakers */}
          <rect x={60} y={1380} width={960} height={50} fill="#1a120b" />
          <rect x={60} y={1380} width={960} height={6} fill="#5a3a20" />
          <BallSvg x={300} y={1312} r={68} id="lock" />
          <path d="M 640 1380 Q 640 1330 690 1320 L 780 1310 Q 830 1300 850 1350 L 855 1380 Z" fill="#06070a" />
          <path d="M 700 1340 L 800 1325" stroke="#c8102e" strokeWidth={8} />
        </g>
        <rect width={W} height={H} fill="url(#lockSpot)" />
        <Dust seed="lock" n={40} x0={250} x1={830} y0={200} y1={1600} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Slow-motion swish ----------
export const SceneSwish: React.FC = () => {
  const f = useCurrentFrame();
  const by = interpolate(f, [0, 45], [380, 1240], {...clamp, easing: Easing.in(Easing.quad)});
  const netWave = f > 36 ? Math.exp(-(f - 36) / 18) * 1.6 : 0;
  const s = interpolate(f, [0, 60], [1.15, 1.25], clamp);
  return (
    <AbsoluteFill style={{background: '#010204'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <defs>
          <radialGradient id="swSpot" cx="0.5" cy="0.4" r="0.5">
            <stop offset="0" stopColor="#2c5f78" stopOpacity="0.7" />
            <stop offset="1" stopColor="#010204" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#swSpot)" />
        <g transform={`translate(540 900) scale(${s * 2.2}) translate(-540 -900)`}>
          {/* ball behind net front */}
          <BallSvg x={540} y={(by - 900) / 2.2 + 900 - 60} r={60} rot={f * 2} id="sw" />
          <Hoop x={540} y={880} s={1} netWave={netWave} glow />
        </g>
        <Dust seed="sw" n={35} />
      </svg>
    </AbsoluteFill>
  );
};
