import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, moon, red } from "../theme";
import { flicker } from "../lib/anim";
import { StillChild } from "./characters/StillChild";

/** Episode 7 (Still Child) set pieces: Victorian house, nursery, lamp, music box, photo wall, phone, car. */

/** Tall Victorian house with turret. Origin = bottom centre. Width ≈ 640, height ≈ 900. lit 0..1 = nursery window. */
export const VictorianHouse: React.FC<{ x: number; y: number; scale?: number; lit?: number; door?: number }> = ({ x, y, scale = 1, lit = 1, door = 0 }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 3);
  const win = (wx: number, wy: number, on: number, w = 60, h = 100) => (
    <g key={`${wx}${wy}`}>
      {on > 0 && <ellipse cx={wx + w / 2} cy={wy + h / 2} rx={w * 1.6} ry={h} fill="url(#halo)" opacity={0.5 * on} />}
      <path d={`M ${wx} ${wy + h} L ${wx} ${wy + 20} Q ${wx + w / 2} ${wy - 10} ${wx + w} ${wy + 20} L ${wx + w} ${wy + h} Z`} fill={on > 0 ? amber(0.25 + 0.6 * on * fl) : bg(1)} stroke={fg(0.3)} strokeWidth={4} />
      <path d={`M ${wx + w / 2} ${wy + 6} L ${wx + w / 2} ${wy + h} M ${wx} ${wy + 55} L ${wx + w} ${wy + 55}`} stroke={fg(0.3)} strokeWidth={3} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g filter="url(#rim)">
        <rect x={-300} y={-560} width={480} height={560} fill="#23202A" />
        <path d="M -330 -540 L -60 -760 L 210 -540 Z" fill="#17151C" />
        {/* turret */}
        <rect x={150} y={-700} width={170} height={700} fill="#2A2632" />
        <path d="M 130 -690 L 235 -900 L 340 -690 Z" fill="#17151C" />
        <path d="M 235 -900 L 235 -940" stroke={fg(0.4)} strokeWidth={4} />
        {/* porch */}
        <rect x={-320} y={-200} width={420} height={24} fill="#17151C" />
        {[-300, -200, -100, 0, 80].map((px) => (
          <rect key={px} x={px} y={-176} width={14} height={176} fill="#2E2A36" />
        ))}
      </g>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M -300 ${-540 + i * 45} L 180 ${-540 + i * 45}`} stroke={bg(0.35)} strokeWidth={3} />
      ))}
      {win(-250, -480, 0)}
      {win(-80, -480, 0)}
      {win(205, -600, lit)}
      {win(205, -380, 0)}
      {win(-250, -150, 0.3)}
      <rect x={-110} y={-170} width={80} height={170} fill={door > 0 ? amber(0.6 * door) : "#141217"} stroke={fg(0.3)} strokeWidth={4} />
      <rect x={-60} y={-500} width={0} height={0} />
      {/* round attic window */}
      <circle cx={-60} cy={-640} r={34} fill={bg(1)} stroke={fg(0.3)} strokeWidth={4} />
      <path d="M -94 -640 L -26 -640 M -60 -674 L -60 -606" stroke={fg(0.3)} strokeWidth={3} />
    </g>
  );
};

/** Iron fence with a gate; spans from x0 to x1 at y. */
export const IronFence: React.FC<{ x0: number; x1: number; y: number; gap?: [number, number] }> = ({ x0, x1, y, gap }) => (
  <g>
    {Array.from({ length: Math.floor((x1 - x0) / 34) }).map((_, i) => {
      const px = x0 + i * 34;
      if (gap && px > gap[0] && px < gap[1]) return null;
      return <path key={i} d={`M ${px} ${y} L ${px} ${y - 130} l -8 14 M ${px} ${y - 130} l 8 14`} stroke="#0B0A0E" strokeWidth={7} />;
    })}
    <path d={`M ${x0} ${y - 100} L ${gap ? gap[0] : x1} ${y - 100} ${gap ? `M ${gap[1]} ${y - 100} L ${x1} ${y - 100}` : ""}`} stroke="#0B0A0E" strokeWidth={7} />
  </g>
);

/** Simple sedan, side view facing right. Origin = bottom centre. Width ≈ 460. lights 0..1. */
export const Car: React.FC<{ x: number; y: number; scale?: number; lights?: number; flip?: boolean }> = ({ x, y, scale = 1, lights = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
    {lights > 0 && <path d="M 220 -70 L 900 -180 L 900 60 Z" fill={amber(0.18 * lights)} filter="url(#blur12)" />}
    <g filter="url(#rim)">
      <path d="M -230 -40 L -220 -100 L -120 -110 L -60 -170 L 100 -170 L 160 -110 L 230 -96 L 236 -40 Z" fill="#2B2C34" />
    </g>
    <path d="M -50 -160 L 90 -160 L 140 -112 L -100 -112 Z" fill={moon(0.25)} stroke={fg(0.2)} strokeWidth={3} />
    <path d="M 20 -160 L 20 -112" stroke="#2B2C34" strokeWidth={8} />
    <circle cx={-140} cy={-36} r={40} fill="#101014" stroke={fg(0.25)} strokeWidth={4} />
    <circle cx={150} cy={-36} r={40} fill="#101014" stroke={fg(0.25)} strokeWidth={4} />
    <rect x={216} y={-90} width={20} height={16} rx={4} fill={lights > 0 ? amber(0.6 + 0.4 * lights) : fg(0.2)} />
    <rect x={-232} y={-90} width={14} height={14} rx={3} fill={red(0.9)} />
  </g>
);

/** Nursery interior: damask wallpaper, wainscot, floorboards, window with moon, doll shelf. lamp 0..1 overall light. */
export const Nursery: React.FC<{ lamp?: number; window?: boolean; shelf?: boolean; floorY?: number }> = ({ lamp = 1, window = true, shelf = true, floorY = 1500 }) => (
  <g>
    <rect x={-600} y={-200} width={2300} height={floorY + 200} fill="#2A2228" />
    {Array.from({ length: 16 }).map((_, i) =>
      Array.from({ length: 10 }).map((__, j) => (
        <path key={`${i}-${j}`} d={`M ${-560 + i * 140 + (j % 2) * 70} ${-80 + j * 150} q 22 30 0 60 q -22 -30 0 -60 Z M ${-560 + i * 140 + (j % 2) * 70 - 26} ${-50 + j * 150} l 52 0`} stroke={fg(0.06)} strokeWidth={3} fill={fg(0.035)} />
      )),
    )}
    <rect x={-600} y={floorY - 360} width={2300} height={360} fill="#211A1F" />
    <path d={`M -600 ${floorY - 360} L 1700 ${floorY - 360}`} stroke={fg(0.12)} strokeWidth={10} />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={-560 + i * 170} y={floorY - 320} width={130} height={280} fill="none" stroke={fg(0.06)} strokeWidth={4} />
    ))}
    {window && (
      <g>
        <rect x={620} y={300} width={300} height={460} fill="#141826" stroke="#3A2E34" strokeWidth={22} />
        <circle cx={800} cy={420} r={50} fill={moon(0.75)} />
        <circle cx={800} cy={420} r={130} fill="url(#haloCold)" opacity={0.6} />
        <path d="M 770 300 L 770 760 M 620 520 L 920 520" stroke="#3A2E34" strokeWidth={14} />
        <path d="M 600 280 C 640 440 600 620 640 790 L 560 790 L 560 280 Z M 940 280 C 900 440 940 620 900 790 L 980 790 L 980 280 Z" fill="#4A2A34" />
      </g>
    )}
    {shelf && (
      <g>
        <rect x={-80} y={600} width={460} height={20} fill="#3A2C24" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${-30 + i * 110} 600)`}>
            <circle cx={0} cy={-70} r={24} fill="#D9CFC4" />
            <path d="M -26 -78 Q 0 -110 26 -78 L 26 -64 L -26 -64 Z" fill={["#4A2A1A", "#1A1414", "#8A6A3A", "#2A1A2A"][i]} />
            <circle cx={-8} cy={-66} r={3.5} fill={C.bg} />
            <circle cx={8} cy={-66} r={3.5} fill={C.bg} />
            <path d="M -30 0 L -20 -46 L 20 -46 L 30 0 Z" fill={["#6A3A4A", "#3A4A6A", "#5A5A3A", "#4A3A5A"][i]} />
          </g>
        ))}
      </g>
    )}
    <rect x={-600} y={floorY} width={2300} height={1400} fill="#1C1512" />
    {Array.from({ length: 20 }).map((_, i) => (
      <path key={i} d={`M ${-600} ${floorY + 30 + i * i * 6} L 1700 ${floorY + 30 + i * i * 6}`} stroke={bg(0.5)} strokeWidth={3} />
    ))}
    <rect x={-600} y={-200} width={2300} height={floorY + 1600} fill={bg(0.55 * (1 - lamp))} />
  </g>
);

/** Standing lamp with fringed shade. Origin = floor. on 0..1. */
export const Lamp: React.FC<{ x: number; y: number; scale?: number; on?: number }> = ({ x, y, scale = 1, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {on > 0 && <ellipse cx={0} cy={-560} rx={420} ry={360} fill="url(#halo)" opacity={0.75 * on} />}
    <rect x={-6} y={-540} width={12} height={540} fill="#3A2C24" />
    <ellipse cx={0} cy={0} rx={70} ry={14} fill="#2A201A" />
    <path d="M -90 -520 L -56 -640 L 56 -640 L 90 -520 Z" fill={on > 0 ? amber(0.35 + 0.55 * on) : "#3A2C24"} stroke={fg(0.2)} strokeWidth={3} />
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M ${-86 + i * 19} -520 l 0 16`} stroke={amber(0.3 + 0.4 * on)} strokeWidth={3} />
    ))}
  </g>
);

/** Wooden music box. Origin = bottom centre. Width ≈ 260. open 0..1 lid, spin = dancer rotation phase, notes 0..1 floating notes. */
export const MusicBox: React.FC<{ x: number; y: number; scale?: number; open?: number; spin?: number; notes?: number; keyTurn?: number }> = ({ x, y, scale = 1, open = 1, spin = 0, notes = 0, keyTurn = 0 }) => {
  const f = useCurrentFrame();
  const lidA = -78 * open;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={170} ry={16} fill={bg(0.6)} />
      {/* key on the side */}
      <g transform={`translate(140 -60) rotate(${keyTurn * 360} 0 0)`}>
        <rect x={0} y={-5} width={30} height={10} fill={amber(0.8)} />
        <path d="M 30 0 m 0 -24 q 26 0 26 24 q 0 24 -26 24 q 14 -24 0 -48 Z" fill={amber(0.9)} />
      </g>
      <g filter="url(#rim)">
        <rect x={-130} y={-120} width={260} height={120} rx={8} fill="#5A3624" />
      </g>
      <rect x={-118} y={-108} width={236} height={96} rx={6} fill="none" stroke={amber(0.5)} strokeWidth={3} />
      <path d="M -40 -60 q 40 -30 80 0 q -40 30 -80 0 Z" fill="none" stroke={amber(0.5)} strokeWidth={3} />
      {/* open interior + dancer */}
      {open > 0.05 && (
        <g>
          <rect x={-124} y={-132} width={248} height={14} fill={red(0.55)} />
          <g transform={`translate(0 -132) scale(${Math.max(0.3, Math.abs(Math.cos(spin)))} 1)`} opacity={open}>
            <path d="M 0 0 L 0 -16" stroke={amber(0.8)} strokeWidth={3} />
            <path d="M -26 -26 Q 0 -44 26 -26 Q 0 -18 -26 -26 Z" fill={fg(0.9)} />
            <path d="M -6 -30 L -4 -66 L 4 -66 L 6 -30 Z" fill={fg(0.9)} />
            <path d="M -4 -62 L -30 -78 M 4 -62 L 30 -78" stroke={fg(0.9)} strokeWidth={3} />
            <circle cx={0} cy={-76} r={8} fill={fg(0.9)} />
          </g>
        </g>
      )}
      {/* lid */}
      <g transform={`translate(-130 -120) rotate(${lidA} 0 0)`}>
        <rect x={0} y={-22} width={260} height={22} rx={6} fill="#6A4430" filter="url(#rim)" />
        {open > 0.3 && <rect x={14} y={-18} width={232} height={12} fill={fg(0.25)} />}
      </g>
      {notes > 0 &&
        [0, 1, 2, 3].map((i) => {
          const t = ((f * 0.02 + i * 0.25) % 1);
          const nx = -60 + i * 40 + Math.sin(t * 6 + i) * 30;
          const ny = -180 - t * 300;
          return (
            <g key={i} opacity={notes * Math.sin(t * Math.PI)} transform={`translate(${nx} ${ny})`}>
              <ellipse cx={0} cy={0} rx={11} ry={8} fill={fg(0.85)} transform="rotate(-20)" />
              <path d="M 10 -2 L 10 -40 L 26 -32" stroke={fg(0.85)} strokeWidth={4} fill="none" />
            </g>
          );
        })}
    </g>
  );
};

/** Framed photograph with the family and (optionally) the girl, toned by era. Origin = top-left. */
export const PhotoFrame: React.FC<{ x: number; y: number; w: number; h: number; year: string; girl?: boolean; adults?: number; tone?: number; seed?: string; ring?: number }> = ({ x, y, w, h, year, girl = true, adults = 2, tone = 0.6, seed = "p", ring = 0 }) => {
  const sepia = `rgba(${Math.round(150 + 40 * tone)},${Math.round(130 + 10 * tone)},${Math.round(110 - 20 * tone)},1)`;
  const gx = x + w * (0.35 + random(seed) * 0.3);
  return (
    <g>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} fill="#3A2A1E" filter="url(#rim)" />
      <rect x={x} y={y} width={w} height={h} fill={sepia} />
      <rect x={x} y={y + h * 0.7} width={w} height={h * 0.3} fill={bg(0.18)} />
      {Array.from({ length: adults }).map((_, i) => {
        const ax = x + w * (0.2 + 0.6 * (i / Math.max(1, adults - 1)));
        return (
          <g key={i} opacity={0.75}>
            <circle cx={ax} cy={y + h * 0.3} r={w * 0.07} fill={bg(0.7)} />
            <path d={`M ${ax - w * 0.11} ${y + h} L ${ax - w * 0.09} ${y + h * 0.42} Q ${ax} ${y + h * 0.37} ${ax + w * 0.09} ${y + h * 0.42} L ${ax + w * 0.11} ${y + h} Z`} fill={bg(0.6)} />
          </g>
        );
      })}
      {girl && (
        <svg x={x} y={y} width={w} height={h} overflow="hidden">
          <StillChild x={gx - x} y={h * 0.98} scale={(h * 0.55) / 580} rim="none" breathe={false} smile={0.5} />
        </svg>
      )}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={fg(0.15)} strokeWidth={3} />
      <text x={x + w / 2} y={y + h + 54} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={fg(0.8)}>
        {year}
      </text>
      {ring > 0 && girl && (
        <circle cx={gx} cy={y + h * 0.7} r={h * 0.34} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray={`${2 * Math.PI * h * 0.34 * ring} 2000`} transform={`rotate(-90 ${gx} ${y + h * 0.7})`} />
      )}
    </g>
  );
};

/** Smartphone lying on a table (top-down-ish, tilted). Origin = centre. lit 0..1, buzz offset, msg bubble. */
export const Phone: React.FC<{ x: number; y: number; scale?: number; lit?: number; buzz?: number; from?: string; msg?: string; reveal?: number }> = ({ x, y, scale = 1, lit = 1, buzz = 0, from = "MRS. HALE", msg = "", reveal = 1 }) => {
  const f = useCurrentFrame();
  const bx = buzz * Math.sin(f * 2.4) * 6;
  return (
    <g transform={`translate(${x + bx} ${y}) scale(${scale})`}>
      {lit > 0 && <ellipse cx={0} cy={0} rx={420} ry={520} fill="url(#haloCold)" opacity={0.5 * lit} />}
      <rect x={-190} y={-370} width={380} height={740} rx={48} fill="#0B0B10" stroke={fg(0.25)} strokeWidth={6} filter="url(#rim)" />
      <rect x={-168} y={-340} width={336} height={680} rx={32} fill={lit > 0 ? `rgba(30,36,52,${0.4 + 0.6 * lit})` : "#05050A"} />
      {lit > 0 && (
        <g opacity={lit}>
          <text x={0} y={-250} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill={fg(0.9)}>
            23:47
          </text>
          <rect x={-150} y={-180} width={300} height={msg ? 240 : 110} rx={22} fill={fg(0.92)} />
          <text x={-126} y={-140} fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={2} fill={C.bg}>
            {from}
          </text>
          {msg &&
            msg.split("\n").map((line, i) => (
              <text key={i} x={-126} y={-90 + i * 44} fontFamily={FONT} fontWeight={700} fontSize={34} fill={i === msg.split("\n").length - 1 ? C.red : C.bg} opacity={reveal}>
                {line}
              </text>
            ))}
          {!msg && (
            <text x={-126} y={-100} fontFamily={FONT} fontWeight={600} fontSize={26} fill={bg(0.7)}>
              New message
            </text>
          )}
        </g>
      )}
    </g>
  );
};
