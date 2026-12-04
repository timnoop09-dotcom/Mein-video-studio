import React from "react";
import { random, useCurrentFrame } from "remotion";
import { WD } from "./characters/Wendigo";

/* ------------------------------------------------------------------ exterior */

/** winter sky: dusk (night 0) → deep night (night 1) */
export const WinterSky: React.FC<{ night?: number }> = ({ night = 1 }) => {
  const top = night > 0.5 ? "#050816" : "#1E2448";
  const mid = night > 0.5 ? "#0E1630" : "#5A4A78";
  const low = night > 0.5 ? "#1C2A48" : "#D88A6A";
  return (
    <g>
      <defs>
        <linearGradient id={`wsky${night > 0.5 ? "n" : "d"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.6" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-600} width={3500} height={2200} fill={`url(#wsky${night > 0.5 ? "n" : "d"})`} />
    </g>
  );
};

/** a single snowy pine. Origin = trunk base, h = height. */
export const Pine: React.FC<{ x: number; y: number; h?: number; col?: string; snow?: number; sway?: number }> = ({ x, y, h = 600, col = "#0E1E1A", snow = 1, sway = 0 }) => {
  const f = useCurrentFrame();
  const w = h * 0.42;
  const s = Math.sin(f * 0.03 + x * 0.01) * sway;
  const tiers = 5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${s} 0 0)`}>
      <rect x={-h * 0.025} y={-h * 0.12} width={h * 0.05} height={h * 0.12} fill="#1A120C" />
      {Array.from({ length: tiers }).map((_, i) => {
        const ty = -h * 0.1 - i * h * 0.17;
        const tw = w * (1 - i * 0.17);
        return (
          <g key={i}>
            <path d={`M ${-tw / 2} ${ty} L 0 ${ty - h * 0.3} L ${tw / 2} ${ty} Q 0 ${ty + h * 0.03} ${-tw / 2} ${ty} Z`} fill={col} />
            {snow > 0 && <path d={`M ${-tw * 0.42} ${ty - h * 0.02} Q ${-tw * 0.15} ${ty - h * 0.06} 0 ${ty - h * 0.03} Q ${tw * 0.2} ${ty - h * 0.07} ${tw * 0.4} ${ty - h * 0.02}`} stroke={WD.snow} strokeWidth={h * 0.018} fill="none" opacity={0.75 * snow} strokeLinecap="round" />}
          </g>
        );
      })}
      {snow > 0 && <path d={`M ${-w * 0.06} ${-h * 0.86} L 0 ${-h * 0.9} L ${w * 0.06} ${-h * 0.86} Z`} fill={WD.snow} opacity={0.8 * snow} />}
    </g>
  );
};

/** a band of pines between x0..x1 on baseline y */
export const PineRow: React.FC<{ y: number; x0?: number; x1?: number; n?: number; h?: number; col?: string; seed?: string; snow?: number; sway?: number; gap?: [number, number] }> = ({
  y,
  x0 = -400,
  x1 = 1500,
  n = 14,
  h = 600,
  col = "#0E1E1A",
  seed = "pr",
  snow = 1,
  sway = 0.6,
  gap,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 + ((i + 0.5) / n) * (x1 - x0) + (random(seed + i) - 0.5) * ((x1 - x0) / n) * 0.8;
      if (gap && x > gap[0] && x < gap[1]) return null;
      const hh = h * (0.75 + random(seed + "h" + i) * 0.5);
      return <Pine key={i} x={x} y={y + random(seed + "y" + i) * 30} h={hh} col={col} snow={snow} sway={sway} />;
    })}
  </g>
);

/** snow ground from y down, gentle drifts */
export const SnowGround: React.FC<{ y: number; night?: number; col?: string }> = ({ y, night = 1, col }) => {
  const c = col ?? (night > 0.5 ? "#9AA8C0" : "#D8D8E4");
  const d = night > 0.5 ? "#7A88A4" : "#B4B4C8";
  return (
    <g>
      <path d={`M -1200 ${y} C -600 ${y - 30} 0 ${y + 20} 540 ${y - 10} C 1000 ${y - 30} 1600 ${y + 20} 2300 ${y} L 2300 ${y + 2400} L -1200 ${y + 2400} Z`} fill={c} />
      <path d={`M -1200 ${y + 160} C -300 ${y + 120} 300 ${y + 200} 900 ${y + 150} C 1400 ${y + 110} 1900 ${y + 170} 2300 ${y + 150}`} stroke={d} strokeWidth={8} fill="none" opacity={0.6} />
    </g>
  );
};

/** falling snow over a region (screen-ish coords) */
export const Snowfall: React.FC<{ n?: number; x0?: number; x1?: number; y0?: number; y1?: number; seed?: string; wind?: number; size?: number; speed?: number; o?: number }> = ({
  n = 120,
  x0 = -200,
  x1 = 1300,
  y0 = -200,
  y1 = 2200,
  seed = "sf",
  wind = 1,
  size = 1,
  speed = 1,
  o = 0.85,
}) => {
  const f = useCurrentFrame();
  const H = y1 - y0;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const r = (2 + random(seed + "r" + i) * 5) * size;
        const sp = (1.6 + random(seed + "s" + i) * 2.2) * speed * (r / 4);
        const yy = y0 + ((random(seed + "y" + i) * H + f * sp * 3) % H);
        const xx = x0 + ((random(seed + "x" + i) * (x1 - x0) + f * wind * sp * 1.4 + Math.sin(f * 0.05 + i) * 14) % (x1 - x0 + 200)) - 100;
        return <circle key={i} cx={xx} cy={yy} r={r} fill={WD.snow} opacity={o * (0.4 + random(seed + "o" + i) * 0.6)} />;
      })}
    </g>
  );
};

/** log cabin exterior. Origin = bottom centre, w = width. lit 0..1 windows, smoke on/off, door open 0..1 */
export const Cabin: React.FC<{ x: number; y: number; w?: number; lit?: number; smoke?: boolean; door?: number; night?: number }> = ({ x, y, w = 600, lit = 1, smoke = true, door = 0, night = 1 }) => {
  const f = useCurrentFrame();
  const s = w / 600;
  const fl = 0.85 + 0.15 * Math.sin(f * 0.4) * Math.sin(f * 0.13);
  const log = night > 0.5 ? "#3A2618" : "#5A3A22";
  const logD = night > 0.5 ? "#24160C" : "#3A2414";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lit > 0 && <ellipse cx={0} cy={-120} rx={520} ry={240} fill={WD.lantern} opacity={0.14 * lit * fl} filter="url(#blur30)" />}
      {/* chimney */}
      <rect x={150} y={-560} width={70} height={200} fill="#4A4440" />
      <rect x={140} y={-575} width={90} height={22} fill="#5A5450" />
      {smoke &&
        Array.from({ length: 5 }).map((_, i) => {
          const ph = (f * 0.012 + i / 5) % 1;
          return <circle key={i} cx={185 + Math.sin(ph * 6 + i) * 30 + ph * 80} cy={-580 - ph * 360} r={26 + ph * 60} fill="rgba(200,206,220,0.18)" opacity={1 - ph} filter="url(#blur4)" />;
        })}
      {/* walls: stacked logs */}
      <rect x={-280} y={-330} width={560} height={330} fill={log} />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={-292} y={-330 + i * 41} width={584} height={38} rx={18} fill={i % 2 ? log : logD} />
          <circle cx={-292} cy={-311 + i * 41} r={18} fill="#6A4A30" />
          <circle cx={292} cy={-311 + i * 41} r={18} fill="#6A4A30" />
        </g>
      ))}
      {/* roof with snow */}
      <path d="M -340 -320 L 0 -560 L 340 -320 Z" fill="#2A1C14" />
      <path d="M -360 -312 L 0 -572 L 360 -312 L 330 -300 L 0 -530 L -330 -300 Z" fill={WD.snow} opacity={0.92} />
      {/* windows */}
      {[-170, 170].map((wx) => (
        <g key={wx}>
          <rect x={wx - 60} y={-250} width={120} height={110} fill={lit > 0 ? `rgba(255,190,100,${0.35 + 0.6 * lit * fl})` : "#0A0E18"} stroke="#1A120C" strokeWidth={10} />
          <path d={`M ${wx} -250 L ${wx} -140 M ${wx - 60} -195 L ${wx + 60} -195`} stroke="#1A120C" strokeWidth={8} />
          <path d={`M ${wx - 70} -140 L ${wx + 70} -140`} stroke={WD.snow} strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}
      {/* door */}
      <rect x={-50} y={-210} width={100} height={210} fill={door > 0 ? `rgba(255,190,100,${0.8 * fl})` : "#24160C"} />
      <g transform={`translate(-50 0) scale(${1 - door * 0.8} 1)`}>
        <rect x={0} y={-210} width={100} height={210} fill="#3A2416" stroke="#1A120C" strokeWidth={6} />
        <circle cx={82} cy={-100} r={6} fill="#B08A50" />
      </g>
      {/* snow drift at the base */}
      <path d="M -360 0 C -260 -50 -120 -20 -60 -10 L 60 -10 C 140 -30 260 -60 360 0 Z" fill={WD.snow} opacity={0.9} />
    </g>
  );
};

/* ------------------------------------------------------------------ interior */

/** log cabin interior. fy = floor line. Shows logs, fireplace at fx (if set), a window at wx (if set). fire 0..1 */
export const CabinRoom: React.FC<{ fy?: number; fire?: number; fx?: number | null; wx?: number | null; window?: React.ReactNode; dark?: number }> = ({
  fy = 1500,
  fire = 1,
  fx = 820,
  wx = 260,
  window,
  dark = 0,
}) => {
  const f = useCurrentFrame();
  const fl = 0.8 + 0.2 * Math.sin(f * 0.45) * Math.sin(f * 0.17 + 1);
  return (
    <g>
      <rect x={-800} y={-600} width={2700} height={fy + 600} fill="#3A2616" />
      {Array.from({ length: 30 }).map((_, i) => (
        <g key={i}>
          <rect x={-800} y={-600 + i * 72} width={2700} height={66} rx={30} fill={i % 2 ? "#4A3020" : "#3E2818"} />
          <path d={`M -800 ${-540 + i * 72} L 1900 ${-540 + i * 72}`} stroke="#1E120A" strokeWidth={6} />
        </g>
      ))}
      {/* floor planks */}
      <rect x={-800} y={fy} width={2700} height={1400} fill="#2E1E12" />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M ${-800 + i * 300} ${fy} L ${-1400 + i * 420} ${fy + 1400}`} stroke="#1E120A" strokeWidth={6} />
      ))}
      {/* window */}
      {wx !== null && (
        <g transform={`translate(${wx} ${fy - 760})`}>
          <rect x={-170} y={-200} width={340} height={380} fill="#060A16" />
          <svg x={-170} y={-200} width={340} height={380} viewBox="-170 -200 340 380" overflow="hidden">
            {window ?? (
              <g>
                <rect x={-170} y={-200} width={340} height={380} fill="#0A1226" />
                <Pine x={-120} y={180} h={320} col="#050A0C" sway={0.4} />
                <Pine x={20} y={190} h={380} col="#050A0C" sway={0.4} />
                <Pine x={140} y={180} h={300} col="#050A0C" sway={0.4} />
              </g>
            )}
          </svg>
          <rect x={-170} y={-200} width={340} height={380} fill="none" stroke="#24160C" strokeWidth={22} />
          <path d="M 0 -200 L 0 180 M -170 -10 L 170 -10" stroke="#24160C" strokeWidth={14} />
          <path d="M -190 186 L 190 186" stroke="#5A3A22" strokeWidth={26} strokeLinecap="round" />
          <path d="M -150 170 Q -60 150 0 168 Q 80 150 150 170" stroke={WD.snow} strokeWidth={10} fill="none" opacity={0.7} />
        </g>
      )}
      {/* fireplace */}
      {fx !== null && (
        <g transform={`translate(${fx} ${fy})`}>
          <circle cx={0} cy={-160} r={520} fill="url(#halo)" opacity={0.55 * fire * fl} />
          <path d="M -230 0 L -230 -420 L 230 -420 L 230 0 Z" fill="#5A5450" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M -230 ${-i * 52} L 230 ${-i * 52}`} stroke="#3A3430" strokeWidth={6} />
          ))}
          <rect x={-260} y={-450} width={520} height={40} fill="#4A3020" />
          <path d="M -140 0 L -140 -210 Q 0 -280 140 -210 L 140 0 Z" fill="#120A06" />
          {fire > 0 && (
            <g opacity={fire}>
              <ellipse cx={0} cy={-30} rx={130} ry={40} fill="#FF8A2A" opacity={0.5 * fl} filter="url(#blur12)" />
              {[-60, -20, 20, 60].map((fx2, i) => {
                const hh = (80 + 50 * Math.sin(f * 0.5 + i * 1.7)) * fire;
                return <path key={i} d={`M ${fx2 - 30} -24 Q ${fx2 - 10} ${-24 - hh * 0.6} ${fx2 + Math.sin(f * 0.3 + i) * 10} ${-24 - hh} Q ${fx2 + 14} ${-24 - hh * 0.5} ${fx2 + 30} -24 Z`} fill={i % 2 ? "#FFB23A" : "#FF6A1A"} />;
              })}
              <path d="M -80 -14 L 80 -30 M -70 -30 L 70 -12" stroke="#2A160C" strokeWidth={22} strokeLinecap="round" />
            </g>
          )}
          {/* antler trophy above (foreshadow) */}
          <g transform="translate(0 -560) scale(0.6)" opacity={0.85}>
            <ellipse cx={0} cy={0} rx={60} ry={50} fill="#6A4A30" />
            <path d="M -20 -30 C -60 -100 -80 -160 -70 -220 M -50 -110 C -100 -120 -130 -150 -140 -190 M 20 -30 C 60 -100 80 -160 70 -220 M 50 -110 C 100 -120 130 -150 140 -190" stroke="#B9AE98" strokeWidth={14} fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}
      {dark > 0 && <rect x={-800} y={-600} width={2700} height={3500} fill="#020308" opacity={dark} />}
    </g>
  );
};

/** cabin door (interior view), hinged on the left. Origin = bottom centre. open 0..1, outside = content seen through */
export const CabinDoor: React.FC<{ x: number; y: number; open?: number; outside?: React.ReactNode; s?: number }> = ({ x, y, open = 0, outside, s = 1 }) => {
  const W = 300;
  const H = 640;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-W / 2 - 30} y={-H - 30} width={W + 60} height={H + 30} fill="#1E120A" />
      <svg x={-W / 2} y={-H} width={W} height={H} viewBox={`${-W / 2} ${-H} ${W} ${H}`} overflow="hidden">
        <rect x={-W / 2} y={-H} width={W} height={H} fill="#0A1226" />
        {outside}
      </svg>
      {/* leaf swings toward the viewer: shrink horizontally from the left hinge, plus perspective skew */}
      <g transform={`translate(${-W / 2} 0) scale(${1 - open * 0.82} 1) skewY(${open * 8})`}>
        <rect x={0} y={-H} width={W} height={H} fill="#4A2E1A" stroke="#1E120A" strokeWidth={8} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={30} y={-H + 40 + i * 200} width={W - 60} height={170} fill="none" stroke="#2E1C10" strokeWidth={8} />
        ))}
        <circle cx={W - 34} cy={-H / 2} r={10} fill="#B08A50" />
        <rect x={W - 50} y={-H / 2 - 60} width={14} height={40} fill="#2A2420" />
      </g>
    </g>
  );
};

/** round wall clock. Origin = centre. minutes drives the hands. */
export const WallClock: React.FC<{ x: number; y: number; r?: number; minutes: number }> = ({ x, y, r = 110, minutes }) => {
  const mA = (minutes / 60) * 360;
  const hA = ((minutes / 60 + 9) / 12) * 360;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 14} fill="#2A1C12" />
      <circle r={r} fill="#E8E0CC" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M 0 ${-r + 10} L 0 ${-r + (i % 3 ? 22 : 34)}`} stroke="#2A2420" strokeWidth={i % 3 ? 4 : 8} transform={`rotate(${i * 30})`} />
      ))}
      <path d={`M 0 0 L 0 ${-r * 0.5}`} stroke="#1A1612" strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <path d={`M 0 0 L 0 ${-r * 0.8}`} stroke="#1A1612" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={8} fill="#C8352A" />
    </g>
  );
};

/** breath vapour puffs drifting from (x,y) */
export const Breath: React.FC<{ x: number; y: number; dir?: 1 | -1; o?: number }> = ({ x, y, dir = 1, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: 3 }).map((_, i) => {
        const ph = ((f + i * 14) % 42) / 42;
        return <circle key={i} cx={x + dir * ph * 90} cy={y - ph * 40} r={10 + ph * 34} fill="rgba(235,240,250,0.35)" opacity={1 - ph} filter="url(#blur4)" />;
      })}
    </g>
  );
};

/** sound ripple arcs (a voice travelling) from (x,y) toward dir angle (deg) */
export const VoiceRipple: React.FC<{ x: number; y: number; a?: number; col?: string; o?: number; speed?: number }> = ({ x, y, a = 0, col = "#DDEBFF", o = 1, speed = 0.03 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={o}>
      {Array.from({ length: 4 }).map((_, i) => {
        const ph = (f * speed + i / 4) % 1;
        const r = 40 + ph * 420;
        return <path key={i} d={`M ${r * Math.cos(-0.6)} ${r * Math.sin(-0.6)} A ${r} ${r} 0 0 1 ${r * Math.cos(0.6)} ${r * Math.sin(0.6)}`} stroke={col} strokeWidth={8} fill="none" opacity={0.8 * (1 - ph)} strokeLinecap="round" />;
      })}
    </g>
  );
};
