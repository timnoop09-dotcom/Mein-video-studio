import React from 'react';
import {DIM, Joints, V} from './rig';
import {Mood} from './poses';

export type Look = {
  id: string;
  skin: string; skinDark: string; skinLight: string;
  hair: 'afro' | 'short'; hairColor: string; hairLight: string;
  jersey: string; jerseyDark: string; jerseyLight: string; trim: string;
  shorts: string; shortsDark: string; shortsTrim: string;
  socks: string; sockTrim: string; shoe: string; shoeSole: string;
  sleeves: boolean; mustache: boolean; number: string; team?: string;
};

export const BULLS: Look = {
  id: 'bb', skin: '#7a4a2e', skinDark: '#4f2c19', skinLight: '#a46a45',
  hair: 'afro', hairColor: '#1b120d', hairLight: '#3a2a20',
  jersey: '#d21f2b', jerseyDark: '#8f121b', jerseyLight: '#ff4b4f', trim: '#ffffff',
  shorts: '#d21f2b', shortsDark: '#8f121b', shortsTrim: '#ffffff',
  socks: '#ffffff', sockTrim: '#d21f2b', shoe: '#f4f4f4', shoeSole: '#c9141f',
  sleeves: false, mustache: true, number: '10', team: 'CHICAGO',
};

export const BLUES: Look = {
  id: 'sc', skin: '#c98d62', skinDark: '#93603d', skinLight: '#e7b08a',
  hair: 'short', hairColor: '#2a1a10', hairLight: '#4d3322',
  jersey: '#1f4fc4', jerseyDark: '#122f80', jerseyLight: '#4b7cff', trim: '#ffffff',
  shorts: '#f5f5f7', shortsDark: '#b9bccb', shortsTrim: '#1f4fc4',
  socks: '#1f4fc4', sockTrim: '#ffffff', shoe: '#1a1a1f', shoeSole: '#f2b632',
  sleeves: true, mustache: false, number: '9',
};

const lerpV = (a: V, b: V, s: number): V => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];

/** A soft, volumetric "capsule" limb segment (dark base, mid tone, highlight). */
const Capsule: React.FC<{a: V; b: V; w: number; c: string; dark: string; light: string}> = ({a, b, w, c, dark, light}) => (
  <g strokeLinecap="round">
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={dark} strokeWidth={w} />
    <line x1={a[0] - w * 0.08} y1={a[1] - w * 0.1} x2={b[0] - w * 0.08} y2={b[1] - w * 0.1} stroke={c} strokeWidth={w * 0.74} />
    <line x1={a[0] - w * 0.2} y1={a[1] - w * 0.22} x2={b[0] - w * 0.2} y2={b[1] - w * 0.22} stroke={light} strokeWidth={w * 0.22} opacity={0.55} />
  </g>
);

const Arm: React.FC<{s: V; e: V; h: V; look: Look}> = ({s, e, h, look}) => (
  <g>
    <Capsule a={s} b={e} w={31} c={look.skin} dark={look.skinDark} light={look.skinLight} />
    <Capsule a={e} b={h} w={26} c={look.skin} dark={look.skinDark} light={look.skinLight} />
    {look.sleeves && <Capsule a={s} b={lerpV(s, e, 0.5)} w={38} c={look.jersey} dark={look.jerseyDark} light={look.jerseyLight} />}
    {look.sleeves && (
      <line x1={lerpV(s, e, 0.5)[0]} y1={lerpV(s, e, 0.5)[1]} x2={lerpV(s, e, 0.53)[0]} y2={lerpV(s, e, 0.53)[1]} stroke={look.trim} strokeWidth={36} />
    )}
    {!look.sleeves && (
      // wristband
      <line x1={lerpV(e, h, 0.72)[0]} y1={lerpV(e, h, 0.72)[1]} x2={lerpV(e, h, 0.86)[0]} y2={lerpV(e, h, 0.86)[1]} stroke="#ffffff" strokeWidth={28} strokeLinecap="round" />
    )}
    <circle cx={h[0]} cy={h[1]} r={15} fill={look.skinDark} />
    <circle cx={h[0] - 2} cy={h[1] - 2} r={12} fill={look.skin} />
  </g>
);

const Leg: React.FC<{hip: V; k: V; a: V; toe: V; look: Look}> = ({hip, k, a, toe, look}) => {
  const sockTop = lerpV(k, a, look.id === 'sc' ? 0.1 : 0.45);
  return (
    <g>
      <Capsule a={hip} b={k} w={40} c={look.skin} dark={look.skinDark} light={look.skinLight} />
      <Capsule a={k} b={a} w={32} c={look.skin} dark={look.skinDark} light={look.skinLight} />
      {/* socks */}
      <Capsule a={sockTop} b={a} w={33} c={look.socks} dark={look.id === 'sc' ? look.jerseyDark : '#cfd3da'} light="#ffffff" />
      <line x1={sockTop[0]} y1={sockTop[1]} x2={lerpV(sockTop, a, 0.14)[0]} y2={lerpV(sockTop, a, 0.14)[1]} stroke={look.sockTrim} strokeWidth={33} />
      {/* shorts leg */}
      <Capsule a={lerpV(hip, k, -0.1)} b={lerpV(hip, k, look.id === 'bb' ? 0.66 : 0.55)} w={look.id === 'bb' ? 56 : 52} c={look.shorts} dark={look.shortsDark} light="#ffffff" />
      {/* shoe */}
      <g strokeLinecap="round">
        <line x1={a[0]} y1={a[1] + 4} x2={toe[0]} y2={toe[1] + 4} stroke={look.shoeSole} strokeWidth={30} />
        <line x1={a[0]} y1={a[1]} x2={toe[0]} y2={toe[1]} stroke={look.shoe} strokeWidth={27} />
        <line x1={lerpV(a, toe, 0.2)[0] - 3} y1={lerpV(a, toe, 0.2)[1] - 6} x2={lerpV(a, toe, 0.8)[0] - 3} y2={lerpV(a, toe, 0.8)[1] - 6} stroke="#ffffff" strokeWidth={5} opacity={0.5} />
      </g>
    </g>
  );
};

const Torso: React.FC<{j: Joints; look: Look}> = ({j, look}) => {
  const [hx, hy] = j.hip;
  const [sx, sy] = j.shoulder;
  const dx = sx - hx, dy = sy - hy;
  const L = Math.hypot(dx, dy) || 1;
  const px = -dy / L, py = dx / L;
  const wHip = 40, wSh = 52;
  const hipL: V = [hx + px * wHip, hy + py * wHip];
  const hipR: V = [hx - px * wHip, hy - py * wHip];
  const shL: V = [sx + px * wSh - (dx / L) * 10, sy + py * wSh - (dy / L) * 10];
  const shR: V = [sx - px * wSh - (dx / L) * 10, sy - py * wSh - (dy / L) * 10];
  const top: V = [sx + (dx / L) * 14, sy + (dy / L) * 14];
  const bot: V = [hx - (dx / L) * 12, hy - (dy / L) * 12];
  const d = `M ${hipL[0]} ${hipL[1]} L ${shL[0]} ${shL[1]} Q ${top[0] + px * 30} ${top[1] + py * 30} ${top[0]} ${top[1]} Q ${top[0] - px * 30} ${top[1] - py * 30} ${shR[0]} ${shR[1]} L ${hipR[0]} ${hipR[1]} Q ${bot[0]} ${bot[1]} ${hipL[0]} ${hipL[1]} Z`;
  const mid = lerpV(j.hip, j.shoulder, 0.42);
  const chest = lerpV(j.hip, j.shoulder, 0.72);
  return (
    <g>
      {/* pelvis / shorts waist */}
      <circle cx={hx} cy={hy} r={44} fill={look.shortsDark} />
      <circle cx={hx - 3} cy={hy - 3} r={39} fill={look.shorts} />
      <path d={d} fill={look.jerseyDark} />
      <path d={d} fill={`url(#jersey-${look.id})`} transform={`translate(-2,-3)`} />
      {/* neckline */}
      <circle cx={top[0]} cy={top[1]} r={17} fill={look.trim} />
      <circle cx={top[0]} cy={top[1]} r={12} fill={look.skinDark} />
      <g transform={`translate(${chest[0]},${chest[1]}) rotate(${j.torsoAngle})`}>
        {look.team && (
          <text y={-6} textAnchor="middle" fontFamily="'Anton','Arial Black',sans-serif" fontSize={21} fontWeight={900} fill={look.trim} stroke={look.jerseyDark} strokeWidth={1} letterSpacing={1}>
            {look.team}
          </text>
        )}
        {!look.team && <circle cx={18} cy={-6} r={8} fill="#ffd34d" stroke="#fff" strokeWidth={2} />}
      </g>
      <g transform={`translate(${mid[0]},${mid[1]}) rotate(${j.torsoAngle})`}>
        <text y={20} textAnchor="middle" fontFamily="'Anton','Arial Black',sans-serif" fontSize={56} fontWeight={900} fill={look.trim} stroke={look.jerseyDark} strokeWidth={2}>
          {look.number}
        </text>
      </g>
    </g>
  );
};

const Head: React.FC<{j: Joints; look: Look; mood: Mood; gaze: V}> = ({j, look, mood, gaze}) => {
  const d = j.dir;
  const R = DIM.headR;
  // gaze in head-local frame
  const a = (-j.headAngle * Math.PI) / 180;
  const gx = gaze[0] - j.head[0], gy = gaze[1] - j.head[1];
  const lx = gx * Math.cos(a) - gy * Math.sin(a);
  const ly = gx * Math.sin(a) + gy * Math.cos(a);
  const gl = Math.hypot(lx, ly) || 1;
  const px = (lx / gl) * 3.6, py = (ly / gl) * 3.6;

  const browDrop = mood === 'effort' ? 7 : mood === 'focus' ? 4 : mood === 'joy' || mood === 'yell' ? -5 : 0;
  const eye = (cx: number, cy: number, rx: number, ry: number, inner: number) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx + 1.5} ry={ry + 1.5} fill={look.skinDark} opacity={0.6} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={mood === 'effort' ? ry * 0.72 : ry} fill="#fbfaf7" />
      <circle cx={cx + px} cy={cy + py} r={rx * 0.62} fill="#3b2314" />
      <circle cx={cx + px} cy={cy + py} r={rx * 0.32} fill="#0c0705" />
      <circle cx={cx + px - 2} cy={cy + py - 2.5} r={1.9} fill="#fff" />
      {/* brow: inner end dips with focus/effort */}
      <path
        d={`M ${cx - rx * 1.3 * d * inner} ${cy - ry - 7 + browDrop} Q ${cx} ${cy - ry - 13 + browDrop * 0.3} ${cx + rx * 1.3 * d * inner} ${cy - ry - 9 - browDrop * 0.2}`}
        stroke={look.hairColor} strokeWidth={6} fill="none" strokeLinecap="round"
      />
    </g>
  );

  let mouth: React.ReactNode;
  const mx = d * 26, my = 27;
  if (mood === 'effort') {
    mouth = (
      <g>
        <rect x={mx - 13} y={my - 6} width={26} height={12} rx={5} fill="#5a1c16" />
        <rect x={mx - 11} y={my - 4} width={22} height={8} rx={3} fill="#fff" />
        <line x1={mx - 11} y1={my} x2={mx + 11} y2={my} stroke="#c9c2bb" strokeWidth={1.2} />
      </g>
    );
  } else if (mood === 'yell' || mood === 'joy') {
    const big = mood === 'yell' ? 1.15 : 1;
    mouth = (
      <g>
        <path d={`M ${mx - 16 * big} ${my - 6} Q ${mx} ${my - 9} ${mx + 16 * big} ${my - 6} Q ${mx + 13} ${my + 20 * big} ${mx} ${my + 21 * big} Q ${mx - 13} ${my + 20 * big} ${mx - 16 * big} ${my - 6} Z`} fill="#4a1410" />
        <path d={`M ${mx - 13 * big} ${my - 5} Q ${mx} ${my - 7} ${mx + 13 * big} ${my - 5} L ${mx + 11} ${my + 1} Q ${mx} ${my + 3} ${mx - 11} ${my + 1} Z`} fill="#fff" />
        <ellipse cx={mx} cy={my + 14 * big} rx={8} ry={4.5} fill="#d9504a" />
      </g>
    );
  } else {
    mouth = <path d={`M ${mx - 12} ${my} Q ${mx + 2 * d} ${my + 7} ${mx + 13} ${my - 3}`} stroke="#4a1a12" strokeWidth={4} fill="none" strokeLinecap="round" />;
  }

  return (
    <g transform={`translate(${j.head[0]},${j.head[1]}) rotate(${j.headAngle})`}>
      {/* back hair / afro volume */}
      {look.hair === 'afro' && (
        <g>
          {[[-8, -30, 44], [-34, -14, 36], [14, -38, 32], [-42, 10, 26], [30, -26, 24]].map(([x, y, r], i) => (
            <circle key={i} cx={d * x} cy={y} r={r} fill={look.hairColor} />
          ))}
        </g>
      )}
      {/* ear */}
      <ellipse cx={-d * 10} cy={6} rx={11} ry={15} fill={look.skinDark} />
      <ellipse cx={-d * 9} cy={6} rx={7} ry={10} fill={look.skin} />
      {/* skull */}
      <circle r={R} fill={look.skinDark} />
      <circle r={R - 3} cx={-2} cy={-2} fill={`url(#skin-${look.id})`} />
      {/* jaw / cheek mass toward face side */}
      <ellipse cx={d * 16} cy={22} rx={34} ry={26} fill={look.skin} />
      <ellipse cx={d * 30} cy={14} rx={9} ry={6} fill="#ff7a6b" opacity={0.22} />
      {/* hair front */}
      {look.hair === 'afro' ? (
        <g>
          {[[-6, -40, 30], [20, -42, 22], [-30, -30, 28], [34, -34, 16], [-44, -6, 20]].map(([x, y, r], i) => (
            <circle key={i} cx={d * x} cy={y} r={r} fill={look.hairColor} />
          ))}
          {[[-12, -58, 5], [8, -56, 4], [-30, -48, 4], [22, -52, 3.5]].map(([x, y, r], i) => (
            <circle key={i} cx={d * x} cy={y} r={r} fill={look.hairLight} />
          ))}
        </g>
      ) : (
        <g>
          <path d={`M ${d * 44} ${-18} Q ${d * 46} ${-58} ${d * 2} ${-60} Q ${-d * 46} ${-58} ${-d * 52} ${-6} Q ${-d * 40} ${-30} ${-d * 18} ${-36} Q ${d * 10} ${-40} ${d * 44} ${-18} Z`} fill={look.hairColor} />
          <path d={`M ${d * 40} ${-30} Q ${d * 36} ${-66} ${-d * 4} ${-62}`} stroke={look.hairLight} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* nose */}
      <ellipse cx={d * 44} cy={8} rx={10} ry={9} fill={look.skinDark} />
      <ellipse cx={d * 42} cy={6} rx={8} ry={7.5} fill={look.skin} />
      <circle cx={d * 41} cy={3} r={2.5} fill={look.skinLight} opacity={0.8} />
      {eye(d * 24, -6, 9, 11, 1)}
      {eye(-d * 1, -8, 7, 10, 1)}
      {mouth}
      {look.mustache && (
        <path d={`M ${mx - 17} ${my - 5} Q ${mx - 8} ${my - 15} ${mx} ${my - 10} Q ${mx + 8} ${my - 15} ${mx + 17} ${my - 5} Q ${mx} ${my - 7} ${mx - 17} ${my - 5} Z`} fill={look.hairColor} />
      )}
      {look.hair === 'short' && <path d={`M ${d * 8} 38 Q ${d * 26} 48 ${d * 42} 32`} stroke={look.skinDark} strokeWidth={3} fill="none" opacity={0.35} />}
    </g>
  );
};

export const CharacterDefs: React.FC<{look: Look}> = ({look}) => (
  <>
    <linearGradient id={`jersey-${look.id}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={look.jerseyLight} />
      <stop offset="0.55" stopColor={look.jersey} />
      <stop offset="1" stopColor={look.jersey} />
    </linearGradient>
    <radialGradient id={`skin-${look.id}`} cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor={look.skinLight} />
      <stop offset="0.6" stopColor={look.skin} />
      <stop offset="1" stopColor={look.skin} />
    </radialGradient>
  </>
);

export const Character: React.FC<{j: Joints; look: Look; mood: Mood; gaze: V; opacity?: number}> = ({j, look, mood, gaze, opacity = 1}) => (
  <g opacity={opacity}>
    <Arm s={j.shoulder} e={j.fElbow} h={j.fHand} look={look} />
    <Leg hip={j.hip} k={j.fKnee} a={j.fAnkle} toe={j.fToe} look={look} />
    <Capsule a={j.shoulder} b={j.neck} w={32} c={look.skin} dark={look.skinDark} light={look.skinLight} />
    <Torso j={j} look={look} />
    <Head j={j} look={look} mood={mood} gaze={gaze} />
    <Leg hip={j.hip} k={j.nKnee} a={j.nAnkle} toe={j.nToe} look={look} />
    <Arm s={j.shoulder} e={j.nElbow} h={j.nHand} look={look} />
  </g>
);

/** Orange wireframe "ghost" of a pose for the analysis replay. */
export const Ghost: React.FC<{j: Joints; opacity: number}> = ({j, opacity}) => {
  const seg = (a: V, b: V, w = 5) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={w} />;
  return (
    <g opacity={opacity} stroke="#ff9a2e" strokeLinecap="round" fill="none">
      {seg(j.hip, j.shoulder, 8)}
      {seg(j.shoulder, j.nElbow)}{seg(j.nElbow, j.nHand)}
      {seg(j.shoulder, j.fElbow)}{seg(j.fElbow, j.fHand)}
      {seg(j.hip, j.nKnee)}{seg(j.nKnee, j.nAnkle)}{seg(j.nAnkle, j.nToe, 4)}
      {seg(j.hip, j.fKnee)}{seg(j.fKnee, j.fAnkle)}{seg(j.fAnkle, j.fToe, 4)}
      <circle cx={j.head[0]} cy={j.head[1]} r={DIM.headR * 0.8} strokeWidth={4} />
      {[j.hip, j.shoulder, j.nElbow, j.fElbow, j.nKnee, j.fKnee, j.nHand, j.fHand].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={6} fill="#ffd9a8" stroke="none" />
      ))}
    </g>
  );
};
