import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, cyan, dawn, fg, magenta, red, teal, violet } from "../theme";
import { NeonText } from "./Motel";

/* =====================================================================
 * Episode 3 · The Drowned Usher — cinema set pieces (2D vector)
 * ===================================================================== */

/** Art-deco cinema facade. Origin = street level, centre. on: bulbs/neon power, board: marquee board lit. */
export const Marquee: React.FC<{ x: number; y: number; scale?: number; on?: number; board?: number }> = ({ x, y, scale = 1, on = 1, board = 1 }) => {
  const f = useCurrentFrame();
  const bulbs: [number, number][] = [];
  for (let i = 0; i <= 20; i++) bulbs.push([-420 + i * 42, -620]);
  for (let i = 1; i <= 5; i++) bulbs.push([420, -620 + i * 42]);
  for (let i = 20; i >= 0; i--) bulbs.push([-420 + i * 42, -380]);
  for (let i = 4; i >= 1; i--) bulbs.push([-420, -620 + i * 42]);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* facade */}
      <rect x={-470} y={-1320} width={940} height={1320} fill={C.bg} stroke={violet(0.25)} strokeWidth={4} />
      {Array.from({ length: 30 }).map((_, i) => (
        <line key={i} x1={-470} y1={-1300 + i * 44} x2={470} y2={-1300 + i * 44} stroke={violet(0.08)} strokeWidth={3} />
      ))}
      {/* deco crown */}
      <path d="M -470 -1320 L -300 -1420 L 0 -1470 L 300 -1420 L 470 -1320 Z" fill={C.bg} stroke={amber(0.4)} strokeWidth={5} />
      {[-200, -100, 0, 100, 200].map((d) => (
        <line key={d} x1={0} y1={-1320} x2={d * 1.6} y2={-1450 + Math.abs(d) * 0.2} stroke={amber(0.3 * on + 0.1)} strokeWidth={4} />
      ))}
      {/* vertical BIJOU blade */}
      <ellipse cx={330} cy={-950} rx={260} ry={420} fill="url(#haloMagenta)" opacity={0.65 * on} />
      <rect x={260} y={-1280} width={140} height={640} rx={18} fill={C.bg} stroke={fg(0.35)} strokeWidth={5} />
      {"BIJOU".split("").map((ch, i) => (
        <NeonText key={i} text={ch} x={330} y={-1170 + i * 118} size={100} color={C.magenta} on={on} seed={i + 3} />
      ))}
      {/* posters */}
      {[-330, -170].map((px, i) => (
        <g key={i}>
          <rect x={px - 60} y={-330} width={120} height={200} rx={6} fill={C.bg} stroke={amber(0.6)} strokeWidth={4} />
          <rect x={px - 52} y={-322} width={104} height={184} fill={teal(0.35)} />
          <path d={`M ${px - 52} ${-200} q 26 -24 52 0 t 52 0 L ${px + 52} -138 L ${px - 52} -138 Z`} fill={cyan(0.5)} />
          <circle cx={px} cy={-270} r={22} fill={fg(0.6)} />
        </g>
      ))}
      {/* doors with warm lobby light */}
      <rect x={-110} y={-360} width={260} height={360} fill={amber(0.18 + 0.2 * on)} stroke={amber(0.7)} strokeWidth={5} />
      <line x1={20} y1={-360} x2={20} y2={0} stroke={amber(0.7)} strokeWidth={5} />
      <ellipse cx={20} cy={-150} rx={260} ry={220} fill="url(#halo)" opacity={0.7 * on} />
      {/* canopy */}
      <path d="M -440 -640 L 440 -640 L 470 -360 L -470 -360 Z" fill={C.bg} stroke={amber(0.5)} strokeWidth={5} />
      <rect x={-380} y={-600} width={760} height={190} rx={8} fill={fg(0.06 + 0.84 * board)} />
      <text x={0} y={-522} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} letterSpacing={6} fill={board > 0.5 ? C.bg : fg(0.25)}>
        ONE NIGHT ONLY
      </text>
      <text x={0} y={-448} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} letterSpacing={10} fill={board > 0.5 ? C.red : fg(0.2)}>
        MIDNIGHT SHOW
      </text>
      {/* chasing bulbs */}
      {bulbs.map(([bx, by], i) => {
        const lit = on * ((i + Math.floor(f / 3)) % 3 === 0 ? 0.35 : 1);
        return (
          <g key={i}>
            <circle cx={bx} cy={by} r={16} fill={amber(0.35 * lit)} filter="url(#blur4)" />
            <circle cx={bx} cy={by} r={8} fill={lit > 0.5 ? "#FFF3C4" : amber(0.25)} />
          </g>
        );
      })}
    </g>
  );
};

/** Rain streaks in screen space. */
export const Rain: React.FC<{ n?: number; opacity?: number; seed?: string }> = ({ n = 90, opacity = 1, seed = "r" }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }} opacity={opacity}>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 38 + random(`${seed}s${i}`) * 26;
        const x0 = random(`${seed}x${i}`) * 1200 - 60;
        const y = ((random(`${seed}y${i}`) * 2200 + f * sp) % 2200) - 140;
        const x = x0 - (y + 140) * 0.12;
        return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 70} stroke={i % 5 === 0 ? cyan(0.5) : fg(0.28)} strokeWidth={i % 7 === 0 ? 3 : 2} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Water body + rippling surface. Everything below y is flooded. */
export const Water: React.FC<{ y: number; x0?: number; x1?: number; opacity?: number; seed?: number }> = ({ y, x0 = -600, x1 = 1700, opacity = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 40) pts.push(`${x} ${y + Math.sin(x * 0.02 + f * 0.12 + seed) * 7 + Math.sin(x * 0.051 - f * 0.08) * 4}`);
  const surf = `M ${pts.join(" L ")}`;
  return (
    <g opacity={opacity}>
      <path d={`${surf} L ${x1} ${y + 1400} L ${x0} ${y + 1400} Z`} fill="url(#waterGrad)" />
      <path d={surf} stroke={cyan(0.85)} strokeWidth={5} fill="none" />
      {Array.from({ length: 14 }).map((_, i) => {
        const cx = x0 + ((i * 173 + f * (1 + (i % 3))) % (x1 - x0));
        return <path key={i} d={`M ${cx} ${y + 30 + (i % 4) * 34} q 30 -10 60 0`} stroke={fg(0.22)} strokeWidth={3} fill="none" />;
      })}
    </g>
  );
};

/** A row of theatre seat backs seen from behind. occ(i): 0..1 wet silhouette sitting in seat i. */
export const SeatRow: React.FC<{
  y: number;
  scale: number;
  lights: number;
  letter?: string;
  occ?: (i: number) => number;
  highlight?: number; // index to outline (seat 13)
  skip?: number; // index left empty for the viewer
}> = ({ y, scale, lights, letter, occ, highlight = -1, skip = -1 }) => {
  const f = useCurrentFrame();
  const w = 118 * scale;
  const n = Math.ceil(1500 / w) + 2;
  const xStart = 540 - (n / 2) * w;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = xStart + i * w;
        const o = occ ? occ(i) : 0;
        const bob = Math.sin(f * 0.07 + i) * 2 * scale;
        return (
          <g key={i}>
            {o > 0 && i !== skip && (
              <g opacity={o} filter="url(#rimScreen)" transform={`translate(${x + w / 2} ${y - 96 * scale + (1 - o) * 30 + bob})`}>
                <path d={`M ${-46 * scale} ${40 * scale} Q 0 ${-6 * scale} ${46 * scale} ${40 * scale} L ${46 * scale} ${90 * scale} L ${-46 * scale} ${90 * scale} Z`} fill={C.bg} />
                <ellipse cx={0} cy={-6 * scale} rx={28 * scale} ry={34 * scale} fill={C.bg} />
                {/* drip from hair */}
                <circle cx={18 * scale} cy={(20 + ((f * 2 + i * 17) % 70)) * scale} r={3 * scale} fill={cyan(0.8)} />
              </g>
            )}
            <path
              d={`M ${x + 6 * scale} ${y + 80 * scale} L ${x + 6 * scale} ${y + 14 * scale} Q ${x + 6 * scale} ${y - 22 * scale} ${x + w / 2} ${y - 24 * scale} Q ${x + w - 6 * scale} ${y - 22 * scale} ${x + w - 6 * scale} ${y + 14 * scale} L ${x + w - 6 * scale} ${y + 80 * scale} Z`}
              fill={`rgba(${Math.round(60 + 70 * lights)},${Math.round(14 + 8 * lights)},${Math.round(22 + 10 * lights)},1)`}
              stroke={i === highlight ? C.amber : lights > 0.3 ? amber(0.25 * lights) : cyan(0.28)}
              strokeWidth={i === highlight ? 6 : 3}
            />
            <line x1={x + w / 2} y1={y - 10 * scale} x2={x + w / 2} y2={y + 70 * scale} stroke={bg(0.35)} strokeWidth={3 * scale} />
          </g>
        );
      })}
      {letter && (
        <text x={xStart + 1.5 * w - w / 2} y={y + 40 * scale} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30 * scale} fill={amber(0.75)}>
          {letter}
        </text>
      )}
    </g>
  );
};

/** Auditorium seen from behind the audience. Screen content is drawn in screen-local coords (800×470). */
export const Auditorium: React.FC<{
  lights?: number;
  curtain?: number; // 1 = fully open
  beam?: number;
  screen?: React.ReactNode;
  occ?: (row: number, i: number) => number;
  rows?: number;
  children?: React.ReactNode;
}> = ({ lights = 0, curtain = 1, beam = 1, screen, occ, rows = 5, children }) => {
  const f = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(f * 1.7) * Math.sin(f * 0.37);
  const SX = 140,
    SY = 640,
    SW = 800,
    SH = 470;
  const drape = (1 - curtain) * 400;
  return (
    <g>
      {/* walls */}
      <rect x={-600} y={-300} width={2300} height={2600} fill={C.bg} />
      <rect x={-600} y={-300} width={2300} height={2600} fill={amber(0.1 * lights)} />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={-600 + i * 150} y={300} width={70} height={1100} fill={red(0.07 + 0.08 * lights)} />
      ))}
      {/* sconces */}
      {[-60, 1140].map((sx) => (
        <g key={sx}>
          <ellipse cx={sx} cy={900} rx={180} ry={220} fill="url(#halo)" opacity={0.15 + 0.75 * lights} />
          <path d={`M ${sx - 26} 880 L ${sx + 26} 880 L ${sx + 14} 930 L ${sx - 14} 930 Z`} fill={amber(0.3 + 0.6 * lights)} />
        </g>
      ))}
      {/* proscenium + deco rays */}
      <path d={`M ${SX - 90} ${SY + SH + 70} L ${SX - 90} ${SY - 40} Q 540 ${SY - 260} ${SX + SW + 90} ${SY - 40} L ${SX + SW + 90} ${SY + SH + 70}`} fill="none" stroke={amber(0.35 + 0.4 * lights)} strokeWidth={10} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={540} y1={SY - 40} x2={540 + (i - 4) * 90} y2={SY - 170 + Math.abs(i - 4) * 18} stroke={amber(0.18 + 0.3 * lights)} strokeWidth={4} />
      ))}
      {/* screen */}
      <clipPath id="uhScreen">
        <rect x={SX} y={SY} width={SW} height={SH} />
      </clipPath>
      <rect x={SX} y={SY} width={SW} height={SH} fill={fg(0.06)} />
      <g clipPath="url(#uhScreen)" opacity={flick}>
        <g transform={`translate(${SX} ${SY})`}>{screen}</g>
      </g>
      <rect x={SX} y={SY} width={SW} height={SH} fill="none" stroke={bg(0.9)} strokeWidth={8} />
      {/* screen light spilling into the room */}
      <ellipse cx={540} cy={SY + SH + 120} rx={700} ry={240} fill="url(#haloCyan)" opacity={0.35 * beam * (1 - lights)} />
      {/* curtains */}
      {[-1, 1].map((side) => {
        const x0 = side < 0 ? SX - 100 - 200 + drape : SX + SW + 100 + 200 - drape;
        const w = 300;
        return (
          <g key={side}>
            <rect x={side < 0 ? x0 - w + 200 : x0 - 200} y={SY - 120} width={w} height={SH + 200} fill="url(#velvet)" />
            {Array.from({ length: 6 }).map((_, i) => (
              <line key={i} x1={(side < 0 ? x0 - w + 200 : x0 - 200) + 25 + i * 50} y1={SY - 120} x2={(side < 0 ? x0 - w + 200 : x0 - 200) + 25 + i * 50} y2={SY + SH + 80} stroke={bg(0.35)} strokeWidth={10} />
            ))}
          </g>
        );
      })}
      <rect x={SX - 160} y={SY - 150} width={SW + 320} height={60} fill="url(#velvet)" />
      <rect x={SX - 120} y={SY + SH + 70} width={SW + 240} height={26} fill={amber(0.25 + 0.4 * lights)} />
      {/* projector beam from the booth behind us */}
      <g opacity={beam * (1 - 0.7 * lights)}>
        <path d={`M 500 -300 L 580 -300 L ${SX + SW} ${SY + SH} L ${SX} ${SY + SH} Z`} fill="url(#beamGrad)" opacity={0.55 * flick} />
        {Array.from({ length: 40 }).map((_, i) => {
          const t = random(`bd${i}`);
          const yy = -200 + t * 1000;
          const spread = (yy + 300) / 1400;
          const xx = 540 + (random(`bx${i}`) - 0.5) * 900 * spread + Math.sin(f * 0.03 + i) * 12;
          return <circle key={i} cx={xx} cy={yy + Math.sin(f * 0.02 + i * 2) * 10} r={1.6 + (i % 3)} fill={fg(0.45)} />;
        })}
      </g>
      {/* rows: far → near */}
      {Array.from({ length: rows }).map((_, k) => {
        const y = 1280 + k * 150 + k * k * 22;
        const sc = 0.62 + k * 0.2;
        return <SeatRow key={k} y={y} scale={sc} lights={lights} letter={"JKLMN"[k] ?? undefined} occ={occ ? (i) => occ(k, i) : undefined} />;
      })}
      {children}
    </g>
  );
};

/** Screen content: the same auditorium under water. flood 0..1 = how much water fills the frame. */
export const FloodedScreen: React.FC<{ flood?: number }> = ({ flood = 1 }) => {
  const f = useCurrentFrame();
  const lvl = 470 - flood * 520;
  return (
    <g>
      <rect x={0} y={0} width={800} height={470} fill={amber(0.12)} />
      {/* miniature seats on screen */}
      {[0, 1, 2].map((k) => (
        <g key={k}>
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={20 + i * 88 + k * 14} y={300 + k * 50} width={70} height={60} rx={14} fill={red(0.45)} />
          ))}
        </g>
      ))}
      <rect x={260} y={40} width={280} height={160} fill={fg(0.12)} stroke={amber(0.4)} strokeWidth={4} />
      {/* water */}
      <rect x={0} y={lvl} width={800} height={600} fill={teal(0.55)} />
      <rect x={0} y={lvl} width={800} height={8} fill={cyan(0.9)} />
      {flood > 0.4 &&
        Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M ${120 + i * 130} 0 L ${80 + i * 130} 470 L ${130 + i * 130} 470 Z`} fill={cyan(0.08 + 0.04 * Math.sin(f * 0.1 + i))} />
        ))}
      {Array.from({ length: 18 }).map((_, i) => {
        const y = 470 - ((f * (2 + (i % 3)) + i * 61) % 470);
        return y > lvl ? <circle key={i} cx={30 + ((i * 97) % 760)} cy={y} r={3 + (i % 4)} fill="none" stroke={fg(0.6)} strokeWidth={2} /> : null;
      })}
      {/* a figure floating far away */}
      {flood > 0.6 && (
        <g transform={`translate(${560 + Math.sin(f * 0.05) * 14} ${150 + Math.sin(f * 0.07) * 8}) rotate(-12)`} opacity={0.75}>
          <ellipse cx={0} cy={0} rx={14} ry={17} fill={bg(0.9)} />
          <rect x={-18} y={-26} width={36} height={12} rx={3} fill={red(0.8)} />
          <path d="M -20 14 L 20 14 L 26 90 L -26 90 Z" fill={bg(0.9)} />
          <line x1={-20} y1={22} x2={-46} y2={0} stroke={bg(0.9)} strokeWidth={9} strokeLinecap="round" />
          <line x1={20} y1={22} x2={46} y2={-4} stroke={bg(0.9)} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Old-film leader countdown on the screen. */
export const Countdown: React.FC<{ n: number; sweep: number }> = ({ n, sweep }) => {
  const a = sweep * Math.PI * 2;
  return (
    <g>
      <rect x={0} y={0} width={800} height={470} fill={fg(0.55)} />
      <path d={`M 400 235 L 400 35 A 200 200 0 ${a > Math.PI ? 1 : 0} 1 ${400 + Math.sin(a) * 200} ${235 - Math.cos(a) * 200} Z`} fill={bg(0.35)} />
      <circle cx={400} cy={235} r={200} fill="none" stroke={C.bg} strokeWidth={6} />
      <circle cx={400} cy={235} r={160} fill="none" stroke={C.bg} strokeWidth={4} />
      <line x1={0} y1={235} x2={800} y2={235} stroke={C.bg} strokeWidth={3} />
      <line x1={400} y1={0} x2={400} y2={470} stroke={C.bg} strokeWidth={3} />
      <text x={400} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={180} fill={C.bg}>
        {n}
      </text>
    </g>
  );
};

/** Credits scrolling on screen. */
export const Credits: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={800} height={470} fill={bg(0.85)} />
    <g transform={`translate(0 ${470 - t * 520})`}>
      <text x={400} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={fg(0.9)}>THE END</text>
      {Array.from({ length: 10 }).map((_, i) => (
        <g key={i}>
          <rect x={170} y={120 + i * 46} width={170} height={12} rx={4} fill={fg(0.35)} />
          <rect x={440} y={120 + i * 46} width={120 + ((i * 37) % 80)} height={12} rx={4} fill={fg(0.55)} />
        </g>
      ))}
    </g>
  </g>
);

/** Ticket stub. punch 0..1 punches the red hole; stain 0..1 adds a water stain. */
export const Ticket: React.FC<{ x: number; y: number; scale?: number; rot?: number; punch?: number; stain?: number }> = ({ x, y, scale = 1, rot = 0, punch = 0, stain = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-300} y={-150} width={600} height={300} rx={18} fill="#F3E6CC" />
    <rect x={-300} y={-150} width={600} height={300} rx={18} fill="none" stroke={amber(0.9)} strokeWidth={6} />
    <line x1={160} y1={-140} x2={160} y2={140} stroke={bg(0.4)} strokeWidth={4} strokeDasharray="10 10" />
    <text x={-270} y={-92} fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={6} fill={C.red}>BIJOU CINEMA</text>
    <text x={-270} y={-52} fontFamily={FONT} fontWeight={700} fontSize={22} letterSpacing={4} fill={bg(0.7)}>MIDNIGHT SHOW · ADMIT ONE</text>
    <text x={-270} y={40} fontFamily={FONT} fontWeight={900} fontSize={88} fill={C.bg}>ROW M</text>
    <text x={-270} y={112} fontFamily={FONT} fontWeight={800} fontSize={44} letterSpacing={2} fill={bg(0.8)}>SEAT 13</text>
    <text x={230} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={C.bg} transform="rotate(-90 230 0)">M13</text>
    <circle cx={60} cy={92} r={30 * punch} fill={C.red} />
    <circle cx={60} cy={92} r={44} fill="none" stroke={red(punch)} strokeWidth={4} />
    {stain > 0 && <ellipse cx={-120} cy={30} rx={150 * stain} ry={90 * stain} fill={teal(0.35)} />}
  </g>
);

/** Pale, pruned, wet hand reaching down (from upper-left). press 0..1 = resting on shoulder. */
export const WetHand: React.FC<{ x: number; y: number; scale?: number; rot?: number; press?: number }> = ({ x, y, scale = 1, rot = 0, press = 0 }) => {
  const f = useCurrentFrame();
  const skin = "#C9D7E3";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} filter="url(#rim)">
      {/* sleeve with gold cuff */}
      <path d="M -420 -260 L -90 -40 L -40 -120 L -360 -360 Z" fill={C.bg} />
      <path d="M -110 -30 L -60 -110 L -30 -90 L -80 -12 Z" fill={amber(0.9)} />
      {/* palm */}
      <path d="M -70 -60 C -20 -110 70 -90 110 -40 C 120 0 90 40 40 50 C -10 55 -60 20 -70 -60 Z" fill={skin} />
      {/* fingers draped over the shoulder */}
      {[3, 2, 1, 0].map((i) => (
        <g key={i}>
          <path d={`M ${40 + i * 24} ${-10 + i * 6} q ${30 + press * 6} ${50 + i * 4} ${10 + i * 4} ${110 - i * 10}`} stroke="#6F8597" strokeWidth={30 - i * 2} fill="none" strokeLinecap="round" />
          <path d={`M ${40 + i * 24} ${-10 + i * 6} q ${30 + press * 6} ${50 + i * 4} ${10 + i * 4} ${110 - i * 10}`} stroke={skin} strokeWidth={24 - i * 2} fill="none" strokeLinecap="round" />
          <path d={`M ${46 + i * 24 + 22} ${74 + i * 2} l 6 14`} stroke="#6F8597" strokeWidth={3} />
        </g>
      ))}
      <path d="M -40 -50 q 30 40 10 90" stroke={skin} strokeWidth={26} fill="none" strokeLinecap="round" />
      {/* pruned wrinkles + weed */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-30 + i * 30} -40 q 10 10 0 22`} stroke={bg(0.35)} strokeWidth={3} fill="none" />
      ))}
      <path d="M -200 -170 C -150 -100 -120 -40 -40 20 C -10 50 10 110 -10 160" stroke={teal(0.9)} strokeWidth={8} fill="none" />
      {/* drips */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={60 + i * 26} cy={110 + ((f * 3 + i * 40) % 160)} r={6} fill={cyan(0.85)} />
      ))}
    </g>
  );
};

/** Viewer (the protagonist) seen from behind in a seat: hood + shoulders, lit by the screen. */
export const Viewer: React.FC<{ x: number; y: number; scale?: number; breath?: number; turn?: number; rim?: string }> = ({ x, y, scale = 1, breath = 0, turn = 0, rim = "rimScreen" }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} filter={`url(#${rim})`}>
    <path d={`M -170 160 C -160 40 -110 ${-10 + breath} -40 ${-24 + breath} L 40 ${-24 + breath} C 110 ${-10 + breath} 160 40 170 160 Z`} fill={C.bg} />
    <g transform={`translate(${turn * 14} ${breath}) rotate(${turn * 8} 0 -60)`}>
      <path d="M -82 -40 C -96 -150 -50 -210 0 -212 C 50 -210 96 -150 82 -40 Q 0 -10 -82 -40 Z" fill={C.bg} />
    </g>
  </g>
);

/** Sepia staff photograph in a gilt frame. reveal 0..1 circles the figure next to the usher. */
export const StaffPhoto: React.FC<{ x: number; y: number; scale?: number; reveal?: number; wet?: number; caption?: number }> = ({ x, y, scale = 1, reveal = 0, wet = 0, caption = 0 }) => {
  const f = useCurrentFrame();
  const sepia = "#3A2A1C";
  const fig = (fx: number, kind: "staff" | "usher" | "you" | "girl", k: number) => (
    <g key={k} transform={`translate(${fx} 330)`}>
      {kind === "usher" && <rect x={-30} y={-212} width={60} height={26} rx={4} fill={sepia} />}
      {kind === "you" ? (
        <g>
          <path d="M -44 -180 C -50 -236 -20 -262 0 -262 C 20 -262 50 -236 44 -180 Q 0 -168 -44 -180 Z" fill={sepia} />
          <rect x={-74} y={-170} width={34} height={90} rx={12} fill={sepia} />
        </g>
      ) : (
        <ellipse cx={0} cy={-170} rx={28} ry={34} fill={sepia} />
      )}
      <path d={kind === "girl" ? "M -40 -134 L 40 -134 L 66 0 L -66 0 Z" : "M -46 -136 L 46 -136 L 50 0 L -50 0 Z"} fill={sepia} />
      {kind === "usher" && [0, 1, 2].map((b) => <circle key={b} cx={0} cy={-110 + b * 30} r={5} fill={dawn(0.6)} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-420} y={-300} width={840} height={600} rx={10} fill={C.bg} stroke={amber(0.95)} strokeWidth={22} />
      <rect x={-380} y={-262} width={760} height={524} fill={dawn(0.42)} />
      <rect x={-380} y={-262} width={760} height={524} fill={amber(0.18)} />
      <g transform="translate(-380 -262)">
        {/* lobby behind, in sepia */}
        <rect x={0} y={0} width={760} height={140} fill={dawn(0.18)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={30 + i * 150} y={40} width={90} height={120} fill="#2A1E14" opacity={0.25} />
        ))}
        {fig(90, "staff", 0)}
        {fig(220, "girl", 1)}
        {fig(380, "usher", 2)}
        {fig(505, "you", 3)}
        {fig(650, "staff", 4)}
        <rect x={0} y={330} width={760} height={194} fill={dawn(0.25)} />
        <text x={380} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={8} fill="#2A1E14">BIJOU STAFF · 1952</text>
        {caption > 0 && (
          <g opacity={caption}>
            <text x={505} y={372} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} letterSpacing={3} fill={C.red}>SEAT M13 · NAME UNKNOWN</text>
          </g>
        )}
        {/* the reveal ring */}
        {reveal > 0 && (
          <circle cx={505} cy={210} r={120} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray={`${754 * reveal} 800`} transform="rotate(-90 505 210)" />
        )}
      </g>
      {/* glass reflection */}
      <path d="M -380 -262 L -200 -262 L -420 200 Z" fill={fg(0.06)} />
      {/* water running down the glass */}
      {wet > 0 &&
        Array.from({ length: 9 }).map((_, i) => {
          const len = Math.min(520, ((f * (4 + (i % 3)) + i * 70) % 700) * wet);
          return <line key={i} x1={-340 + i * 84} y1={-262} x2={-340 + i * 84 + Math.sin(i) * 8} y2={-262 + len} stroke={cyan(0.55)} strokeWidth={4 + (i % 2) * 2} strokeLinecap="round" />;
        })}
      <rect x={-130} y={318} width={260} height={46} rx={6} fill={amber(0.9)} />
      <text x={0} y={350} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} letterSpacing={6} fill={C.bg}>NOV 3 · 1952</text>
    </g>
  );
};

