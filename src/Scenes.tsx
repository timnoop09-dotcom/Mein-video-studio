import React from 'react';
import {random} from 'remotion';
import {FLOOR, GOAL, HOOP} from './poses';
import TL from './timeline.json';

const W = 540;

type Fan = {x: number; y: number; r: number; c: string; shirt: string; ph: number; sp: number};
const makeCrowd = (seed: string, top: number, bottom: number, shirts: string[]): Fan[] => {
  const fans: Fan[] = [];
  let row = 0;
  for (let y = top; y < bottom; y += 34 + row * 0.6) {
    const r = 9 + row * 0.35;
    for (let x = -10; x < W + 10; x += r * 2.3) {
      const i = fans.length;
      const skins = ['#5a3420', '#8a5a3c', '#c48b62', '#e8c09a', '#3d2416', '#a8714c'];
      fans.push({
        x: x + (random(`${seed}x${i}`) - 0.5) * 8 + (row % 2) * r,
        y: y + (random(`${seed}y${i}`) - 0.5) * 6,
        r,
        c: skins[Math.floor(random(`${seed}c${i}`) * skins.length)],
        shirt: shirts[Math.floor(random(`${seed}s${i}`) * shirts.length)],
        ph: random(`${seed}p${i}`) * Math.PI * 2,
        sp: 4 + random(`${seed}v${i}`) * 5,
      });
    }
    row++;
  }
  return fans;
};

const arenaFans = makeCrowd('arena', 470, 1140, ['#c8102e', '#e8e8e8', '#8f121b', '#1e1e24', '#c8102e']);
const stadiumFans = makeCrowd('stadium', 520, 1140, ['#1f4fc4', '#f2f2f2', '#163a92', '#1f4fc4', '#d9d9e0']);

const excitement = (t: number) => {
  // crowd energy: calm buzz -> tense hush in slow-mo -> eruption after contact
  if (t < TL.slowmoStart) return 0.35;
  if (t < TL.contact) return 0.12;
  const s = (t - TL.contact) / 0.4;
  return Math.max(0.5, Math.min(1, s) * (1 - Math.max(0, t - 27) * 0.05));
};

const Crowd: React.FC<{fans: Fan[]; t: number; dim: number}> = ({fans, t, dim}) => {
  const e = excitement(t);
  return (
    <g filter="url(#dof)" opacity={dim}>
      {fans.map((f, i) => {
        const bob = Math.max(0, Math.sin(t * f.sp + f.ph)) * e * 16;
        return (
          <g key={i}>
            <ellipse cx={f.x} cy={f.y + f.r * 1.9 - bob} rx={f.r * 1.25} ry={f.r * 1.2} fill={f.shirt} />
            <circle cx={f.x} cy={f.y - bob} r={f.r} fill={f.c} />
            {e > 0.6 && i % 7 === 0 && (
              <line x1={f.x + 4} y1={f.y - bob + 8} x2={f.x + 10} y2={f.y - bob - 22 - 8 * Math.sin(t * 9 + f.ph)} stroke={f.c} strokeWidth={6} strokeLinecap="round" />
            )}
          </g>
        );
      })}
    </g>
  );
};

const Flashes: React.FC<{t: number; seed: string; top: number; bottom: number}> = ({t, seed, top, bottom}) => {
  if (t < TL.contact) return null;
  const items = [];
  const frame = Math.floor(t * 30);
  for (let i = 0; i < 6; i++) {
    const k = `${seed}${frame}-${i}`;
    if (random(k) > 0.55) continue;
    items.push(
      <circle key={i} cx={random(k + 'x') * W} cy={top + random(k + 'y') * (bottom - top)} r={6 + random(k + 'r') * 10} fill="#fff" opacity={0.9} filter="url(#glow)" />
    );
  }
  return <g>{items}</g>;
};

export const SceneDefs: React.FC = () => (
  <>
    <filter id="dof" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="2.2" />
    </filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="softglow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="blurBig" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <linearGradient id="arenaBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0d0a18" />
      <stop offset="0.45" stopColor="#2a1630" />
      <stop offset="0.62" stopColor="#3a1d2a" />
    </linearGradient>
    <linearGradient id="court" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b8763d" />
      <stop offset="0.4" stopColor="#d99a5b" />
      <stop offset="1" stopColor="#8f5528" />
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff3d6" stopOpacity="0.35" />
      <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="skyBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#060d24" />
      <stop offset="0.35" stopColor="#10255a" />
      <stop offset="0.6" stopColor="#1c3c78" />
    </linearGradient>
    <linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2f8f3e" />
      <stop offset="1" stopColor="#1d6b2b" />
    </linearGradient>
    <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.3" stopColor="#fff2c4" stopOpacity="0.9" />
      <stop offset="1" stopColor="#fff2c4" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glass" cx="0.3" cy="0.2" r="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
      <stop offset="1" stopColor="#bfe3ff" stopOpacity="0.18" />
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.75" />
    </radialGradient>
  </>
);

export const ArenaBack: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={1920} fill="url(#arenaBg)" />
    {/* ceiling lights */}
    {[60, 200, 340, 480].map((x, i) => (
      <g key={i}>
        <polygon points={`${x - 14},120 ${x + 14},120 ${x + 120},1150 ${x - 120},1150`} fill="url(#beam)" opacity={0.35 + 0.1 * Math.sin(t * 1.3 + i)} />
        <circle cx={x} cy={118} r={46} fill="url(#lamp)" />
      </g>
    ))}
    <Crowd fans={arenaFans} t={t} dim={0.85} />
    <Flashes t={t} seed="af" top={480} bottom={1120} />
    {/* LED board */}
    <rect x={0} y={1140} width={W} height={50} fill="#120a0e" />
    <rect x={0} y={1146} width={W} height={38} fill="#3a0a10" />
    <text x={W - ((t * 120) % 900)} y={1177} fontFamily="Anton" fontSize={30} fill="#ff6a3d" letterSpacing={4} filter="url(#softglow)">
      DEFENSE • HOME COURT • DEFENSE • HOME COURT
    </text>
    {/* court floor */}
    <rect x={0} y={1190} width={W} height={730} fill="url(#court)" />
    {Array.from({length: 18}).map((_, i) => (
      <line key={i} x1={-200 + i * 50} y1={1190} x2={-700 + i * 110} y2={1920} stroke="#7a4520" strokeWidth={2} opacity={0.18} />
    ))}
    {/* paint + lines (perspective) */}
    <polygon points={`0,1300 300,1300 360,1700 0,1700`} fill="#a1171f" opacity={0.75} />
    <line x1={0} y1={1300} x2={300} y2={1300} stroke="#fff" strokeWidth={5} opacity={0.85} />
    <line x1={300} y1={1300} x2={360} y2={1700} stroke="#fff" strokeWidth={6} opacity={0.85} />
    <ellipse cx={330} cy={1500} rx={60} ry={200} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />
    {/* glossy reflections of lights */}
    {[60, 200, 340, 480].map((x, i) => (
      <ellipse key={i} cx={x} cy={1650} rx={40} ry={170} fill="#fff6dd" opacity={0.12} filter="url(#blurBig)" />
    ))}
  </g>
);

/** Hoop parts drawn behind the ball / player (board, back rim, net). */
export const HoopBack: React.FC<{t: number}> = ({t}) => {
  const {boardX, rimX, rimY, rimR} = HOOP;
  return (
    <g>
      {/* stanchion arm */}
      <rect x={-40} y={rimY - 30} width={boardX + 40} height={24} fill="#2b2b33" />
      <rect x={-40} y={rimY - 30} width={boardX + 40} height={8} fill="#4a4a55" />
      {/* backboard (slightly angled glass) */}
      <polygon points={`${boardX},${rimY - 190} ${boardX + 26},${rimY - 170} ${boardX + 26},${rimY + 60} ${boardX},${rimY + 50}`} fill="url(#glass)" stroke="#f4f4f4" strokeWidth={5} />
      <polygon points={`${boardX + 4},${rimY - 60} ${boardX + 22},${rimY - 54} ${boardX + 22},${rimY + 10} ${boardX + 4},${rimY + 6}`} fill="none" stroke="#d21f2b" strokeWidth={4} />
      <ellipse cx={rimX} cy={rimY} rx={rimR} ry={11} fill="none" stroke="#b5400f" strokeWidth={7} />
    </g>
  );
};

export const HoopFront: React.FC<{t: number}> = ({t}) => {
  const {rimX, rimY, rimR} = HOOP;
  const td = t - TL.contact;
  const bend = td > 0 && td < 1.7 ? (td < 1.55 ? 9 : 9 * (1 - (td - 1.55) / 0.15)) : 0;
  const wob = td > 1.55 && td < 3 ? Math.sin(td * 30) * 6 * Math.exp(-(td - 1.55) * 3) : 0;
  const stretch = td > 0 && td < 1.2 ? 60 * Math.exp(-td * 3) * Math.sin(Math.min(td * 9, Math.PI / 2) + td * 2) : 0;
  const sway = td > 0 ? Math.sin(td * 14) * 10 * Math.exp(-td * 1.8) : Math.sin(t * 1.4) * 2;
  const frontY = rimY + bend + wob;
  const netLen = 95 + Math.max(0, stretch);
  const strands = 9;
  const lines = [];
  for (let i = 0; i < strands; i++) {
    const u = i / (strands - 1);
    const xTop = rimX - rimR + u * rimR * 2;
    const xBot = rimX - rimR * 0.55 + u * rimR * 1.1 + sway;
    lines.push(<path key={i} d={`M ${xTop} ${frontY + 4} Q ${(xTop + xBot) / 2 + sway * 0.4} ${frontY + netLen * 0.55} ${xBot} ${frontY + netLen}`} stroke="#f4f4f4" strokeWidth={3} fill="none" opacity={0.92} />);
  }
  for (let r = 1; r <= 3; r++) {
    const v = r / 4;
    const y = frontY + netLen * v;
    const half = rimR * (1 - 0.45 * v);
    lines.push(<path key={`h${r}`} d={`M ${rimX - half + sway * v} ${y} Q ${rimX + sway * v} ${y + 8} ${rimX + half + sway * v} ${y}`} stroke="#f4f4f4" strokeWidth={2.5} fill="none" opacity={0.8} />);
  }
  return (
    <g>
      {lines}
      <path d={`M ${rimX - rimR} ${rimY} Q ${rimX} ${frontY + 24} ${rimX + rimR} ${frontY}`} stroke="#ff6a1a" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M ${rimX - rimR + 6} ${rimY - 2} Q ${rimX} ${frontY + 18} ${rimX + rimR - 6} ${frontY - 2}`} stroke="#ffb07a" strokeWidth={2.5} fill="none" />
    </g>
  );
};

export const StadiumBack: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={1920} fill="url(#skyBg)" />
    {Array.from({length: 40}).map((_, i) => (
      <circle key={i} cx={random(`st${i}`) * W} cy={random(`sy${i}`) * 380} r={1 + random(`sr${i}`) * 1.6} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 0.8 + i))} />
    ))}
    {/* floodlight towers */}
    {[70, 470].map((x, i) => (
      <g key={i}>
        <rect x={x - 6} y={160} width={12} height={360} fill="#151d33" />
        <rect x={x - 50} y={120} width={100} height={56} rx={6} fill="#1d2640" />
        {[0, 1, 2].map((k) => [0, 1].map((m) => <circle key={`${k}${m}`} cx={x - 30 + k * 30} cy={136 + m * 24} r={9} fill="#fffbe8" />))}
        <circle cx={x} cy={148} r={140} fill="url(#lamp)" opacity={0.55} />
        <polygon points={`${x - 40},170 ${x + 40},170 ${x + (i ? -260 : 260) + 120},1200 ${x + (i ? -260 : 260) - 120},1200`} fill="url(#beam)" opacity={0.25} />
      </g>
    ))}
    {/* stand roof */}
    <polygon points={`0,470 ${W},450 ${W},500 0,520`} fill="#0d1428" />
    <Crowd fans={stadiumFans} t={t} dim={0.85} />
    <Flashes t={t} seed="sf" top={520} bottom={1120} />
    {/* flags */}
    {[110, 300, 450].map((x, i) => (
      <path key={i} d={`M ${x} 620 q 30 ${-10 + 8 * Math.sin(t * 5 + i)} 60 0 q -2 30 0 50 q -30 ${-10 + 8 * Math.sin(t * 5 + i + 1)} -60 0 z`} fill={i % 2 ? '#ffffff' : '#1f4fc4'} opacity={0.75} filter="url(#dof)" />
    ))}
    {/* ad board */}
    <rect x={0} y={1140} width={W} height={50} fill="#0a1022" />
    <rect x={0} y={1146} width={W} height={38} fill="#0f2a6b" />
    <text x={W - ((t * 110) % 900)} y={1177} fontFamily="Anton" fontSize={30} fill="#7fb2ff" letterSpacing={4} filter="url(#softglow)">
      MATCHDAY • FINAL • MATCHDAY • FINAL
    </text>
    {/* pitch with mowing stripes */}
    <rect x={0} y={1190} width={W} height={730} fill="url(#pitch)" />
    {Array.from({length: 9}).map((_, i) => {
      const y0 = 1190 + Math.pow(i / 9, 1.4) * 730;
      const y1 = 1190 + Math.pow((i + 1) / 9, 1.4) * 730;
      return i % 2 === 0 ? <rect key={i} x={0} y={y0} width={W} height={y1 - y0} fill="#ffffff" opacity={0.06} /> : null;
    })}
    {/* penalty box lines (perspective) */}
    <line x1={W} y1={1260} x2={60} y2={1260} stroke="#fff" strokeWidth={4} opacity={0.75} />
    <line x1={60} y1={1260} x2={-80} y2={1900} stroke="#fff" strokeWidth={6} opacity={0.75} />
    <line x1={W} y1={1330} x2={300} y2={1330} stroke="#fff" strokeWidth={4} opacity={0.6} />
    <line x1={300} y1={1330} x2={250} y2={1700} stroke="#fff" strokeWidth={5} opacity={0.6} />
  </g>
);

/** Goal frame & net. Net bulges when the ball arrives. */
export const Goal: React.FC<{t: number; front: boolean}> = ({t, front}) => {
  const {postX, barY} = GOAL;
  const td = t - (TL.contact + 0.25);
  const bulge = td > 0 ? 38 * Math.exp(-td * 2.2) * (1 + 0.3 * Math.sin(td * 18)) : 0;
  const backX = 600;
  if (!front) {
    const lines = [];
    for (let i = 0; i <= 10; i++) {
      const y = barY + 30 + i * 58;
      lines.push(<path key={`h${i}`} d={`M ${postX + 8} ${y - 20} Q ${postX + 70 + bulge * Math.exp(-Math.pow((y - 1120) / 160, 2))} ${y} ${backX} ${y + 10}`} stroke="#e8eef8" strokeWidth={2} fill="none" opacity={0.55} />);
    }
    for (let i = 0; i <= 5; i++) {
      const x = postX + 12 + i * 22;
      lines.push(<path key={`v${i}`} d={`M ${x} ${barY + 10 + i * 8} Q ${x + bulge * 0.8} 1150 ${x + 10} ${FLOOR}`} stroke="#e8eef8" strokeWidth={2} fill="none" opacity={0.5} />);
    }
    return (
      <g>
        <line x1={postX + 40} y1={barY + 40} x2={backX} y2={barY + 90} stroke="#cfd6e4" strokeWidth={6} />
        {lines}
      </g>
    );
  }
  return (
    <g>
      <rect x={postX - 9} y={barY - 9} width={18} height={FLOOR - barY + 9} rx={8} fill="#dfe3ea" />
      <rect x={postX - 6} y={barY - 6} width={7} height={FLOOR - barY} rx={3} fill="#ffffff" />
      <line x1={postX} y1={barY} x2={postX + 70} y2={barY + 25} stroke="#f4f6fa" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
};

export const BallBasket: React.FC<{p: [number, number]; r: number; spin: number}> = ({p, r, spin}) => (
  <g transform={`translate(${p[0]},${p[1]})`}>
    <circle r={r + 2} fill="#7a2d08" />
    <circle r={r} fill="#e36b1c" />
    <circle r={r * 0.8} cx={-r * 0.25} cy={-r * 0.25} fill="#f58b3a" opacity={0.7} />
    <g transform={`rotate(${spin})`} stroke="#3a1606" strokeWidth={2.4} fill="none">
      <line x1={-r} y1={0} x2={r} y2={0} />
      <line x1={0} y1={-r} x2={0} y2={r} />
      <path d={`M ${-r * 0.7} ${-r * 0.7} Q ${-r * 0.1} 0 ${-r * 0.7} ${r * 0.7}`} />
      <path d={`M ${r * 0.7} ${-r * 0.7} Q ${r * 0.1} 0 ${r * 0.7} ${r * 0.7}`} />
    </g>
    <circle r={r * 0.25} cx={-r * 0.42} cy={-r * 0.45} fill="#fff" opacity={0.35} />
  </g>
);

export const BallSoccer: React.FC<{p: [number, number]; r: number; spin: number}> = ({p, r, spin}) => (
  <g transform={`translate(${p[0]},${p[1]})`}>
    <circle r={r + 2} fill="#6d7280" />
    <circle r={r} fill="#fbfbfd" />
    <g transform={`rotate(${spin})`} fill="#1c1f2a">
      <polygon points={[0, 1, 2, 3, 4].map((k) => `${Math.sin((k * 2 * Math.PI) / 5) * r * 0.33},${-Math.cos((k * 2 * Math.PI) / 5) * r * 0.33}`).join(' ')} />
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k * 2 * Math.PI) / 5 + Math.PI / 5;
        const cx = Math.sin(a) * r * 0.85, cy = -Math.cos(a) * r * 0.85;
        return <circle key={k} cx={cx} cy={cy} r={r * 0.22} />;
      })}
    </g>
    <circle r={r} fill="none" stroke="#c9ccd6" strokeWidth={1.5} />
    <circle r={r * 0.3} cx={-r * 0.4} cy={-r * 0.45} fill="#fff" opacity={0.6} />
  </g>
);
