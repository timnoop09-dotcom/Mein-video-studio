import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { KR } from "./characters/Krampus";

/** alpine dusk/night sky. night 0 = violet dusk, 1 = deep night */
export const AlpSky: React.FC<{ night?: number }> = ({ night = 1 }) => {
  const top = night > 0.5 ? "#060A1C" : "#2A2450";
  const mid = night > 0.5 ? "#141C3A" : "#6A4A78";
  const low = night > 0.5 ? "#2A2E50" : "#D88A78";
  return (
    <g>
      <defs>
        <linearGradient id={`alpSky${night > 0.5 ? "N" : "D"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.6" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-800} width={3500} height={2600} fill={`url(#alpSky${night > 0.5 ? "N" : "D"})`} />
    </g>
  );
};

/** jagged alpine peaks with snow caps */
export const Alps: React.FC<{ y: number; col?: string; snow?: string; seed?: string; amp?: number }> = ({ y, col = "#2A2E4A", snow = "#C8CCE0", seed = "al", amp = 420 }) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) pts.push([-700 + i * 260, y - (i % 2 ? amp * (0.6 + random(seed + i) * 0.5) : amp * 0.15 * random(seed + "v" + i))]);
  const d = `M -700 ${y + 400} ` + pts.map(([x, py]) => `L ${x} ${py}`).join(" ") + ` L 2500 ${y + 400} Z`;
  return (
    <g>
      <path d={d} fill={col} />
      {pts.map(([x, py], i) =>
        i % 2 ? <path key={i} d={`M ${x - 80} ${py + 110} L ${x} ${py} L ${x + 80} ${py + 110} L ${x + 30} ${py + 80} L ${x} ${py + 120} L ${x - 30} ${py + 84} Z`} fill={snow} /> : null,
      )}
    </g>
  );
};

/** alpine chalet: wide snowy roof, balcony, lit windows. Origin = bottom centre */
export const Chalet: React.FC<{ x: number; y: number; w?: number; lit?: number; col?: string; seed?: string; door?: boolean }> = ({ x, y, w = 360, lit = 1, col = "#6A4430", seed = "c", door = true }) => {
  const f = useCurrentFrame();
  const h = w * 0.7;
  const fl = 0.85 + 0.15 * Math.sin(f * 0.3 + random(seed) * 9);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h * 0.45} width={w} height={h * 0.45} fill="#C8C0B0" />
      <rect x={-w / 2} y={-h} width={w} height={h * 0.56} fill={col} />
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M ${-w / 2} ${-h + i * h * 0.093} L ${w / 2} ${-h + i * h * 0.093}`} stroke="#00000033" strokeWidth={4} />
      ))}
      {/* windows */}
      {[-0.3, 0.3].map((p, i) => (
        <g key={i}>
          <rect x={p * w - w * 0.08} y={-h * 0.36} width={w * 0.16} height={w * 0.14} fill={lit > 0 ? `rgba(255,190,100,${0.9 * lit * fl})` : "#1A1A28"} />
          <rect x={p * w - w * 0.08} y={-h * 0.82} width={w * 0.16} height={w * 0.14} fill={lit > 0 ? `rgba(255,190,100,${0.7 * lit * fl})` : "#1A1A28"} />
          <rect x={p * w - w * 0.11} y={-h * 0.36} width={w * 0.03} height={w * 0.14} fill="#2E5A3A" />
          <rect x={p * w + w * 0.08} y={-h * 0.36} width={w * 0.03} height={w * 0.14} fill="#2E5A3A" />
        </g>
      ))}
      {door && <rect x={-w * 0.07} y={-h * 0.3} width={w * 0.14} height={h * 0.3} fill="#3A2418" />}
      {/* balcony */}
      <rect x={-w * 0.45} y={-h * 0.5} width={w * 0.9} height={10} fill="#4A2E1E" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-w * 0.44 + i * w * 0.078} y={-h * 0.5} width={6} height={h * 0.09} fill="#4A2E1E" />
      ))}
      {/* roof */}
      <path d={`M ${-w * 0.66} ${-h + 10} L 0 ${-h * 1.42} L ${w * 0.66} ${-h + 10} Z`} fill="#3A241A" />
      <path d={`M ${-w * 0.68} ${-h + 4} L 0 ${-h * 1.44} L ${w * 0.68} ${-h + 4} L ${w * 0.6} ${-h - 10} L 0 ${-h * 1.36} L ${-w * 0.6} ${-h - 10} Z`} fill="#EEF2FA" />
      <path d={`M ${-w * 0.5} ${-h * 1.08} L 0 ${-h * 1.42} L ${w * 0.5} ${-h * 1.08} Z`} fill="#E2E8F4" />
      {lit > 0 && <ellipse cx={0} cy={10} rx={w * 0.6} ry={40} fill="rgba(255,190,100,0.18)" />}
    </g>
  );
};

/** church tower with clock + bell. Origin = bottom centre. bell swings with ring 0..1 */
export const ClockTower: React.FC<{ x: number; y: number; s?: number; minutes?: number; ring?: number }> = ({ x, y, s = 1, minutes = 0, ring = 0 }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.5) * 24 * ring;
  const mAng = (minutes / 60) * 360;
  const hAng = (minutes / 720) * 360 + 360 * (11 / 12);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-110} y={-1000} width={220} height={1000} fill="#D8D2C4" />
      <rect x={40} y={-1000} width={70} height={1000} fill="#B8B2A4" />
      {/* belfry */}
      <rect x={-90} y={-860} width={180} height={170} fill="#120E10" />
      <path d="M -90 -860 Q 0 -930 90 -860" fill="#120E10" />
      <g transform={`translate(0 -860) rotate(${sw})`}>
        <path d="M -50 120 C -50 40 -30 20 0 20 C 30 20 50 40 50 120 Z" fill="#C89A3A" />
        <rect x={-60} y={110} width={120} height={14} rx={6} fill="#A87A2A" />
        <circle cx={sw * 0.6} cy={130} r={12} fill="#5A4420" />
      </g>
      {/* onion dome */}
      <path d="M -130 -1000 L 130 -1000 L 0 -1060 Z" fill="#2E4A3A" />
      <path d="M -90 -1040 C -110 -1120 -40 -1150 0 -1220 C 40 -1150 110 -1120 90 -1040 Z" fill="#2E5A44" />
      <path d="M -60 -1060 C -70 -1110 -20 -1130 0 -1210" stroke="#EEF2FA" strokeWidth={14} fill="none" opacity={0.7} />
      <rect x={-4} y={-1300} width={8} height={90} fill="#C89A3A" />
      <path d="M -26 -1280 L 26 -1280" stroke="#C89A3A" strokeWidth={8} />
      {/* clock */}
      <g transform="translate(0 -560)">
        <circle r={86} fill="#F2EEE2" stroke="#2A2420" strokeWidth={10} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-3} y={-76} width={6} height={14} fill="#2A2420" transform={`rotate(${i * 30})`} />
        ))}
        <rect x={-5} y={-48} width={10} height={52} rx={4} fill="#2A2420" transform={`rotate(${hAng})`} />
        <rect x={-3} y={-72} width={6} height={76} rx={3} fill="#2A2420" transform={`rotate(${mAng})`} />
        <circle r={8} fill="#2A2420" />
      </g>
    </g>
  );
};

/** cobbled snowy street floor from y */
export const SnowStreet: React.FC<{ y: number; night?: number }> = ({ y, night = 1 }) => (
  <g>
    <rect x={-1200} y={y} width={3500} height={1800} fill={night ? "#6A7290" : "#B8B4C8"} />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M -1200 ${y + 40 + i * i * 14} Q 540 ${y + 20 + i * i * 14} 2300 ${y + 40 + i * i * 14}`} stroke={night ? "#5A6280" : "#A8A4B8"} strokeWidth={4 + i} fill="none" />
    ))}
    <rect x={-1200} y={y - 10} width={3500} height={26} fill={night ? "#A8B0C8" : "#E6E8F2"} />
  </g>
);

/** street lamp. Origin = foot */
export const StreetLamp: React.FC<{ x: number; y: number; s?: number; lit?: number }> = ({ x, y, s = 1, lit = 1 }) => {
  const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.23);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lit > 0 && <circle cx={0} cy={-560} r={260} fill="url(#halo)" opacity={0.55 * lit * fl} />}
      <rect x={-8} y={-560} width={16} height={560} fill="#1A1A22" />
      <path d="M -40 -560 L 40 -560 L 30 -640 L -30 -640 Z" fill={lit > 0 ? `rgba(255,200,120,${0.95 * lit * fl})` : "#2A2A30"} stroke="#1A1A22" strokeWidth={6} />
      <path d="M -46 -640 L 46 -640 L 0 -680 Z" fill="#1A1A22" />
      <path d="M -50 -648 L 50 -648" stroke="#EEF2FA" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

/** stairwell seen from below: diagonal steps, banister. dark 0..1 */
export const Stairwell: React.FC<{ dark?: number }> = ({ dark = 0.6 }) => (
  <g>
    <rect x={-800} y={-600} width={2700} height={3200} fill="#2A2028" />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={"w" + i} d={`M ${-600 + i * 220} -600 L ${-600 + i * 220} 2600`} stroke="#322630" strokeWidth={30} />
    ))}
    {/* steps rising from bottom-left to top-right */}
    {Array.from({ length: 12 }).map((_, i) => {
      const x = -300 + i * 130;
      const y = 2100 - i * 150;
      return (
        <g key={i}>
          <rect x={x} y={y} width={1600} height={150} fill={i % 2 ? "#4A3424" : "#523A28"} />
          <rect x={x} y={y} width={1600} height={20} fill="#6A4A32" />
        </g>
      );
    })}
    {/* banister */}
    <path d="M -300 1760 L 1300 160" stroke="#3A2418" strokeWidth={28} strokeLinecap="round" />
    {Array.from({ length: 11 }).map((_, i) => (
      <rect key={i} x={-260 + i * 130 + 20} y={1720 - i * 130} width={14} height={270} fill="#3A2418" />
    ))}
    <rect x={-800} y={-600} width={2700} height={3200} fill="#000" opacity={dark} />
  </g>
);

/** cute picnic basket with gingham cloth + sandwich. Origin = bottom centre */
export const PicnicBasket: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -180 -260 C -180 -470 180 -470 180 -260" stroke={KR.wickerD} strokeWidth={26} fill="none" />
    <path d="M -240 -260 L 240 -260 L 200 0 L -200 0 Z" fill={KR.wicker} />
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M -236 ${-230 + i * 50} L 236 ${-230 + i * 50}`} stroke={KR.wickerD} strokeWidth={10} />
    ))}
    {/* gingham cloth */}
    <path d="M -250 -270 L 250 -270 L 210 -200 L 140 -240 L 60 -190 L -40 -240 L -140 -190 L -210 -240 Z" fill="#E8E4DC" />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={-240 + i * 84} y={-270} width={40} height={40} fill="#C8304A" opacity={0.85} />
    ))}
    {/* sandwich + baguette */}
    <g transform="translate(-60 -300) rotate(-12)">
      <path d="M -70 0 L 70 0 L 0 -90 Z" fill="#E8C890" />
      <path d="M -60 -6 L 60 -6" stroke="#5AA040" strokeWidth={10} />
      <path d="M -52 -16 L 52 -16" stroke="#E0503A" strokeWidth={8} />
    </g>
    <rect x={60} y={-380} width={40} height={180} rx={20} fill="#D8A050" transform="rotate(18 80 -290)" />
    {/* apple */}
    <circle cx={150} cy={-290} r={34} fill="#C8304A" />
    <path d="M 150 -324 l 6 -18" stroke="#3A2418" strokeWidth={6} />
  </g>
);

/** wall calendar page "5 DEC". Origin = centre */
export const CalendarPage: React.FC<{ x: number; y: number; s?: number; rot?: number; day?: string; mon?: string; o?: number }> = ({ x, y, s = 1, rot = 0, day = "5", mon = "DEC", o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-130} y={-150} width={260} height={300} rx={14} fill="#F2EEE2" />
    <rect x={-130} y={-150} width={260} height={80} rx={14} fill="#C8232A" />
    <rect x={-130} y={-90} width={260} height={20} fill="#C8232A" />
    <text x={0} y={-94} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#F2EEE2">
      {mon}
    </text>
    <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill="#1A1416">
      {day}
    </text>
    {[-70, 70].map((cx) => (
      <rect key={cx} x={cx - 8} y={-170} width={16} height={44} rx={8} fill="#5A5A60" />
    ))}
  </g>
);

/** big red stamp X */
export const RedX: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M -200 -200 L 200 200 M 200 -200 L -200 200" stroke="#DC2626" strokeWidth={70} strokeLinecap="round" />
  </g>
);

/** broken window icon. Origin = centre */
export const BrokenWindow: React.FC<{ x: number; y: number; s?: number; crack?: number }> = ({ x, y, s = 1, crack = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-240} width={400} height={480} fill="#3A5A8A" />
    <rect x={-200} y={-240} width={400} height={480} fill="none" stroke="#5A3A22" strokeWidth={30} />
    <path d="M 0 -240 L 0 240 M -200 0 L 200 0" stroke="#5A3A22" strokeWidth={20} />
    {crack > 0 && (
      <g opacity={crack}>
        <path d="M 90 -110 L 140 -200 M 90 -110 L 190 -140 M 90 -110 L 30 -200 M 90 -110 L 20 -60 M 90 -110 L 170 -20 M 90 -110 L 110 -10" stroke="#EEF2FA" strokeWidth={6} />
        <path d="M 60 -150 L 120 -150 L 130 -80 L 60 -70 Z" fill="#0A0E18" />
      </g>
    )}
  </g>
);

/** football (soccer ball). Origin = centre */
export const Football: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 50, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#F2F2F2" stroke="#1A1A1A" strokeWidth={4} />
    <path d={`M 0 ${-r * 0.35} L ${r * 0.33} ${-r * 0.1} L ${r * 0.2} ${r * 0.3} L ${-r * 0.2} ${r * 0.3} L ${-r * 0.33} ${-r * 0.1} Z`} fill="#1A1A1A" />
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} d={`M 0 ${-r * 0.35} L 0 ${-r}`} stroke="#1A1A1A" strokeWidth={4} transform={`rotate(${a})`} />
    ))}
  </g>
);

/** empty chocolate bar wrapper. Origin = centre */
export const ChocoWrapper: React.FC<{ x: number; y: number; s?: number; rot?: number; eaten?: number }> = ({ x, y, s = 1, rot = 0, eaten = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* foil */}
    <path d="M -200 -90 L 200 -90 L 220 -70 L 200 90 L -200 90 L -220 60 Z" fill="#C8CCD4" />
    {/* bar pieces (fade as eaten) */}
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={-190 + (i % 4) * 96} y={-80 + Math.floor(i / 4) * 82} width={86} height={72} rx={6} fill="#5A2E1A" opacity={i / 8 >= eaten ? 1 : 0} />
    ))}
    {/* paper sleeve */}
    <rect x={-120} y={-100} width={240} height={200} fill="#6A2AA0" />
    <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#F2EEE2">
      CHOCO
    </text>
    <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#E0B23A">
      SISTER'S
    </text>
    {/* crumbs */}
    {eaten > 0.9 &&
      [
        [-250, 120],
        [240, 140],
        [-170, 170],
        [190, -140],
      ].map(([cx, cy], i) => <rect key={i} x={cx} y={cy} width={18} height={14} fill="#5A2E1A" transform={`rotate(${i * 30} ${cx} ${cy})`} />)}
  </g>
);

/** thought bubble. Origin = centre of the big bubble */
export const ThoughtBubble: React.FC<{ x: number; y: number; w?: number; h?: number; o?: number; tailX?: number; tailY?: number; children?: React.ReactNode }> = ({ x, y, w = 520, h = 380, o = 1, tailX = -200, tailY = 340, children }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle cx={tailX * 0.5} cy={tailY * 0.55 + h * 0.2} r={34} fill="#F2EEE2" />
    <circle cx={tailX * 0.8} cy={tailY * 0.85 + h * 0.1} r={20} fill="#F2EEE2" />
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * w * 0.42} cy={Math.sin(a) * h * 0.4} r={h * 0.2} fill="#F2EEE2" />;
    })}
    <ellipse cx={0} cy={0} rx={w * 0.46} ry={h * 0.44} fill="#F2EEE2" />
    {children}
  </g>
);

/** sweat drop. Origin = tip */
export const Sweat: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M 0 0 C -14 24 -22 40 -22 52 C -22 66 -12 74 0 74 C 12 74 22 66 22 52 C 22 40 14 24 0 0 Z" fill="#9AD0F0" stroke="#4A8ABA" strokeWidth={4} />
    <ellipse cx={-8} cy={50} rx={5} ry={9} fill="#FFFFFF" opacity={0.8} />
  </g>
);
