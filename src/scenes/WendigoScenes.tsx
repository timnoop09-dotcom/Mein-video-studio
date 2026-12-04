import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade, Moon } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { CalloutLabel } from "../components/CalloutLabel";
import { MapPin } from "../components/MapPin";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { Stars } from "../components/TokoSet";
import { Breath, Cabin, CabinDoor, CabinRoom, Pine, PineRow, SnowGround, Snowfall, VoiceRipple, WallClock, WinterSky } from "../components/WendigoSet";
import { Dad, DadBack, DadHead, Kid, KidBack, KidHead, Lantern, WD, Walker, Wendigo, WendigoSkull } from "../components/characters/Wendigo";
import { kf, tw } from "../lib/anim";
import { Dark, Flash, HORROR_RED, Shot, TitleCard, flashAt, seg } from "./TokolosheScenes";
import { SceneProps } from "./types";

const ice = (a: number) => `rgba(221,235,255,${a})`;

/* ------------------------------------------------------------------ shared bits */

/** night forest backdrop: sky, stars, moon, three rows of pines, snow ground from gy */
const NightForest: React.FC<{ gy?: number; moon?: boolean; gap?: [number, number]; fog?: number }> = ({ gy = 1400, moon = true, gap, fog = 0.5 }) => (
  <g>
    <WinterSky night={1} />
    <Stars n={90} h={900} seed="wf" />
    {moon && <Moon x={780} y={420} r={80} />}
    <PineRow y={gy - 140} h={520} n={18} col="#16243A" seed="fr1" snow={0.6} sway={0.3} />
    <Fog density={fog} y={gy - 300} height={260} />
    <PineRow y={gy - 60} h={720} n={12} col="#0C1828" seed="fr2" snow={0.8} sway={0.5} gap={gap} />
    <SnowGround y={gy} night={1} />
  </g>
);

/** close-up framing: warm log wall or cold window light behind a head + shoulders */
const CloseUp: React.FC<{ dur: number; warm?: boolean; shoulders: string; shouldersD: string; children: React.ReactNode; push?: number; flicker?: boolean }> = ({
  dur,
  warm = true,
  shoulders,
  shouldersD,
  children,
  push = 0.12,
  flicker = true,
}) => {
  const f = useCurrentFrame();
  const fl = flicker ? 0.75 + 0.25 * Math.sin(f * 0.45) * Math.sin(f * 0.17 + 1) : 1;
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, y: 960 }, { f: dur, s: 1 + push, y: 920 }]} drift={0.5}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill={warm ? "#3A2414" : "#101828"} />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={-600} y={-400 + i * 170} width={2300} height={150} rx={70} fill={warm ? (i % 2 ? "#4A2E1A" : "#40281A") : i % 2 ? "#16203A" : "#121A30"} />
          ))}
          <circle cx={warm ? 1100 : -40} cy={1000} r={760} fill={warm ? "url(#halo)" : "url(#haloCold)"} opacity={warm ? 0.75 * fl : 0.6} />
          <g transform="translate(540 1220)">
            <path d="M -400 420 C -400 180 -230 80 0 80 C 230 80 400 180 400 420 L 400 900 L -400 900 Z" fill={shoulders} />
            <path d="M 120 100 C 290 150 400 250 400 420 L 400 900 L 270 900 C 300 600 270 300 120 100 Z" fill={shouldersD} />
            {children}
          </g>
          <rect x={warm ? -600 : 760} y={-400} width={warm ? 900 : 1000} height={2800} fill="#000" opacity={0.28} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.8} tone={warm ? "warm" : "cold"} />
    </AbsoluteFill>
  );
};

/* ================================================================== 3  TITLE */

export const WdTitle: React.FC<SceneProps> = (p) => (
  <TitleCard {...p} title="WENDIGO" tagline="DON'T ANSWER" cell="ZELLE 66" figure={<Wendigo x={0} y={0} scale={0.44} eyes={1} rim="rimR" />} />
);

/* ================================================================== 4  AERIAL */

export const WdAerial: React.FC<SceneProps> = ({ dur }) => (
  <AbsoluteFill style={{ background: "#0A0E20" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 900 }, { f: dur, s: 1.45, x: 560, y: 1230 }]} drift={0.4}>
      <Stage>
        <WinterSky night={0} />
        <circle cx={760} cy={880} r={220} fill="#E89A78" opacity={0.3} filter="url(#blur30)" />
        <path d="M -400 960 L 100 760 L 380 900 L 700 700 L 1100 880 L 1500 760 L 1500 1000 L -400 1000 Z" fill="#3A3A5E" />
        <path d="M 100 760 L 160 800 L 120 810 Z M 700 700 L 760 750 L 700 745 Z" fill="#E6E6F2" />
        <Fog density={0.5} y={900} height={200} />
        <rect x={-1200} y={980} width={3500} height={1500} fill="#B8B8CC" />
        {Array.from({ length: 7 }).map((_, row) => (
          <PineRow key={row} y={1000 + row * row * 14 + row * 60} h={120 + row * 70} n={14 + (row % 2)} col={row < 3 ? "#2A3A44" : "#132620"} seed={"ae" + row} snow={0.9} sway={0.2} gap={row >= 3 && row <= 5 ? [430, 700] : undefined} />
        ))}
        <Cabin x={565} y={1300} w={230} lit={0.9} night={0} />
        <Snowfall n={70} seed="aes" size={0.8} o={0.6} />
      </Stage>
    </CameraRig>
    <MapPin at={20} x={300} y={600} label="CANADA" sub="NORTHERN FOREST · WINTER" />
    <Grade vignette={0.7} />
  </AbsoluteFill>
);

/* ================================================================== 5  THE TRIP */

export const WdFront: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const walk = kf(f, [0, dur], [0, 260]);
  return (
    <AbsoluteFill style={{ background: "#0A0E20" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 460, y: 1000 }, { f: hl, s: 1.08, x: 620, y: 1000 }, { f: dur, s: 1.16, x: 700, y: 980 }]} drift={0.5}>
        <Stage>
          <WinterSky night={0} />
          <circle cx={900} cy={760} r={260} fill="#E89A78" opacity={0.3} filter="url(#blur30)" />
          <PineRow y={1180} h={560} n={14} col="#2A3A50" seed="tf1" snow={0.8} />
          <Fog density={0.4} y={1050} height={200} />
          <SnowGround y={1240} night={0} />
          {/* trail of footprints */}
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse key={i} cx={-200 + i * 70 + walk * 0.4} cy={1500 + (i % 2) * 24} rx={20} ry={8} fill="#9A9AB4" />
          ))}
          <PineRow y={1320} h={760} n={5} col="#14241E" seed="tf2" snow={1} gap={[60, 1100]} />
          <Walker x={330 + walk} y={1560} scale={0.9} kind="kid" phase={1.6} />
          <Walker x={560 + walk} y={1580} scale={1.0} kind="dad" rifle />
          <Breath x={680 + walk} y={1010} dir={1} />
          <Breath x={460 + walk} y={1220} dir={1} o={0.7} />
          <ellipse cx={600 + walk} cy={1250} rx={300 * tw(f, [hl - 6, hl + 8], [0, 1])} ry={520} fill={WD.lantern} opacity={0.12} filter="url(#blur30)" />
          <Snowfall n={110} seed="tfs" wind={1.2} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.65} />
    </AbsoluteFill>
  );
};

/* ================================================================== 6  ONE RULE */

export const WdRule: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const raise = f >= hl - 8;
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.12, x: 600, y: 940 }, { f: dur, s: 1.2, x: 620, y: 920 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <CabinRoom fy={1560} fx={860} wx={null} fire={1} />
          <Dad x={600} y={1640} scale={1.15} hold={raise ? "finger" : "none"} mood="stern" look={-0.6} />
          <Kid x={190} y={1680} scale={1.0} mood="neutral" look={0.8} lookY={-0.6} />
        </Stage>
      </CameraRig>
      {f >= hl && <CalloutLabel at={hl} x={90} y={420} tx={740} ty={760} label="RULE #1" sub="THERE IS ONLY ONE" accent />}
      <Grade vignette={0.72} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 7  DON'T ANSWER */

export const WdTrees: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const eyes = tw(f, [hl - 4, hl + 6], [0, 1]) * (f > hl + 26 ? tw(f, [hl + 26, hl + 30], [1, 0]) : 1);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.18, x: 540, y: 860 }, { f: dur, s: 1.26, x: 540, y: 840 }]} drift={0.4}>
        <Stage>
          <CabinRoom fy={1700} fx={null} wx={null} />
          {/* big window */}
          <g transform="translate(540 820)">
            <svg x={-360} y={-460} width={720} height={860} viewBox="-360 -460 720 860" overflow="hidden">
              <rect x={-400} y={-500} width={800} height={950} fill="#0A1428" />
              <Stars n={30} h={300} seed="wt" />
              <Moon x={200} y={-320} r={50} />
              <PineRow y={300} x0={-420} x1={420} h={560} n={7} col="#0A1420" seed="wt1" snow={0.7} />
              <PineRow y={420} x0={-420} x1={420} h={720} n={5} col="#050A10" seed="wt2" snow={0.5} gap={[-90, 90]} />
              <rect x={-400} y={330} width={800} height={200} fill="#8C9AB4" />
              {eyes > 0 && (
                <g opacity={eyes}>
                  <circle cx={-14} cy={60} r={20} fill={WD.eye} opacity={0.3} filter="url(#blur12)" />
                  <circle cx={-14} cy={60} r={4} fill={WD.eye} />
                  <circle cx={14} cy={60} r={20} fill={WD.eye} opacity={0.3} filter="url(#blur12)" />
                  <circle cx={14} cy={60} r={4} fill={WD.eye} />
                </g>
              )}
              <Snowfall n={50} x0={-360} x1={360} y0={-460} y1={400} seed="wts" size={0.7} />
            </svg>
            <rect x={-360} y={-460} width={720} height={860} fill="none" stroke="#24160C" strokeWidth={34} />
            <path d="M 0 -460 L 0 400 M -360 -40 L 360 -40" stroke="#24160C" strokeWidth={20} />
            <path d="M -390 410 L 390 410" stroke="#5A3A22" strokeWidth={36} strokeLinecap="round" />
          </g>
          {/* father's pointing arm from below */}
          <g transform="translate(70 2250) scale(1.5) rotate(-22)">
            <Dad x={0} y={0} hold="point" mood="stern" look={1} rim="none" />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 8–9  CLOSE-UPS */

export const WdLaugh: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bounce = f > hl - 4 ? Math.sin((f - hl + 4) * 0.9) * 8 * Math.exp(-(f - hl) / 14) : 0;
  return (
    <CloseUp dur={dur} shoulders={WD.parka} shouldersD={WD.parkaD} push={0.08}>
      <path d="M -260 110 Q 0 190 260 110 Q 180 60 0 60 Q -180 60 -260 110 Z" fill={WD.fur} />
      <g transform={`translate(0 ${70 + bounce}) scale(3.2) rotate(${tw(f, [hl - 6, hl + 6], [0, 5])})`} filter="url(#rimR)">
        <KidHead mood={f >= hl - 6 ? "laugh" : "smile"} look={0.5} />
      </g>
    </CloseUp>
  );
};

export const WdDoesnt: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <CloseUp dur={dur} shoulders={WD.plaid} shouldersD={WD.plaidD} push={0.16}>
      <path d="M -120 80 L 0 160 L 120 80" stroke={WD.plaidD} strokeWidth={30} fill="none" />
      <g transform="translate(0 30) scale(3.0)" filter="url(#rim)">
        <DadHead mood="stern" look={f < hl ? -0.4 : 0} />
      </g>
    </CloseUp>
  );
};

/* ================================================================== 10  THE CREATURE */

export const WdReveal: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const step = tw(f, [0, 60], [0, 1]);
  const rulerK = tw(f, [62, 80], [0, 1]);
  const top = 1700 - 1089;
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.7, x: 540, y: 1560 }, { f: 60, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.06, x: 540, y: 940 }]} drift={0.4} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <NightForest gy={1640} gap={[300, 780]} fog={0.7} />
          <ellipse cx={540} cy={1200} rx={380} ry={640} fill={ice(0.08)} filter="url(#blur30)" />
          <g transform={`translate(${kf(f, [0, 60], [-60, 0])} 0)`}>
            <Wendigo x={540} y={1700} scale={1.05} eyes={tw(f, [40, 70], [0.2, 1])} lean={0.15 * (1 - step)} jaw={tw(f, [hl - 4, hl + 8], [0, 0.4]) * (f > hl + 30 ? tw(f, [hl + 30, hl + 40], [1, 0]) : 1)} />
          </g>
          <Pine x={120} y={1720} h={1300} col="#05090E" sway={0.4} />
          <Pine x={1000} y={1740} h={1200} col="#05090E" sway={0.4} />
          <Fog density={0.6} y={1500} height={280} front />
          <Snowfall n={90} seed="rvs" size={0.9} o={0.7} />
          {/* height ruler */}
          {rulerK > 0 && (
            <g opacity={rulerK}>
              <path d={`M 250 1700 L 250 ${1700 - (1700 - top) * rulerK}`} stroke={HORROR_RED} strokeWidth={6} />
              <path d="M 226 1700 L 274 1700" stroke={HORROR_RED} strokeWidth={6} />
              <path d={`M 226 ${top} L 274 ${top}`} stroke={HORROR_RED} strokeWidth={6} opacity={tw(f, [76, 80], [0, 1])} />
            </g>
          )}
        </Stage>
      </CameraRig>
      {f >= 64 && <CalloutLabel at={64} x={60} y={330} tx={240} ty={620} label="2.5 M TALL" sub="TALLER THAN A DOOR" />}
      {f >= 86 && <CalloutLabel at={86} x={1020} y={1180} tx={600} ty={1050} label="STARVING" sub="SKIN OVER BONES" align="right" />}
      {f >= hl && <CalloutLabel at={hl} x={1020} y={360} tx={700} ty={600} label="ANTLERS" sub="LIKE DEAD BRANCHES" accent align="right" />}
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 11  IT COPIES VOICES */

export const WdCopies: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const jaw = tw(f, [hl - 6, hl + 4], [0, 1]) * (f > hl + 22 ? tw(f, [hl + 22, hl + 30], [1, 0.3]) : 1);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 900 }, { f: dur, s: 1.12, x: 540, y: 920 }]} drift={0.4} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <WinterSky night={1} />
          <g filter="url(#blur12)" opacity={0.7}>
            <PineRow y={1700} h={1100} n={6} col="#0C1424" seed="cp" snow={0.4} gap={[250, 830]} />
          </g>
          <ellipse cx={540} cy={800} rx={420} ry={520} fill={ice(0.07)} filter="url(#blur30)" />
          {f >= hl - 6 && <VoiceRipple x={540} y={1180} a={90} o={tw(f, [hl - 6, hl + 2], [0, 1])} speed={0.045} />}
          <g transform="translate(540 1180) scale(2.0)" filter="url(#rimR)">
            <WendigoSkull eyes={1} jaw={jaw} />
          </g>
          <Snowfall n={70} seed="cps" size={1.1} o={0.6} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 12  IT KNOWS WHERE YOU ARE */

export const WdKnows: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ping = f >= hl ? ((f - hl) % 30) / 30 : 0;
  const turn = tw(f, [hl, hl + 10], [0, 1]);
  const eyesAt: [number, number][] = [
    [160, 520], [930, 640], [880, 1460], [140, 1380], [540, 300],
  ];
  return (
    <AbsoluteFill style={{ background: "#0A1020" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.3, x: 540, y: 960 }]} drift={0.3} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#A6B0C4" />
          {/* tree tops from above */}
          {Array.from({ length: 160 }).map((_, i) => {
            const x = -200 + random("tk" + i) * 1500;
            const y = -200 + random("tky" + i) * 2400;
            if (Math.hypot(x - 540, y - 960) < 190) return null;
            const r = 40 + random("tkr" + i) * 50;
            return (
              <g key={i}>
                <circle cx={x + 10} cy={y + 14} r={r} fill="#000" opacity={0.25} />
                <circle cx={x} cy={y} r={r} fill={i % 3 ? "#16302A" : "#1E3A30"} />
                <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.45} fill={WD.snow} opacity={0.55} />
              </g>
            );
          })}
          {/* cabin roof from above */}
          <rect x={470} y={900} width={140} height={120} fill="#2A1C14" />
          <path d="M 470 960 L 610 960" stroke={WD.snow} strokeWidth={6} />
          <rect x={470} y={900} width={140} height={120} fill={WD.snow} opacity={0.6} />
          <rect x={570} y={910} width={24} height={24} fill="#4A4440" />
          {/* ping */}
          {f >= hl && (
            <g>
              <circle cx={540} cy={960} r={60 + ping * 420} fill="none" stroke={HORROR_RED} strokeWidth={10} opacity={1 - ping} />
              <circle cx={540} cy={960} r={60 + ((ping + 0.5) % 1) * 420} fill="none" stroke={HORROR_RED} strokeWidth={6} opacity={1 - ((ping + 0.5) % 1)} />
            </g>
          )}
          {/* hunting eyes snap to the cabin */}
          {eyesAt.map(([ex, ey], i) => {
            const a = Math.atan2(960 - ey, 540 - ex);
            const off = turn * 8;
            return (
              <g key={i} opacity={tw(f, [10 + i * 4, 20 + i * 4], [0, 1])}>
                <circle cx={ex} cy={ey} r={36} fill={WD.eye} opacity={0.2 + 0.2 * turn} filter="url(#blur12)" />
                {[-12, 12].map((dx) => (
                  <circle key={dx} cx={ex + dx * Math.cos(a + Math.PI / 2) + off * Math.cos(a)} cy={ey + dx * Math.sin(a + Math.PI / 2) + off * Math.sin(a)} r={6} fill={WD.eye} />
                ))}
                {turn > 0 && <path d={`M ${ex} ${ey} L ${ex + (540 - ex) * turn * 0.6} ${ey + (960 - ey) * turn * 0.6}`} stroke={HORROR_RED} strokeWidth={3} strokeDasharray="12 10" opacity={0.6} />}
              </g>
            );
          })}
        </Stage>
      </CameraRig>
      {f >= hl + 4 && <CalloutLabel at={hl + 4} x={90} y={300} tx={540} ty={940} label="YOU" sub="FOUND" accent />}
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ================================================================== 13  FIREWOOD */

export const WdWood: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const door = tw(f, [8, 22], [0, 1]);
  const wx = kf(f, [18, dur], [380, 930]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 440, y: 1060 }, { f: hl, s: 1.1, x: 600, y: 1080 }, { f: dur, s: 1.14, x: 680, y: 1080 }]} drift={0.4}>
        <Stage>
          <NightForest gy={1340} />
          <Cabin x={380} y={1380} w={640} lit={1} door={door} />
          {/* kid watching in the left window */}
          <g transform="translate(198 1150) scale(0.38)">
            <path d="M -110 60 C -110 -10 -60 -30 0 -30 C 60 -30 110 -10 110 60 Z" fill={WD.parka} />
            <KidHead mood="tense" look={1} />
          </g>
          {/* light spill from the door */}
          <path d={`M 330 1380 L 430 1380 L ${520 + door * 200} 1700 L ${240 - door * 40} 1700 Z`} fill={WD.lantern} opacity={0.22 * door} />
          {f >= 18 && <Walker x={wx} y={1560} scale={0.82} kind="dad" lantern phase={0} />}
          <Snowfall n={90} seed="wds" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.78} />
    </AbsoluteFill>
  );
};

/* ================================================================== 14  HE DOESN'T COME BACK */

export const WdBack: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lx = kf(f, [0, hl], [560, 620]);
  const ly = kf(f, [0, hl], [1290, 1230]);
  const glow = f < hl ? kf(f, [0, hl], [1, 0.6]) : tw(f, [hl, hl + 3], [0.6, 0]);
  return (
    <AbsoluteFill style={{ background: "#03050C" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.25, x: 600, y: 1160 }]} drift={0.4}>
        <Stage>
          <NightForest gy={1360} gap={[480, 700]} fog={0.8} />
          {/* tiny lantern + figure far away */}
          <g transform={`translate(${lx} ${ly}) scale(${kf(f, [0, hl], [0.22, 0.16])})`} opacity={f < hl + 6 ? 1 : tw(f, [hl + 6, hl + 14], [1, 0])}>
            <Walker x={0} y={0} kind="dad" lantern rim="none" />
          </g>
          <circle cx={lx + 14} cy={ly - 50} r={60} fill={WD.lantern} opacity={0.5 * glow} filter="url(#blur12)" />
          <circle cx={lx + 14} cy={ly - 50} r={6} fill="#FFF2C8" opacity={glow} />
          <PineRow y={1500} h={1100} n={4} col="#03060A" seed="bk" snow={0.5} gap={[150, 950]} />
          {/* porch posts, foreground */}
          <rect x={-60} y={300} width={90} height={1700} fill="#120A06" />
          <rect x={1010} y={300} width={90} height={1700} fill="#120A06" />
          <rect x={-100} y={1640} width={1300} height={60} fill="#1A120C" />
          <Snowfall n={100} seed="bks" />
        </Stage>
      </CameraRig>
      <Dark a={0.3 * tw(f, [hl, hl + 10], [0, 1])} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ================================================================== 15  AN HOUR PASSES */

export const WdHour: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const mins = kf(f, [hl - 6, dur - 8], [0, 60]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.1, x: 520, y: 900 }]} drift={0.4}>
        <Stage>
          <CabinRoom fy={1600} fx={900} wx={300} fire={kf(f, [0, dur], [0.8, 0.35])} />
          <WallClock x={640} y={520} r={150} minutes={mins} />
          <KidBack x={300} y={1680} scale={1.0} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="MINUTES" steps={[0, 10, 20, 30, 40, 50, 60].map((v, i) => ({ f: hl - 6 + i * 7, v }))} x={64} y={1700} at={hl - 8} danger={60} />
      <Grade vignette={0.78} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 16  YOUR NAME */

const WindowView: React.FC<{ eyes?: number; ripple?: number; lantern?: number }> = ({ eyes = 0, ripple = 0, lantern = 0 }) => (
  <g>
    <rect x={-400} y={-500} width={800} height={950} fill="#0A1428" />
    <Stars n={24} h={260} seed="wv" />
    <PineRow y={300} x0={-420} x1={420} h={560} n={7} col="#0A1420" seed="wv1" snow={0.7} />
    <PineRow y={420} x0={-420} x1={420} h={720} n={5} col="#050A10" seed="wv2" snow={0.5} gap={[-90, 90]} />
    <rect x={-400} y={330} width={800} height={200} fill="#8C9AB4" />
    {lantern > 0 && (
      <g opacity={lantern}>
        <circle cx={-170} cy={250} r={40} fill={WD.lantern} opacity={0.4} filter="url(#blur12)" />
        <circle cx={-170} cy={250} r={5} fill="#FFF2C8" />
      </g>
    )}
    {ripple > 0 && <VoiceRipple x={0} y={140} a={-90} o={ripple} speed={0.035} />}
    {eyes > 0 && (
      <g opacity={eyes}>
        <circle cx={-12} cy={110} r={4} fill={WD.eye} />
        <circle cx={12} cy={110} r={4} fill={WD.eye} />
      </g>
    )}
    <Snowfall n={50} x0={-360} x1={360} y0={-460} y1={400} seed="wvs" size={0.7} />
  </g>
);

const BigWindow: React.FC<{ y?: number; children: React.ReactNode; frost?: boolean }> = ({ y = 760, children }) => (
  <g transform={`translate(540 ${y})`}>
    <svg x={-360} y={-460} width={720} height={860} viewBox="-360 -460 720 860" overflow="hidden">
      {children}
    </svg>
    <rect x={-360} y={-460} width={720} height={860} fill="none" stroke="#24160C" strokeWidth={34} />
    <path d="M 0 -460 L 0 400 M -360 -40 L 360 -40" stroke="#24160C" strokeWidth={20} />
    <path d="M -390 410 L 390 410" stroke="#5A3A22" strokeWidth={36} strokeLinecap="round" />
  </g>
);

export const WdName: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rip = tw(f, [hl - 10, hl + 2], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#0A0806" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.12, x: 540, y: 900 }, { f: dur, s: 1.18, x: 540, y: 880 }]} drift={0.4} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <CabinRoom fy={1600} fx={null} wx={null} />
          <ellipse cx={540} cy={760} rx={520} ry={600} fill={ice(0.08)} filter="url(#blur30)" />
          <BigWindow>
            <WindowView ripple={rip} />
          </BigWindow>
          <KidBack x={540} y={2280} scale={1.65} tremble={f >= hl ? 1 : 0} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 17  FATHER'S VOICE */

export const WdVoice: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <CloseUp dur={dur} warm={false} shoulders={WD.parka} shouldersD={WD.parkaD} push={0.2} flicker={false}>
      <path d="M -260 110 Q 0 190 260 110 Q 180 60 0 60 Q -180 60 -260 110 Z" fill={WD.fur} />
      <g transform="translate(0 70) scale(3.2)" filter="url(#rimR)">
        <KidHead mood={f >= hl - 4 ? "shock" : "tense"} look={-0.8} />
      </g>
    </CloseUp>
  );
};

/* ================================================================== 18  YOU DON'T ANSWER */

export const WdSilent: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const beat = Math.exp(-(((f - hl) % 22) + 22) % 22 / 5) * (f >= hl - 2 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "#0A0806" }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 520, y: 1100 }, { f: dur, s: 1.25, x: 480, y: 1080 }]} drift={0.6}>
        <Stage>
          <CabinRoom fy={1640} fx={900} wx={null} fire={0.3} dark={0.25} />
          <CabinDoor x={760} y={1660} open={0} />
          <Kid x={420} y={1700} scale={1.2} mood="scared" hands="mouth" look={0.9} tremble={1} rim="rim" />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${200 + 160 * beat}px rgba(120,0,0,${0.35 * beat})` }} />
      <Grade vignette={0.86} pulse={beat} />
    </AbsoluteFill>
  );
};

/* ================================================================== 19  THE DOOR BURSTS OPEN */

export const WdBurst: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = tw(f, [hl - 2, hl + 3], [0, 1]);
  const blast = f >= hl ? Math.exp(-(f - hl) / 14) : 0;
  return (
    <AbsoluteFill style={{ background: "#0A0806" }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 540, y: 980 }, { f: hl, s: 1.15, x: 540, y: 980 }, { f: dur, s: 1.0, x: 540, y: 1000 }]} shakeAt={hl} shakeAmount={26}>
        <Stage>
          <CabinRoom fy={1500} fx={null} wx={null} dark={0.3} />
          <ellipse cx={540} cy={1100} rx={500 * open} ry={700} fill={ice(0.18)} filter="url(#blur30)" />
          <CabinDoor
            x={540}
            y={1500}
            s={1.45}
            open={open}
            outside={
              <g>
                <rect x={-200} y={-700} width={400} height={760} fill="#0E1A34" />
                <PineRow y={-100} x0={-260} x1={260} h={420} n={4} col="#060C16" seed="bd" snow={0.6} />
                <rect x={-200} y={-120} width={400} height={140} fill="#8C9AB4" />
                {/* figure in the doorway */}
                <g opacity={tw(f, [hl, hl + 4], [0, 1])}>
                  <g style={{ filter: "brightness(0.18) saturate(0.4)" }}>
                    <Dad x={0} y={10} scale={0.95} mood="stern" snow={1} shine={1} rim="none" />
                  </g>
                </g>
                <Snowfall n={60} x0={-150} x1={150} y0={-640} y1={0} seed="bds" wind={2} />
              </g>
            }
          />
          {blast > 0 && (
            <g opacity={blast}>
              {Array.from({ length: 70 }).map((_, i) => {
                const a = random("bl" + i) * Math.PI - Math.PI;
                const d = (f - hl) * (14 + random("bls" + i) * 26);
                return <circle key={i} cx={540 + Math.cos(a * 0.5) * d * (random("blx" + i) - 0.5) * 2} cy={1050 + Math.sin(a) * d * 0.3 + (f - hl) * 6} r={3 + random("blr" + i) * 6} fill={WD.snow} />;
              })}
            </g>
          )}
        </Stage>
      </CameraRig>
      <Flash a={0.5 * flashAt(f, hl, 4)} color={ice(1)} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 20  HE STUMBLES IN */

export const WdStumbles: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const fwd = kf(f, [0, dur], [0, 1]);
  const stag = Math.sin(f * 0.18) * 6 * (1 - fwd * 0.6);
  return (
    <AbsoluteFill style={{ background: "#0A0806" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: dur, s: 1.15, x: 540, y: 940 }]} drift={0.6} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <CabinRoom fy={1580} fx={null} wx={null} />
          <CabinDoor
            x={540}
            y={1580}
            s={1.4}
            open={1}
            outside={
              <g>
                <rect x={-200} y={-700} width={400} height={760} fill="#0E1A34" />
                <PineRow y={-100} x0={-260} x1={260} h={420} n={4} col="#060C16" seed="sd" snow={0.6} />
                <rect x={-200} y={-120} width={400} height={140} fill="#8C9AB4" />
                <Snowfall n={60} x0={-150} x1={150} y0={-640} y1={0} seed="sds" wind={2} />
              </g>
            }
          />
          <circle cx={1100} cy={1300} r={700} fill="url(#halo)" opacity={0.45} />
          <g transform={`rotate(${stag} 540 1700)`}>
            <Dad x={540} y={kf(f, [0, dur], [1640, 1720])} scale={kf(f, [0, dur], [1.05, 1.22])} mood="worried" snow={1} slump={0.6 + Math.sin(f * 0.2) * 0.3} look={0.2} />
          </g>
          <Breath x={600} y={kf(f, [0, dur], [960, 940])} dir={1} />
          {/* snow falling off his shoulders */}
          {Array.from({ length: 14 }).map((_, i) => {
            const ph = ((f + i * 9) % 40) / 40;
            return <circle key={i} cx={420 + random("so" + i) * 240} cy={1040 + ph * 600} r={4 + random("sor" + i) * 4} fill={WD.snow} opacity={1 - ph} />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.78} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 21  WHY DIDN'T YOU ANSWER */

export const WdWhy: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <CloseUp dur={dur} shoulders={WD.plaid} shouldersD={WD.plaidD} push={0.14}>
      {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={-360 + (i * 47) % 720} cy={170 + (i % 4) * 26} r={10 + (i % 3) * 5} fill={WD.snow} opacity={0.85} />)}
      <g transform="translate(0 -10) scale(3.0)" filter="url(#rim)">
        <DadHead mood={f < hl - 16 ? "shout" : "worried"} snow={1} look={-0.2} />
      </g>
    </CloseUp>
  );
};

/* ================================================================== 22  THE HUG */

export const WdHug: React.FC<SceneProps> = ({ dur, hl }) => (
  <AbsoluteFill style={{ background: "#120A06" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.08, x: 540, y: 980 }, { f: dur, s: 1.14, x: 540, y: 960 }]} drift={0.5}>
      <Stage>
        <CabinRoom fy={1640} fx={860} wx={null} fire={0.8} />
        <Dad x={540} y={1760} scale={1.2} mood="worried" snow={0.5} look={0} />
        <KidBack x={540} y={1900} scale={1.08} arms="hug" tremble={1} />
      </Stage>
    </CameraRig>
    <Grade vignette={0.75} tone="warm" />
  </AbsoluteFill>
);

/* ================================================================== 23  YOU HEAR IT AGAIN */

export const WdAgain: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rip = tw(f, [hl - 12, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 360, y: 1060 }, { f: hl - 10, s: 1.0, x: 520, y: 1000 }, { f: dur, s: 1.25, x: 780, y: 900 }]} drift={0.5} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <CabinRoom fy={1640} fx={null} wx={780} window={<WindowView ripple={rip} />} fire={0.8} />
          <circle cx={-200} cy={1300} r={700} fill="url(#halo)" opacity={0.5} />
          <Dad x={320} y={1760} scale={1.05} mood="worried" snow={0.4} look={0} />
          <KidBack x={320} y={1890} scale={0.95} arms="hug" tremble={1} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 24  YOUR FATHER'S VOICE */

export const WdDadVoice: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: dur, s: 1.16, x: 460, y: 1000 }]} drift={0.5} shakeAt={hl} shakeAmount={3}>
        <Stage>
          <CabinRoom fy={1700} fx={null} wx={null} />
          <circle cx={1150} cy={900} r={800} fill="url(#halo)" opacity={0.55} />
          {/* kid's face over the father's shoulder */}
          <g transform="translate(300 1120) scale(1.25)" filter="url(#rimR)">
            <path d="M -110 60 C -110 -10 -60 -30 0 -30 C 60 -30 110 -10 110 60 Z" fill={WD.parka} />
            <KidHead mood={f >= hl - 4 ? "shock" : "tense"} look={0.9} />
          </g>
          <DadBack x={620} y={2600} scale={2.1} snow={0.4} tilt={-4} />
          {/* kid's arm across his back */}
          <path d="M 300 1380 C 420 1460 560 1480 700 1440" stroke={WD.parka} strokeWidth={70} fill="none" strokeLinecap="round" />
          <circle cx={720} cy={1440} r={34} fill="#2A3A4A" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 25  CALLING YOUR NAME */

export const WdCalling: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#03050C" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.35, x: 560, y: 1200 }]} drift={0.4}>
        <Stage>
          <NightForest gy={1400} gap={[420, 700]} fog={0.9} />
          <g transform="translate(560 1330) scale(0.24)">
            <Walker x={0} y={0} kind="dad" lantern rim="none" />
          </g>
          <circle cx={580} cy={1255} r={70} fill={WD.lantern} opacity={0.45} filter="url(#blur12)" />
          {f >= hl - 8 && <VoiceRipple x={580} y={1220} a={-90} o={tw(f, [hl - 8, hl + 2], [0, 0.9])} speed={0.03} />}
          <PineRow y={1700} h={1300} n={4} col="#020408" seed="cl" snow={0.4} gap={[180, 900]} />
          <Snowfall n={110} seed="cls" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ================================================================== 26  SO WHO JUST WALKED IN? */

export const WdEnd: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const grow = tw(f, [hl + 6, hl + 50], [0, 1]);
  const fl = 0.8 + 0.2 * Math.sin(f * 0.5) * Math.sin(f * 0.19);
  const antler = "M -34 -10 C -60 -100 -80 -180 -70 -290 M -64 -160 C -120 -180 -160 -220 -180 -290 M -70 -240 C -100 -290 -110 -340 -100 -390 M 34 -10 C 60 -100 80 -180 70 -290 M 64 -160 C 120 -180 160 -220 180 -290 M 70 -240 C 100 -290 110 -340 100 -390";
  return (
    <AbsoluteFill style={{ background: "#0A0604" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: dur, s: 1.18, x: 540, y: 900 }]} drift={0.3} shakeAt={hl + 50} shakeAmount={6}>
        <Stage>
          {/* firelit log wall */}
          <rect x={-600} y={-400} width={2300} height={2800} fill="#3A2414" />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={-600} y={-400 + i * 170} width={2300} height={150} rx={70} fill={i % 2 ? "#4A2E1A" : "#40281A"} />
          ))}
          <ellipse cx={540} cy={2000} rx={1000} ry={900} fill="#FF8A2A" opacity={0.35 * fl} filter="url(#blur30)" />
          {/* the two shadows on the wall, thrown by the low fire */}
          <g transform={`translate(540 1900) scale(1.25 ${1.25 + 0.02 * Math.sin(f * 0.3)}) translate(-540 -1760)`} opacity={0.92} filter="url(#blur4)">
            <g fill="#0A0604">
              {/* father: shoulders, arms around the kid */}
              <path d="M 400 1760 L 410 1330 C 400 1250 440 1220 490 1214 L 590 1214 C 640 1220 680 1250 670 1330 L 680 1760 Z" />
              <path d="M 420 1300 C 380 1380 400 1460 470 1480 M 660 1300 C 700 1380 680 1460 610 1480" stroke="#0A0604" strokeWidth={42} strokeLinecap="round" fill="none" />
              <path d="M 514 1214 L 566 1214 L 570 1180 L 510 1180 Z" />
              <ellipse cx={540} cy={1120} rx={66} ry={80} />
              <path d="M 468 1096 C 464 1030 500 1000 540 1000 C 580 1000 616 1030 612 1096 Z" />
              {/* kid pressed against him */}
              <path d="M 470 1760 L 476 1530 C 470 1480 490 1460 540 1456 C 590 1460 610 1480 604 1530 L 610 1760 Z" />
              <ellipse cx={540} cy={1404} rx={52} ry={58} />
              <circle cx={540} cy={1330} r={18} />
            </g>
            {/* antlers grow out of the father's shadow */}
            <g transform="translate(540 1020)">
              <path d={antler} stroke="#0A0604" strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - grow)} />
            </g>
          </g>
          {/* eyes open in the shadow head */}
          {grow > 0.6 && (
            <g opacity={tw(f, [hl + 40, hl + 50], [0, 1])}>
              {[-26, 26].map((dx) => (
                <g key={dx}>
                  <circle cx={540 + dx * 1.25} cy={1090} r={26} fill={WD.eye} opacity={0.35} filter="url(#blur12)" />
                  <circle cx={540 + dx * 1.25} cy={1090} r={7} fill={WD.eye} />
                </g>
              ))}
            </g>
          )}
        </Stage>
      </CameraRig>
      <Dark a={tw(f, [dur - 14, dur - 2], [0, 1])} />
      <Grade vignette={0.85} tone="warm" pulse={flashAt(f, hl + 50, 8)} />
    </AbsoluteFill>
  );
};
