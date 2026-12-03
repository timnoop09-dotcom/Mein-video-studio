import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, moon, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { EndTitle } from "../components/EndTitle";
import { Viewer } from "../components/Cinema";
import { ValleySky } from "../components/Village";
import { Car, IronFence, Lamp, MusicBox, Nursery, Phone, PhotoFrame, VictorianHouse } from "../components/Nursery";
import { StillChild } from "../components/characters/StillChild";
import { Person } from "../components/characters/Person";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);
const MOM = { hair: "bun" as const, hairColor: "#3A2418", top: "#5A3040", dress: true };
const DAD = { hair: "short" as const, hairColor: "#2A2018", top: "#2C3444", bottom: "#1E2028", glasses: true };
const YEARS = ["1923", "1941", "1958", "1966", "1979", "1987", "2003", "2019"];

/** red veins around the eyes for the staring close-ups */
const Veins: React.FC<{ x: number; y: number; scale: number; a: number }> = ({ x, y, scale, a }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={a}>
    {[-56, 56].map((cx) =>
      [0, 1, 2, 3].map((i) => (
        <path key={`${cx}${i}`} d={`M ${cx + (cx > 0 ? 30 : -30)} ${-6 + i * 4} l ${cx > 0 ? -12 : 12} ${-4 + i * 3} l ${cx > 0 ? -8 : 8} ${2}`} stroke={red(0.85)} strokeWidth={1.6} fill="none" />
      )),
    )}
  </g>
);

/* ------------------------------------------------------------------ s03 the old house at the end of the road */
export const HouseScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 600, y: 1220 }, { f: dur, s: 1.14, x: 640, y: 1200 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <circle cx={180} cy={620} r={60} fill={moon(0.8)} />
          <circle cx={180} cy={620} r={200} fill="url(#haloCold)" opacity={0.5} />
          <rect x={-600} y={1560} width={2300} height={800} fill="#121216" />
          <VictorianHouse x={640} y={1580} scale={1.0} lit={tw(f, [10, 30], [0, 1])} />
          <path d="M 520 1580 L 580 1580 L 760 2100 L 260 2100 Z" fill={fg(0.05)} />
          <IronFence x0={-300} x1={1500} y={1700} gap={[480, 640]} />
          <Wanderer x={kf(f, [0, dur], [300, 470])} y={1900} scale={0.9} phase={f * 0.2} stride={kf(f, [0, dur - 20, dur], [1, 1, 0])} rim="rimR" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="20:05" place="ASHGROVE LANE · DEAD END" at={6} y={1720} />
      <CalloutLabel at={hl - 4} x={90} y={560} tx={880} ty={760} label="THE HALE HOUSE" sub="BUILT 1919" accent />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the parents leave in a hurry */
export const ParentsScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const run = tw(f, [0, dur - 20], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 420, y: 1300 }, { f: dur, s: 1.04, x: 640, y: 1320 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <rect x={-600} y={1640} width={2300} height={800} fill="#121216" />
          <VictorianHouse x={160} y={1660} scale={1.15} lit={1} door={1} />
          {/* you in the doorway */}
          <Wanderer x={60} y={1650} scale={0.62} rim="rimR" />
          <Car x={900} y={1780} scale={0.95} lights={tw(f, [hl - 10, hl], [0, 1])} />
          <Person x={kf(run, [0, 1], [320, 760])} y={1780} scale={0.85} {...MOM} hold="keys" flip rim="rimR" />
          <Person x={kf(run, [0, 1], [430, 860])} y={1790} scale={0.92} {...DAD} flip rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: when the music box stops */
export const Rule1ScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.18, x: 520, y: 1420 }, { f: dur, s: 1.22, x: 520, y: 1430 }]}>
        <Stage>
          <Nursery lamp={0.8} />
          <Lamp x={960} y={1500} scale={1.0} on={0.8} />
          <g filter="url(#blur4)" opacity={0.85}>
            <StillChild x={800} y={1500} scale={1.0} pose={0} smile={0.4} />
          </g>
          {/* table */}
          <rect x={160} y={1560} width={720} height={36} fill="#3A2820" filter="url(#rim)" />
          <rect x={200} y={1596} width={30} height={300} fill="#2A1C16" />
          <rect x={810} y={1596} width={30} height={300} fill="#2A1C16" />
          <MusicBox x={430} y={1560} scale={1.2} open={0} />
          {/* pinned note */}
          <g transform="rotate(-4 700 1440)">
            <rect x={600} y={1380} width={220} height={150} fill="#E9E1CC" />
            <path d="M 620 1420 L 780 1420 M 620 1450 L 760 1450 M 620 1480 L 790 1480" stroke={bg(0.5)} strokeWidth={4} />
            <circle cx={710} cy={1392} r={7} fill={C.red} />
          </g>
        </Stage>
      </CameraRig>
      <RuleChip n="01" label="THE PARENTS' NOTE" at={4} y={460} />
      <Grade tone="warm" vignette={0.82} pulse={flashAt(f, hl, 10) * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: never look away */
export const Rule2ScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const line = tw(f, [hl - 6, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 520, y: 1220 }, { f: dur, s: 1.16, x: 520, y: 1220 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2400} fill="#1A1418" />
          <ellipse cx={420} cy={1200} rx={600} ry={600} fill="url(#halo)" opacity={0.3} />
          <WandererFace x={360} y={1220} scale={1.9} wide={0.9} gaze={1} />
          <g filter="url(#blur4)">
            <StillChild x={930} y={1560} scale={0.55} pose={0} smile={0.4} />
          </g>
          <path d={`M 470 1210 L ${470 + (920 - 470) * line} ${1210 + (1290 - 1210) * line}`} stroke={C.red} strokeWidth={5} strokeDasharray="18 10" />
        </Stage>
      </CameraRig>
      <RuleChip n="02" label="THE PARENTS' NOTE" at={4} y={460} />
      <Grade tone="warm" vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 the girl asks to play statues */
export const GirlScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 560, y: 1260 }, { f: dur, s: 1.16, x: 560, y: 1260 }]}>
        <Stage>
          <Nursery lamp={0.9} />
          <Lamp x={-60} y={1500} scale={1.0} on={0.9} />
          <StillChild x={600} y={1580} scale={1.3} smile={tw(f, [0, 30], [0.2, 0.7])} tilt={kf(f, [0, hl, dur], [0, 6, 8])} />
          <MusicBox x={260} y={1640} scale={0.8} open={0} />
          <Viewer x={120} y={1900} scale={1.6} rim="rimR" />
        </Stage>
      </CameraRig>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [hl - 8, hl + 2], [0, 1])}>
          <rect x={690} y={540} width={360} height={90} rx={45} fill={fg(0.92)} />
          <path d="M 730 628 L 700 662 L 770 628 Z" fill={fg(0.92)} />
          <text x={870} y={598} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.bg}>
            “PLAY <tspan fill={C.red}>STATUES</tspan>?”
          </text>
        </g>
      </svg>
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 you wind the key */
export const WindScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const turn = tw(f, [4, hl - 6], [0, 2.5]);
  const open = tw(f, [hl - 8, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 600, y: 1300 }, { f: hl, s: 1.08, x: 560, y: 1260 }, { f: dur, s: 1.12, x: 540, y: 1220 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2400} fill="#1E1618" />
          <ellipse cx={540} cy={1250} rx={700} ry={500} fill="url(#halo)" opacity={0.45} />
          <rect x={-600} y={1500} width={2300} height={900} fill="#3A2820" />
          <rect x={-600} y={1500} width={2300} height={8} fill={amber(0.25)} />
          <MusicBox x={460} y={1560} scale={2.4} open={open} spin={f >= hl ? (f - hl) * 0.12 : 0} notes={open} keyTurn={turn} />
          {/* your hand on the key */}
          <g transform={`translate(870 1416) rotate(${turn * 40})`} opacity={1 - tw(f, [hl, hl + 10], [0, 1])}>
            <ellipse cx={40} cy={0} rx={60} ry={40} fill="#C9A486" filter="url(#rim)" />
            <path d="M 0 -20 q -30 0 -36 20 M 0 6 q -30 6 -32 26" stroke="#C9A486" strokeWidth={16} strokeLinecap="round" fill="none" />
            <rect x={80} y={-40} width={240} height={80} fill="#3A4A5A" />
          </g>
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 she spins, laughing */
export const DanceScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const x = kf(f, [0, dur], [260, 760]);
  const spin = f * 0.035;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 420, y: 1280 }, { f: dur, s: 1.08, x: 660, y: 1280 }]}>
        <Stage>
          <Nursery lamp={0.9} />
          <Lamp x={-80} y={1500} scale={1.0} on={0.9} />
          {/* huge shadow on the wallpaper */}
          <g opacity={0.55}>
            <StillChild x={x + 160} y={1500} scale={2.1} spin={spin} pose={0.4} mode="shadow" smile={0.6} />
          </g>
          <StillChild x={x} y={1580} scale={1.15} spin={spin} pose={0.35 + 0.1 * Math.sin(f * 0.2)} smile={0.75} tilt={Math.sin(f * 0.15) * 8} />
          <MusicBox x={940} y={1680} scale={0.7} open={1} spin={f * 0.12} notes={1} />
          <Viewer x={980} y={1960} scale={1.4} rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 then the music stops */
export const StopScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const speed = kf(f, [0, hl - 6], [0.12, 0]);
  const spin = Array.from({ length: Math.min(f, hl) }).reduce<number>((a, _, i) => a + kf(i, [0, hl - 6], [0.12, 0]), 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.25, x: 540, y: 1180 }, { f: dur, s: 1.3, x: 540, y: 1170 }]} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2400} fill="#1E1618" />
          <ellipse cx={540} cy={1250} rx={700} ry={500} fill="url(#halo)" opacity={0.4 * (1 - 0.6 * tw(f, [hl, hl + 10], [0, 1]))} />
          <rect x={-600} y={1500} width={2300} height={900} fill="#3A2820" />
          <MusicBox x={540} y={1560} scale={2.4} open={1} spin={spin} notes={speed / 0.12} />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.85} pulse={flashAt(f, hl, 12) * 0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 she freezes mid-step */
export const FreezeScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 480, y: 1240 }, { f: hl, s: 1.1, x: 560, y: 1200 }, { f: dur, s: 1.14, x: 580, y: 1190 }]}>
        <Stage>
          <Nursery lamp={0.8} />
          <Lamp x={-60} y={1500} scale={1.0} on={0.8} />
          <StillChild x={600} y={1600} scale={1.3} pose={1} smile={0.7} breathe={false} tilt={6} />
          <path d="M 600 1640 m -200 0 a 200 30 0 1 0 400 0 a 200 30 0 1 0 -400 0" fill="none" stroke={red(0.6)} strokeWidth={4} strokeDasharray="14 10" opacity={tw(f, [hl - 6, hl + 6], [0, 1])} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="SECONDS STILL" steps={[0, 1, 2, 3].map((v) => ({ f: 4 + v * 30, v }))} x={64} y={1700} at={4} />
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 your eyes burn, you don't blink */
export const BlinkScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const burn = tw(f, [0, hl], [0.2, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 540, y: 1220 }, { f: hl, s: 1.55, x: 540, y: 1220 }, { f: dur, s: 1.6, x: 540, y: 1220 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2400} fill="#1A1418" />
          <ellipse cx={540} cy={1250} rx={600} ry={600} fill="url(#haloRed)" opacity={0.25 + 0.2 * burn} />
          <WandererFace x={540} y={1300} scale={1.8} wide={1} gaze={0} sweat={tw(f, [20, dur], [0, 1])} breath={Math.sin(f * 0.5) * 2} />
          <Veins x={540} y={1300 - 40 * 1.8 + 72} scale={1.8} a={burn} />
          {burn > 0.6 && <path d={`M 470 ${1290 + 20} q -6 ${30 * burn} 0 ${60 * burn}`} stroke={moon(0.7)} strokeWidth={6} fill="none" strokeLinecap="round" />}
        </Stage>
      </CameraRig>
      <AnimatedCounter label="SECONDS STILL" steps={[4, 5, 6, 7].map((v, i) => ({ f: i * 30, v }))} x={64} y={1700} at={0} danger={6} />
      <Grade vignette={0.9} pulse={burn * 0.2} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 every flicker, she's closer */
export const CloserScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const darks: [number, number][] = [[28, 34], [58, 64], [hl - 8, hl - 2]];
  const dark = darks.some(([a, b]) => f >= a && f < b);
  const stage = darks.filter(([a]) => f >= a).length;
  const pos = [
    { x: 760, y: 1520, s: 0.75 },
    { x: 680, y: 1600, s: 1.0 },
    { x: 600, y: 1720, s: 1.4 },
    { x: 560, y: 1980, s: 2.1 },
  ][stage];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.06, x: 540, y: 1280 }]}>
        <Stage>
          <Nursery lamp={dark ? 0 : 0.8} shelf={false} />
          <Lamp x={120} y={1500} scale={1.0} on={dark ? 0 : 0.8} />
          {!dark && <StillChild x={pos.x} y={pos.y} scale={pos.s} pose={1} smile={0.7 + 0.1 * stage} breathe={false} tilt={6 + stage * 4} eyes={stage >= 3 ? "black" : "doll"} />}
          {dark && <rect x={-600} y={0} width={2300} height={2400} fill={bg(0.92)} />}
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} pulse={flashAt(f, hl, 10) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 your phone buzzes */
export const PhoneScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lit = tw(f, [hl - 6, hl - 2], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.1, x: 540, y: 1340 }]}>
        <Stage>
          <Nursery lamp={0.7} shelf={false} window={false} />
          <g filter="url(#blur12)">
            <StillChild x={540} y={1980} scale={2.1} pose={1} smile={0.85} breathe={false} tilt={18} />
          </g>
          {/* table edge in the foreground */}
          <path d="M -600 1500 L 1700 1500 L 1700 2400 L -600 2400 Z" fill="#3A2820" opacity={0} />
          <rect x={-600} y={1620} width={2300} height={800} fill="#3A2820" filter="url(#rim)" />
          <g transform="translate(540 1820) rotate(-8)">
            <Phone x={0} y={0} scale={0.55} lit={lit} buzz={f >= hl - 4 && f < hl + 30 ? 1 : 0} />
          </g>
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 "we don't have a child" */
export const TextScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const reveal = tw(f, [hl - 34, hl - 20], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 540, y: 1180 }, { f: dur, s: 1.18, x: 540, y: 1160 }]} shakeAt={hl} shakeAmount={8}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2400} fill="#120E12" />
          <Phone x={540} y={1250} scale={1.35} lit={1} from="MRS. HALE" msg={reveal > 0 ? "We don't have\na child." : ""} reveal={reveal} />
        </Stage>
      </CameraRig>
      {f >= hl && <AbsoluteFill style={{ background: red(0.3 * flashAt(f, hl, 6)) }} />}
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 photos spanning a hundred years */
export const PhotosScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 200, y: 1250 }, { f: hl, s: 1.0, x: 640, y: 1250 }, { f: dur, s: 0.95, x: 760, y: 1250 }]}>
        <Stage>
          <Nursery lamp={0.75} shelf={false} window={false} floorY={1700} />
          {YEARS.map((yr, i) => (
            <PhotoFrame key={yr} x={-280 + i * 230 + (i % 2) * 10} y={i % 2 ? 1120 : 820} w={180} h={230} year={yr} tone={1 - i / 7} adults={2 + (i % 2)} seed={yr} girl={false} />
          ))}
        </Stage>
      </CameraRig>
      <TimelineHeader time="1923 – 2019" place="THE HALE FAMILY" at={hl - 14} y={1700} />
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 in every one, the same age */
export const SameScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const r = (at: number) => tw(f, [at, at + 12], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 540, y: 1240 }, { f: dur, s: 1.12, x: 540, y: 1240 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <Nursery lamp={0.75} shelf={false} window={false} floorY={2000} />
          <PhotoFrame x={90} y={640} w={400} h={500} year="1923" tone={1} seed="a" ring={r(15)} />
          <PhotoFrame x={590} y={700} w={400} h={500} year="1966" tone={0.55} seed="b" adults={3} ring={r(36)} />
          <PhotoFrame x={340} y={1300} w={400} h={500} year="2019" tone={0.05} seed="c" ring={r(hl - 6)} />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.84} pulse={flashAt(f, hl, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 you stare at the photos for one second */
export const LookScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 500, y: 1260 }, { f: dur, s: 1.1, x: 480, y: 1260 }]}>
        <Stage>
          <Nursery lamp={0.75} shelf={false} window={false} />
          {YEARS.slice(0, 3).map((yr, i) => (
            <PhotoFrame key={yr} x={-200 + i * 220} y={i % 2 ? 980 : 760} w={170} h={220} year={yr} tone={1 - i / 3} seed={yr} />
          ))}
          <Wanderer x={420} y={1720} scale={1.25} flip look={-1} breath={Math.sin(f * 0.2) * 3} rim="rimR" />
          <g filter="url(#blur12)" opacity={0.9}>
            <StillChild x={900} y={1580} scale={1.0} pose={1} smile={0.8} breathe={false} tilt={14} />
          </g>
        </Stage>
      </CameraRig>
      <AnimatedCounter label="LOOKED AWAY · SEC" steps={[{ f: 0, v: 0 }, { f: hl, v: 1 }]} x={64} y={1700} at={4} danger={1} />
      <Grade tone="warm" vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 the spot is empty */
export const GoneScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const out = tw(f, [hl - 6, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.15, x: 620, y: 1330 }, { f: dur, s: 1.2, x: 640, y: 1340 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <Nursery lamp={0.75} shelf={false} />
          <Lamp x={-60} y={1500} scale={1.0} on={0.75} />
          {/* the dashed outline where she stood */}
          <g opacity={out}>
            <ellipse cx={680} cy={1650} rx={150} ry={24} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="16 10" />
            <g fill="none" stroke={red(0.75)} strokeWidth={4} strokeDasharray="14 10">
              <circle cx={680} cy={1170} r={76} />
              <path d="M 622 1262 L 552 1504 L 808 1504 L 738 1262 Z M 660 1504 L 660 1648 M 702 1504 L 704 1648 M 622 1280 L 560 1110 M 738 1280 L 830 1160" />
            </g>
          </g>
          <MusicBox x={300} y={1680} scale={0.8} open={1} spin={0} notes={0} />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.85} pulse={flashAt(f, hl, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 breathing right behind you */
export const BehindScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const peek = tw(f, [10, hl], [0, 1]);
  const puff = ((f % 40) / 40);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 560, y: 1240 }, { f: dur, s: 1.16, x: 570, y: 1240 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2400} fill="#120E12" />
          <ellipse cx={420} cy={1200} rx={560} ry={560} fill="url(#halo)" opacity={0.18} />
          {/* the child behind your shoulder */}
          <g transform={`translate(${kf(peek, [0, 1], [1020, 900])} 0)`}>
            <StillChild x={0} y={1980} scale={1.2} eyes="black" smile={0.9} tilt={-20} breathe={false} rim="rimRed" />
          </g>
          <WandererFace x={430} y={1300} scale={1.7} wide={1} gaze={0.6} sweat={tw(f, [0, dur], [0, 1])} />
          {f > 20 && (
            <ellipse cx={720 - puff * 120} cy={1330 - puff * 60} rx={30 + puff * 60} ry={18 + puff * 30} fill={fg(0.18 * (1 - puff))} filter="url(#blur4)" />
          )}
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 the music box plays again */
export const EndScScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = tw(f, [hl - 16, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.1, x: 540, y: 1260 }, { f: dur, s: 1.18, x: 540, y: 1270 }]}>
        <Stage>
          <Nursery lamp={0.5} shelf={false} />
          <g opacity={0.6}>
            <StillChild x={760} y={1500} scale={2.2} pose={kf(f, [hl, hl + 40], [1, 0.4])} spin={f > hl ? (f - hl) * 0.02 : 0} mode="shadow" />
          </g>
          <MusicBox x={540} y={1640} scale={1.6} open={open} spin={f > hl ? (f - hl) * 0.12 : 0} notes={open} />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.86} />
      <EndTitle dur={dur} code="M-09" pre="THE STILL" word="CHILD" />
    </AbsoluteFill>
  );
};
