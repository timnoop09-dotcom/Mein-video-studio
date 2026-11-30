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
  const push = interpolate(f, [0, 180], [1.0, 1.18], clamp);
  const focusBlur = interpolate(f, [0, 25, 60], [9, 3, 0], clamp);
  const draw = interpolate(f, [55, 140], [0, 1], {...clamp, easing: ease});
  const cx = 600, cy = 1060, rx = 330, ry = 70;
  const ang = -Math.PI * 0.95 + draw * Math.PI * 2.15;
  const penX = cx + Math.cos(ang) * rx, penY = cy + Math.sin(ang) * ry;
  const penIn = interpolate(f, [35, 55], [0, 1], clamp);
  const circ = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.08;
  const lines: [string, string, boolean?][] = [
    ['CONSULTING SERVICES AGREEMENT', '', true],
    ['Contract ref.', 'SA-2291-LA'],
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
        <g transform={`translate(${720 + dx * 0.4} 0)`}>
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
          {/* table */}
          <g transform="translate(600 1380)">
            {['WIRE 2291  $7.0M', 'WIRE 2304  $3.5M', 'WIRE 2317  $3.5M', 'WIRE 2342  $7.0M'].map((t, i) => (
              <text key={i} x={0} y={i * 38} fontFamily="DejaVu Sans Mono" fontSize={26} fill={i % 2 ? '#cfe9f0' : '#ff6b7d'}>{t}</text>
            ))}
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
  const s = interpolate(f, [0, 135], [1.0, 1.1], clamp);
  const flashes = new Array(16).fill(0).map((_, i) => ({
    t: Math.floor(random(`ft${i}`) * 125),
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
  const s = interpolate(f, [0, 180], [1.0, 1.22], {...clamp, easing: Easing.out(Easing.quad)});
  const lightOn = interpolate(f, [0, 4, 8, 12], [0, 1, 0.4, 1], clamp);
  const fade = interpolate(f, [100, 150], [1, 0], clamp);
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
