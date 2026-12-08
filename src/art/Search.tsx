import React from 'react';
import {tone} from './color';
import {ACCENT, BG, FONT, INK} from '../theme';

// Props and sets for the "where is my phone" episode.

/** Dashed phone outline with a question mark: the missing phone. Origin = centre. */
export const MissingPhone: React.FC<{x: number; y: number; s?: number; o?: number; r?: number; dash?: number}> = ({x, y, s = 1, o = 1, r = 0, dash = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-110} y={-200} width={220} height={400} rx={36} fill={BG} opacity={0.75} />
    <rect x={-110} y={-200} width={220} height={400} rx={36} fill="none" stroke={INK} strokeWidth={12} strokeDasharray="34 22" strokeDashoffset={dash} />
    <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill={ACCENT}>?</text>
  </g>
);

/** Little grey moth, wings flapping. */
export const Moth: React.FC<{x: number; y: number; g: number; s?: number; o?: number}> = ({x, y, g, s = 1, o = 1}) => {
  const w = 0.35 + 0.65 * Math.abs(Math.sin(g * 1.1));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <ellipse cx={-26} cy={0} rx={30} ry={22 * w} fill="#B9B2A4" transform="rotate(-20 -26 0)" />
      <ellipse cx={26} cy={0} rx={30} ry={22 * w} fill="#A8A092" transform="rotate(20 26 0)" />
      <ellipse cx={0} cy={4} rx={8} ry={22} fill="#7A7266" />
      <path d="M-4,-16 C-10,-30 -18,-34 -24,-34 M4,-16 C10,-30 18,-34 24,-34" stroke="#7A7266" strokeWidth={3} fill="none" />
    </g>
  );
};

/** Couch cushion. Origin = centre. */
export const Cushion: React.FC<{x: number; y: number; r?: number; s?: number; k?: number; c?: string}> = ({x, y, r = 0, s = 1, k = 0.25, c = '#4669A0'}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-145} y={-45} width={290} height={90} rx={30} fill={tone(c, k)} />
    <rect x={-130} y={-36} width={260} height={16} rx={8} fill="rgba(255,255,255,0.1)" />
  </g>
);

export const Coin: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <ellipse rx={30} ry={30} fill="#E8B74A" />
    <ellipse rx={20} ry={20} fill="none" stroke="#B88A2A" strokeWidth={5} />
  </g>
);

export const Remote: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-34} y={-110} width={68} height={220} rx={24} fill="#2A2E40" />
    <circle cx={0} cy={-70} r={14} fill="#E2553A" />
    {[0, 1, 2].map((i) => <rect key={i} x={-20} y={-30 + i * 34} width={40} height={18} rx={6} fill="#5A6080" />)}
  </g>
);

/** A book, closed. */
export const Book: React.FC<{x: number; y: number; s?: number; r?: number; c?: string}> = ({x, y, s = 1, r = 0, c = '#C9573A'}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-70} y={-95} width={140} height={190} rx={10} fill={c} />
    <rect x={-70} y={-95} width={22} height={190} rx={8} fill="rgba(0,0,0,0.2)" />
    <rect x={-30} y={-60} width={80} height={14} rx={6} fill="rgba(255,255,255,0.5)" />
  </g>
);

/** Heart icon. Origin = centre. */
export const Heart: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = '#E2553A', o = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M0,70 C-60,30 -110,-6 -110,-50 C-110,-90 -60,-110 -30,-90 C-14,-80 -4,-66 0,-56 C4,-66 14,-80 30,-90 C60,-110 110,-90 110,-50 C110,-6 60,30 0,70 Z" fill={c} />
    <ellipse cx={-56} cy={-56} rx={22} ry={14} fill="rgba(255,255,255,0.35)" transform="rotate(-30 -56 -56)" />
  </g>
);

/** Scrolling ECG trace across the screen at height y. rate = beats per second. */
export const ECG: React.FC<{y: number; g: number; rate: number; amp?: number; o?: number}> = ({y, g, rate, amp = 1, o = 1}) => {
  const W = 1080;
  const pts: string[] = [];
  const period = 30 / rate; // frames per beat
  for (let x = 0; x <= W; x += 6) {
    const tf = g * 18 - x; // phase in px; 18 px per frame
    const ph = (((tf / 18) % period) + period) % period / period;
    let v = 0;
    if (ph > 0.42 && ph < 0.46) v = -0.25;
    else if (ph >= 0.46 && ph < 0.5) v = 1;
    else if (ph >= 0.5 && ph < 0.54) v = -0.45;
    else if (ph > 0.66 && ph < 0.76) v = 0.18 * Math.sin(((ph - 0.66) / 0.1) * Math.PI);
    pts.push(`${x},${y - v * 110 * amp}`);
  }
  return (
    <g opacity={o}>
      <rect x={0} y={y - 150} width={W} height={260} fill={BG} opacity={0.6} />
      <polyline points={pts.join(' ')} fill="none" stroke={ACCENT} strokeWidth={9} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 10px rgba(255,194,61,0.8))'}} />
    </g>
  );
};

/** Big phone "vault" holding a life: app tiles. Origin = centre. lost 0..1 turns it into a dashed ghost. */
export const LifePhone: React.FC<{x: number; y: number; s?: number; glow?: number; lost?: number}> = ({x, y, s = 1, glow = 0, lost = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <circle r={520} fill="url(#pizzaGlow)" opacity={glow * 0.6} />}
    <g opacity={1 - lost}>
      <rect x={-230} y={-430} width={460} height={860} rx={64} fill="#1E2233" />
      <rect x={-208} y={-408} width={416} height={816} rx={48} fill="#141B36" />
    </g>
    <rect x={-230} y={-430} width={460} height={860} rx={64} fill="none" stroke={INK} strokeWidth={12} strokeDasharray={lost > 0 ? '40 26' : undefined} opacity={0.3 + 0.7 * lost} />
    {lost > 0.5 && <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={260} fill={ACCENT} opacity={(lost - 0.5) * 2}>?</text>}
  </g>
);

/** App/life icons that fly into the phone. kind picks the glyph. Origin = centre. */
export const LifeIcon: React.FC<{kind: 'photo' | 'chat' | 'card' | 'music' | 'pin' | 'game'; x: number; y: number; s?: number; o?: number; r?: number}> = ({kind, x, y, s = 1, o = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-70} y={-70} width={140} height={140} rx={34} fill={kind === 'chat' || kind === 'pin' ? ACCENT : INK} />
    {kind === 'photo' && (
      <g>
        <path d="M-44,34 L-10,-10 L12,16 L26,0 L46,34 Z" fill="#5A6E9E" />
        <circle cx={26} cy={-28} r={14} fill={ACCENT} />
      </g>
    )}
    {kind === 'chat' && <path d="M-44,-34 L44,-34 C54,-34 58,-28 58,-18 L58,14 C58,24 52,30 44,30 L-6,30 L-30,50 L-26,30 L-44,30 C-54,30 -58,24 -58,14 L-58,-18 C-58,-28 -54,-34 -44,-34 Z" fill={BG} />}
    {kind === 'card' && (
      <g>
        <rect x={-54} y={-34} width={108} height={70} rx={10} fill={BG} />
        <rect x={-54} y={-20} width={108} height={14} fill={ACCENT} />
      </g>
    )}
    {kind === 'music' && <path d="M-20,30 L-20,-40 L36,-52 L36,18 M-20,-20 L36,-32" stroke={BG} strokeWidth={12} fill="none" strokeLinecap="round" />}
    {kind === 'music' && <><circle cx={-32} cy={32} r={16} fill={BG} /><circle cx={24} cy={20} r={16} fill={BG} /></>}
    {kind === 'pin' && <path d="M0,50 C-20,20 -40,0 -40,-20 C-40,-44 -22,-58 0,-58 C22,-58 40,-44 40,-20 C40,0 20,20 0,50 Z M0,-34 A14,14 0 1 0 0.1,-34 Z" fill={BG} />}
    {kind === 'game' && (
      <g>
        <rect x={-56} y={-26} width={112} height={56} rx={28} fill={BG} />
        <path d="M-34,2 L-14,2 M-24,-8 L-24,12" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <circle cx={22} cy={-2} r={7} fill={ACCENT} /><circle cx={36} cy={8} r={7} fill={ACCENT} />
      </g>
    )}
  </g>
);

/** Info card: big glyph + label + value. Origin = centre. */
export const InfoCard: React.FC<{x: number; y: number; s?: number; o?: number; label: string; value: string; hot?: boolean; children: React.ReactNode}> = ({x, y, s = 1, o = 1, label, value, hot = false, children}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <rect x={-400} y={-110} width={800} height={220} rx={36} fill={BG} opacity={0.92} />
    <rect x={-400} y={-110} width={800} height={220} rx={36} fill="none" stroke={hot ? ACCENT : 'rgba(247,243,234,0.4)'} strokeWidth={hot ? 8 : 5} />
    <g transform="translate(-290,0)">{children}</g>
    <text x={-170} y={-14} fontFamily={FONT} fontWeight={800} fontSize={40} fill={INK} opacity={0.75} letterSpacing="0.06em">{label}</text>
    <text x={-170} y={62} fontFamily={FONT} fontWeight={900} fontSize={72} fill={hot ? ACCENT : INK}>{value}</text>
  </g>
);

export const PhotoStack: React.FC = () => (
  <g>
    {[-14, 6, 0].map((r, i) => (
      <g key={i} transform={`rotate(${r}) translate(${i * 6 - 6},${-i * 4})`}>
        <rect x={-60} y={-64} width={120} height={128} rx={6} fill={INK} />
        <rect x={-48} y={-52} width={96} height={80} fill={i === 2 ? '#5A6E9E' : '#8A7AAE'} />
      </g>
    ))}
    <circle cx={14} cy={-22} r={12} fill={ACCENT} />
  </g>
);

export const KeyIcon: React.FC = () => (
  <g transform="rotate(-35)">
    <circle cx={-40} cy={0} r={38} fill="none" stroke={INK} strokeWidth={18} />
    <rect x={-6} y={-9} width={100} height={18} rx={6} fill={INK} />
    <rect x={60} y={0} width={14} height={30} rx={4} fill={INK} />
    <rect x={82} y={0} width={14} height={22} rx={4} fill={INK} />
  </g>
);

export const Flame: React.FC<{g?: number}> = ({g = 0}) => {
  const f = 1 + 0.06 * Math.sin(g * 0.9);
  return (
    <g transform={`scale(${f},${2 - f})`}>
      <path d="M0,70 C-60,70 -76,20 -60,-20 C-50,-44 -30,-56 -26,-90 C10,-70 20,-40 14,-14 C26,-24 32,-40 30,-56 C64,-30 70,20 50,46 C38,62 20,70 0,70 Z" fill="#FF8A3D" />
      <path d="M0,70 C-30,70 -40,44 -30,20 C-22,4 -6,-6 -4,-30 C16,-14 26,10 20,30 C30,24 34,14 34,4 C46,24 40,50 28,60 C20,66 10,70 0,70 Z" fill={ACCENT} />
    </g>
  );
};

/** Mom: simple adult in a cardigan, hair in a bun, phone to her ear. Origin = feet. */
export const Mom: React.FC<{x: number; y: number; s?: number; k?: number; g?: number; flip?: boolean}> = ({x, y, s = 1, k = 0.4, g = 0, flip = false}) => {
  const c = (h: string) => tone(h, k);
  const br = Math.sin(g / 16) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={22} fill="rgba(0,0,0,0.35)" />
      <rect x={-62} y={-300} width={52} height={300} rx={20} fill={c('#3A4A6A')} />
      <rect x={10} y={-300} width={52} height={300} rx={20} fill={c('#3A4A6A')} />
      <ellipse cx={-38} cy={-6} rx={46} ry={18} fill={c('#2A2A36')} />
      <ellipse cx={38} cy={-6} rx={46} ry={18} fill={c('#2A2A36')} />
      <path d={`M-118,${-620 + br} C-150,-520 -150,-380 -130,-280 L130,-280 C150,-380 150,-520 118,${-620 + br} C60,${-650 + br} -60,${-650 + br} -118,${-620 + br} Z`} fill={c('#4E8A6E')} />
      <path d={`M-30,${-640 + br} L0,-280 M30,${-640 + br} L0,-280`} stroke={c('#3A6E56')} strokeWidth={10} />
      {[-560, -480, -400].map((yy) => <circle key={yy} cx={-6} cy={yy} r={7} fill={c('#E8E0C8')} />)}
      <path d={`M-40,${-640 + br} L0,-570 L40,${-640 + br}`} stroke={c('#F2D8C8')} strokeWidth={16} fill="none" />
      {/* left arm down */}
      <path d="M-104,-590 C-140,-500 -136,-400 -120,-330" stroke={c('#4E8A6E')} strokeWidth={54} fill="none" strokeLinecap="round" />
      <circle cx={-118} cy={-316} r={26} fill={c('#E8B494')} />
      {/* right arm up: phone at ear */}
      <path d="M104,-590 C150,-540 140,-660 92,-700" stroke={c('#4E8A6E')} strokeWidth={54} fill="none" strokeLinecap="round" />
      <rect x={66} y={-790} width={40} height={84} rx={10} fill="#1E2233" />
      <circle cx={86} cy={-708} r={26} fill={c('#E8B494')} />
      {/* head */}
      <rect x={-28} y={-700} width={56} height={70} fill={c('#D9A07C')} />
      <ellipse cx={0} cy={-770} rx={88} ry={100} fill={c('#E8B494')} />
      <path d="M-92,-760 C-100,-860 -40,-890 0,-890 C40,-890 100,-860 92,-760 C80,-820 40,-840 0,-836 C-40,-840 -80,-820 -92,-760 Z" fill={c('#5A3A2A')} />
      <circle cx={0} cy={-900} r={44} fill={c('#5A3A2A')} />
      <ellipse cx={-32} cy={-770} rx={10} ry={13} fill="#2A1A1A" />
      <ellipse cx={32} cy={-770} rx={10} ry={13} fill="#2A1A1A" />
      <path d="M-50,-800 L-14,-806 M14,-806 L50,-800" stroke={c('#5A3A2A')} strokeWidth={8} strokeLinecap="round" />
      <path d="M-22,-720 C-8,-712 8,-712 22,-720" stroke="#8A3A3A" strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={-52} cy={-738} rx={18} ry={11} fill="#FF7E73" opacity={0.3} />
      <ellipse cx={52} cy={-738} rx={18} ry={11} fill="#FF7E73" opacity={0.3} />
    </g>
  );
};

/** Muted bell icon. Origin = centre. */
export const MutedBell: React.FC<{x: number; y: number; s?: number; o?: number; slash?: number}> = ({x, y, s = 1, o = 1, slash = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <circle r={150} fill={BG} opacity={0.85} />
    <path d="M0,-90 C-50,-90 -70,-50 -70,-10 L-70,30 L-96,62 L96,62 L70,30 L70,-10 C70,-50 50,-90 0,-90 Z" fill={INK} />
    <circle cx={0} cy={84} r={20} fill={INK} />
    <circle cx={0} cy={-98} r={12} fill={INK} />
    <line x1={-100} y1={-100} x2={-100 + 200 * slash} y2={-100 + 200 * slash} stroke={ACCENT} strokeWidth={22} strokeLinecap="round" />
  </g>
);

export const Tumbleweed: React.FC<{x: number; y: number; r: number; s?: number}> = ({x, y, r, s = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    {Array.from({length: 7}).map((_, i) => (
      <ellipse key={i} rx={70 - i * 3} ry={40 + i * 4} fill="none" stroke="#B8945A" strokeWidth={6} transform={`rotate(${i * 26})`} opacity={0.85} />
    ))}
  </g>
);

/** View from under the bed, looking out into the room. The opening is y 900..1500. */
export const UnderBed: React.FC<{lit?: number}> = ({lit = 0}) => (
  <g>
    {/* the room beyond the bed edge */}
    <rect x={-400} y={-200} width={1880} height={2400} fill="#141A33" />
    <rect x={-400} y={1200} width={1880} height={400} fill="#1C2342" />
    <rect x={120} y={700} width={220} height={500} rx={8} fill="#1E2748" />
    {/* bed underside: slats, mattress sag */}
    <rect x={-400} y={-200} width={1880} height={1110} fill="#0B0E1C" />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-400} y={560 + i * 40} width={1880} height={18} fill={tone('#3A2E40', lit * 0.6)} opacity={0.6} />
    ))}
    <rect x={-400} y={890} width={1880} height={30} fill={tone('#4A3C5A', lit * 0.5)} />
    {/* floor under the bed, near the camera */}
    <rect x={-400} y={1500} width={1880} height={800} fill={tone('#1A1830', lit * 0.5)} />
    {Array.from({length: 10}).map((_, i) => (
      <path key={i} d={`M${-400 + i * 200},1500 L${-900 + i * 300},2300`} stroke="rgba(0,0,0,0.3)" strokeWidth={6} />
    ))}
    {/* bed legs framing the opening */}
    <rect x={-60} y={880} width={70} height={640} rx={10} fill="#07090F" />
    <rect x={1070} y={880} width={70} height={640} rx={10} fill="#07090F" />
  </g>
);

/** Junk under the bed: dust bunnies, sock, fries, a lego brick. lit 0..1 reveals them. */
export const UnderJunk: React.FC<{lit: number; g: number}> = ({lit, g}) => (
  <g opacity={0.2 + 0.8 * lit}>
    {[[180, 1720, 1.2], [820, 1840, 1.5], [560, 1620, 0.8]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x},${y + Math.sin(g / 10 + i) * 4}) scale(${s})`}>
        <circle r={46} fill="#8A8496" />
        {Array.from({length: 10}).map((_, j) => <line key={j} x1={0} y1={0} x2={Math.cos(j * 0.63) * 64} y2={Math.sin(j * 0.63) * 64} stroke="#8A8496" strokeWidth={6} strokeLinecap="round" />)}
        <circle cx={-14} cy={-6} r={6} fill="#2A2436" /><circle cx={14} cy={-6} r={6} fill="#2A2436" />
      </g>
    ))}
    {/* sock */}
    <path d="M300,1960 C300,1900 360,1880 400,1900 L520,1960 C560,1980 560,2040 520,2050 L380,2040 C330,2036 300,2010 300,1960 Z" fill="#E8E4EE" />
    <rect x={296} y={1930} width={60} height={40} rx={10} fill="#E2553A" transform="rotate(20 326 1950)" />
    {/* fries */}
    {[0, 1, 2].map((i) => <rect key={i} x={680 + i * 30} y={1640 - i * 8} width={16} height={90} rx={6} fill={ACCENT} transform={`rotate(${30 + i * 25} ${688 + i * 30} 1680)`} />)}
    {/* lego */}
    <rect x={900} y={1560} width={90} height={56} rx={6} fill="#3A7BD5" />
    {[0, 1].map((i) => <rect key={i} x={914 + i * 38} y={1544} width={24} height={18} rx={4} fill="#3A7BD5" />)}
  </g>
);
