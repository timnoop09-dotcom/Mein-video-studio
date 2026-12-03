import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, dawn, fg, moon, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { EndTitle } from "../components/EndTitle";
import { Candle } from "../components/Farm";
import { CageWheel, CandleShelves, Counter, FaceCandle, ShopFront, WallClock } from "../components/Candles";
import { Flame, TallowMan } from "../components/characters/TallowMan";
import { Wanderer } from "../components/characters/Wanderer";
import { Person } from "../components/characters/Person";
import { kf, tw } from "../lib/anim";
import { useEpisode } from "../lib/episode";
import { SceneProps } from "./types";

/** dark fade behind the headline so busy backgrounds never compete with the text */
const TopShade: React.FC<{ h?: number }> = ({ h = 560 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: h, background: `linear-gradient(${C.bg} 0%, rgba(9,10,15,0.85) 55%, rgba(9,10,15,0) 100%)` }} />
);

const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);

/** shop interior back wall + floorboards; floor top at fy */
const ShopRoom: React.FC<{ fy?: number; dawnLight?: number; children?: React.ReactNode }> = ({ fy = 1500, dawnLight = 0, children }) => (
  <g>
    <rect x={-600} y={-300} width={2300} height={2600} fill="#1A130E" />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M ${-600 + i * 180} -300 L ${-600 + i * 180} ${fy}`} stroke={bg(0.35)} strokeWidth={5} />
    ))}
    <rect x={-600} y={fy} width={2300} height={1200} fill="#24180F" />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M -600 ${fy + 20 + i * i * 14} L 1700 ${fy + 20 + i * i * 14}`} stroke={bg(0.4)} strokeWidth={4} />
    ))}
    {dawnLight > 0 && <rect x={-600} y={-300} width={2300} height={2600} fill={dawn(0.16 * dawnLight)} />}
    {children}
  </g>
);

/** a hand cupped around a flame (seen from the side, fingers curling up). Origin = palm base. */
const CupHand: React.FC<{ x: number; y: number; scale?: number; curl?: number; shake?: number }> = ({ x, y, scale = 1, curl = 1, shake = 0 }) => {
  const f = useCurrentFrame();
  const j = shake * Math.sin(f * 2.3) * 4;
  return (
    <g transform={`translate(${x + j} ${y}) scale(${scale})`} filter="url(#rimR)">
      {/* sleeve coming from the lower right */}
      <path d="M 420 160 L 90 70 L 70 0 L 420 80 Z" fill="#1E2A3A" />
      {/* palm, thumb side towards camera */}
      <path d="M 100 50 C 40 60 -10 40 -24 10 C -30 -6 -20 -20 0 -24 L 90 -10 Z" fill="#D6B49A" />
      {/* four fingers curling up and over the flame */}
      {[0, 1, 2, 3].map((i) => {
        const bx = -20 + i * 8;
        const h = (150 - i * 14) * (0.35 + 0.65 * curl);
        return (
          <path key={i} d={`M ${bx} ${-10 - i * 4} C ${bx - 30} ${-h * 0.5} ${bx - 10 + 40 * curl} ${-h} ${bx + 50 * curl} ${-h - 10}`} stroke={i % 2 ? "#C9A588" : "#D6B49A"} strokeWidth={26 - i * 2} fill="none" strokeLinecap="round" />
        );
      })}
      <path d="M 70 0 C 60 -30 40 -50 20 -56" stroke="#C49C82" strokeWidth={24} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ------------------------------------------------------------------ s03 a night job in an old candle shop */
export const ShopTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.9, x: 540, y: 1200 }, { f: hl, s: 1.05, x: 560, y: 1180 }, { f: dur, s: 1.12, x: 570, y: 1170 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#0E1018" />
          <rect x={-600} y={-300} width={2300} height={1900} fill="url(#sky)" opacity={0.4} />
          {/* neighbouring dark buildings */}
          <path d="M -600 1500 L -600 500 L -100 440 L 60 520 L 230 520 L 230 1500 Z" fill="#14161E" filter="url(#rim)" />
          <path d="M 860 1500 L 860 560 L 1100 480 L 1700 560 L 1700 1500 Z" fill="#14161E" filter="url(#rim)" />
          <rect x={-60} y={760} width={90} height={130} fill={moon(0.08)} />
          <rect x={1000} y={760} width={90} height={130} fill={moon(0.08)} />
          <ShopFront x={545} y={1500} scale={0.82} glow={1} />
          <rect x={-600} y={1500} width={2300} height={1000} fill="#15151A" />
          {Array.from({ length: 30 }).map((_, i) => (
            <ellipse key={i} cx={-500 + (i % 10) * 240 + (Math.floor(i / 10) % 2) * 120} cy={1540 + Math.floor(i / 10) * 70} rx={100} ry={22} fill="none" stroke={fg(0.06)} strokeWidth={4} />
          ))}
          <ellipse cx={545} cy={1560} rx={360} ry={60} fill={amber(0.12)} />
          <Wanderer x={kf(f, [0, dur], [120, 340])} y={1640} scale={0.62} phase={f * 0.2} stride={0.8} rim="rimR" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="21:00" place="WICK & SONS · OLD MARKET LANE" at={6} y={1720} />
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the owner hands you one candle and a single match */
export const OwnerTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const slide = tw(f, [14, 60], [0, 1]);
  const match = tw(f, [hl - 14, hl], [0, 1]);
  const cx = 300 + 260 * slide;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1150 }, { f: hl, s: 1.12, x: 560, y: 1180 }, { f: dur, s: 1.16, x: 570, y: 1190 }]}>
        <Stage>
          <ShopRoom fy={1500}>
            <CandleShelves x0={-600} x1={1700} y0={1060} rows={1} spacing={170} />
            <ellipse cx={870} cy={1080} rx={340} ry={420} fill="url(#halo)" opacity={0.7} />
            <Person x={260} y={1500} scale={1.25} flip hair="bald" glasses beard hairColor="#BFB6A8" top="#3A2A1C" bottom="#1F1A16" reach={0.6 * (1 - slide) + 0.2} smile={0.3} />
            <Wanderer x={870} y={1500} scale={0.95} flip look={0.2} breath={1} rim="rimR" />
            <Counter x0={-600} x1={1700} y={1300} />
            <Candle x={cx} y={1300} scale={0.85} lit={0} />
            <g transform={`translate(${640} ${1290 - 6 * match}) rotate(-8)`} opacity={match}>
              <rect x={-60} y={-6} width={120} height={8} rx={3} fill="#D9C7A0" />
              <ellipse cx={64} cy={-2} rx={12} ry={9} fill={C.red} />
            </g>
          </ShopRoom>
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl - 4} x={130} y={1640} tx={640} ty={1286} label="ONE MATCH" sub="NO SPARES" />
      <TopShade />
      <Grade tone="warm" vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: keep your candle lit until dawn */
export const Rule1TmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lit = tw(f, [8, 20], [0, 1]);
  const prog = tw(f, [20, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1150 }, { f: hl, s: 1.12, x: 540, y: 1100 }, { f: dur, s: 1.16, x: 540, y: 1090 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#140F0C" />
          <rect x={-600} y={1420} width={2300} height={1000} fill="#2A1C12" />
          <Candle x={540} y={1420} scale={2.6} lit={lit} />
        </Stage>
      </CameraRig>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [10, 22], [0, 1])}>
          <text x={120} y={1660} fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing={3} fill={fg(0.75)}>
            21:00
          </text>
          <text x={960} y={1660} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing={3} fill={tw(f, [hl - 4, hl + 4], [0, 1]) > 0.5 ? C.red : fg(0.75)}>
            06:12 · DAWN
          </text>
          <rect x={120} y={1690} width={840} height={10} rx={5} fill={fg(0.18)} />
          <rect x={120} y={1690} width={840 * prog * 0.35} height={10} rx={5} fill={amber(0.9)} />
          <circle cx={120 + 840 * prog * 0.35} cy={1695} r={14} fill={amber(1)} />
        </g>
      </svg>
      <RuleChip n="01" label="THE OWNER'S RULES" at={4} y={460} />
      <Grade tone="warm" vignette={0.84} pulse={flashAt(f, hl, 10) * 0.25} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: never let him light his wick from yours */
export const Rule2TmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const near = tw(f, [10, hl - 6], [0, 1]);
  const cross = tw(f, [hl - 2, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1150 }, { f: hl, s: 1.1, x: 540, y: 1150 }, { f: dur, s: 1.14, x: 540, y: 1150 }]} shakeAt={hl} shakeAmount={3}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#120E0C" />
          <Candle x={760} y={1460} scale={2.2} lit={1} />
          {/* his black wick on a wax dome, creeping in from the left */}
          <g transform={`translate(${-80 + 380 * near} ${1150 - 60 * near}) rotate(${30 * near})`}>
            <path d="M -260 260 C -260 60 -140 -20 0 -20 C 140 -20 200 60 200 260 Z" fill="#E6D3A0" filter="url(#rimR)" />
            <ellipse cx={-30} cy={80} rx={20} ry={26} fill={C.bg} />
            <ellipse cx={70} cy={84} rx={20} ry={26} fill={C.bg} />
            <path d="M 0 -18 C -6 -60 8 -90 0 -130" stroke="#16120E" strokeWidth={14} fill="none" strokeLinecap="round" />
          </g>
          <g opacity={cross}>
            <path d="M 500 950 L 700 1150 M 700 950 L 500 1150" stroke={C.red} strokeWidth={22} strokeLinecap="round" />
            <circle cx={600} cy={1050} r={150} fill="none" stroke={C.red} strokeWidth={10} />
          </g>
        </Stage>
      </CameraRig>
      <RuleChip n="02" label="THE OWNER'S RULES" at={4} y={460} />
      <Grade tone="warm" vignette={0.86} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 thousands of candles shaped like faces */
export const ShelvesTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.6, x: 200, y: 900 }, { f: hl, s: 1.05, x: 600, y: 1100 }, { f: dur, s: 0.95, x: 620, y: 1120 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#140E0A" />
          <CandleShelves x0={-600} x1={1700} y0={620} rows={5} spacing={150} lit={0.05} />
          <ellipse cx={560} cy={1100} rx={500} ry={600} fill="url(#halo)" opacity={0.35} />
        </Stage>
      </CameraRig>
      <TopShade />
      <AnimatedCounter label="FACES ON THE SHELVES" steps={[{ f: 0, v: 0 }, { f: hl - 20, v: 1200 }, { f: hl, v: 4812 }]} x={540} y={1700} at={10} />
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 at three o'clock the back door creaks open */
export const DoorTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = tw(f, [hl + 10, dur - 10], [0, 0.85]);
  const mins = tw(f, [0, hl], [58, 60]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1150 }, { f: hl + 10, s: 1.04, x: 560, y: 1160 }, { f: dur, s: 1.18, x: 640, y: 1200 }]} shakeAt={hl} shakeAmount={3}>
        <Stage>
          <ShopRoom fy={1560}>
            <WallClock x={300} y={760} r={110} h={2} m={mins} />
            {/* back door */}
            <rect x={560} y={760} width={420} height={800} fill="#050506" />
            <path d="M 600 1560 L 600 800 L 940 800 L 940 1560" fill="none" stroke={fg(0.06)} strokeWidth={4} />
            <g transform={`translate(560 760) scale(${1 - open} 1)`}>
              <rect x={0} y={0} width={420} height={800} fill="#3A2818" filter="url(#rim)" />
              <rect x={40} y={60} width={340} height={300} fill="none" stroke={bg(0.4)} strokeWidth={8} />
              <rect x={40} y={430} width={340} height={300} fill="none" stroke={bg(0.4)} strokeWidth={8} />
              <circle cx={370} cy={420} r={16} fill={amber(0.7)} />
            </g>
            <rect x={540} y={740} width={460} height={24} fill="#2A1C12" />
            {/* cold draught light from the dark */}
            <path d={`M 980 1560 L ${980 - 900 * open} 2300 L 980 2300 Z`} fill={moon(0.05 * open)} />
          </ShopRoom>
        </Stage>
      </CameraRig>
      <TimelineHeader time="03:00" place="BACK DOOR · WICK & SONS" at={hl - 4} y={1720} />
      <Grade vignette={0.86} pulse={flashAt(f, hl, 10) * 0.35} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 a tall figure of melting wax steps inside */
export const ArrivesTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const step = tw(f, [0, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.92, x: 540, y: 1150 }, { f: hl, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.06, x: 540, y: 1080 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <ShopRoom fy={1640}>
            <rect x={300} y={540} width={480} height={1100} fill="#050506" />
            <TallowMan x={540} y={1640 + 40 * (1 - step)} scale={1.0} lean={0.4 * (1 - step)} opacity={tw(f, [0, 16], [0.3, 1])} melt={0.3 + 0.4 * step} />
            <path d="M 300 1640 L 300 540 L 780 540 L 780 1640" fill="none" stroke="#3A2818" strokeWidth={28} />
          </ShopRoom>
          <ellipse cx={540} cy={1000} rx={500} ry={700} fill={bg(0.0)} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl} x={120} y={1720} tx={420} ty={1020} label="HEIGHT · 2.4 M" sub="DRIPPING" accent />
      <Grade vignette={0.88} pulse={flashAt(f, hl, 10) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 his head is a wick, and it's not burning */
export const UnlitTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.4, x: 540, y: 900 }, { f: hl, s: 1.9, x: 540, y: 700 }, { f: dur, s: 2.0, x: 540, y: 690 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#120D0A" />
          <ellipse cx={540} cy={700} rx={400} ry={400} fill="url(#halo)" opacity={0.25} />
          <TallowMan x={540} y={1600} scale={1.0} eyes={0.9} />
        </Stage>
      </CameraRig>
      {/* wick tip: world (540, 1600-900-190=510) → camera at hl s1.9 (540,700): y = 960+(510-700)*1.9 = 599 */}
      <CalloutLabel at={hl - 2} x={700} y={500} tx={556} ty={600} label="WICK · UNLIT" sub="NEEDS YOUR FLAME" accent />
      <Grade vignette={0.88} pulse={flashAt(f, hl, 12) * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 he leans closer to your flame */
export const LeanTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lean = tw(f, [6, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1150 }, { f: hl, s: 1.08, x: 600, y: 1100 }, { f: dur, s: 1.12, x: 620, y: 1090 }]}>
        <Stage>
          <ShopRoom fy={1640}>
            <TallowMan x={220} y={1640} scale={0.95} lean={lean} reach={0.3 * lean} />
            <Candle x={820} y={1380} scale={1.6} lit={1} lean={-0.4 * lean} />
            <rect x={600} y={1380} width={900} height={40} fill="#4A3424" filter="url(#rim)" />
            <rect x={600} y={1420} width={900} height={400} fill="#2A1C12" />
          </ShopRoom>
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 you cup your hand around it and back away */
export const CupTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const back = tw(f, [hl - 10, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 640, y: 1050 }, { f: hl, s: 1.15, x: 600, y: 1080 }, { f: dur, s: 1.0, x: 560, y: 1120 }]}>
        <Stage>
          <ShopRoom fy={1640}>
            <TallowMan x={140 + 60 * back} y={1640} scale={0.9} lean={0.7} reach={0.5} />
            <g transform={`translate(${-120 * back} 0)`}>
              <Candle x={800} y={1180} scale={1.4} lit={1} lean={0.3} />
              <CupHand x={760} y={1180} scale={1.1} curl={tw(f, [4, 30], [0.2, 1])} shake={0.6} />
            </g>
          </ShopRoom>
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 a cold draft makes your candle flicker */
export const DraftTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const gust = tw(f, [hl - 20, hl], [0, 1]);
  const lean = gust * (0.8 + 0.4 * Math.sin(f * 1.3));
  const lit = 1 - 0.45 * gust * (0.5 + 0.5 * Math.sin(f * 2.1));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.6, x: 540, y: 1050 }, { f: hl, s: 1.9, x: 540, y: 1000 }, { f: dur, s: 2.0, x: 540, y: 990 }]} shakeAt={hl} shakeAmount={2}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#120E0C" />
          <Candle x={540} y={1200} scale={1.5} lit={lit} lean={lean} />
          {Array.from({ length: 7 }).map((_, i) => {
            const t = (f * 0.03 + i / 7) % 1;
            return <path key={i} d={`M ${200 + t * 700} ${880 + i * 40} q 60 -16 120 0 q 60 16 120 0`} stroke={moon(0.4 * gust * Math.sin(Math.PI * t))} strokeWidth={5} fill="none" strokeLinecap="round" />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 for one second, it goes out */
export const OutTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lit = f < hl ? 1 - tw(f, [hl - 30, hl], [0, 0.6]) : 0;
  const dark = tw(f, [hl - 2, hl + 4], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 540, y: 1100 }, { f: hl, s: 1.18, x: 540, y: 1080 }, { f: dur, s: 1.24, x: 540, y: 1060 }]}>
        <Stage>
          <ShopRoom fy={1640}>
            <TallowMan x={540} y={1640} scale={0.95} lean={0.3} reach={0.4} opacity={1 - 0.85 * dark} />
            <Candle x={540} y={1500} scale={1.3} lit={lit} lean={0.6} />
          </ShopRoom>
          <rect x={-600} y={-300} width={2300} height={2600} fill={bg(0.92 * dark)} />
          {/* in the dark: only his eye glints and your smoking wick */}
          <g opacity={dark}>
            {[-32, 32].map((ex) => (
              <circle key={ex} cx={540 + ex * 0.95 + 20} cy={1640 - 900 * 0.95 - 4} r={6} fill={moon(0.9)} />
            ))}
            {[0, 1, 2].map((i) => {
              const ph = ((f - hl) * 0.02 + i / 3) % 1;
              return <path key={i} d={`M ${540 + Math.sin(ph * 6) * 10} ${1320 - ph * 200} q 14 -24 0 -48`} stroke={fg(0.4 * (1 - ph))} strokeWidth={5} fill="none" />;
            })}
            <circle cx={540} cy={1325} r={5} fill={red(0.8)} />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.92} pulse={flashAt(f, hl, 14) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 you strike the match and light it again, shaking */
export const RelightTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const strike = tw(f, [hl - 30, hl - 12], [0, 1]);
  const flare = f >= hl - 12 ? 1 : 0;
  const lit = tw(f, [hl - 2, hl + 8], [0, 1]);
  const j = Math.sin(f * 2.7) * 6 + Math.sin(f * 1.9) * 4;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 540, y: 1150 }, { f: hl, s: 1.4, x: 540, y: 1100 }, { f: dur, s: 1.45, x: 540, y: 1090 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#07070A" />
          {lit > 0 && <rect x={-600} y={-300} width={2300} height={2600} fill="#140F0C" opacity={lit} />}
          <Candle x={620} y={1360} scale={1.5} lit={lit} />
          {/* match in a trembling hand */}
          <g transform={`translate(${300 + 260 * strike + j} ${1240 - 120 * strike}) rotate(${-30 + 10 * strike})`}>
            <rect x={-150} y={-5} width={160} height={10} rx={3} fill="#D9C7A0" />
            <ellipse cx={14} cy={0} rx={13} ry={10} fill={flare ? "#2A1A10" : C.red} />
            {flare > 0 && <Flame x={20} y={-4} scale={1.1} />}
            <path d="M -260 30 L -120 -16 L -100 30 L -240 80 Z" fill="#D6B49A" filter="url(#rimR)" />
            <path d="M -500 90 L -240 30 L -230 100 L -500 170 Z" fill="#1E2A3A" />
          </g>
          {flare > 0 && <circle cx={560} cy={1120} r={260} fill="url(#halo)" opacity={flashAt(f, hl - 12, 8)} />}
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.9} pulse={flashAt(f, hl - 12, 6) * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 at dawn he's gone, and the owner smiles */
export const DawnTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const smile = tw(f, [hl - 6, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1150 }, { f: hl - 24, s: 1.1, x: 480, y: 1150 }, { f: dur, s: 1.6, x: 340, y: 1120 }]}>
        <Stage>
          <ShopRoom fy={1560} dawnLight={1}>
            {/* shop window with dawn */}
            <rect x={640} y={540} width={520} height={560} fill="#E8A060" opacity={0.75} />
            <path d="M 900 540 L 900 1100 M 640 820 L 1160 820" stroke="#3A2818" strokeWidth={16} />
            <path d="M 640 1100 L 380 1560 L 1260 1560 L 1160 1100 Z" fill={dawn(0.12)} />
            {/* wax puddle where he stood */}
            <ellipse cx={880} cy={1640} rx={260} ry={40} fill="#B89E66" opacity={0.8} />
            <ellipse cx={880} cy={1632} rx={180} ry={22} fill="#E6D3A0" opacity={0.7} />
            <Person x={300} y={1560} scale={1.25} flip hair="bald" glasses beard hairColor="#BFB6A8" top="#3A2A1C" bottom="#1F1A16" smile={smile} />
            <rect x={-600} y={1340} width={760} height={40} fill="#4A3424" filter="url(#rim)" />
            <rect x={-600} y={1380} width={760} height={600} fill="#2A1C12" />
          </ShopRoom>
        </Stage>
      </CameraRig>
      <TimelineHeader time="06:12" place="DAWN · HE IS GONE" at={6} y={1720} />
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 a new candle on the shelf, with your face */
export const NewestTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ring = tw(f, [hl - 6, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.7, x: 545, y: 1030 }, { f: dur, s: 1.8, x: 545, y: 1030 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#140E0A" />
          <rect x={-600} y={-300} width={2300} height={2600} fill={dawn(0.08)} />
          <CandleShelves x0={-600} x1={1650} y0={800} rows={3} spacing={150} you={[1, 7]} />
          <circle cx={525} cy={1000} r={150} fill="none" stroke={C.red} strokeWidth={6} opacity={ring} strokeDasharray="14 10" />
        </Stage>
      </CameraRig>
      {/* candle centre world (525, 990) at s1.7, cam (545,1030): (506, 892) */}
      <TopShade />
      <CalloutLabel at={hl + 2} x={560} y={1180} tx={500} ty={1010} label="NEWEST · NO. 4,813" sub="FACE: YOURS" accent />
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 its wick is still warm */
export const WarmTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const glow = tw(f, [hl - 10, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1150 }, { f: hl, s: 1.3, x: 540, y: 900 }, { f: dur, s: 1.36, x: 540, y: 880 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#120D0A" />
          <FaceCandle x={540} y={1560} scale={3.4} face="you" smoke={1} />
          <circle cx={540} cy={1560 - 216 * 3.4} r={70} fill="url(#haloRed)" opacity={glow} />
          <circle cx={540} cy={1560 - 216 * 3.4} r={10} fill={red(0.6 + 0.4 * glow)} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} pulse={flashAt(f, hl, 14) * 0.35} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 back at the wheel, every cage is open */
export const CagesTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ep = useEpisode();
  const ms = (ep.script as unknown as { monsters: { name: string; icon: string }[] }).monsters;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 540, y: 1100 }, { f: hl, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 0.96, x: 540, y: 1100 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#0B0B10" />
          <CageWheel x={540} y={1110} r={370} open={tw(f, [hl - 6, hl + 14], [0, 1])} spin={kf(f, [0, dur], [-8, 4])} empty={tw(f, [hl + 4, hl + 24], [0, 1])} icons={ms.map((m) => m.icon)} names={ms.map((m) => m.name)} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.45} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 every monster on it was once someone like you */
export const OnceTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ep = useEpisode();
  const ms = (ep.script as unknown as { monsters: { name: string; icon: string }[] }).monsters;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.96, x: 540, y: 1100 }, { f: hl, s: 1.04, x: 540, y: 1100 }, { f: dur, s: 1.08, x: 540, y: 1100 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#0B0B10" />
          <CageWheel x={540} y={1110} r={370} open={1} spin={kf(f, [0, dur], [4, 14])} human={tw(f, [10, hl], [0, 1])} icons={ms.map((m) => m.icon)} names={ms.map((m) => m.name)} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.35} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 and now the wheel is spinning for you */
export const EndTmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ep = useEpisode();
  const ms = (ep.script as unknown as { monsters: { name: string; icon: string }[] }).monsters;
  const extra = tw(f, [hl - 16, hl + 4], [0, 1]);
  // 11 slots from the first frame so the layout never jumps
  const spin = 14 + kf(f, [0, hl, dur], [0, 200, 540]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: hl, s: 0.94, x: 540, y: 1120 }, { f: dur, s: 0.9, x: 540, y: 1130 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#0B0B10" />
          <circle cx={540} cy={1110} r={600} fill="url(#haloRed)" opacity={0.35 * extra} />
          <CageWheel x={540} y={1110} r={370} open={1} human={1} spin={spin} extra={extra} icons={ms.map((m) => m.icon)} names={ms.map((m) => m.name)} />
          <path d="M 510 650 L 570 650 L 540 700 Z" fill={C.red} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} pulse={flashAt(f, hl, 14) * 0.4} />
      <EndTitle dur={dur} code="M-02" pre="THE TALLOW" word="MAN" status="ALL TEN · LOOSE" />
    </AbsoluteFill>
  );
};
