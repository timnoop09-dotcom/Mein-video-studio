import React from 'react';
import {tone} from './color';
import {ACCENT, BG, FONT, INK} from '../theme';

// Props and sets for the snooze episode: alarm clock, bed seen from above, blanket,
// barrister wig, gavel, balance scale, house front, street, neighbour, lock screen.

/**
 * Bedside digital alarm clock with a big snooze button. Origin = bottom centre.
 * ring 0..1 = rattling + sound arcs, press 0..1 = button pushed in, k = light.
 */
export const AlarmClock: React.FC<{x: number; y: number; s?: number; g: number; time: string; ring?: number; press?: number; k?: number; r?: number; dim?: number}> = ({
  x, y, s = 1, g, time, ring = 0, press = 0, k = 0.4, r = 0, dim = 0,
}) => {
  const rattle = ring * Math.sin(g * 2.6) * 5;
  const hop = ring * Math.abs(Math.sin(g * 1.3)) * 10;
  const btnH = 46 * (1 - press * 0.75);
  return (
    <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={230} ry={22} fill="rgba(0,0,0,0.4)" />
      <g transform={`translate(0,${-hop}) rotate(${rattle} 0 -130)`}>
        {/* sound arcs */}
        {ring > 0.02 &&
          [0, 1, 2].map((i) => {
            const ph = ((g * 0.18 + i / 3) % 1);
            const op = ring * (1 - ph);
            const rr = 60 + ph * 120;
            return (
              <g key={i} opacity={op}>
                <path d={`M${-240 - ph * 40},${-200} a${rr * 0.4},${rr} 0 0 0 0,${140}`} stroke={ACCENT} strokeWidth={12} fill="none" strokeLinecap="round" />
                <path d={`M${240 + ph * 40},${-200} a${rr * 0.4},${rr} 0 0 1 0,${140}`} stroke={ACCENT} strokeWidth={12} fill="none" strokeLinecap="round" />
              </g>
            );
          })}
        {/* snooze button */}
        <rect x={-130} y={-262 - btnH} width={260} height={btnH + 20} rx={18} fill={tone('#E2553A', k + 0.15)} />
        <rect x={-120} y={-262 - btnH} width={240} height={12} rx={6} fill="rgba(255,255,255,0.28)" />
        {/* body */}
        <rect x={-220} y={-270} width={440} height={262} rx={56} fill={tone('#2B3558', k)} />
        <rect x={-206} y={-258} width={412} height={40} rx={20} fill="rgba(255,255,255,0.08)" />
        <rect x={-180} y={-228} width={360} height={176} rx={28} fill="#070A14" />
        {/* LCD digits */}
        <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={128} letterSpacing="-0.02em" fill={ACCENT} opacity={1 - dim * 0.75} style={{filter: `drop-shadow(0 0 ${14 - dim * 10}px rgba(255,194,61,0.8))`}}>
          {time}
        </text>
        <circle cx={-150} cy={-200} r={8} fill={ACCENT} opacity={ring > 0.05 ? 0.4 + 0.6 * (Math.floor(g / 4) % 2) : 0.25} />
        {/* feet */}
        <rect x={-180} y={-14} width={70} height={18} rx={8} fill={tone('#1B2240', k)} />
        <rect x={110} y={-14} width={70} height={18} rx={8} fill={tone('#1B2240', k)} />
      </g>
    </g>
  );
};

/** Floor + bed + pillow seen from directly above. Bed spans x 170..910, from y 470 down. */
export const BedTop: React.FC<{k?: number; sun?: number}> = ({k = 0.25, sun = 0}) => (
  <g>
    <rect x={-400} y={-200} width={1880} height={2400} fill={tone('#1C2340', k * 0.7)} />
    {Array.from({length: 18}).map((_, i) => (
      <rect key={i} x={-400 + i * 110} y={-200} width={4} height={2400} fill="rgba(0,0,0,0.25)" />
    ))}
    {/* rug */}
    <rect x={-120} y={1180} width={320} height={700} rx={40} fill={tone('#3A3060', k * 0.8)} />
    {/* nightstand (left) */}
    <rect x={-150} y={560} width={300} height={300} rx={22} fill={tone('#4A3C5A', k)} />
    <rect x={-150} y={560} width={300} height={24} rx={12} fill="rgba(255,255,255,0.08)" />
    {/* bed frame + mattress + sheet */}
    <rect x={170} y={430} width={740} height={1800} rx={46} fill={tone('#4A3C5A', k)} />
    <rect x={200} y={470} width={680} height={1760} rx={36} fill={tone('#D9D6E6', k)} />
    {/* pillow */}
    <path d="M300,520 C380,494 700,494 780,520 C812,580 812,720 780,780 C700,806 380,806 300,780 C268,720 268,580 300,520 Z" fill={tone('#F2EFF7', k)} />
    <path d="M330,548 C420,530 660,530 750,548" stroke="rgba(120,110,150,0.25)" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M420,770 C500,740 600,740 680,770" stroke="rgba(120,110,150,0.2)" strokeWidth={8} fill="none" strokeLinecap="round" />
    {/* sun patch from the window */}
    {sun > 0 && <path d="M120,300 L620,300 L980,1500 L480,1500 Z" fill="#FFD98A" opacity={0.22 * sun} style={{mixBlendMode: 'screen'}} />}
  </g>
);

/** Blanket over the body; top edge at y = top. Wavy hem, folds. */
export const Blanket: React.FC<{top: number; k?: number; x0?: number; x1?: number; lift?: number}> = ({top, k = 0.25, x0 = 196, x1 = 884, lift = 0}) => {
  const t = top - lift;
  return (
    <g>
      <path d={`M${x0 - 20},${t + 30} C${x0 + 120},${t - 20} ${x0 + 260},${t + 18} ${(x0 + x1) / 2},${t - 6} C${x1 - 220},${t - 26} ${x1 - 100},${t + 24} ${x1 + 20},${t + 20} L${x1 + 40},2300 L${x0 - 40},2300 Z`} fill={tone('#6A4E8A', k)} />
      <path d={`M${x0 - 20},${t + 30} C${x0 + 120},${t - 20} ${x0 + 260},${t + 18} ${(x0 + x1) / 2},${t - 6} C${x1 - 220},${t - 26} ${x1 - 100},${t + 24} ${x1 + 20},${t + 20} L${x1 + 20},${t + 80} C${x1 - 100},${t + 84} ${x1 - 220},${t + 34} ${(x0 + x1) / 2},${t + 54} C${x0 + 260},${t + 78} ${x0 + 120},${t + 40} ${x0 - 20},${t + 90} Z`} fill={tone('#8A6EAA', k)} />
      <path d={`M${x0 + 120},${t + 200} C${x0 + 180},${t + 420} ${x0 + 150},${t + 640} ${x0 + 200},${t + 900}`} stroke="rgba(30,10,50,0.28)" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M${x1 - 160},${t + 160} C${x1 - 220},${t + 400} ${x1 - 180},${t + 620} ${x1 - 240},${t + 880}`} stroke="rgba(30,10,50,0.28)" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M${(x0 + x1) / 2 - 40},${t + 300} C${(x0 + x1) / 2 + 10},${t + 360} ${(x0 + x1) / 2 + 60},${t + 340} ${(x0 + x1) / 2 + 100},${t + 420}`} stroke="rgba(255,255,255,0.1)" strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Floating "Z z z" from a sleeper. Origin = start point. */
export const Zzz: React.FC<{x: number; y: number; g: number; amt?: number; s?: number}> = ({x, y, g, amt = 1, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={amt}>
    {[0, 1, 2].map((i) => {
      const ph = (g / 40 + i / 3) % 1;
      return (
        <text key={i} x={ph * 120 + Math.sin(ph * 6) * 14} y={-ph * 200} fontFamily={FONT} fontWeight={900} fontSize={54 + ph * 40} fill={INK} opacity={Math.sin(ph * Math.PI)} style={{paintOrder: 'stroke', stroke: BG, strokeWidth: 8}}>
          Z
        </text>
      );
    })}
  </g>
);

/** A simple sleeve-and-hand reaching from the side (top view), pivot at the shoulder. */
export const ReachArm: React.FC<{x: number; y: number; a: number; len: number; k?: number; s?: number}> = ({x, y, a, len, k = 0.3, s = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${a}) scale(${s})`}>
    <path d={`M0,0 L${len},0`} stroke={tone('#E2553A', k)} strokeWidth={84} strokeLinecap="round" />
    <path d={`M${len - 30},0 L${len + 10},0`} stroke={tone('#C64632', k)} strokeWidth={70} strokeLinecap="round" />
    <ellipse cx={len + 58} cy={0} rx={42} ry={34} fill={tone('#F4C39C', k)} />
    <ellipse cx={len + 46} cy={-30} rx={14} ry={22} transform={`rotate(-30 ${len + 46} -30)`} fill={tone('#F4C39C', k)} />
  </g>
);

/** Curly white barrister wig, placed on a head whose top is at (0,0), width ~ 340. */
export const Wig: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-170,40 C-200,-40 -150,-120 -60,-130 C-20,-150 60,-150 110,-120 C190,-100 210,-20 170,40 Z" fill="#EDEAE2" />
    {[-150, -100, -50, 0, 50, 100, 150].map((cx, i) => (
      <circle key={i} cx={cx} cy={-60 - (i % 2) * 40 + Math.abs(cx) * 0.25} r={36} fill="#F6F3EC" stroke="#D3CEC2" strokeWidth={5} />
    ))}
    {[-1, 1].map((sd) => (
      <g key={sd}>
        {[0, 1, 2].map((j) => (
          <ellipse key={j} cx={sd * 168} cy={30 + j * 52} rx={30} ry={26} fill="#F6F3EC" stroke="#D3CEC2" strokeWidth={5} />
        ))}
      </g>
    ))}
  </g>
);

/** Gavel. Origin = handle grip; a = swing angle (0 = raised, 1 = struck). */
export const Gavel: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${-55 + a * 70})`}>
    <rect x={-12} y={-220} width={24} height={230} rx={10} fill="#8A5A3A" />
    <rect x={-80} y={-280} width={160} height={74} rx={18} fill="#6B4026" />
    <rect x={-90} y={-284} width={24} height={82} rx={8} fill="#D9A55A" />
    <rect x={66} y={-284} width={24} height={82} rx={8} fill="#D9A55A" />
  </g>
);

/** Wooden courtroom backdrop with a judge's bench. */
export const Courtroom: React.FC<{k?: number}> = ({k = 0.55}) => (
  <g>
    <rect x={-400} y={-200} width={1880} height={2400} fill={tone('#3A2A28', k * 0.6)} />
    {Array.from({length: 10}).map((_, i) => (
      <g key={i}>
        <rect x={-300 + i * 200} y={300} width={160} height={900} rx={10} fill={tone('#4A3530', k * 0.6)} />
        <rect x={-290 + i * 200} y={310} width={140} height={16} rx={6} fill="rgba(255,220,180,0.08)" />
      </g>
    ))}
    {/* columns */}
    {[60, 1020].map((cx) => (
      <g key={cx}>
        <rect x={cx - 60} y={200} width={120} height={1300} fill={tone('#5A463E', k * 0.6)} />
        {[-36, -12, 12, 36].map((o) => <rect key={o} x={cx + o - 4} y={240} width={8} height={1220} fill="rgba(0,0,0,0.18)" />)}
        <rect x={cx - 80} y={180} width={160} height={50} rx={6} fill={tone('#6A5448', k * 0.6)} />
      </g>
    ))}
    {/* bench */}
    <rect x={560} y={980} width={600} height={420} rx={14} fill={tone('#5A3A2A', k * 0.7)} />
    <rect x={540} y={960} width={640} height={44} rx={10} fill={tone('#7A5038', k * 0.7)} />
    <rect x={620} y={1060} width={480} height={260} rx={10} fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth={10} />
    <rect x={-400} y={1500} width={1880} height={800} fill={tone('#2A1E22', k * 0.5)} />
  </g>
);

/** Front-view bed headboard + blanket lap for a kid sitting up. Lap top at y = top. */
export const BedFront: React.FC<{top: number; k?: number; part?: 'head' | 'lap'}> = ({top, k = 0.5, part = 'lap'}) =>
  part === 'head' ? (
    <g>
      <rect x={120} y={top - 520} width={840} height={560} rx={60} fill={tone('#4A3C5A', k)} />
      <rect x={150} y={top - 490} width={780} height={30} rx={14} fill="rgba(255,255,255,0.08)" />
    </g>
  ) : (
  <g>
    <path d={`M80,${top + 40} C200,${top - 50} 380,${top - 10} 540,${top - 40} C700,${top - 70} 880,${top - 20} 1000,${top + 30} L1060,2300 L20,2300 Z`} fill={tone('#6A4E8A', k)} />
    <path d={`M80,${top + 40} C200,${top - 50} 380,${top - 10} 540,${top - 40} C700,${top - 70} 880,${top - 20} 1000,${top + 30} L1000,${top + 90} C880,${top + 40} 700,${top} 540,${top + 30} C380,${top + 50} 200,${top + 20} 80,${top + 100} Z`} fill={tone('#8A6EAA', k)} />
    <path d={`M300,${top + 160} C340,${top + 300} 320,${top + 420} 360,${top + 560} M780,${top + 140} C740,${top + 300} 760,${top + 420} 720,${top + 560}`} stroke="rgba(30,10,50,0.28)" strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);

/** Pillow, front view, centred. */
export const PillowFront: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 0.5}) => (
  <path transform={`translate(${x},${y})`} d="M-230,-90 C-150,-120 150,-120 230,-90 C256,-30 256,30 230,90 C150,118 -150,118 -230,90 C-256,30 -256,-30 -230,-90 Z" fill={tone('#F2EFF7', k)} />
);

/** Balance scale infographic. Pivot at (x,y); tilt in degrees (+ = left pan down). */
export const Scale: React.FC<{x: number; y: number; tilt: number; left: React.ReactNode; right: React.ReactNode; lLabel: string; rLabel: string}> = ({x, y, tilt, left, right, lLabel, rLabel}) => {
  const L = 305;
  const a = (tilt * Math.PI) / 180;
  const lx = -Math.cos(a) * L;
  const ly = Math.sin(a) * L;
  const rx = Math.cos(a) * L;
  const ry = -Math.sin(a) * L;
  const Pan: React.FC<{px: number; py: number; label: string; children: React.ReactNode}> = ({px, py, label, children}) => (
    <g transform={`translate(${px},${py})`}>
      <path d="M0,0 L-140,240 M0,0 L140,240" stroke={INK} strokeWidth={6} opacity={0.75} />
      <g transform="translate(0,230)">{children}</g>
      <path d="M-180,240 L180,240 C170,290 110,310 0,310 C-110,310 -170,290 -180,240 Z" fill={INK} />
      <text x={0} y={384} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK} letterSpacing="0.04em">{label}</text>
    </g>
  );
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-14} y={0} width={28} height={720} fill={INK} opacity={0.9} />
      <path d="M-150,740 C-150,700 150,700 150,740 Z" fill={INK} />
      <path d={`M${lx},${ly} L${rx},${ry}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <circle cx={0} cy={0} r={30} fill={ACCENT} />
      <Pan px={lx} py={ly} label={lLabel}>{left}</Pan>
      <Pan px={rx} py={ry} label={rLabel}>{right}</Pan>
    </g>
  );
};

/** Breakfast plate icon (toast + egg), origin = plate bottom centre. */
export const BreakfastIcon: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={-20} rx={130} ry={34} fill="#E8E4EE" />
    <ellipse cx={0} cy={-26} rx={96} ry={22} fill="#CFCAD8" />
    <g transform="translate(-40,-60) rotate(-10)">
      <ToastSlice s={0.55} />
    </g>
    <ellipse cx={56} cy={-40} rx={52} ry={26} fill="#FFFFFF" />
    <circle cx={60} cy={-44} r={18} fill={ACCENT} />
  </g>
);

/** Shower head with drops. Origin = bottom centre of the drops. */
export const ShowerIcon: React.FC<{s?: number; g?: number}> = ({s = 1, g = 0}) => (
  <g transform={`scale(${s})`}>
    <path d="M40,-260 L40,-300 C40,-330 -40,-330 -60,-300" stroke="#C9CDD2" strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M-120,-230 C-120,-290 0,-300 0,-230 Z" fill="#C9CDD2" transform="translate(-10,0)" />
    {Array.from({length: 9}).map((_, i) => {
      const ph = (g / 12 + i * 0.37) % 1;
      return <rect key={i} x={-110 + (i % 5) * 26} y={-220 + ph * 200} width={8} height={30} rx={4} fill="#9DC4FF" opacity={1 - ph} />;
    })}
  </g>
);

/** Slice of toast, centred. */
export const ToastSlice: React.FC<{s?: number; k?: number}> = ({s = 1, k = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-96,-6 C-104,-60 -60,-82 -40,-60 C-30,-90 30,-90 40,-60 C60,-82 104,-60 96,-6 L90,92 C90,102 82,108 72,108 L-72,108 C-82,108 -90,102 -90,92 Z" fill={tone('#C9792E', k)} />
    <path d="M-80,0 C-86,-44 -54,-60 -36,-44 C-26,-70 26,-70 36,-44 C54,-60 86,-44 80,0 L76,86 C76,92 72,94 66,94 L-66,94 C-72,94 -76,92 -76,86 Z" fill={tone('#F2C878', k)} />
    <circle cx={-30} cy={20} r={5} fill="#D9A55A" />
    <circle cx={24} cy={46} r={4} fill="#D9A55A" />
  </g>
);

/** Pillow icon for the scale. */
export const PillowIcon: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-140,-140 C-80,-160 80,-160 140,-140 C160,-100 160,-40 140,0 C80,16 -80,16 -140,0 C-160,-40 -160,-100 -140,-140 Z" fill="#EDEAF4" />
    <path d="M-100,-70 C-40,-60 40,-60 100,-70" stroke="#B9B4C8" strokeWidth={6} fill="none" strokeLinecap="round" />
    <text x={70} y={-150} fontFamily={FONT} fontWeight={900} fontSize={60} fill={ACCENT}>z</text>
  </g>
);

/** "+10 MIN" chip. Origin = centre. */
export const MinChip: React.FC<{text: string; x: number; y: number; s?: number; o?: number; r?: number}> = ({text, x, y, s = 1, o = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-150} y={-56} width={300} height={112} rx={56} fill={ACCENT} />
    <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={BG}>{text}</text>
  </g>
);

/** Red-cross "strike" over an icon. p 0..1 draws it. */
export const Strike: React.FC<{p: number; r?: number}> = ({p, r = 120}) => (
  <g opacity={p > 0.01 ? 1 : 0}>
    <path d={`M${-r},${-r} L${-r + 2 * r * Math.min(1, p * 2)},${-r + 2 * r * Math.min(1, p * 2)}`} stroke={ACCENT} strokeWidth={22} strokeLinecap="round" />
    <path d={`M${r},${-r} L${r - 2 * r * Math.max(0, p * 2 - 1)},${-r + 2 * r * Math.max(0, p * 2 - 1)}`} stroke={ACCENT} strokeWidth={22} strokeLinecap="round" />
  </g>
);

/** Suburban house front at dawn. Door centred at x=540, threshold y=1380. open 0..1. */
export const HouseFront: React.FC<{open: number; k?: number; g?: number}> = ({open, k = 0.55}) => {
  const w = (c: string, m = 1) => tone(c, k * m);
  return (
    <g>
      <defs>
        <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14214A" />
          <stop offset="0.6" stopColor="#3B4F86" />
          <stop offset="1" stopColor="#E6A274" />
        </linearGradient>
        <linearGradient id="doorLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD9A0" />
          <stop offset="1" stopColor="#E89A5A" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-200} width={1880} height={1300} fill="url(#dawnSky)" />
      {/* distant trees */}
      {[-200, 40, 980, 1200].map((tx, i) => (
        <ellipse key={i} cx={tx} cy={900} rx={180} ry={220} fill={w('#1E3A3A', 0.6)} />
      ))}
      {/* house body */}
      <path d="M40,760 L540,420 L1040,760 Z" fill={w('#5A3A48', 0.8)} />
      <path d="M10,780 L540,400 L1070,780 L1040,800 L540,450 L40,800 Z" fill={w('#3A2A38', 0.8)} />
      <rect x={90} y={780} width={900} height={620} fill={w('#C9B9A8')} />
      {Array.from({length: 14}).map((_, i) => (
        <rect key={i} x={90} y={800 + i * 44} width={900} height={4} fill="rgba(0,0,0,0.08)" />
      ))}
      {/* windows */}
      {[180, 760].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={880} width={140} height={180} rx={6} fill="#FFD48A" opacity={0.85} />
          <rect x={wx} y={880} width={140} height={180} rx={6} fill="none" stroke={w('#F7F3EA')} strokeWidth={14} />
          <rect x={wx + 64} y={880} width={12} height={180} fill={w('#F7F3EA')} />
          <rect x={wx - 16} y={1060} width={172} height={20} rx={4} fill={w('#F7F3EA')} />
        </g>
      ))}
      {/* doorway: warm interior + leaf swinging inward */}
      <rect x={430} y={1000} width={220} height={380} fill="url(#doorLight)" />
      <path d={`M430,1000 L${430 + 220 * (1 - open * 0.82)},${1000 + open * 20} L${430 + 220 * (1 - open * 0.82)},${1380 - open * 10} L430,1380 Z`} fill={w('#B8433A')} />
      <circle cx={430 + 190 * (1 - open * 0.82)} cy={1200} r={10} fill={ACCENT} opacity={1 - open} />
      <rect x={410} y={980} width={260} height={26} rx={4} fill={w('#F7F3EA')} />
      <rect x={410} y={980} width={20} height={400} fill={w('#F7F3EA')} />
      <rect x={650} y={980} width={20} height={400} fill={w('#F7F3EA')} />
      {/* steps + path + lawn */}
      <rect x={380} y={1380} width={320} height={34} rx={6} fill={w('#8A8A96')} />
      <rect x={350} y={1414} width={380} height={34} rx={6} fill={w('#7A7A86')} />
      <rect x={-400} y={1440} width={1880} height={900} fill={w('#2F5A3A', 0.7)} />
      <path d="M380,1448 L700,1448 L980,2300 L100,2300 Z" fill={w('#9A9AA6', 0.8)} />
      {/* bushes */}
      {[150, 930].map((bx) => (
        <g key={bx}>
          <ellipse cx={bx} cy={1420} rx={150} ry={90} fill={w('#2A5A36', 0.8)} />
          <ellipse cx={bx - 50} cy={1390} rx={60} ry={40} fill="rgba(255,255,255,0.06)" />
        </g>
      ))}
    </g>
  );
};

/** Sidewalk street scene at morning. Horizon ~1200. */
export const Street: React.FC<{k?: number}> = ({k = 0.6}) => {
  const w = (c: string, m = 1) => tone(c, k * m);
  return (
    <g>
      <rect x={-400} y={-200} width={1880} height={1500} fill="url(#dawnSky)" />
      {/* houses across the street */}
      {[[-120, 820], [300, 860], [700, 800], [1060, 860]].map(([hx, hy], i) => (
        <g key={i}>
          <path d={`M${hx - 30},${hy} L${hx + 160},${hy - 160} L${hx + 350},${hy} Z`} fill={w('#3A2A38', 0.7)} />
          <rect x={hx} y={hy} width={320} height={300} fill={w(i % 2 ? '#8A7E8E' : '#A08E84', 0.7)} />
          <rect x={hx + 40} y={hy + 70} width={80} height={90} rx={4} fill="#FFD48A" opacity={0.5} />
          <rect x={hx + 190} y={hy + 150} width={80} height={150} fill={w('#4A3038', 0.7)} />
        </g>
      ))}
      <rect x={-400} y={1160} width={1880} height={60} fill={w('#2F5A3A', 0.6)} />
      {/* road */}
      <rect x={-400} y={1220} width={1880} height={160} fill={w('#2A2E3E', 0.7)} />
      {[-300, 0, 300, 600, 900, 1200].map((dx) => <rect key={dx} x={dx} y={1294} width={160} height={12} rx={6} fill={w('#E8E0C8', 0.7)} />)}
      {/* curb + sidewalk */}
      <rect x={-400} y={1380} width={1880} height={30} fill={w('#9A9AA6', 0.8)} />
      <rect x={-400} y={1410} width={1880} height={900} fill={w('#8A8A96', 0.8)} />
      {[-200, 100, 400, 700, 1000].map((dx) => <path key={dx} d={`M${dx},1410 L${dx - 120},2300`} stroke="rgba(0,0,0,0.12)" strokeWidth={6} />)}
    </g>
  );
};

/** Neighbour in a bathrobe with a coffee mug. Origin = feet. Simple 2D adult. */
export const Neighbour: React.FC<{x: number; y: number; s?: number; k?: number; sip?: number; g?: number}> = ({x, y, s = 1, k = 0.6, sip = 0, g = 0}) => {
  const c = (h: string) => tone(h, k);
  const br = Math.sin(g / 18) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={22} fill="rgba(0,0,0,0.35)" />
      {/* legs + slippers */}
      <rect x={-60} y={-200} width={44} height={200} rx={18} fill={c('#E3B08C')} />
      <rect x={16} y={-200} width={44} height={200} rx={18} fill={c('#E3B08C')} />
      <ellipse cx={-44} cy={-6} rx={50} ry={20} fill={c('#7A8AB0')} />
      <ellipse cx={44} cy={-6} rx={50} ry={20} fill={c('#7A8AB0')} />
      {/* robe */}
      <path d={`M-120,${-560 + br} C-150,-460 -140,-300 -120,-170 L120,-170 C140,-300 150,-460 120,${-560 + br} C60,${-600 + br} -60,${-600 + br} -120,${-560 + br} Z`} fill={c('#5C7FA8')} />
      <path d={`M-40,${-584 + br} L10,-170`} stroke={c('#466890')} strokeWidth={12} />
      <rect x={-124} y={-360} width={248} height={30} rx={12} fill={c('#466890')} />
      <path d={`M-60,${-584 + br} L0,-470 L60,${-584 + br}`} stroke={c('#F7F3EA')} strokeWidth={20} fill="none" strokeLinejoin="round" />
      {/* arm with mug */}
      <path d={`M100,-520 C140,-440 120,-380 ${70 - sip * 20},${-400 - sip * 120}`} stroke={c('#5C7FA8')} strokeWidth={56} fill="none" strokeLinecap="round" />
      <g transform={`translate(${50 - sip * 20},${-420 - sip * 130})`}>
        <rect x={-34} y={-50} width={68} height={80} rx={10} fill={c('#F7F3EA')} />
        <path d="M34,-30 C64,-30 64,10 34,10" stroke={c('#F7F3EA')} strokeWidth={12} fill="none" />
        <path d="M-10,-70 C-20,-90 0,-100 -6,-120 M12,-66 C2,-86 22,-96 16,-116" stroke="rgba(255,255,255,0.4)" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      <path d="M-100,-520 C-140,-440 -130,-320 -110,-260" stroke={c('#5C7FA8')} strokeWidth={56} fill="none" strokeLinecap="round" />
      <circle cx={-108} cy={-246} r={28} fill={c('#E3B08C')} />
      {/* head: bald, beard */}
      <rect x={-30} y={-640} width={60} height={70} fill={c('#D9A07C')} />
      <ellipse cx={0} cy={-720} rx={92} ry={104} fill={c('#E3B08C')} />
      <path d="M-86,-700 C-90,-610 -40,-590 0,-590 C40,-590 90,-610 86,-700 C70,-660 40,-650 0,-656 C-40,-650 -70,-660 -86,-700 Z" fill={c('#6E5848')} />
      <path d="M-92,-740 C-96,-790 -80,-810 -70,-814 M92,-740 C96,-790 80,-810 70,-814" stroke={c('#6E5848')} strokeWidth={22} fill="none" strokeLinecap="round" />
      <ellipse cx={-34} cy={-730} rx={10} ry={12} fill="#2A1A1A" />
      <ellipse cx={34} cy={-730} rx={10} ry={12} fill="#2A1A1A" />
      <path d="M-56,-764 L-14,-756 M14,-756 L56,-768" stroke={c('#6E5848')} strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={0} cy={-690} rx={16} ry={12} fill="rgba(170,80,55,0.35)" />
      <ellipse cx={-30} cy={-800} rx={30} ry={14} fill="rgba(255,255,255,0.25)" />
    </g>
  );
};

/** Phone held up, lock screen. Origin = centre. */
export const LockScreen: React.FC<{x: number; y: number; s?: number; time: string; day: string; dayP?: number; r?: number}> = ({x, y, s = 1, time, day, dayP = 1, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-250} y={-480} width={500} height={960} rx={70} fill="#1E2233" />
    <rect x={-228} y={-458} width={456} height={916} rx={54} fill="#141B36" />
    <rect x={-60} y={-440} width={120} height={28} rx={14} fill="#0A0E1A" />
    <text x={0} y={-230} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} letterSpacing="-0.03em" fill={INK}>{time}</text>
    <g transform={`translate(0,-110) scale(${0.6 + 0.4 * dayP})`} opacity={dayP}>
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={68} fill={ACCENT} letterSpacing="0.01em">{day}</text>
    </g>
    <rect x={-190} y={40} width={380} height={120} rx={28} fill="rgba(247,243,234,0.12)" />
    <text x={-160} y={92} fontFamily={FONT} fontWeight={800} fontSize={34} fill={INK}>⏰ Alarm</text>
    <text x={-160} y={136} fontFamily={FONT} fontWeight={600} fontSize={30} fill={INK} opacity={0.7}>No alarms today</text>
    <rect x={-80} y={420} width={160} height={10} rx={5} fill={INK} opacity={0.6} />
  </g>
);

/** Countdown ring timer. Origin = centre. left: seconds remaining, p: ring fraction remaining. */
export const RingTimer: React.FC<{x: number; y: number; s?: number; left: number; p: number; o?: number}> = ({x, y, s = 1, left, p, o = 1}) => {
  const R = 92;
  const C = 2 * Math.PI * R;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <circle r={R + 26} fill={BG} opacity={0.85} />
      <circle r={R} fill="none" stroke="rgba(247,243,234,0.18)" strokeWidth={18} />
      <circle r={R} fill="none" stroke={ACCENT} strokeWidth={18} strokeDasharray={`${C * p} ${C}`} strokeLinecap="round" transform="rotate(-90)" />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={INK}>{Math.max(0, Math.ceil(left))}</text>
      <text x={0} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={INK} opacity={0.7}>SEC</text>
    </g>
  );
};
