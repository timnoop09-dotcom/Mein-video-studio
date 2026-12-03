import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, dawn, fg, moon, red, violet } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { EndTitle } from "../components/EndTitle";
import { Rain } from "../components/Cinema";
import { Viewer } from "../components/Cinema";
import { Bolt, Candle, Farmhouse, FrontDoor, HouseSection, Interior, KnockRings, KnockingFist, Note, Windmill, knockShake } from "../components/Farm";
import { Farmer, FarmerFace } from "../components/characters/Farmer";
import { KnockBack } from "../components/characters/KnockBack";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { VoicePanel } from "./MothwifeScenes";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const RULE = ["IF SOMETHING", "KNOCKS,", "KNOCK BACK", "THE SAME", "NUMBER."];
const series = (start: number, n: number, gap: number) => Array.from({ length: n }, (_, i) => Math.round(start + i * gap));
/** fist press 0..1 around a knock frame */
const pressAt = (f: number, ks: number[]) => Math.max(0, ...ks.map((k) => (f < k - 4 ? 0 : f < k ? (f - (k - 4)) / 4 : Math.exp(-(f - k) / 3))));
const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);

const Hills: React.FC<{ y: number; flash?: number }> = ({ y, flash = 0 }) => (
  <g>
    <path d={`M -600 ${y} C -200 ${y - 160} 200 ${y - 60} 500 ${y - 120} C 800 ${y - 180} 1200 ${y - 40} 1700 ${y - 100} L 1700 ${y + 900} L -600 ${y + 900} Z`} fill={`rgba(${18 + 60 * flash},${18 + 60 * flash},${30 + 80 * flash},1)`} />
    <path d={`M -600 ${y + 80} C -100 ${y} 300 ${y + 60} 700 ${y + 30} C 1000 ${y + 10} 1300 ${y + 70} 1700 ${y + 40} L 1700 ${y + 900} L -600 ${y + 900} Z`} fill={C.bg} />
  </g>
);

/** Viewer slumped asleep against a door (side view, facing right). */
const Sleeper: React.FC<{ x: number; y: number; scale?: number; breath?: number }> = ({ x, y, scale = 1, breath = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#rim)">
    <path d="M -40 0 L 200 0 L 210 -60 L 60 -90 Z" fill="#1E3A4C" />
    <path d="M 120 -70 L 230 -150 L 260 -130 L 170 -40 Z" fill="#1E3A4C" />
    <path d={`M -60 0 C -80 -120 -60 ${-240 + breath} 20 ${-260 + breath} C 80 -250 100 -160 80 -40 Z`} fill="#1E3A4C" />
    <path d={`M -10 ${-250 + breath} C -40 -340 40 -380 90 ${-330 + breath} C 120 -290 90 -250 50 ${-240 + breath} Z`} fill="#16303F" />
    <ellipse cx={70} cy={-300 + breath} rx={22} ry={30} fill="#D6B49A" />
    <path d="M 60 -306 q 10 6 20 0" stroke={bg(0.8)} strokeWidth={4} fill="none" />
  </g>
);

/* ------------------------------------------------------------------ s03 storm, farmhouse at the end of the road */
export const StormKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const fl1 = flashAt(f, hl, 4);
  const fl2 = flashAt(f, hl + 64, 4);
  const flash = Math.max(fl1, fl2 * 0.7);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.18, x: 600, y: 1300 }, { f: hl + 20, s: 1.02, x: 560, y: 1300 }, { f: dur, s: 0.96, x: 540, y: 1290 }]} shakeAt={hl} shakeAmount={10}>
        <Stage>
          <rect x={-600} y={-200} width={2400} height={2400} fill="url(#sky)" />
          <rect x={-600} y={-200} width={2400} height={2400} fill={violet(0.25 * flash)} />
          <Bolt x={860} y={420} scale={1.1} on={fl1} seed="s1" />
          <Bolt x={240} y={500} scale={0.8} on={fl2} seed="s2" />
          <Hills y={1480} flash={flash} />
          <Windmill x={170} y={1460} scale={0.85} rot={f * 2.2} />
          <Farmhouse x={680} y={1500} scale={0.72} window={1} porch={0.8} flash={flash} />
          {/* muddy road */}
          <path d="M 520 1500 C 420 1620 260 1700 -100 1920 L 300 1920 C 420 1760 540 1620 600 1500 Z" fill={moon(0.12)} />
          {/* fence */}
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={880 + i * 70} y={1460 - i * 4} width={10} height={70} fill={fg(0.25)} />
          ))}
          <path d="M 880 1480 L 1460 1450" stroke={fg(0.22)} strokeWidth={6} />
          <Wanderer x={kf(f, [0, dur], [90, 330])} y={1800} scale={0.58} phase={f * 0.22} stride={1} rim="rimR" />
        </Stage>
      </CameraRig>
      <Rain n={110} />
      <TimelineHeader time="22:47" place="HOLLIS FARM · ROUTE 9" at={10} y={600} />
      {flash > 0 && <AbsoluteFill style={{ background: fg(0.35 * flash) }} />}
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the farmer hands you a note */
export const FarmerKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const reach = tw(f, [hl - 30, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1260 }, { f: hl, s: 1.1, x: 500, y: 1240 }, { f: dur, s: 1.16, x: 480, y: 1230 }]}>
        <Stage>
          <Interior lamp={0.9} window={false}>
            {/* open front door: storm outside */}
            <rect x={-40} y={640} width={360} height={860} fill={moon(0.14)} />
            {Array.from({ length: 22 }).map((_, i) => {
              const yy = 640 + ((f * 14 + i * 61) % 860);
              return <path key={i} d={`M ${-30 + ((i * 47) % 340)} ${yy} l -8 34`} stroke={moon(0.55)} strokeWidth={3} />;
            })}
            <rect x={-60} y={620} width={400} height={890} fill="none" stroke="#3A2A20" strokeWidth={30} />
            {/* lantern on its hook */}
            <path d="M 540 760 L 540 820" stroke={fg(0.4)} strokeWidth={4} />
            <Candle x={540} y={900} scale={0.6} lit={1} />
          </Interior>
          <Wanderer x={250} y={1720} scale={1.45} breath={Math.sin(f * 0.12) * 3} rim="rimR" />
          <Farmer x={790} y={1720} scale={1.6} hold="note" reach={reach} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl} x={70} y={690} tx={440} ty={960} label="A FOLDED NOTE" sub="“READ IT BEFORE MIDNIGHT”" accent />
      <Grade tone="warm" vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: knock back the same number */
export const Rule1KbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const write = tw(f, [8, hl - 6], [0, 1]);
  const ks = series(hl, 3, 9);
  const answer = series(hl + 30, 3, 9);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1230 }, { f: hl, s: 1.08, x: 540, y: 1260 }, { f: dur, s: 1.12, x: 540, y: 1300 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#1A1410" />
          <ellipse cx={540} cy={1200} rx={760} ry={700} fill="url(#halo)" opacity={0.5} />
          <Note x={540} y={1320} scale={1.02} rot={-3} write={write} lines={RULE} mark={tw(f, [hl - 2, hl + 2], [0, 1]) > 0.5 ? 3 : -1} />
          <KnockRings x={540} y={1330} at={ks} />
        </Stage>
      </CameraRig>
      <RuleChip n="01" label="THE FARMER'S NOTE" at={4} y={450} />
      {/* 3 knocks = 3 knocks */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [hl - 4, hl + 4], [0, 1])}>
          <rect x={150} y={1790} width={780} height={96} rx={14} fill={bg(0.85)} stroke={fg(0.3)} strokeWidth={2} />
          {ks.map((k, i) => (
            <circle key={i} cx={230 + i * 80} cy={1838} r={26} fill={f >= k ? C.red : "none"} stroke={C.red} strokeWidth={5} />
          ))}
          <text x={540} y={1856} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={C.fg}>=</text>
          {answer.map((k, i) => (
            <circle key={i} cx={690 + i * 80} cy={1838} r={26} fill={f >= k ? C.fg : "none"} stroke={C.fg} strokeWidth={5} />
          ))}
        </g>
      </svg>
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: never open before sunrise */
export const Rule2KbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bar = tw(f, [hl - 2, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.98, x: 540, y: 1300 }, { f: hl, s: 1.04, x: 540, y: 1300 }, { f: dur, s: 1.22, x: 620, y: 1240 }]} shakeAt={hl} shakeAmount={8}>
        <Stage>
          <Interior lamp={0.6} window={false}>
            <FrontDoor x={540} y={1880} scale={1.02} light={0} />
          </Interior>
          {/* sunrise icon */}
          <g transform="translate(540 1010)" opacity={tw(f, [6, 18], [0, 1])}>
            <circle r={70} fill={dawn(0.9)} />
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M 0 -96 L 0 -126" stroke={dawn(0.9)} strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 30})`} />
            ))}
            <text y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} letterSpacing={4} fill={C.fg}>SUNRISE 06:12</text>
          </g>
          {/* red bar across the door */}
          <rect x={540 - 400 * bar} y={1300} width={800 * bar} height={70} rx={10} fill={C.red} transform="rotate(-18 540 1335)" />
          <text x={540} y={1352} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} letterSpacing={6} fill={C.fg} opacity={bar} transform="rotate(-18 540 1335)">
            DO NOT OPEN
          </text>
        </Stage>
      </CameraRig>
      <RuleChip n="02" label="THE FARMER'S NOTE" at={4} y={1730} />
      <Grade vignette={0.85} pulse={flashAt(f, hl, 8) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 midnight, you're alone */
export const AloneKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const up = tw(f, [10, hl - 20], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 600, y: 1260 }, { f: hl - 10, s: 1.0, x: 620, y: 1250 }, { f: dur, s: 1.25, x: 480, y: 1360 }]}>
        <Stage>
          <Interior lamp={0.35} window>
            {/* staircase on the right */}
            {Array.from({ length: 9 }).map((_, i) => (
              <rect key={i} x={760 + i * 60} y={1500 - i * 50} width={400} height={50} fill="#1E1924" stroke={fg(0.15)} strokeWidth={3} />
            ))}
          </Interior>
          {/* farmer climbs the stairs with his lantern, fading away */}
          <g opacity={1 - tw(f, [hl - 30, hl - 8], [0, 1])}>
            <Farmer x={kf(f, [10, hl - 10], [900, 1160])} y={kf(f, [10, hl - 10], [1460, 1250])} scale={0.85} hold="lantern" reach={0.1} flip />
          </g>
          {/* table, candle, the viewer on a chair */}
          <rect x={560} y={1570} width={420} height={26} fill="#2A1E18" />
          <rect x={590} y={1596} width={20} height={240} fill="#2A1E18" />
          <rect x={930} y={1596} width={20} height={240} fill="#2A1E18" />
          <Candle x={760} y={1572} scale={0.9} lit={1} />
          <rect x={250} y={1300} width={22} height={560} fill="#2A1E18" />
          <rect x={530} y={1300} width={22} height={560} fill="#2A1E18" />
          <Viewer x={400} y={1560} scale={1.35} breath={Math.sin(f * 0.1) * 3} rim="rim" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="00:00" place="HOLLIS FARM · GUEST ROOM" at={3} y={600} />
      <Grade vignette={kf(f, [0, hl, dur], [0.8, 0.85, 0.95])} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 three knocks on the front door */
export const KnockKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = series(hl + 4.5, 3, 10.5);
  const sh = knockShake(f, ks, 16);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.96, x: 540, y: 1300 }, { f: hl, s: 1.08, x: 540, y: 1280 }, { f: dur, s: 1.18, x: 540, y: 1260 }]} shakeAt={ks[0]} shakeAmount={12}>
        <Stage>
          <Interior lamp={0.25} window={false}>
            <FrontDoor x={540} y={1880} scale={1.02} shake={sh} light={0} />
          </Interior>
          <KnockRings x={540} y={1260} at={ks} size={1.3} />
          {f >= ks[0] &&
            Array.from({ length: 26 }).map((_, i) => {
              const t = (f - ks[0]) / 40;
              return <circle key={i} cx={260 + random(`kd${i}`) * 560} cy={820 + t * (300 + random(`kv${i}`) * 500)} r={2 + (i % 3)} fill={amber(0.6 * Math.max(0, 1 - t))} />;
            })}
        </Stage>
      </CameraRig>
      <AnimatedCounter label="KNOCKS" steps={[{ f: 0, v: 0 }, ...ks.map((k, i) => ({ f: k, v: i + 1 }))]} x={64} y={1700} at={hl - 10} />
      <Grade vignette={0.9} pulse={ks.reduce((a, k) => Math.max(a, flashAt(f, k, 8)), 0) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 you knock back three times */
export const AnswerKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = series(hl + 3, 3, 10.5);
  const press = pressAt(f, ks);
  const shakeHand = Math.sin(f * 1.9) * 4;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1250 }, { f: hl, s: 1.1, x: 600, y: 1230 }, { f: dur, s: 1.16, x: 620, y: 1220 }]}>
        <Stage>
          {/* door planks, close-up */}
          <rect x={-600} y={0} width={2300} height={2100} fill="#2A1E18" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M ${-600 + i * 200} 0 L ${-600 + i * 200} 2100`} stroke={bg(0.6)} strokeWidth={10} />
          ))}
          <path d="M -600 900 L 1700 900" stroke="#3A2A20" strokeWidth={60} />
          <ellipse cx={600} cy={1240} rx={600} ry={520} fill="url(#halo)" opacity={0.55} />
          <g transform={`translate(${shakeHand} ${shakeHand * 0.6})`}>
            <KnockingFist x={450} y={1260} scale={1.25} press={press} rot={-14} />
          </g>
          <KnockRings x={540 + press * 50} y={1240} at={ks} color={C.fg} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="YOUR ANSWER" steps={[{ f: 0, v: 0 }, ...ks.map((k, i) => ({ f: k, v: i + 1 }))]} x={64} y={1700} at={4} />
      <Grade tone="warm" vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 the knocking moves into the walls */
export const WallsKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const early = [9, 24];
  const ks = series(hl, 3, 9);
  // crawler path inside the cavities (house coords → world: x=540+(px)*1.05, y=1820+(py)*1.05)
  const t = tw(f, [0, dur], [0, 1]);
  const px = kf(t, [0, 0.35, 0.55, 1], [-440, -440, 0, 0]);
  const py = kf(t, [0, 0.35, 0.55, 1], [-100, -560, -340, -560]);
  const W = (v: number) => 540 + v * 1.05;
  const H = (v: number) => 1820 + v * 1.05;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.9, x: 540, y: 1300 }, { f: hl - 10, s: 1.0, x: 540, y: 1330 }, { f: dur, s: 1.3, x: 560, y: 1400 }]}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="url(#sky)" />
          <HouseSection x={540} y={1820} scale={1.05} cavity={tw(f, [hl - 4, hl + 6], [0, 1])}>
            {/* you, at the table with the candle */}
            <Candle x={-160} y={-40} scale={0.45} lit={1} />
            <Viewer x={-300} y={-60} scale={0.45} rim="rim" />
            {/* crawler */}
            <g transform={`translate(${px} ${py})`}>
              <ellipse rx={16} ry={44} fill={bg(1)} stroke={red(0.6)} strokeWidth={3} />
              <circle cx={-5} cy={-28} r={3.5} fill={C.red} />
              <circle cx={5} cy={-28} r={3.5} fill={C.red} />
            </g>
          </HouseSection>
          <KnockRings x={W(-440)} y={H(-200)} at={early} size={0.8} />
          <KnockRings x={W(px)} y={H(py)} at={ks} size={0.9} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 6} x={620} y={1640} tx={520} ty={800} label="INSIDE THE WALL" sub="HOLLOW · 4 INCHES WIDE" accent />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 five knocks under your feet */
export const FloorKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = series(3, 5, 8.4);
  const sh = knockShake(f, ks, 8);
  const seep = tw(f, [hl - 6, hl + 12], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 1400 }, { f: hl, s: 1.14, x: 540, y: 1420 }, { f: dur, s: 1.2, x: 540, y: 1440 }]} shakeAt={ks[0]} shakeAmount={7}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#120F16" />
          <ellipse cx={540} cy={1000} rx={700} ry={400} fill="url(#halo)" opacity={0.25} />
          {/* floorboards in perspective */}
          {Array.from({ length: 14 }).map((_, i) => {
            const y0 = 900 + i * i * 7 + i * 30;
            const k = ks[i % 5];
            const jump = f >= k ? -18 * Math.exp(-(f - k) / 3) : 0;
            return (
              <g key={i} transform={`translate(0 ${jump * (i % 2)})`}>
                <rect x={-600} y={y0} width={2300} height={30 + i * 8} fill={i % 2 ? "#2A1E18" : "#241A15"} />
                <rect x={-600} y={y0 + 26 + i * 8} width={2300} height={6} fill={red(0.6 * seep)} filter="url(#blur4)" />
              </g>
            );
          })}
          {/* boots */}
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${540 + s * 150 + sh * 0.4} 1640)`} filter="url(#rim)">
              <rect x={-60} y={-420} width={120} height={330} rx={20} fill="#1E3A4C" />
              <path d="M -70 -110 C -70 -170 70 -170 80 -110 L 150 -50 C 170 -24 160 10 130 10 L -80 10 Z" fill="#3A2A20" />
              <path d="M -80 -2 L 150 -2" stroke={fg(0.45)} strokeWidth={10} />
              {[0, 1, 2].map((j) => (
                <path key={j} d={`M -26 ${-140 + j * 22} l 52 -8`} stroke={amber(0.6)} strokeWidth={5} />
              ))}
            </g>
          ))}
          {/* dust bursts */}
          {ks.map((k, ki) =>
            f >= k
              ? Array.from({ length: 10 }).map((_, i) => {
                  const a = (f - k) / 26;
                  if (a > 1) return null;
                  const x0 = 240 + ki * 150 + random(`fx${ki}${i}`) * 120;
                  return <circle key={`${ki}${i}`} cx={x0 + (random(`fd${ki}${i}`) - 0.5) * 80 * a} cy={1660 - a * (120 + random(`fh${ki}${i}`) * 160)} r={3 + (i % 3)} fill={fg(0.5 * (1 - a))} />;
                })
              : null,
          )}
        </Stage>
      </CameraRig>
      <AnimatedCounter label="KNOCKS" steps={[{ f: 0, v: 0 }, ...ks.map((k, i) => ({ f: k, v: i + 1 }))]} x={64} y={600} at={0} />
      <Grade vignette={0.9} pulse={seep * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 seven knocks on the window behind you */
export const WindowKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = series(hl - 6, 7, 6.6);
  const bolt = flashAt(f, hl + 36, 5);
  const shown = 0.35 + 0.65 * bolt;
  const turn = tw(f, [hl - 4, hl + 14], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1200 }, { f: hl, s: 1.08, x: 640, y: 1100 }, { f: hl + 36, s: 1.2, x: 720, y: 1000 }, { f: dur, s: 1.16, x: 700, y: 1040 }]} shakeAt={hl + 36} shakeAmount={10}>
        <Stage>
          <defs>
            <clipPath id="kbWin">
              <rect x={620} y={560} width={360} height={460} />
            </clipPath>
          </defs>
          <Interior lamp={0.3} flash={bolt} window>
            <g clipPath="url(#kbWin)">
              <rect x={620} y={560} width={360} height={460} fill={violet(0.2 + 0.5 * bolt)} />
              <KnockBack x={674 + knockShake(f, ks, 3)} y={1340} scale={0.8} knock={1 - pressAt(f, ks) * 0.15} mode={bolt > 0.3 ? "full" : "shadow"} opacity={shown} eyes={1} />
            </g>
          </Interior>
          <KnockRings x={850} y={800} at={ks} size={0.7} />
          <WandererFace x={330} y={1450} scale={1.35} wide={0.4 + 0.6 * turn} gaze={turn} turn={turn * 0.6} breath={Math.sin(f * 0.3) * 3} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="KNOCKS" steps={[{ f: 0, v: 0 }, ...ks.map((k, i) => ({ f: k, v: i + 1 }))]} x={64} y={1700} at={hl - 8} />
      {bolt > 0 && <AbsoluteFill style={{ background: fg(0.3 * bolt) }} />}
      <Grade vignette={0.88} pulse={bolt * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 you lose count */
export const CountKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = series(0, 9, 5.1);
  const lost = f >= hl;
  const n = lost ? "??" : String(8 + Math.floor(f / 3) * 3 + Math.floor(random(`n${Math.floor(f / 3)}`) * 9)).padStart(2, "0");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1260 }, { f: hl, s: 1.18, x: 540, y: 1240 }, { f: dur, s: 1.28, x: 540, y: 1230 }]} shakeAt={hl} shakeAmount={16}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#120F16" />
          <ellipse cx={540} cy={1260} rx={620} ry={620} fill="url(#halo)" opacity={0.35} />
          <WandererFace x={540} y={1300} scale={2.0} wide={1} gaze={Math.sin(f * 0.9) * 0.9} breath={Math.sin(f * 0.6) * 5} sweat={tw(f, [0, dur], [0, 1])} />
          {ks.map((k, i) => (
            <KnockRings key={i} x={120 + random(`cx${i}`) * 840} y={700 + random(`cy${i}`) * 1100} at={[k]} size={0.8} />
          ))}
        </Stage>
      </CameraRig>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1660, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 6, color: fg(0.7) }}>KNOCKS</div>
        <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1, color: lost ? C.red : C.fg, transform: `translateX(${lost ? Math.sin(f * 7) * 6 : 0}px)`, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      </div>
      <Grade vignette={0.9} pulse={lost ? 0.7 : 0.2} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 total silence */
export const SilenceKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const still = f >= hl - 6;
  const ff = still ? hl - 6 : f; // the world stops moving
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.3, x: 540, y: 1280 }]} drift={still ? 0.1 : 1}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#120F16" />
          <rect x={-600} y={1560} width={2300} height={600} fill="#2A1E18" />
          <Candle x={540} y={1570} scale={2.3} lit={1} still={still} />
          {Array.from({ length: 18 }).map((_, i) => (
            <circle key={i} cx={200 + random(`sd${i}`) * 680} cy={700 + ((random(`sy${i}`) * 900 + ff * (0.6 + random(`ss${i}`))) % 900)} r={2.5} fill={amber(0.5)} />
          ))}
        </Stage>
      </CameraRig>
      <TimelineHeader time="03:33" place="NO SOUND" at={hl} y={600} accent />
      <Grade vignette={still ? 0.95 : 0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 the farmer's voice: let me in */
export const VoiceKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const fingers = tw(f, [hl + 4, dur - 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1340 }, { f: hl, s: 1.08, x: 540, y: 1420 }, { f: dur, s: 1.4, x: 540, y: 1660 }]}>
        <Stage>
          <Interior lamp={0.15} window={false}>
            <FrontDoor x={540} y={1880} scale={1.02} light={1} />
          </Interior>
          {/* two feet-shaped gaps in the light */}
          <rect x={380} y={1868} width={70} height={14} fill={C.bg} />
          <rect x={600} y={1868} width={70} height={14} fill={C.bg} />
          {/* long fingers sliding in under the door */}
          {[420, 470, 520, 600, 650].map((fx, i) => (
            <path key={i} d={`M ${fx} 1880 q ${(i - 2) * 6} ${30 * fingers} ${(i - 2) * 14} ${(60 + i * 10) * fingers}`} stroke="#C9C2D8" strokeWidth={12} strokeLinecap="round" fill="none" opacity={fingers > 0.02 ? 1 : 0} />
          ))}
        </Stage>
      </CameraRig>
      <VoicePanel y={600} label="“IT'S OVER… LET ME IN.” · FARMER?" color={C.amber} appear={tw(f, [hl - 30, hl - 14], [0, 1])} />
      <Grade vignette={0.9} pulse={fingers * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 you don't open, you knock back once */
export const OnceKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const k = hl + 3;
  const slam = hl + 27;
  const press = pressAt(f, [k]);
  const sh = knockShake(f, [slam, slam + 4], 26);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1250 }, { f: hl, s: 1.1, x: 600, y: 1230 }, { f: dur, s: 1.05, x: 560, y: 1240 }]} shakeAt={slam} shakeAmount={22}>
        <Stage>
          <g transform={`translate(${sh} 0)`}>
            <rect x={-600} y={0} width={2300} height={2100} fill="#2A1E18" />
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d={`M ${-600 + i * 200} 0 L ${-600 + i * 200} 2100`} stroke={bg(0.6)} strokeWidth={10} />
            ))}
            <path d="M -600 900 L 1700 900" stroke="#3A2A20" strokeWidth={60} />
            {/* scratches appear after the slam */}
            {f >= slam &&
              [0, 1, 2, 3].map((i) => (
                <path key={i} d={`M ${640 + i * 40} ${700 + i * 12} l ${60 + i * 6} ${520 * tw(f, [slam, slam + 12], [0, 1])}`} stroke={fg(0.55)} strokeWidth={6} strokeLinecap="round" />
              ))}
          </g>
          <ellipse cx={600} cy={1240} rx={600} ry={520} fill="url(#halo)" opacity={0.45} />
          <KnockingFist x={450} y={1260} scale={1.25} press={press} rot={-14} />
          <KnockRings x={540 + press * 50} y={1240} at={[k]} color={C.fg} />
          <KnockRings x={760} y={980} at={[slam]} size={1.6} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="YOUR ANSWER" steps={[{ f: 0, v: 0 }, { f: k, v: 1 }]} x={64} y={1700} at={4} />
      {f >= slam && <AbsoluteFill style={{ background: red(0.35 * flashAt(f, slam, 6)) }} />}
      <Grade vignette={0.9} pulse={flashAt(f, slam, 10) * 0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 sunrise: the farmer finds you asleep */
export const DawnKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const sun = tw(f, [0, hl + 10], [0.2, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 480, y: 1350 }, { f: hl, s: 1.0, x: 540, y: 1320 }, { f: dur, s: 1.06, x: 600, y: 1320 }]}>
        <Stage>
          <Interior lamp={0.1} window={false}>
            <FrontDoor x={160} y={1880} scale={0.82} light={0} />
            {/* window with dawn */}
            <rect x={640} y={600} width={340} height={440} fill={dawn(0.25 + 0.5 * sun)} stroke={fg(0.4)} strokeWidth={10} />
            <path d="M 810 600 L 810 1040 M 640 820 L 980 820" stroke={fg(0.4)} strokeWidth={8} />
          </Interior>
          {/* sun beams */}
          <path d="M 640 600 L 980 600 L 700 1900 L 80 1900 Z" fill={dawn(0.16 * sun)} />
          <path d="M 700 640 L 900 640 L 520 1900 L 240 1900 Z" fill={amber(0.12 * sun)} />
          <Sleeper x={250} y={1840} scale={1.3} breath={Math.sin(f * 0.08) * 4} />
          <Farmer x={800} y={1840} scale={1.55} hold="mug" reach={0.25} />
        </Stage>
      </CameraRig>
      <TimelineHeader time="06:12" place="SUNRISE" at={hl} y={600} />
      <Grade tone="warm" vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 you show him the note */
export const ShowKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lift = tw(f, [0, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 560, y: 1300 }, { f: dur, s: 1.12, x: 600, y: 1200 }]}>
        <Stage>
          <Interior lamp={0.1} window={false} />
          <path d="M 300 500 L 1000 500 L 1300 2000 L 0 2000 Z" fill={dawn(0.12)} />
          <Farmer x={860} y={1980} scale={2.05} hold="mug" reach={0} />
          <Note x={560} y={1320 - 140 * lift} scale={0.52} rot={6} lines={RULE} />
          {/* the viewer's arm + shoulder, over-the-shoulder */}
          <path d={`M 120 2000 C 200 1700 360 ${1560 - 120 * lift} 470 ${1480 - 140 * lift}`} stroke="#1E3A4C" strokeWidth={90} fill="none" strokeLinecap="round" />
          <circle cx={480} cy={1470 - 140 * lift} r={44} fill="#D6B49A" />
          <Viewer x={140} y={1850} scale={1.6} rim="rim" />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 "I never gave you a note." */
export const NeverKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const frown = tw(f, [0, hl], [0.2, 1]);
  const x = tw(f, [hl, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1220 }, { f: hl, s: 1.12, x: 540, y: 1180 }, { f: dur, s: 1.2, x: 540, y: 1160 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#1A1410" />
          <ellipse cx={540} cy={1100} rx={700} ry={700} fill="url(#haloDawn)" opacity={0.6} />
          <FarmerFace x={540} y={1180} scale={1.45} frown={frown} wide={0.2 + 0.5 * x} gaze={-0.4} />
        </Stage>
      </CameraRig>
      {/* inset: the note, crossed out */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [hl - 8, hl], [0, 1])}>
          <rect x={64} y={1560} width={300} height={300} rx={12} fill={bg(0.85)} stroke={fg(0.35)} strokeWidth={3} />
          <Note x={214} y={1710} scale={0.3} rot={-4} lines={RULE} />
          <path d={`M 90 1590 L ${90 + 250 * x} ${1590 + 250 * x} M 340 1590 L ${340 - 250 * x} ${1590 + 250 * x}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </g>
      </svg>
      <Grade tone="warm" vignette={0.85} pulse={flashAt(f, hl, 10) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 the handwriting is yours */
export const YoursKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const link = tw(f, [hl - 2, hl + 16], [0, 1]);
  const JOURNAL = ["DAY 41.", "IF SOMETHING", "KNOCKS,", "KNOCK BACK", "THE SAME"];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.98, x: 540, y: 1240 }, { f: hl, s: 1.04, x: 540, y: 1240 }, { f: dur, s: 1.1, x: 540, y: 1250 }]} shakeAt={hl} shakeAmount={8}>
        <Stage>
          <rect x={-600} y={0} width={2300} height={2100} fill="#1A1410" />
          <ellipse cx={540} cy={1250} rx={760} ry={640} fill="url(#halo)" opacity={0.4} />
          <Note x={290} y={1250} scale={0.6} rot={-4} lines={RULE} />
          {/* the viewer's journal: dark leather cover behind a page */}
          <rect x={560} y={960} width={460} height={590} rx={16} fill="#3A2A20" transform="rotate(3 790 1250)" />
          <Note x={790} y={1250} scale={0.6} rot={3} lines={JOURNAL} />
          {/* matching lines */}
          {[0, 1, 2, 3].map((i) => {
            const y1 = 1250 + (-300 + i * 112) * 0.6 - 12;
            const y2 = 1250 + (-300 + (i + 1) * 112) * 0.6 - 12;
            return <path key={i} d={`M 440 ${y1} L ${440 + 220 * link} ${y1 + (y2 - y1) * link}`} stroke={C.red} strokeWidth={5} strokeDasharray="14 8" opacity={link} />;
          })}
          <text x={290} y={930} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={4} fill={fg(0.75)}>THE NOTE</text>
          <text x={790} y={930} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={4} fill={fg(0.75)}>YOUR JOURNAL</text>
        </Stage>
      </CameraRig>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1660, textAlign: "center", fontFamily: FONT, opacity: tw(f, [hl + 8, hl + 18], [0, 1]) }}>
        <div style={{ display: "inline-block", border: `4px solid ${C.red}`, padding: "10px 26px", background: bg(0.85), color: C.red, fontWeight: 900, fontSize: 46, letterSpacing: 4 }}>
          HANDWRITING MATCH · 100%
        </div>
      </div>
      {f >= hl && <AbsoluteFill style={{ background: red(0.3 * flashAt(f, hl, 7)) }} />}
      <Grade tone="warm" vignette={0.85} pulse={flashAt(f, hl, 12) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 something knocks back */
export const EndKbScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = series(hl + 9, 3, 12);
  const eyes = tw(f, [hl + 40, hl + 52], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 540, y: 1200 }, { f: hl + 50, s: 1.5, x: 540, y: 1000 }, { f: dur, s: 1.55, x: 540, y: 990 }]}>
        <Stage>
          <rect x={-600} y={-200} width={2400} height={2400} fill="url(#sky)" />
          <rect x={-600} y={900} width={2400} height={700} fill={dawn(0.12)} filter="url(#blur30)" />
          <Hills y={1520} />
          <Windmill x={130} y={1500} scale={0.8} rot={f * 0.6} />
          <Farmhouse x={560} y={1560} scale={0.82} window={0} porch={0} />
          {/* red eyes in the attic window */}
          <circle cx={548} cy={1560 - 640 * 0.82} r={6} fill={red(eyes)} />
          <circle cx={572} cy={1560 - 640 * 0.82} r={6} fill={red(eyes)} />
          <KnockRings x={420} y={1250} at={ks} size={1.1} />
          <Wanderer x={kf(f, [0, dur], [260, 40])} y={1760} scale={0.5} phase={f * 0.2} stride={1} flip rim="rimR" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.85} pulse={ks.reduce((a, k) => Math.max(a, flashAt(f, k, 8)), 0) * 0.5} />
      <EndTitle dur={dur} code="M-04" pre="THE" word="KNOCK-BACK" />
    </AbsoluteFill>
  );
};
