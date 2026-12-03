import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, dawn, fg, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { EndTitle } from "../components/EndTitle";
import { Viewer } from "../components/Cinema";
import { CastShadow, Cottage, Hills2, Tendril, ValleySky } from "../components/Village";
import { GulletTree } from "../components/characters/GulletTree";
import { Person } from "../components/characters/Person";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { VoicePanel } from "./MothwifeScenes";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);
const ELDER = { hair: "bun" as const, hairColor: "#D6D3CC", top: "#4A2C40", dress: true, skin: "#CDA88C" };
const VILLAGER = { hair: "cap" as const, hairColor: "#3A2C20", top: "#3F4A2A", bottom: "#2A2420" };

/** fence posts + stones with long morning shadows (sun on the left) */
const Posts: React.FC<{ y: number; len?: number }> = ({ y, len = 260 }) => (
  <g>
    {[-80, 120, 700, 900, 1100].map((px, i) => (
      <g key={i}>
        <CastShadow x={px} y={y + (i % 2) * 20} len={len} w={24} />
        <rect x={px - 12} y={y - 120 + (i % 2) * 20} width={24} height={120} fill="#5A4430" />
        <rect x={px - 12} y={y - 120 + (i % 2) * 20} width={7} height={120} fill={dawn(0.55)} />
      </g>
    ))}
    {[260, 820].map((sx, i) => (
      <g key={i}>
        <CastShadow x={sx} y={y + 60} len={len * 0.7} w={70} />
        <ellipse cx={sx} cy={y + 50} rx={50} ry={30} fill="#4A4640" />
        <path d={`M ${sx - 46} ${y + 40} q 30 -26 70 -12`} stroke={dawn(0.6)} strokeWidth={5} fill="none" />
      </g>
    ))}
  </g>
);

/* ------------------------------------------------------------------ s03 a village that isn't on any map */
export const VillageGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.25, x: 760, y: 1150 }, { f: hl - 30, s: 1.0, x: 560, y: 1260 }, { f: dur, s: 0.97, x: 540, y: 1270 }]}>
        <Stage>
          <ValleySky warm={1} />
          <Hills2 y={1500} hx={780} hy={1180} />
          <GulletTree x={780} y={1195} scale={0.4} glow={0.25} eyes={0.2} open={0.2} />
          <Cottage x={150} y={1580} scale={0.55} lit={1} />
          <Cottage x={430} y={1630} scale={0.6} lit={0.6} flip />
          <Cottage x={960} y={1640} scale={0.55} lit={1} />
          <Wanderer x={kf(f, [0, dur], [-40, 220])} y={1800} scale={0.6} phase={f * 0.22} stride={1} rim="rimR" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="19:12" place="HOLLOWMERE VALLEY" at={6} y={600} />
      <CalloutLabel at={hl - 6} x={540} y={1560} tx={432} ty={1170} label="HOLLOWMERE" sub="NOT ON ANY MAP" accent />
      <Grade tone="warm" vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the elder points at the oak */
export const ElderGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const point = tw(f, [hl - 30, hl - 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 520, y: 1300 }, { f: hl, s: 1.04, x: 600, y: 1220 }, { f: dur, s: 1.1, x: 680, y: 1160 }]}>
        <Stage>
          <ValleySky warm={0.9} />
          <Hills2 y={1460} hx={900} hy={1150} />
          <GulletTree x={900} y={1165} scale={0.45} glow={0.3} eyes={0.4} open={0.25} />
          <Cottage x={-40} y={1720} scale={1.0} lit={1} />
          <rect x={-600} y={1720} width={2300} height={500} fill="#141612" />
          <Wanderer x={300} y={1760} scale={1.45} breath={Math.sin(f * 0.12) * 3} rim="rimR" />
          <Person x={650} y={1760} scale={1.55} flip {...ELDER} reach={point} rim="rimR" />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl} x={70} y={540} tx={842} ty={780} label="THE HOLLOW OAK" sub="“IT IS OLDER THAN THE VILLAGE”" accent />
      <Grade tone="warm" vignette={0.78} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: never stand in its shadow */
export const Rule1GtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const sun = tw(f, [0, dur], [0, 1]);
  const len = kf(f, [0, hl, dur], [250, 560, 660]);
  const line = tw(f, [hl - 4, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1300 }, { f: dur, s: 1.08, x: 480, y: 1380 }]}>
        <Stage>
          <ValleySky warm={1 - 0.4 * sun} />
          <circle cx={1000} cy={1300 + 160 * sun} r={70} fill={dawn(0.95)} />
          <Hills2 y={1420} hx={760} hy={1250} />
          {/* the long shadow of the oak sweeping toward the village */}
          <path d={`M 700 1262 L 820 1262 L ${780 - len} ${1700 + len * 0.15} L ${600 - len} ${1640 + len * 0.15} Z`} fill={bg(0.75)} />
          <GulletTree x={760} y={1265} scale={0.5} glow={0.3} eyes={0.5} open={0.25} />
          <Cottage x={120} y={1720} scale={0.7} lit={1} />
          <Cottage x={460} y={1780} scale={0.62} lit={1} flip />
          {/* red boundary at the shadow edge */}
          <path d={`M ${600 - len} ${1640 + len * 0.15} L ${780 - len} ${1700 + len * 0.15}`} stroke={C.red} strokeWidth={8} strokeDasharray="20 12" opacity={line} />
        </Stage>
      </CameraRig>
      <RuleChip n="01" label="THE ELDER'S WARNING" at={4} y={460} />
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: stay silent */
export const Rule2GtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const stitch = tw(f, [hl - 2, hl + 12], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1260 }, { f: hl, s: 1.1, x: 540, y: 1300 }, { f: dur, s: 1.16, x: 540, y: 1320 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#16120E" />
          <ellipse cx={540} cy={1200} rx={640} ry={640} fill="url(#halo)" opacity={0.4} />
          <WandererFace x={540} y={1260} scale={1.8} wide={0.6} gaze={0.3} handOverMouth={tw(f, [10, hl - 10], [0, 0.55])} />
          {Array.from({ length: 7 }).map((_, i) => (
            <path key={i} d={`M ${430 + i * 36} 1440 l 14 40`} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={stitch > i / 7 ? 1 : 0} />
          ))}
        </Stage>
      </CameraRig>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [hl - 6, hl + 4], [0, 1])}>
          <rect x={90} y={1700} width={900} height={120} rx={14} fill={bg(0.85)} stroke={fg(0.3)} strokeWidth={2} />
          <text x={120} y={1744} fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={C.red}>YOUR VOICE · SILENT</text>
          <path d="M 120 1784 L 960 1784" stroke={C.red} strokeWidth={4} />
        </g>
      </svg>
      <RuleChip n="02" label="THE ELDER'S WARNING" at={4} y={460} />
      <Grade tone="warm" vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 branches move without wind */
export const WindGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const sway = kf(f, [0, hl, dur], [1, 4, 6]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.9, x: 540, y: 1250 }, { f: hl, s: 1.0, x: 540, y: 1200 }, { f: dur, s: 1.06, x: 540, y: 1150 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <Hills2 y={1720} hx={540} hy={1640} />
          <GulletTree x={540} y={1660} scale={0.95} glow={0.35} eyes={0.6} open={0.3} sway={sway} />
          <Cottage x={120} y={1880} scale={0.6} lit={1} />
          <Cottage x={960} y={1900} scale={0.6} lit={1} flip />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="WIND · KM/H" steps={[{ f: 0, v: 0 }]} x={64} y={1700} at={hl - 10} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 the lanterns go out */
export const LanternsGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const snuff = (i: number) => 1 - tw(f, [18 + i * 13.5, 21 + i * 13.5], [0, 1]);
  const houses = [
    { x: 960, y: 1300, s: 0.35 },
    { x: 820, y: 1380, s: 0.45 },
    { x: 640, y: 1480, s: 0.6 },
    { x: 400, y: 1620, s: 0.8 },
    { x: 80, y: 1820, s: 1.05 },
  ];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 600, y: 1350 }, { f: dur, s: 1.1, x: 420, y: 1500 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <Hills2 y={1300} hx={1000} hy={1050} />
          <GulletTree x={1000} y={1065} scale={0.3} glow={0.7} eyes={1} open={0.4} />
          {houses.map((h, i) => (
            <Cottage key={i} x={h.x} y={h.y} scale={h.s} lit={snuff(i) * 0.8} lantern={snuff(i)} flip={i % 2 === 1} />
          ))}
          <rect x={-600} y={1850} width={2300} height={300} fill="#101210" />
        </Stage>
      </CameraRig>
      <Grade vignette={kf(f, [0, dur], [0.8, 0.95])} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 roots crawl like fingers */
export const RootsGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const g = (i: number) => tw(f, [i * 8, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1400 }, { f: hl, s: 1.1, x: 640, y: 1450 }, { f: dur, s: 1.16, x: 700, y: 1460 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <Hills2 y={1200} hx={200} hy={980} />
          <GulletTree x={200} y={995} scale={0.28} glow={0.8} eyes={1} mode="shadow" />
          <rect x={-600} y={1300} width={2300} height={900} fill="#121410" />
          <Cottage x={880} y={1600} scale={1.1} lit={0.7} lantern={0} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Tendril key={i} x0={-200} y0={1360 + i * 90} x1={760 + i * 20} y1={1580 + i * 50 - (i === 2 ? 60 : 0)} grow={g(i)} w={36 - i * 4} seed={`r${i}`} />
          ))}
          {/* finger-like curled tips */}
          {[0, 1, 2, 3, 4].map((i) =>
            g(i) > 0.95 ? (
              <path key={i} d={`M ${760 + i * 20} ${1580 + i * 50 - (i === 2 ? 60 : 0)} q 40 -30 20 -70 q -10 -20 -30 -6`} stroke="#2B2018" strokeWidth={14} fill="none" strokeLinecap="round" />
            ) : null,
          )}
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 the tree calls your name */
export const CallGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const glow = tw(f, [0, hl], [0.3, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.15, x: 600, y: 1260 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <Hills2 y={1720} hx={680} hy={1600} />
          <GulletTree x={680} y={1615} scale={0.75} glow={glow} eyes={1} open={0.3 + 0.3 * glow} />
          {/* window frame of your cottage */}
          <path d="M -600 0 L 1700 0 L 1700 2100 L -600 2100 Z M 80 700 L 1000 700 L 1000 1900 L 80 1900 Z" fill="#1A1612" fillRule="evenodd" />
          <path d="M 540 700 L 540 1900 M 80 1300 L 1000 1300" stroke="#2A2218" strokeWidth={26} />
          <Viewer x={300} y={1950} scale={1.5} rim="rimRed" />
        </Stage>
      </CameraRig>
      <VoicePanel y={500} label="THE TREE: “… [ YOUR NAME ] …”" color={C.amber} appear={tw(f, [hl - 16, hl - 4], [0, 1])} />
      <Grade vignette={0.88} pulse={glow * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 your mother's voice */
export const MotherGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const mom = tw(f, [hl - 10, hl + 10], [0, 0.65]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1450 }, { f: dur, s: 1.12, x: 540, y: 1500 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#0E100E" />
          <GulletTree
            x={540}
            y={2120}
            scale={1.5}
            glow={0.9}
            eyes={1}
            open={0.75}
            inside={
              <g opacity={mom}>
                <Person x={0} y={-90} scale={0.85} hair="long" hairColor="#5A3A24" top="#C9785A" dress skin="#E5C2A4" smile={1} rim="none" />
              </g>
            }
          />
        </Stage>
      </CameraRig>
      <VoicePanel y={500} label="“SWEETHEART? IT'S MOM. COME OUTSIDE.”" color={C.dawn} appear={tw(f, [4, 14], [0, 1])} />
      <Grade tone="warm" vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 you bite your tongue until it bleeds */
export const BiteGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const drop = tw(f, [hl - 2, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 540, y: 1300 }, { f: dur, s: 1.18, x: 540, y: 1320 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#120E0C" />
          <ellipse cx={540} cy={1250} rx={600} ry={600} fill="url(#haloRed)" opacity={0.4} />
          <WandererFace x={540} y={1260} scale={2.0} closed={tw(f, [0, 20], [0.3, 1])} handOverMouth={1} breath={Math.sin(f * 0.6) * 4} />
          {drop > 0 && (
            <path d={`M 600 ${1560 + drop * 220} c -14 20 -14 36 0 40 c 14 -4 14 -20 0 -40 Z`} fill={C.red} />
          )}
          {drop > 0 && <path d={`M 600 1540 L 600 ${1560 + drop * 220}`} stroke={red(0.8)} strokeWidth={5} />}
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 the hollow opens like a throat */
export const ThroatGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = kf(f, [0, hl, dur], [0.3, 1, 1.1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1500 }, { f: hl, s: 1.1, x: 540, y: 1480 }, { f: dur, s: 1.2, x: 540, y: 1470 }]} shakeAt={hl} shakeAmount={12}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#0E100E" />
          <GulletTree x={540} y={2250} scale={2.0} glow={0.5 + 0.5 * open} eyes={1} open={open} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 a villager answers */
export const AnswerGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const x = kf(f, [0, dur], [220, 520]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1350 }, { f: dur, s: 1.1, x: 600, y: 1300 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <Hills2 y={1500} hx={800} hy={1220} />
          <GulletTree x={800} y={1235} scale={0.6} glow={1} eyes={1} open={0.8} reach={0.5} />
          <rect x={-600} y={1600} width={2300} height={600} fill="#121410" />
          <g transform={`translate(0 ${Math.abs(Math.sin(f * 0.18)) * -6})`}>
            <Person x={x} y={1700} scale={1.05} flip {...VILLAGER} reach={0.8} eyesClosed rim="rimRed" />
          </g>
          {/* his call drifting toward the tree */}
          {f >= hl &&
            [0, 1, 2].map((i) => {
              const t = ((f - hl + i * 10) % 30) / 30;
              return <path key={i} d={`M ${x + 40 + t * 160} ${1280 - t * 40} q 20 -30 0 -60`} stroke={amber(0.7 * (1 - t))} strokeWidth={6} fill="none" />;
            })}
        </Stage>
      </CameraRig>
      <VoicePanel y={500} label="VILLAGER: “I'M COMING, MOTHER.”" color={C.fg} appear={tw(f, [hl - 6, hl + 4], [0, 1])} />
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 swallowed whole */
export const WholeGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pull = tw(f, [hl - 18, hl], [0, 1]);
  const open = f < hl ? 0.9 + 0.2 * pull : kf(f, [hl, hl + 4], [1.1, 0.05]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1350 }, { f: hl, s: 1.08, x: 540, y: 1300 }, { f: dur, s: 1.12, x: 540, y: 1290 }]} shakeAt={hl} shakeAmount={20}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <rect x={-600} y={1760} width={2300} height={500} fill="#121410" />
          <GulletTree x={540} y={1780} scale={0.95} glow={f < hl ? 1 : 0.15} eyes={1} open={open} reach={1 - pull * 0.6} />
          {f < hl + 2 && (
            <g opacity={1 - pull}>
              <Person x={540} y={kf(pull, [0, 1], [1760, 1420])} scale={kf(pull, [0, 1], [0.75, 0.4])} flip {...VILLAGER} eyesClosed rim="rimRed" />
            </g>
          )}
        </Stage>
      </CameraRig>
      {f >= hl && <AbsoluteFill style={{ background: red(0.4 * flashAt(f, hl, 6)) }} />}
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 dawn, you leave alone */
export const DawnGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 600, y: 1300 }, { f: dur, s: 1.0, x: 500, y: 1320 }]}>
        <Stage>
          <ValleySky warm={1} />
          <circle cx={900} cy={1210} r={80} fill={dawn(0.9)} />
          <Hills2 y={1480} hx={820} hy={1200} />
          <GulletTree x={820} y={1215} scale={0.32} mode="shadow" glow={0} eyes={0} />
          <path d="M 640 1480 C 500 1600 300 1720 -100 1920 L 300 1920 C 440 1760 560 1620 700 1480 Z" fill={dawn(0.16)} filter="url(#blur12)" />
          <Wanderer x={kf(f, [0, dur], [560, 300])} y={1720} scale={0.7} phase={f * 0.22} stride={1} flip rim="rimR" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="06:40" place="LEAVING HOLLOWMERE" at={hl - 10} y={600} />
      <Grade tone="warm" vignette={0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 the sun warm on your back */
export const BackGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1350 }, { f: dur, s: 1.06, x: 600, y: 1380 }]}>
        <Stage>
          <ValleySky warm={1} />
          <circle cx={80} cy={1330} r={90} fill={dawn(0.95)} />
          <ellipse cx={80} cy={1330} rx={500} ry={300} fill="url(#haloDawn)" />
          <rect x={-600} y={1400} width={2300} height={1400} fill="#1E1A14" />
          <rect x={-600} y={1400} width={2300} height={1400} fill={dawn(0.1)} />
          <Posts y={1640} />
          <Wanderer x={kf(f, [0, dur], [360, 470])} y={1660} scale={1.1} phase={f * 0.2} stride={1} rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 but when you look down */
export const DownGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 500, y: 1050 }, { f: hl, s: 1.25, x: 520, y: 1500 }, { f: dur, s: 1.3, x: 540, y: 1650 }]}>
        <Stage>
          <ValleySky warm={1} />
          <circle cx={80} cy={1330} r={90} fill={dawn(0.95)} />
          <rect x={-600} y={1400} width={2300} height={1400} fill="#1E1A14" />
          <rect x={-600} y={1400} width={2300} height={1400} fill={dawn(0.1)} />
          <Posts y={1700} />
          <Wanderer x={470} y={1700} scale={1.6} breath={Math.sin(f * 0.2) * 3} rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 you have no shadow */
export const ShadowGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ring = tw(f, [hl - 2, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1450 }, { f: hl, s: 1.06, x: 600, y: 1500 }, { f: dur, s: 1.12, x: 620, y: 1520 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2800} fill="#1E1A14" />
          <rect x={-600} y={0} width={2300} height={2800} fill={dawn(0.12)} />
          <Posts y={1500} len={420} />
          <Posts y={1900} len={420} />
          <Wanderer x={470} y={1720} scale={1.5} breath={Math.sin(f * 0.2) * 3} rim="rimR" />
          {/* where the shadow should be */}
          <path d="M 440 1722 L 1000 1760 L 1000 1820 L 500 1730 Z" fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="16 10" opacity={ring} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl - 6} x={140} y={1520} tx={800} ty={1260} label="NO SHADOW" sub="SUN BEHIND YOU · 06:52" accent />
      <Grade tone="warm" vignette={0.8} pulse={flashAt(f, hl, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 it's still standing under the tree */
export const UnderGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ring = tw(f, [hl - 2, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.9, x: 540, y: 1250 }, { f: hl, s: 1.5, x: 560, y: 1250 }, { f: dur, s: 1.6, x: 560, y: 1250 }]}>
        <Stage>
          <ValleySky warm={0.8} />
          <Hills2 y={1500} hx={540} hy={1360} />
          <GulletTree x={540} y={1375} scale={0.55} glow={0.2} eyes={0.6} open={0.25} />
          {/* your shadow, standing alone under the oak */}
          <g opacity={0.95}>
            <Wanderer x={660} y={1378} scale={0.36} rim="none" />
          </g>
          <circle cx={660} cy={1300} r={110} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray={`${690 * ring} 690`} transform="rotate(-90 660 1300)" />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.85} pulse={flashAt(f, hl, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 it will answer to your name */
export const EndGtScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const walk = tw(f, [hl - 20, hl + 50], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.1, x: 540, y: 1300 }, { f: dur, s: 1.2, x: 540, y: 1280 }]}>
        <Stage>
          <ValleySky warm={0} night={1} />
          <Hills2 y={1760} hx={540} hy={1680} />
          <GulletTree x={540} y={1700} scale={0.95} glow={0.4 + 0.6 * walk} eyes={1} open={0.4 + 0.5 * walk} />
          <g opacity={1 - tw(walk, [0.75, 1], [0, 1])}>
            <Wanderer x={kf(walk, [0, 1], [820, 560])} y={kf(walk, [0, 1], [1720, 1560])} scale={kf(walk, [0, 1], [0.6, 0.38])} phase={f * 0.2} stride={walk < 1 ? 1 : 0} flip rim="none" />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} />
      <EndTitle dur={dur} code="M-06" pre="THE GULLET" word="TREE" />
    </AbsoluteFill>
  );
};
