import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, cyan, fg, magenta, moon, teal, violet } from "../theme";
import { flicker } from "../lib/anim";
import { NeonText } from "./Motel";

/** Episode 5 (Pale Tenant) set pieces: tenement block, street, hallway, flat, mirror, switch, hand, suitcase, shop window. */

/** window 5B in Tenement-local coordinates (centre) */
export const WIN5B = { x: -90, y: -1015, w: 110, h: 150 };

/** Six-storey brick tenement, origin bottom centre (width 760, height ≈ 1440). lit5b 0..1. */
export const Tenement: React.FC<{ x: number; y: number; scale?: number; lit5b?: number; neon?: number; children?: React.ReactNode }> = ({
  x, y, scale = 1, lit5b = 1, neon = 1, children,
}) => {
  const f = useCurrentFrame();
  const cols = [-270, -90, 90, 270];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g filter="url(#rim)">
        <rect x={-380} y={-1440} width={760} height={1440} fill="#2A1A1E" />
      </g>
      {Array.from({ length: 48 }).map((_, i) => (
        <path key={i} d={`M -380 ${-20 - i * 30} L 380 ${-20 - i * 30}`} stroke={bg(0.35)} strokeWidth={3} />
      ))}
      <rect x={-400} y={-1460} width={800} height={30} fill="#3A262A" />
      {Array.from({ length: 6 }).map((_, fl) =>
        cols.map((cx, ci) => {
          const n = fl + 1;
          const wy = -220 * n + 10;
          const is5b = n === 5 && ci === 1;
          const lit = is5b ? lit5b : random(`w${fl}${ci}`) > 0.72 ? 0.5 : 0;
          return (
            <g key={`${fl}${ci}`}>
              <rect x={cx - 55} y={wy} width={110} height={150} fill={lit > 0 ? (is5b ? moon(0.25 + 0.5 * lit) : amber(0.35 * lit)) : bg(1)} stroke={fg(0.3)} strokeWidth={5} />
              <path d={`M ${cx} ${wy} L ${cx} ${wy + 150}`} stroke={fg(0.25)} strokeWidth={4} />
              <rect x={cx - 62} y={wy + 150} width={124} height={12} fill={fg(0.2)} />
            </g>
          );
        }),
      )}
      {children}
      {/* fire escape on the right */}
      {Array.from({ length: 5 }).map((_, i) => {
        const yy = -220 * (i + 2) + 170;
        return (
          <g key={i} stroke={fg(0.35)} strokeWidth={5} fill="none">
            <path d={`M 200 ${yy} L 380 ${yy} M 200 ${yy - 40} L 380 ${yy - 40}`} />
            <path d={`M 360 ${yy} L 220 ${yy + 180}`} />
          </g>
        );
      })}
      {/* entrance */}
      <rect x={-70} y={-200} width={140} height={200} fill={amber(0.25)} stroke={fg(0.4)} strokeWidth={6} />
      <rect x={-100} y={-220} width={200} height={24} fill="#3A262A" />
      <text x={0} y={-226} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} letterSpacing={6} fill={fg(0.6)}>
        NO. 55
      </text>
      {/* vertical neon ROOMS sign */}
      <g transform="translate(-420 -980)">
        <rect x={-46} y={-30} width={92} height={460} rx={10} fill={bg(1)} stroke={fg(0.3)} strokeWidth={4} />
        {"ROOMS".split("").map((ch, i) => (
          <NeonText key={i} text={ch} x={0} y={50 + i * 84} size={70} color={i === 4 && Math.sin(f * 0.7) > 0.6 ? fg(0.15) : C.magenta} on={neon} />
        ))}
      </g>
    </g>
  );
};

/** Wet street + sidewalk; reflections of neon. */
export const Street: React.FC<{ y: number; neon?: number }> = ({ y, neon = 1 }) => (
  <g>
    <rect x={-600} y={y} width={2400} height={140} fill="#1A1820" />
    <rect x={-600} y={y + 140} width={2400} height={900} fill="#101016" />
    <rect x={-600} y={y} width={2400} height={8} fill={fg(0.2)} />
    {Array.from({ length: 10 }).map((_, i) => (
      <rect key={i} x={-500 + i * 240} y={y + 260} width={120} height={14} fill={fg(0.12)} />
    ))}
    <rect x={60} y={y + 160} width={120} height={300} fill={magenta(0.22 * neon)} filter="url(#blur12)" />
    <rect x={440} y={y + 170} width={220} height={160} fill={amber(0.12)} filter="url(#blur12)" />
  </g>
);

/** Dim corridor with doors 5A / 5B; bare bulb. */
export const Hallway: React.FC<{ lamp?: number; open5b?: number }> = ({ lamp = 1, open5b = 0 }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 3) * lamp;
  return (
    <g>
      <rect x={-600} y={200} width={2300} height={1700} fill="#1E2420" />
      {Array.from({ length: 20 }).map((_, i) => (
        <path key={i} d={`M ${-600 + i * 120} 200 L ${-600 + i * 120} 1500`} stroke={teal(0.06)} strokeWidth={40} />
      ))}
      <rect x={-600} y={1500} width={2300} height={600} fill="#15120F" />
      <path d="M -600 1500 L 1700 1500" stroke={fg(0.2)} strokeWidth={4} />
      {[
        { x: 60, n: "5A" },
        { x: 640, n: "5B" },
      ].map((d) => (
        <g key={d.n}>
          <rect x={d.x} y={760} width={320} height={740} fill="#2C2018" stroke={fg(0.3)} strokeWidth={8} />
          {d.n === "5B" && open5b > 0 && <rect x={d.x + 8} y={768} width={304 * open5b} height={724} fill={bg(1)} />}
          <rect x={d.x + 110} y={820} width={100} height={60} rx={6} fill={bg(0.8)} stroke={amber(0.7)} strokeWidth={3} />
          <text x={d.x + 160} y={864} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={d.n === "5B" ? C.red : amber(0.85)}>
            {d.n}
          </text>
          <circle cx={d.x + 270} cy={1140} r={14} fill={amber(0.8)} />
        </g>
      ))}
      <path d="M 540 200 L 540 420" stroke={fg(0.3)} strokeWidth={4} />
      <ellipse cx={540} cy={520} rx={520 * fl} ry={420 * fl} fill="url(#halo)" opacity={lamp} />
      <circle cx={540} cy={440} r={22} fill={amber(0.4 + 0.6 * fl)} />
    </g>
  );
};

/** The flat 5B: peeling wallpaper, city window, bed, door + light switch. lamp 0..1 (ceiling light), night 0..1 (moonlight). */
export const Flat: React.FC<{ lamp?: number; night?: number; day?: number; children?: React.ReactNode; bedDip?: number }> = ({
  lamp = 1, night = 0, day = 0, children, bedDip = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={200} width={2300} height={1700} fill="#1C2522" />
      <rect x={-600} y={200} width={2300} height={1700} fill={amber(0.1 * lamp + 0.12 * day)} />
      {Array.from({ length: 24 }).map((_, i) => (
        <g key={i}>
          <path d={`M ${-600 + i * 100} 200 L ${-600 + i * 100} 1500`} stroke={teal(0.07)} strokeWidth={22} />
          {random(`peel${i}`) > 0.6 && <path d={`M ${-560 + i * 100} ${520 + random(`py${i}`) * 500} l 30 50 l -40 10 Z`} fill={bg(0.6)} />}
        </g>
      ))}
      {/* window with city lights */}
      <rect x={700} y={560} width={300} height={440} fill={day > 0 ? `rgba(251,146,60,${0.25 + 0.45 * day})` : moon(0.1 + 0.25 * night)} stroke={fg(0.35)} strokeWidth={10} />
      {day <= 0 &&
        Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={720 + (i % 4) * 70} y={760 + Math.floor(i / 4) * 70} width={24} height={34} fill={random(`cl${i}`) > 0.5 ? amber(0.6) : cyan(0.4)} />
        ))}
      <path d="M 850 560 L 850 1000 M 700 780 L 1000 780" stroke={fg(0.35)} strokeWidth={8} />
      {/* door + switch */}
      <rect x={-80} y={760} width={300} height={740} fill="#2C2018" stroke={fg(0.3)} strokeWidth={8} />
      <circle cx={180} cy={1140} r={14} fill={amber(0.8)} />
      <rect x={270} y={1060} width={52} height={84} rx={6} fill={fg(0.75)} />
      <rect x={288} y={lamp > 0.5 ? 1078 : 1100} width={16} height={26} rx={3} fill={fg(0.4)} />
      {/* floor */}
      <rect x={-600} y={1500} width={2300} height={600} fill="#15120F" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M -600 ${1530 + i * 60} L 1700 ${1530 + i * 60}`} stroke={bg(0.7)} strokeWidth={4} />
      ))}
      {/* bed (right) */}
      <g filter="url(#rim)">
        <rect x={640} y={1420} width={520} height={200} rx={14} fill="#2A2438" />
        <rect x={1100} y={1260} width={40} height={360} fill="#2A2438" />
      </g>
      <path d={`M 650 1430 L 1100 1430 L 1100 1500 C 900 ${1500 + bedDip * 10} 760 1500 650 1500 Z`} fill={violet(0.35)} />
      {bedDip > 0 && <ellipse cx={720} cy={1438 + bedDip * 18} rx={80} ry={16 * bedDip} fill={bg(0.6)} />}
      <rect x={980} y={1390} width={110} height={48} rx={18} fill={fg(0.4)} />
      {children}
      {/* ceiling bulb */}
      <path d="M 420 200 L 420 330" stroke={fg(0.3)} strokeWidth={4} />
      {lamp > 0.02 && <ellipse cx={420} cy={420} rx={600 * lamp} ry={520 * lamp} fill="url(#halo)" opacity={lamp} />}
      <circle cx={420} cy={346} r={20} fill={lamp > 0.1 ? amber(0.5 + 0.5 * lamp) : fg(0.15)} />
      {night > 0 && <path d="M 700 1000 L 1000 1000 L 860 1900 L 300 1900 Z" fill={moon(0.08 * night)} />}
    </g>
  );
};

/** Tall standing mirror. children are drawn inside the glass (in world coordinates relative to the mirror origin = bottom centre). */
export const Mirror: React.FC<{ x: number; y: number; scale?: number; id: string; children?: React.ReactNode; fog?: number }> = ({ x, y, scale = 1, id, children, fog = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <clipPath id={`mir${id}`}>
        <rect x={-170} y={-760} width={340} height={740} rx={150} ry={150} />
      </clipPath>
    </defs>
    <rect x={-196} y={-786} width={392} height={790} rx={172} fill="#3A2C20" stroke={amber(0.6)} strokeWidth={8} />
    <rect x={-170} y={-760} width={340} height={740} rx={150} fill="#141A1E" />
    <g clipPath={`url(#mir${id})`}>
      <rect x={-170} y={-760} width={340} height={740} fill={moon(0.08)} />
      {children}
      <path d="M -150 -700 L -40 -760 L -170 -300 Z" fill={fg(0.06)} />
      {fog > 0 && <rect x={-170} y={-760} width={340} height={740} fill={fg(0.25 * fog)} filter="url(#blur12)" />}
    </g>
    <path d="M -120 4 L -150 40 M 120 4 L 150 40" stroke="#3A2C20" strokeWidth={14} strokeLinecap="round" />
  </g>
);

/** Close-up light switch plate. on: toggle position. */
export const SwitchPlate: React.FC<{ x: number; y: number; scale?: number; on?: boolean }> = ({ x, y, scale = 1, on = false }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#rim)">
    <rect x={-120} y={-190} width={240} height={380} rx={20} fill={fg(0.82)} />
    <rect x={-40} y={-90} width={80} height={180} rx={12} fill={fg(0.55)} />
    <rect x={-30} y={on ? -80 : -6} width={60} height={86} rx={10} fill={fg(0.95)} />
    <circle cx={0} cy={-150} r={9} fill={fg(0.5)} />
    <circle cx={0} cy={150} r={9} fill={fg(0.5)} />
  </g>
);

/** The viewer's open hand (raincoat sleeve) reaching from screen-left; reach 0..1, curl 0..1 (fingers curl). */
export const OpenHand: React.FC<{ x: number; y: number; scale?: number; rot?: number; curl?: number; shake?: number }> = ({ x, y, scale = 1, rot = 0, curl = 0, shake = 0 }) => {
  const f = useCurrentFrame();
  const j = Math.sin(f * 1.7) * shake;
  return (
    <g transform={`translate(${x + j} ${y + j * 0.6}) rotate(${rot}) scale(${scale})`} filter="url(#rim)">
      <path d="M -700 -70 L -150 -60 L -130 70 L -700 90 Z" fill="#1E3A4C" />
      <path d="M -170 -66 L -130 -66 L -120 76 L -160 76 Z" fill={fg(0.18)} />
      <path d="M -150 -60 C -80 -80 0 -70 20 -40 L 20 50 C 0 70 -80 76 -150 66 Z" fill="#D6B49A" />
      {[-40, -14, 12, 38].map((fy, i) => (
        <path key={i} d={`M 10 ${fy} q ${80 - curl * 60} ${-6 + curl * 20} ${110 - curl * 90 - (i === 3 ? 26 : 0)} ${curl * 40}`} stroke="#D6B49A" strokeWidth={24} fill="none" strokeLinecap="round" />
      ))}
      <path d="M -60 -66 q 40 -50 90 -60" stroke="#D6B49A" strokeWidth={24} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Battered suitcase. */
export const Suitcase: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#rim)">
    <rect x={-110} y={-170} width={220} height={170} rx={16} fill="#5A3A24" />
    <path d="M -40 -170 L -40 -200 L 40 -200 L 40 -170" stroke={fg(0.6)} strokeWidth={10} fill="none" />
    <path d="M -110 -110 L 110 -110" stroke={bg(0.5)} strokeWidth={6} />
    <rect x={-60} y={-130} width={40} height={30} rx={4} fill={amber(0.7)} />
  </g>
);

/** Shop window pane (dark glass); children render inside as the "reflection". */
export const ShopWindow: React.FC<{ x: number; y: number; w: number; h: number; id: string; children?: React.ReactNode; label?: string }> = ({ x, y, w, h, id, children, label = "PAWN · OPEN LATE" }) => (
  <g>
    <defs>
      <clipPath id={`shop${id}`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
    </defs>
    <rect x={x - 24} y={y - 90} width={w + 48} height={h + 114} fill="#24161A" />
    <text x={x + w / 2} y={y - 32} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} letterSpacing={6} fill={amber(0.8)}>
      {label}
    </text>
    <rect x={x} y={y} width={w} height={h} fill="#0E1418" />
    <g clipPath={`url(#shop${id})`}>
      {children}
      <path d={`M ${x} ${y + h * 0.3} L ${x + w * 0.4} ${y} L ${x + w * 0.55} ${y} L ${x} ${y + h * 0.55} Z`} fill={fg(0.06)} />
    </g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={fg(0.35)} strokeWidth={8} />
  </g>
);
