import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, bg, fg, moon, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { EndTitle } from "../components/EndTitle";
import { Rain, Viewer } from "../components/Cinema";
import { Car } from "../components/Nursery";
import { Flat } from "../components/Apartment";
import { ClearWindow, FloodTown, StageRain, Station, SunkBell, Water } from "../components/Flood";
import { RainDeacon, Umbrella } from "../components/characters/RainDeacon";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);
const WaterOver: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-600} y={y} width={2300} height={1400} fill="#0E1A22" opacity={0.88} />
    <path d={`M -600 ${y} L 1700 ${y}`} stroke={moon(0.4)} strokeWidth={3} />
  </g>
);

/** big black glove reaching in from the right; origin = palm */
const Glove: React.FC<{ x: number; y: number; scale?: number; rot?: number; smoke?: number }> = ({ x, y, scale = 1, rot = 0, smoke = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d="M 40 -40 L 900 -70 L 900 70 L 40 50 Z" fill="#121117" filter="url(#rimR)" />
      <ellipse cx={0} cy={0} rx={70} ry={58} fill="#08080B" filter="url(#rimR)" />
      {[-40, -14, 12, 38].map((dy, i) => (
        <path key={i} d={`M -40 ${dy} q -60 ${-10 + i * 4} -${120 + (i === 1 || i === 2 ? 30 : 0)} ${-30 + i * 6}`} stroke="#08080B" strokeWidth={22} strokeLinecap="round" fill="none" />
      ))}
      <path d="M 10 -50 q -40 -40 -90 -50" stroke="#08080B" strokeWidth={22} strokeLinecap="round" fill="none" />
      {smoke > 0 &&
        [0, 1, 2, 3, 4].map((i) => {
          const ph = (f * 0.03 + i * 0.2) % 1;
          return <ellipse key={i} cx={-40 + Math.sin(ph * 6 + i) * 30} cy={-60 - ph * 300} rx={30 + ph * 60} ry={20 + ph * 40} fill={fg(0.25 * smoke * (1 - ph))} filter="url(#blur4)" />;
        })}
      {smoke > 0 && <circle cx={-60} cy={-30} r={18} fill={red(0.85 * smoke)} filter="url(#blur4)" />}
    </g>
  );
};

/* ------------------------------------------------------------------ s03 your car breaks down in a flooded village */
export const VillageRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 560, y: 1350 }, { f: hl, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 0.97, x: 540, y: 1290 }]}>
        <Stage>
          <FloodTown wy={1560} />
          <Car x={620} y={1660} scale={1.1} lights={0.6} />
          <Wanderer x={300} y={1760} scale={1.0} breath={Math.sin(f * 0.15) * 3} rim="rimR" />
          <WaterOver y={1600} />
          <Water y={1600} rings={30} seed="v" tint="transparent" />
        </Stage>
      </CameraRig>
      <Rain n={120} />
      <TimelineHeader time="22:40" place="MARROWFEN · FLOODED" at={6} y={600} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 a tall deacon offers his umbrella */
export const DeaconRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const reach = tw(f, [hl - 24, hl], [0, 0.8]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1350 }, { f: hl, s: 0.94, x: 540, y: 1250 }, { f: dur, s: 0.92, x: 540, y: 1230 }]}>
        <Stage>
          <g filter="url(#blur4)">
            <FloodTown wy={1500} lit={0.5} />
          </g>
          <rect x={-600} y={-300} width={2300} height={2600} fill={bg(0.35)} />
          <RainDeacon x={700} y={1960} scale={1.05} reach={reach} eyes={tw(f, [10, 30], [0.2, 1])} />
          <Wanderer x={240} y={1940} scale={1.05} rim="rimR" />
          <WaterOver y={1830} />
        </Stage>
      </CameraRig>
      <Rain n={110} />
      <CalloutLabel at={hl + 2} x={60} y={1480} tx={330} ty={640} label="THE DEACON" sub="NO FACE · ALWAYS DRY" accent />
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: never step out from under it */
export const Rule1RdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ring = tw(f, [hl - 6, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.9, x: 540, y: 1250, r: 0 }, { f: dur, s: 1.05, x: 540, y: 1250, r: 8 }]}>
        <Stage>
          <Water y={-400} rings={60} seed="r1" />
          {/* dry circle under the canopy */}
          <circle cx={540} cy={1250} r={360} fill="#141A20" />
          {/* top-down: hat brim + your hood */}
          <circle cx={620} cy={1240} r={90} fill="#121117" filter="url(#rimR)" />
          <circle cx={620} cy={1240} r={40} fill="#1E1C24" />
          <circle cx={430} cy={1270} r={60} fill="#3A4A5A" filter="url(#rimR)" />
          <circle cx={540} cy={1250} r={400} fill="none" stroke={fg(0.08)} strokeWidth={6} />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M 540 1250 L ${540 + Math.cos((i * Math.PI) / 4) * 400} ${1250 + Math.sin((i * Math.PI) / 4) * 400}`} stroke={fg(0.06)} strokeWidth={4} />
          ))}
          <circle cx={540} cy={1250} r={380} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray={`${2388 * ring} 2400`} transform="rotate(-90 540 1250)" />
        </Stage>
      </CameraRig>
      <Rain n={60} opacity={0.6} />
      <RuleChip n="01" label="THE DEACON'S TERMS" at={4} y={460} />
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: never let the rain touch your face */
export const Rule2RdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const guard = tw(f, [hl - 6, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.1, x: 560, y: 1300 }, { f: dur, s: 1.14, x: 560, y: 1300 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#121820" />
          <StageRain x0={780} x1={1700} y0={500} y1={2300} n={70} seed="g" />
          <WandererFace x={460} y={1360} scale={1.8} wide={0.5} gaze={0.8} />
          {/* umbrella edge overhead */}
          <path d="M -600 560 Q 300 700 860 760 L 860 790 Q 300 730 -600 600 Z" fill="#0E0D12" filter="url(#rim)" />
          <path d={`M 840 ${780} L 840 ${780 + 1100 * guard}`} stroke={C.red} strokeWidth={6} strokeDasharray="18 12" />
        </Stage>
      </CameraRig>
      <RuleChip n="02" label="THE DEACON'S TERMS" at={4} y={460} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 walking through the drowned streets */
export const WalkRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const px = kf(f, [0, dur], [0, -360]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1250 }, { f: dur, s: 1.0, x: 560, y: 1260 }]}>
        <Stage>
          <g transform={`translate(${px} 0)`}>
            <FloodTown wy={1700} lit={0.7} />
          </g>
          <RainDeacon x={700} y={1960} scale={0.82} />
          <Wanderer x={460} y={1960} scale={0.95} phase={f * 0.15} stride={0.6} rim="rimR" />
          <WaterOver y={1760} />
          <Water y={1760} rings={30} seed="wk" tint="transparent" />
          <StageRain x0={-600} x1={1700} y0={-200} y1={1760} n={90} seed="wk" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 bells ring beneath the water */
export const BellsRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const swing = f >= hl - 6 ? Math.sin((f - hl + 6) * 0.14) * 22 * Math.exp(-(f - hl) / 80) : 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 900 }, { f: hl, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.05, x: 540, y: 1340 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={1000} fill="#121820" />
          <StageRain x0={-600} x1={1700} y0={-300} y1={700} n={60} seed="b" />
          <rect x={-600} y={700} width={2300} height={2000} fill="#0A1A20" />
          <rect x={-600} y={700} width={2300} height={2000} fill="url(#haloTeal)" opacity={0.4} />
          <path d="M -600 700 L 1700 700" stroke={moon(0.5)} strokeWidth={4} />
          <SunkBell x={540} y={1600} scale={0.9} swing={swing} />
          {f >= hl &&
            [0, 1, 2].map((i) => {
              const t = ((f - hl) / 40 + i / 3) % 1;
              return <circle key={i} cx={540} cy={1480} r={80 + t * 600} fill="none" stroke={moon(0.35 * (1 - t))} strokeWidth={4} />;
            })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 faces in the puddles */
export const FacesRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const eyes = tw(f, [hl - 6, hl + 4], [0, 1]);
  const faces = [
    { x: 300, y: 1050, s: 1.0 },
    { x: 760, y: 1250, s: 1.2 },
    { x: 420, y: 1560, s: 1.4 },
    { x: 860, y: 1700, s: 0.9 },
  ];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.12, x: 560, y: 1320 }]}>
        <Stage>
          <Water y={-400} rings={50} seed="fa" tint="#0C161C" />
          {faces.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`} filter="url(#blur4)" opacity={0.75}>
              <ellipse cx={0} cy={0} rx={80} ry={100} fill={moon(0.45)} />
              {[-30, 30].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={-10} rx={16} ry={16 * eyes + 2} fill={C.bg} />
                  {eyes > 0.5 && <circle cx={ex} cy={-10} r={4} fill={fg(0.9)} />}
                </g>
              ))}
              <ellipse cx={0} cy={50} rx={20} ry={10} fill={bg(0.6)} />
            </g>
          ))}
          {/* your boots at the edge */}
          <ellipse cx={200} cy={2080} rx={110} ry={60} fill="#1A1C22" filter="url(#rim)" />
          <ellipse cx={420} cy={2100} rx={110} ry={60} fill="#1A1C22" filter="url(#rim)" />
        </Stage>
      </CameraRig>
      <Rain n={50} opacity={0.5} />
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 the rain hisses on the umbrella */
export const HissRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1200 }, { f: dur, s: 1.08, x: 540, y: 1180 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#121820" />
          <StageRain n={80} seed="h" />
          <Umbrella x={540} y={520} r={760} open={1} under hiss={tw(f, [hl - 10, hl], [0, 1])} shaft={1400} />
          <Viewer x={480} y={1920} scale={1.7} turn={0.2} rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 holes burn through the fabric */
export const HolesRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.08, x: 540, y: 1180 }, { f: hl, s: 1.12, x: 540, y: 1100 }, { f: dur, s: 1.2, x: 540, y: 1080 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#121820" />
          <StageRain n={80} seed="h" />
          <Umbrella x={540} y={520} r={760} open={1} under hiss={1} holes={tw(f, [hl - 8, dur], [0, 1])} shaft={1400} />
          <Viewer x={480} y={1920} scale={1.7} turn={0.2} rim="rimR" />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="HOLES" steps={[0, 1, 3, 6, 9, 14].map((v, i) => ({ f: hl - 8 + i * 16, v }))} x={64} y={1700} at={hl - 8} danger={6} />
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 a single drop falls toward your cheek */
export const DropRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const dy = kf(f, [0, dur], [560, 1230]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1200 }, { f: hl, s: 1.15, x: 600, y: 1150 }, { f: dur, s: 1.25, x: 640, y: 1160 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#121820" />
          <path d="M -600 300 Q 540 520 1700 300 L 1700 -300 L -600 -300 Z" fill="#0E0D12" />
          <circle cx={700} cy={500} r={12} fill={moon(0.9)} />
          <WandererFace x={540} y={1360} scale={1.8} closed={tw(f, [hl - 20, hl], [0, 1])} wide={0.8} />
          <path d={`M 700 ${dy - 30} c -14 22 -16 40 0 44 c 16 -4 14 -22 0 -44 Z`} fill={moon(0.95)} />
          <path d={`M 700 ${dy - 30} L 700 ${dy - 120}`} stroke={moon(0.3)} strokeWidth={3} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 the deacon's hand catches it and smokes */
export const HandRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const snap = tw(f, [hl - 40, hl - 30], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.25, x: 640, y: 1160 }, { f: hl, s: 1.15, x: 620, y: 1180 }, { f: dur, s: 1.12, x: 600, y: 1200 }]} shakeAt={hl - 30} shakeAmount={8}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#121820" />
          <WandererFace x={540} y={1360} scale={1.8} closed={1 - tw(f, [hl, hl + 20], [0, 0.6])} wide={1} gaze={0.6} />
          {snap < 1 && <path d="M 700 1200 c -14 22 -16 40 0 44 c 16 -4 14 -22 0 -44 Z" fill={moon(0.95)} />}
          <Glove x={kf(snap, [0, 1], [1400, 760])} y={1220} scale={1.0} rot={-6} smoke={tw(f, [hl - 6, hl + 10], [0, 1])} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} pulse={flashAt(f, hl - 30, 10) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 he leaves you at the station */
export const StationRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 460, y: 1250 }, { f: dur, s: 1.04, x: 600, y: 1250 }]}>
        <Stage>
          <Station y={1560} />
          <StageRain x0={780} x1={1700} y0={-300} y1={1560} n={70} seed="st" />
          <Wanderer x={200} y={1560} scale={1.0} breath={Math.sin(f * 0.15) * 3} rim="rimR" />
          <RainDeacon x={kf(f, [0, dur], [900, 1180])} y={1560} scale={0.78} eyes={0.3} opacity={kf(f, [0, dur], [1, 0.6])} />
        </Stage>
      </CameraRig>
      <TimelineHeader time="23:58" place="MARROWFEN STATION" at={4} y={1720} />
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 home, dry and safe */
export const HomeRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1200 }, { f: dur, s: 1.06, x: 620, y: 1220 }]}>
        <Stage>
          <Flat lamp={1} night={0.4} />
          <Wanderer x={kf(f, [0, dur], [440, 520])} y={1520} scale={1.1} phase={f * 0.15} stride={kf(f, [0, hl, dur], [0.6, 0.4, 0])} rim="rimR" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="01:12" place="HOME · DRY" at={hl - 10} y={1720} />
      <Grade tone="warm" vignette={0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 dripping in your bedroom */
export const Drip2RdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const drops = [36, 57, hl];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.1, x: 540, y: 1250 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#0E1018" />
          {/* lying in bed: face on the pillow */}
          <rect x={-600} y={1500} width={2300} height={900} fill="#1A1828" />
          <ellipse cx={540} cy={1430} rx={420} ry={120} fill={fg(0.12)} />
          <g transform="rotate(-90 540 1300)">
            <WandererFace x={540} y={1300} scale={1.4} closed={1 - tw(f, [hl - 4, hl + 6], [0, 1])} wide={0.7} gaze={-0.6} />
          </g>
          <rect x={-600} y={1520} width={2300} height={900} fill="#2A2438" filter="url(#rim)" />
          {drops.map((d, i) =>
            f >= d ? (
              <ellipse key={i} cx={880 + i * 30} cy={1560} rx={(f - d) * 3} ry={(f - d) * 0.8} fill="none" stroke={moon(0.6 * Math.max(0, 1 - (f - d) / 30))} strokeWidth={3} />
            ) : null,
          )}
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 the ceiling is dry, but it's raining on your bed */
export const CeilingRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rain = tw(f, [hl - 10, hl + 4], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 600, y: 1100 }, { f: hl, s: 1.0, x: 700, y: 1250 }, { f: dur, s: 1.05, x: 720, y: 1260 }]}>
        <Stage>
          <Flat lamp={0.15} night={1} />
          <StageRain x0={650} x1={1150} y0={420} y1={1460} n={60} seed="bed" opacity={rain} slant={0} />
          {rain > 0 && <ellipse cx={880} cy={1470} rx={260 * rain} ry={20} fill={moon(0.25)} />}
        </Stage>
      </CameraRig>
      <CalloutLabel at={18} x={80} y={560} tx={420} ty={500} label="CEILING" sub="BONE DRY" />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 outside, the sky is perfectly clear */
export const WindowRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1200 }, { f: dur, s: 1.1, x: 560, y: 1150 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#141A22" />
          <ClearWindow x={240} y={700} />
          <rect x={160} y={1460} width={720} height={40} fill="#2A2430" filter="url(#rim)" />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="RAIN TONIGHT · %" steps={[{ f: 0, v: 0 }]} x={64} y={1700} at={hl - 14} />
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 a black umbrella in the corner */
export const CornerRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pud = tw(f, [0, dur], [0.3, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 560, y: 1280 }, { f: dur, s: 1.18, x: 560, y: 1290 }]}>
        <Stage>
          {/* room corner */}
          <path d="M -600 -300 L 540 100 L 540 1600 L -600 2000 Z" fill="#161822" />
          <path d="M 1700 -300 L 540 100 L 540 1600 L 1700 2000 Z" fill="#1C1E2A" />
          <path d="M -600 2000 L 540 1600 L 1700 2000 L 1700 2600 L -600 2600 Z" fill="#100E14" />
          <ellipse cx={560} cy={1700} rx={260 * pud} ry={50 * pud} fill={moon(0.18)} />
          <Umbrella x={560} y={1680} r={340} open={0} tilt={172} shaft={560} />
          {[0, 1].map((i) => {
            const ph = (f * 0.03 + i * 0.5) % 1;
            return <ellipse key={i} cx={560} cy={1690} rx={20 + ph * 140} ry={5 + ph * 26} fill="none" stroke={moon(0.4 * (1 - ph))} strokeWidth={2} />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 it opens by itself */
export const OpenRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = tw(f, [hl - 4, hl + 3], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 560, y: 1300 }, { f: hl, s: 0.95, x: 560, y: 1200 }, { f: dur, s: 0.92, x: 560, y: 1180 }]} shakeAt={hl} shakeAmount={14}>
        <Stage>
          <path d="M -600 -300 L 540 100 L 540 1600 L -600 2000 Z" fill="#161822" />
          <path d="M 1700 -300 L 540 100 L 540 1600 L 1700 2000 Z" fill="#1C1E2A" />
          <path d="M -600 2000 L 540 1600 L 1700 2000 L 1700 2600 L -600 2600 Z" fill="#100E14" />
          <ellipse cx={560} cy={1700} rx={260} ry={50} fill={moon(0.18)} />
          <Umbrella x={560} y={kf(open, [0, 1], [1680, 760])} r={420} open={open} tilt={kf(open, [0, 1], [172, 0])} shaft={kf(open, [0, 1], [560, 900])} />
        </Stage>
      </CameraRig>
      {f >= hl && <AbsoluteFill style={{ background: red(0.35 * flashAt(f, hl, 6)) }} />}
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 somebody is standing underneath it */
export const EndRdScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const appear = tw(f, [hl - 30, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.92, x: 560, y: 1180 }, { f: hl, s: 0.85, x: 560, y: 1150 }, { f: dur, s: 0.9, x: 560, y: 1150 }]}>
        <Stage>
          <path d="M -600 -300 L 540 100 L 540 1600 L -600 2000 Z" fill="#161822" />
          <path d="M 1700 -300 L 540 100 L 540 1600 L 1700 2000 Z" fill="#1C1E2A" />
          <path d="M -600 2000 L 540 1600 L 1700 2000 L 1700 2600 L -600 2600 Z" fill="#100E14" />
          <ellipse cx={560} cy={1700} rx={340} ry={60} fill={moon(0.2)} />
          <StageRain x0={-600} x1={1700} y0={-300} y1={1800} n={110} seed="end" opacity={0.7} />
          <RainDeacon x={600} y={1760} scale={1.0} opacity={appear} eyes={appear} />
          {appear < 0.05 && <Umbrella x={560} y={760} r={420} open={1} shaft={900} />}
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} />
      <EndTitle dur={dur} code="M-10" pre="THE RAIN" word="DEACON" />
    </AbsoluteFill>
  );
};
