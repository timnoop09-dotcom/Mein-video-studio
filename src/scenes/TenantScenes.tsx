import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, dawn, fg, moon, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { EndTitle } from "../components/EndTitle";
import { Rain, Viewer } from "../components/Cinema";
import { Note } from "../components/Farm";
import { Flat, Hallway, Mirror, OpenHand, ShopWindow, Street, Suitcase, SwitchPlate, Tenement } from "../components/Apartment";
import { PaleTenant } from "../components/characters/PaleTenant";
import { Person } from "../components/characters/Person";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { VoicePanel } from "./MothwifeScenes";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);
const RULES = ["HOUSE RULES · 5B", "1. SAY GOODNIGHT", "OUT LOUD BEFORE", "THE LIGHTS GO OFF.", "2. IF ANYTHING", "SAYS IT BACK,", "KEEP THEM OFF."];

/** Close-up of a single tenement window (brick wall), children drawn inside the glass (clip). */
const BigWindow: React.FC<{ glow?: number; children?: React.ReactNode }> = ({ glow = 1, children }) => (
  <g>
    <rect x={-600} y={0} width={2300} height={2100} fill="#2A1A1E" />
    {Array.from({ length: 70 }).map((_, i) => (
      <path key={i} d={`M -600 ${i * 30} L 1700 ${i * 30}`} stroke={bg(0.35)} strokeWidth={3} />
    ))}
    {Array.from({ length: 70 }).map((_, i) =>
      Array.from({ length: 12 }).map((__, j) => <path key={`${i}-${j}`} d={`M ${-600 + j * 200 + (i % 2) * 100} ${i * 30} l 0 30`} stroke={bg(0.3)} strokeWidth={3} />),
    )}
    <defs>
      <clipPath id="ptWin">
        <rect x={240} y={700} width={600} height={820} />
      </clipPath>
    </defs>
    <rect x={220} y={680} width={640} height={860} fill="#1A1014" stroke={fg(0.35)} strokeWidth={14} />
    <g clipPath="url(#ptWin)">
      <rect x={240} y={700} width={600} height={820} fill={moon(0.2 + 0.35 * glow)} />
      <rect x={240} y={700} width={600} height={820} fill="url(#haloCold)" opacity={glow} />
      {children}
      <path d="M 260 1000 L 520 700 L 620 700 L 260 1160 Z" fill={fg(0.06)} />
    </g>
    <path d="M 540 700 L 540 1520" stroke={fg(0.35)} strokeWidth={14} />
    <rect x={200} y={1530} width={680} height={36} fill={fg(0.25)} />
  </g>
);

/* ------------------------------------------------------------------ s03 a tiny flat for almost nothing */
export const CityPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 380, y: 1100 }, { f: hl - 20, s: 1.0, x: 560, y: 1200 }, { f: dur, s: 0.97, x: 560, y: 1210 }]}>
        <Stage>
          <rect x={-600} y={-200} width={2400} height={2400} fill="url(#skyNeon)" />
          <rect x={-560} y={700} width={300} height={1000} fill={C.bg} stroke={fg(0.12)} strokeWidth={3} />
          <rect x={1300} y={760} width={360} height={1000} fill={C.bg} stroke={fg(0.12)} strokeWidth={3} />
          <Tenement x={640} y={1640} scale={0.8} />
          <Street y={1640} />
          <Wanderer x={kf(f, [0, dur], [110, 290])} y={1780} scale={0.62} phase={f * 0.22} stride={1} rim="rimR" />
          <Suitcase x={kf(f, [0, dur], [110, 290]) + 60} y={1790} scale={0.42} />
        </Stage>
      </CameraRig>
      <Rain n={90} />
      <TimelineHeader time="21:30" place="NO. 55 · HARBOR STREET" at={6} y={1730} />
      <CalloutLabel at={hl - 4} x={90} y={640} tx={560} ty={950} label="FLAT 5B · $90 / MONTH" sub="“NO QUESTIONS ASKED”" accent />
      <Grade vignette={0.78} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the landlord hands you the keys */
export const LandlordPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const reach = tw(f, [hl - 24, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 520, y: 1260 }, { f: dur, s: 1.16, x: 560, y: 1250 }]}>
        <Stage>
          <Hallway lamp={0.9} />
          <Wanderer x={230} y={1720} scale={1.45} breath={Math.sin(f * 0.12) * 3} rim="rimR" />
          <Person x={760} y={1720} scale={1.62} hair="bald" hairColor="#5A4636" top="#E2DDCF" bottom="#2B2B33" heavy={1} hold="keys" reach={reach} eyesClosed />
          {/* cigarette smoke curling up */}
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M 690 ${1060 - i * 10} q ${14 + i * 6} -${40 + ((f + i * 20) % 60)} 0 -${90 + ((f + i * 20) % 60)}`} stroke={fg(0.18)} strokeWidth={6} fill="none" />
          ))}
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 6} x={70} y={690} tx={470} ty={1250} label="HE NEVER LOOKS UP" sub="KEYS · 5B" accent />
      <Grade tone="warm" vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: say goodnight */
export const Rule1PtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const write = tw(f, [6, hl + 10], [0, 4 / 7]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.1, x: 540, y: 1220 }, { f: dur, s: 1.15, x: 540, y: 1200 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#2C2018" />
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={`M ${-600 + i * 240} 0 L ${-600 + i * 240} 2100`} stroke={bg(0.5)} strokeWidth={8} />
          ))}
          <ellipse cx={540} cy={1300} rx={700} ry={600} fill="url(#halo)" opacity={0.45} />
          <Note x={540} y={1330} scale={1.0} rot={2} write={write} lines={RULES} mark={f >= hl - 2 ? 1 : -1} />
          {[-1, 1].map((s) => (
            <rect key={s} x={540 + s * 300 - 60} y={880} width={120} height={40} fill={fg(0.4)} transform={`rotate(${s * 20} ${540 + s * 300} 900)`} />
          ))}
        </Stage>
      </CameraRig>
      <RuleChip n="01" label="TAPED INSIDE THE DOOR" at={4} y={460} />
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: keep the lights off */
export const Rule2PtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bar = tw(f, [hl - 2, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 520, y: 1250 }, { f: hl, s: 1.08, x: 640, y: 1250 }, { f: dur, s: 1.14, x: 680, y: 1250 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#1C2522" />
          <Note x={300} y={1260} scale={0.62} rot={-3} lines={RULES} mark={tw(f, [20, 40], [0, 1]) > 0.5 ? 6 : -1} />
          <SwitchPlate x={800} y={1250} scale={1.1} />
          <g opacity={bar}>
            <rect x={800 - 260 * bar} y={1210} width={520 * bar} height={80} rx={10} fill={C.red} transform="rotate(-14 800 1250)" />
            <text x={800} y={1268} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} letterSpacing={6} fill={C.fg} transform="rotate(-14 800 1250)">
              KEEP OFF
            </text>
          </g>
        </Stage>
      </CameraRig>
      <RuleChip n="02" label="TAPED INSIDE THE DOOR" at={4} y={460} />
      <Grade vignette={0.85} pulse={flashAt(f, hl, 8) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 one tall mirror */
export const RoomPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.12) * 3;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 560, y: 1250 }, { f: hl, s: 1.08, x: 480, y: 1260 }, { f: dur, s: 1.2, x: 460, y: 1250 }]}>
        <Stage>
          <Flat lamp={0.9} />
          <Mirror x={520} y={1610} id="room">
            <rect x={-170} y={-760} width={340} height={740} fill="#1C2522" />
            <Wanderer x={-30} y={-10} scale={1.15} flip breath={b} rim="rimR" />
          </Mirror>
          <Wanderer x={150} y={1650} scale={1.35} breath={b} rim="rimR" />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl} x={600} y={640} tx={620} ty={1000} label="ANTIQUE MIRROR" sub="CAME WITH THE FLAT" accent />
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 you say goodnight */
export const GoodnightPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lamp = 1 - tw(f, [dur - 12, dur - 9], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 480, y: 1260 }, { f: dur, s: 1.15, x: 380, y: 1240 }]}>
        <Stage>
          <Flat lamp={lamp * 0.9} night={1 - lamp}>
            <Mirror x={700} y={1610} scale={0.85} id="gn">
              <rect x={-170} y={-760} width={340} height={740} fill="#1C2522" />
            </Mirror>
          </Flat>
          <Wanderer x={420} y={1650} scale={1.3} flip breath={Math.sin(f * 0.12) * 3} rim="rimR" />
          {lamp < 1 && <rect x={-600} y={0} width={2300} height={2100} fill={bg(0.7 * (1 - lamp))} />}
        </Stage>
      </CameraRig>
      <VoicePanel y={600} label="YOU: “GOODNIGHT.”" color={C.fg} appear={tw(f, [hl - 16, hl - 4], [0, 1])} />
      <TimelineHeader time="00:00" place="FLAT 5B" at={3} y={1730} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 something says it back */
export const BackPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const eyes = tw(f, [hl, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.15, x: 640, y: 1200 }, { f: dur, s: 1.35, x: 700, y: 1150 }]}>
        <Stage>
          <Flat lamp={0} night={1}>
            <Mirror x={700} y={1610} scale={0.85} id="bk">
              <rect x={-170} y={-760} width={340} height={740} fill={bg(0.9)} />
              <g opacity={eyes}>
                <circle cx={-26} cy={-470} r={10} fill={fg(0.9)} />
                <circle cx={26} cy={-470} r={10} fill={fg(0.9)} />
                <circle cx={0} cy={-470} r={70} fill="url(#haloCold)" />
              </g>
            </Mirror>
          </Flat>
          <rect x={-600} y={0} width={2300} height={2100} fill={bg(0.55)} />
          <Wanderer x={300} y={1650} scale={1.3} breath={Math.sin(f * 0.25) * 4} rim="rimR" />
        </Stage>
      </CameraRig>
      <VoicePanel y={600} label="???: “GOODNIGHT.”" color={C.moon} appear={tw(f, [hl - 12, hl], [0, 1])} />
      <Grade vignette={0.92} pulse={flashAt(f, hl + 9, 10) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 the reflection is a second too late */
export const SlowPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pose = (t: number) => ({ x: kf(t, [10, 40, 70, 100], [0, 60, 60, 10]), look: kf(t, [20, 50, 80], [0, -1, 0]) });
  const real = pose(f);
  const ref = (lag: number) => pose(f - lag);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 520, y: 1220 }, { f: hl, s: 1.22, x: 540, y: 1180 }, { f: dur, s: 1.28, x: 540, y: 1170 }]}>
        <Stage>
          <Flat lamp={0} night={1} />
          <rect x={-600} y={0} width={2300} height={2100} fill={bg(0.4)} />
          <Mirror x={600} y={1610} id="slow">
            <rect x={-170} y={-760} width={340} height={740} fill="#141A1E" />
            {[60, 45].map((lag, i) => (
              <g key={lag} opacity={0.18 + i * 0.12}>
                <Wanderer x={-40 - ref(lag).x} y={-10} scale={1.15} flip look={ref(lag).look} rim="rimR" />
              </g>
            ))}
            <Wanderer x={-40 - ref(30).x} y={-10} scale={1.15} flip look={ref(30).look} rim="rimR" />
          </Mirror>
          <Wanderer x={200 + real.x} y={1650} scale={1.35} look={real.look} rim="rimR" />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl - 2} x={600} y={640} tx={620} ty={1000} label="REFLECTION LAG" sub="+1.0 SECOND" accent />
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 something sits on your bed */
export const BedPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const dip = tw(f, [hl - 10, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.25, x: 860, y: 1360 }, { f: hl, s: 1.4, x: 820, y: 1400 }, { f: dur, s: 1.5, x: 800, y: 1410 }]} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <Flat lamp={0} night={1} bedDip={dip}>
            {/* you, under the blanket, eyes open */}
            <path d="M 760 1440 C 820 1380 1000 1380 1060 1430 L 1060 1470 L 760 1470 Z" fill={moon(0.3)} />
            <ellipse cx={1030} cy={1398} rx={42} ry={36} fill="#D6B49A" />
            <path d="M 990 1390 C 990 1350 1070 1350 1072 1392 L 1072 1376 C 1060 1340 994 1340 988 1380 Z" fill="#1E3A4C" />
            <circle cx={1018} cy={1396} r={5} fill={C.bg} />
            <circle cx={1040} cy={1396} r={5} fill={C.bg} />
          </Flat>
          <rect x={-600} y={0} width={2300} height={2100} fill={bg(0.35)} />
          {/* faint pale outline where it sits */}
          <g opacity={0.25 * dip}>
            <PaleTenant x={720} y={1470} scale={0.6} mode="shadow" eyes={1} />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.92} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 cold breath on your neck */
export const NeckPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const frost = tw(f, [0, dur], [0, 1]);
  const hand = tw(f, [hl - 20, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1280 }, { f: hl, s: 1.12, x: 520, y: 1300 }, { f: dur, s: 1.2, x: 500, y: 1300 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#10161A" />
          <ellipse cx={600} cy={1200} rx={600} ry={600} fill="url(#haloCold)" opacity={0.5} />
          {/* pale hand rising behind the shoulder */}
          <g transform={`translate(${kf(hand, [0, 1], [-120, 140])} ${kf(hand, [0, 1], [1900, 1560])}) rotate(-30)`}>
            <rect x={-30} y={0} width={60} height={400} fill="#E9EEF4" />
            {[-20, -7, 7, 20].map((dx, i) => (
              <path key={i} d={`M ${dx} 0 q ${dx * 0.4} -60 ${dx * 0.8} -${110 + (i === 1 || i === 2 ? 20 : 0)}`} stroke="#E9EEF4" strokeWidth={11} fill="none" strokeLinecap="round" />
            ))}
          </g>
          <WandererFace x={600} y={1260} scale={1.9} wide={1} gaze={-0.6} breath={Math.sin(f * 0.5) * 4} sweat={tw(f, [hl, dur], [0, 1])} />
          {/* breath puffs drifting past the neck */}
          {Array.from({ length: 5 }).map((_, i) => {
            const t = ((f + i * 14) % 70) / 70;
            return <circle key={i} cx={250 + t * 160} cy={1560 - t * 120} r={30 + t * 60} fill={fg(0.12 * (1 - t))} filter="url(#blur12)" />;
          })}
        </Stage>
      </CameraRig>
      {/* frost creeping in from the edges */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const side = i % 2 ? 0 : 1080;
          const y0 = 500 + random(`fy${i}`) * 1400;
          const len = (120 + random(`fl${i}`) * 220) * frost;
          const dir = side ? -1 : 1;
          return (
            <g key={i} stroke={fg(0.55)} strokeWidth={3} fill="none">
              <path d={`M ${side} ${y0} l ${dir * len} ${(random(`fa${i}`) - 0.5) * len * 0.6}`} />
              <path d={`M ${side + dir * len * 0.5} ${y0} l ${dir * len * 0.3} ${-len * 0.25} M ${side + dir * len * 0.5} ${y0} l ${dir * len * 0.3} ${len * 0.25}`} />
            </g>
          );
        })}
      </svg>
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 your fingers find the switch */
export const SwitchPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const x = kf(f, [0, hl], [80, 470]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 640, y: 1220 }, { f: dur, s: 1.18, x: 660, y: 1210 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#121A18" />
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M ${-600 + i * 180} 0 L ${-600 + i * 180} 2100`} stroke={bg(0.4)} strokeWidth={30} />
          ))}
          <ellipse cx={700} cy={1200} rx={520} ry={500} fill="url(#haloCold)" opacity={0.35} />
          <SwitchPlate x={760} y={1150} scale={1.25} />
          <OpenHand x={x} y={1260} scale={1.05} rot={-12} shake={4} curl={0.2} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 you don't flip it */
export const DontPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const back = tw(f, [hl - 4, hl + 26], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.18, x: 660, y: 1210 }, { f: dur, s: 1.05, x: 580, y: 1240 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#121A18" />
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M ${-600 + i * 180} 0 L ${-600 + i * 180} 2100`} stroke={bg(0.4)} strokeWidth={30} />
          ))}
          <SwitchPlate x={760} y={1150} scale={1.25} />
          <OpenHand x={kf(back, [0, 1], [480, 120])} y={1260 + back * 80} scale={1.05} rot={-12 + back * 14} shake={2} curl={back} />
        </Stage>
      </CameraRig>
      <RuleChip n="02" label="KEPT · LIGHTS STAY OFF" at={hl + 8} y={1730} />
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 "we look so alike now" */
export const AlikePtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lean = tw(f, [0, hl], [0, 1]);
  const morph = tw(f, [hl - 4, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 560, y: 1230 }, { f: dur, s: 1.14, x: 580, y: 1220 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#0E1214" />
          <Mirror x={540} y={1900} scale={1.55} id="alike">
            <rect x={-170} y={-760} width={340} height={740} fill="#141A1E" />
            <WandererFace x={-62} y={-400} scale={0.55} wide={0.9} gaze={0.8} />
            <g opacity={1 - morph}>
              <PaleTenant x={kf(lean, [0, 1], [190, 82])} y={-404 + 820 * 0.62} scale={0.62} face="blank" eyes={1} tilt={-8} />
            </g>
            <g opacity={morph}>
              <PaleTenant x={82} y={-404 + 820 * 0.62} scale={0.62} face="you" eyes={1} tilt={-8} smile={1} />
            </g>
          </Mirror>
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} pulse={morph * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 morning: the flat is empty */
export const MorningPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 600, y: 1260 }, { f: dur, s: 0.98, x: 540, y: 1260 }]}>
        <Stage>
          <Flat lamp={0} day={1}>
            <Mirror x={420} y={1610} scale={0.9} id="morn">
              <rect x={-170} y={-760} width={340} height={740} fill="#2A2A26" />
              <rect x={-170} y={-760} width={340} height={740} fill={dawn(0.12)} />
            </Mirror>
          </Flat>
          <path d="M 700 560 L 1000 560 L 760 1900 L 160 1900 Z" fill={dawn(0.14)} />
          {Array.from({ length: 22 }).map((_, i) => (
            <circle key={i} cx={300 + random(`md${i}`) * 600 + Math.sin(f * 0.03 + i) * 20} cy={800 + ((random(`my${i}`) * 900 + f * 0.8) % 900)} r={3} fill={fg(0.45)} />
          ))}
        </Stage>
      </CameraRig>
      <TimelineHeader time="07:05" place="FLAT 5B · MORNING" at={hl - 10} y={600} />
      <Grade tone="warm" vignette={0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 you leave for good */
export const LeavePtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const x = kf(f, [0, dur], [980, 160]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 760, y: 1250 }, { f: dur, s: 1.05, x: 380, y: 1250 }]} shakeAt={hl + 6} shakeAmount={8}>
        <Stage>
          <Hallway lamp={0.7} open5b={0.25} />
          <Wanderer x={x} y={1720} scale={1.3} phase={f * 0.32} stride={1} run={0.5} flip rim="rimR" />
          <Suitcase x={x - 70} y={1700} scale={0.75} />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 you look up at 5B */
export const UpPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const glow = tw(f, [hl - 6, hl + 10], [0.3, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1350 }, { f: hl, s: 1.05, x: 500, y: 1150 }, { f: dur, s: 1.2, x: 460, y: 1000 }]}>
        <Stage>
          <rect x={-600} y={-200} width={2400} height={2400} fill="url(#skyNeon)" />
          <Tenement x={540} y={1900} scale={1.05} lit5b={glow} />
          <ellipse cx={540 - 90 * 1.05} cy={1900 - 1015 * 1.05} rx={200} ry={200} fill="url(#haloCold)" opacity={glow} />
          <Viewer x={560} y={1850} scale={1.4} rim="rimR" />
          <Suitcase x={820} y={1910} scale={0.7} />
        </Stage>
      </CameraRig>
      <Rain n={70} opacity={0.7} />
      <CalloutLabel at={hl + 4} x={600} y={1500} tx={445} ty={820} label="WINDOW 5B" sub="THE LIGHT IS ON" accent />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 someone waves goodbye */
export const WavePtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const appear = tw(f, [hl - 30, hl - 6], [0, 1]);
  const wave = tw(f, [hl - 4, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.8, x: 540, y: 1100 }, { f: hl - 10, s: 1.0, x: 540, y: 1110 }, { f: dur, s: 1.12, x: 540, y: 1080 }]}>
        <Stage>
          <BigWindow glow={0.4 + 0.6 * appear}>
            <g opacity={appear}>
              <PaleTenant x={520} y={1950} scale={1.15} wave={wave} eyes={1} face="you" smile={0.8} />
            </g>
          </BigWindow>
        </Stage>
      </CameraRig>
      <Rain n={60} opacity={0.6} />
      <Grade vignette={0.85} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 it's wearing your face */
export const FacePtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ring = tw(f, [hl - 2, hl + 10], [0, 1]);
  const S = 3.6;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1220 }, { f: hl, s: 1.06, x: 540, y: 1200 }, { f: dur, s: 1.1, x: 540, y: 1190 }]} shakeAt={hl} shakeAmount={7}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#10141A" />
          <circle cx={540} cy={1180} r={560} fill="url(#haloCold)" />
          <PaleTenant x={540} y={1180 + 820 * S} scale={S} face="you" eyes={1} smile={1} />
          <circle cx={540} cy={1180} r={340} fill="none" stroke={C.red} strokeWidth={12} strokeDasharray={`${2140 * ring} 2140`} transform="rotate(-90 540 1180)" />
        </Stage>
      </CameraRig>
      {/* inset: your real face */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [hl + 6, hl + 16], [0, 1])}>
          <rect x={64} y={1560} width={300} height={300} rx={14} fill={bg(0.9)} stroke={fg(0.4)} strokeWidth={3} />
          <WandererFace x={214} y={1720} scale={0.6} wide={0.9} />
          <text x={214} y={1600} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={4} fill={fg(0.8)}>YOU</text>
        </g>
      </svg>
      {f >= hl && <AbsoluteFill style={{ background: red(0.3 * flashAt(f, hl, 7)) }} />}
      <Grade vignette={0.88} pulse={flashAt(f, hl, 12) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 you have no reflection */
export const EndPtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const far = tw(f, [hl + 20, hl + 40], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1240 }, { f: hl, s: 1.06, x: 520, y: 1220 }, { f: dur, s: 1.12, x: 500, y: 1200 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#1A1218" />
          <ShopWindow x={110} y={640} w={700} h={1000} id="end">
            {/* the reflected street: lamps, a car, neon — but nobody standing here */}
            <rect x={110} y={640} width={700} height={1000} fill="url(#skyNeon)" opacity={0.6} />
            <Tenement x={360} y={1500} scale={0.45} />
            <rect x={110} y={1500} width={700} height={140} fill="#141418" />
            {[200, 560].map((lx) => (
              <g key={lx}>
                <rect x={lx} y={1100} width={10} height={400} fill={fg(0.25)} />
                <circle cx={lx + 5} cy={1100} r={60} fill="url(#halo)" />
              </g>
            ))}
            <g opacity={far}>
              <PaleTenant x={360 - 90 * 0.45} y={1500 - 940 * 0.45 + 30} scale={0.06} face="you" wave={1} />
            </g>
          </ShopWindow>
          <rect x={-600} y={1660} width={2300} height={500} fill="#141418" />
          <Wanderer x={900} y={1760} scale={1.05} flip breath={Math.sin(f * 0.12) * 3} rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.85} />
      <EndTitle dur={dur} code="M-05" pre="THE PALE" word="TENANT" />
    </AbsoluteFill>
  );
};
