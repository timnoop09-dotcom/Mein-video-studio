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
import { Viewer } from "../components/Cinema";
import { Cottage } from "../components/Village";
import { Mirror } from "../components/Apartment";
import { Chapel, Cliff, FoldedRobe, NightSea, RecorderPhone, SaltLine, VoiceLanes } from "../components/Coast";
import { SaltSinger } from "../components/characters/SaltChoir";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);

/** floating music notes drifting from (x,y) toward dx */
const Notes: React.FC<{ x: number; y: number; dx?: number; dy?: number; a?: number; n?: number; scale?: number; color?: string; shatter?: number }> = ({ x, y, dx = 200, dy = -300, a = 1, n = 5, scale = 1, color, shatter = 0 }) => {
  const f = useCurrentFrame();
  if (a <= 0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const t = (f * 0.015 + i / n) % 1;
        const px = x + dx * t + Math.sin(t * 7 + i) * 30;
        const py = y + dy * t;
        return (
          <g key={i} transform={`translate(${px} ${py}) scale(${scale}) rotate(${shatter * (i % 2 ? 40 : -40)})`} opacity={a * Math.sin(Math.PI * t)}>
            <ellipse cx={0} cy={0} rx={12} ry={9} fill={color ?? moon(0.85)} transform="rotate(-20)" />
            <path d="M 11 -2 L 11 -42 L 28 -34" stroke={color ?? moon(0.85)} strokeWidth={4} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** cottage doorway close-up with threshold */
const Doorstep: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={-600} y={-300} width={2300} height={2600} fill="#141A1E" />
    <rect x={160} y={300} width={760} height={1220} fill="#3A2A1E" filter="url(#rim)" />
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M ${160 + i * 127} 300 L ${160 + i * 127} 1520`} stroke={bg(0.4)} strokeWidth={6} />
    ))}
    <circle cx={840} cy={960} r={18} fill={amber(0.7)} />
    <rect x={60} y={1520} width={960} height={70} fill="#5A5A58" filter="url(#rim)" />
    <rect x={-600} y={1590} width={2300} height={900} fill="#1A1E20" />
    {children}
  </g>
);

/* ------------------------------------------------------------------ s03 a cottage on a cliff above the sea */
export const CoastChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 380, y: 1300 }, { f: hl, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 0.96, x: 560, y: 1240 }]}>
        <Stage>
          <NightSea y={1260} mx={820} />
          <Cliff cy={1380} edge={560} />
          <Cottage x={200} y={1380} scale={0.9} lit={1} />
          <Wanderer x={kf(f, [0, dur], [420, 470])} y={1380} scale={0.62} phase={f * 0.2} stride={0.8} rim="rimR" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="21:30" place="GRAYWICK HEAD · CLIFF COTTAGE" at={6} y={1720} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 a chapel with no doors */
export const ChapelChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl - 20, s: 1.1, x: 560, y: 1350 }, { f: dur, s: 1.16, x: 560, y: 1380 }]}>
        <Stage>
          <NightSea y={1150} mx={300} />
          <path d="M -600 1720 C -200 1640 200 1700 400 1680 C 700 1650 900 1700 1700 1660 L 1700 2400 L -600 2400 Z" fill="#1A2024" filter="url(#rim)" />
          <Chapel x={580} y={1700} scale={1.15} glow={0.4} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl - 4} x={90} y={1760} tx={562} ty={1250} label="NO DOOR" sub="BUILT 1702 · NEVER OPENED" accent />
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 rule one: keep the salt line unbroken */
export const Rule1ChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pour = tw(f, [10, hl - 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.15, x: 540, y: 1450 }, { f: dur, s: 1.2, x: 540, y: 1470 }]}>
        <Stage>
          <Doorstep>
            <SaltLine x0={100} x1={100 + 820 * pour} y={1640} thick={26} />
            <g transform={`translate(${100 + 820 * pour} 1500) rotate(${pour < 1 ? 120 : 0})`}>
              <rect x={-40} y={-90} width={80} height={110} rx={10} fill={fg(0.85)} filter="url(#rim)" />
              <rect x={-40} y={-90} width={80} height={24} rx={6} fill="#4A5A64" />
              <text x={0} y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill={C.bg}>
                SALT
              </text>
            </g>
          </Doorstep>
        </Stage>
      </CameraRig>
      <RuleChip n="01" label="THE LANDLADY'S NOTE" at={4} y={460} />
      <Grade tone="warm" vignette={0.84} pulse={flashAt(f, hl, 10) * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule two: never sing along */
export const Rule2ChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 540, y: 1320 }, { f: dur, s: 1.16, x: 540, y: 1330 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#12161A" />
          <ellipse cx={540} cy={1200} rx={640} ry={640} fill="url(#haloCold)" opacity={0.3} />
          <WandererFace x={540} y={1260} scale={1.9} wide={0.4} closed={0.2} />
        </Stage>
      </CameraRig>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={tw(f, [20, 30], [0, 1])}>
          <rect x={90} y={1690} width={900} height={140} rx={14} fill={bg(0.85)} stroke={fg(0.3)} strokeWidth={2} />
          <text x={120} y={1734} fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={fg(0.8)}>
            YOUR VOICE
          </text>
          {Array.from({ length: 40 }).map((_, i) => {
            const h = f < hl ? 8 + Math.abs(Math.sin(i * 0.8 + f * 0.2)) * 40 : 4;
            return <rect key={i} x={120 + i * 21} y={1782 - h / 2} width={12} height={h} rx={3} fill={fg(0.5)} />;
          })}
          <path d={`M 110 1782 L ${110 + 860 * tw(f, [hl - 4, hl + 8], [0, 1])} 1782`} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        </g>
      </svg>
      <RuleChip n="02" label="THE LANDLADY'S NOTE" at={4} y={460} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 at midnight the singing begins */
export const MidnightChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const sing = tw(f, [hl - 10, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.1, x: 600, y: 1220 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#14161C" />
          <rect x={560} y={560} width={420} height={600} fill="#0C1626" stroke="#3A3440" strokeWidth={26} />
          <ellipse cx={770} cy={860} rx={400} ry={460} fill="url(#haloCold)" opacity={0.3 + 0.5 * sing} />
          <path d="M 770 560 L 770 1160 M 560 860 L 980 860" stroke="#3A3440" strokeWidth={16} />
          <Notes x={760} y={900} dx={-420} dy={200} a={sing} n={6} />
          <rect x={-600} y={1500} width={2300} height={900} fill="#1C1A24" />
          <rect x={-200} y={1420} width={900} height={200} rx={20} fill="#2A2638" filter="url(#rim)" />
          <Viewer x={260} y={1560} scale={1.4} turn={0.5} rim="rimR" />
          {/* bedside clock */}
          <rect x={150} y={1180} width={240} height={110} rx={12} fill="#0A0A0E" stroke={fg(0.2)} strokeWidth={3} />
          <text x={270} y={1260} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill={C.red}>
            {f < 10 ? "23:59" : "00:00"}
          </text>
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 voices rising from the water */
export const VoicesChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1150 }, { f: dur, s: 1.08, x: 540, y: 1250 }]}>
        <Stage>
          <NightSea y={1200} mx={540} glow={tw(f, [0, hl], [0.2, 1])} />
          {Array.from({ length: 9 }).map((_, i) => {
            const t = (f * 0.012 + i / 9) % 1;
            const cx = -100 + ((i * 197) % 1300);
            return <ellipse key={i} cx={cx} cy={1300 + (i % 3) * 120 - t * 260} rx={40 + t * 160} ry={10 + t * 40} fill="none" stroke={moon(0.45 * (1 - t))} strokeWidth={3} />;
          })}
          <Notes x={200} y={1350} dx={300} dy={-500} n={6} a={0.8} />
          <Notes x={820} y={1400} dx={-200} dy={-520} n={5} a={0.8} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="VOICES" steps={[3, 9, 17, 24, 36].map((v, i) => ({ f: i * 22, v }))} x={64} y={1700} at={4} />
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 pale figures walk out of the waves */
export const FiguresChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const w = tw(f, [0, dur], [0, 1]);
  const singers = [
    { x: 160, d: 0.2, p: 0 },
    { x: 380, d: 0.5, p: 1 },
    { x: 620, d: 0.35, p: 2 },
    { x: 860, d: 0.1, p: 3 },
    { x: 520, d: 0.75, p: 4 },
  ];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.06, x: 540, y: 1300 }, { f: dur, s: 1.1, x: 540, y: 1320 }]}>
        <Stage>
          <NightSea y={1100} mx={760} glow={0.6} />
          {singers
            .map((s) => ({ ...s, k: Math.min(1, s.d + w * 0.5) }))
            .sort((a, b) => a.k - b.k)
            .map((s, i) => {
              const y = kf(s.k, [0, 1], [1220, 1900]);
              const sc = kf(s.k, [0, 1], [0.32, 0.95]);
              const water = kf(s.k, [0, 1], [1160, 1800]);
              return (
                <g key={i}>
                  <SaltSinger x={s.x} y={y} scale={sc} phase={s.p} mouth={0.8} eyes={i === 4 && f > hl ? "hollow" : "sealed"} />
                  <rect x={s.x - 200 * sc} y={water} width={400 * sc} height={y - water + 20} fill="#0A1420" opacity={0.85} />
                  <ellipse cx={s.x} cy={water} rx={190 * sc} ry={16 * sc} fill="none" stroke={fg(0.4)} strokeWidth={3} />
                </g>
              );
            })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 so beautiful you start to hum */
export const HumChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.15, x: 560, y: 1300 }, { f: dur, s: 1.2, x: 570, y: 1320 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#12161C" />
          <ellipse cx={540} cy={1200} rx={640} ry={640} fill="url(#haloCold)" opacity={0.35} />
          <WandererFace x={500} y={1260} scale={1.9} closed={tw(f, [0, 40], [0, 0.65])} wide={0.1} breath={Math.sin(f * 0.1) * 3} />
          <Notes x={560} y={1400} dx={360} dy={-380} n={5} a={tw(f, [hl - 16, hl], [0, 1])} scale={1.3} />
        </Stage>
      </CameraRig>
      <Notes x={1100} y={700} dx={-300} dy={300} n={4} a={0.5} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 clamp your mouth shut */
export const CoverChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const slam = 12;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 570, y: 1320 }, { f: dur, s: 1.1, x: 540, y: 1280 }]} shakeAt={slam} shakeAmount={12}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#12161C" />
          <ellipse cx={540} cy={1200} rx={640} ry={640} fill="url(#haloRed)" opacity={0.3} />
          <WandererFace x={500} y={1260} scale={1.9} wide={kf(f, [0, slam, dur], [0.1, 1, 0.9])} handOverMouth={tw(f, [slam - 6, slam], [0, 1])} />
          {f >= slam &&
            Array.from({ length: 8 }).map((_, i) => {
              const t = Math.min(1, (f - slam) / 24);
              const a = (i / 8) * Math.PI * 2;
              return <path key={i} d={`M ${640 + Math.cos(a) * 200 * t} ${1420 + Math.sin(a) * 200 * t} l 14 -22`} stroke={moon(0.8 * (1 - t))} strokeWidth={6} strokeLinecap="round" />;
            })}
        </Stage>
      </CameraRig>
      {f >= slam && <AbsoluteFill style={{ background: red(0.25 * flashAt(f, slam, 6)) }} />}
      <Grade vignette={0.88} pulse={flashAt(f, slam, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 the wind blows across your doorstep */
export const WindChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const blow = tw(f, [10, dur], [0, 0.6]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 540, y: 1450 }, { f: dur, s: 1.35, x: 560, y: 1580 }]}>
        <Stage>
          <Doorstep>
            <SaltLine x0={100} x1={980} y={1640} thick={26} blow={blow} gap={0} />
          </Doorstep>
          {Array.from({ length: 14 }).map((_, i) => {
            const t = (f * 0.03 + i / 14) % 1;
            return <path key={i} d={`M ${-200 + t * 1500} ${1560 + (i % 5) * 26} l 140 -6`} stroke={fg(0.25 * Math.sin(Math.PI * t))} strokeWidth={3} strokeLinecap="round" />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 a gap opens in the salt line */
export const GapChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const gap = tw(f, [hl - 8, hl + 4], [0, 1]);
  const ring = tw(f, [hl, hl + 14], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.35, x: 560, y: 1580 }, { f: hl, s: 1.6, x: 600, y: 1620 }, { f: dur, s: 1.7, x: 600, y: 1620 }]} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <Doorstep>
            <SaltLine x0={100} x1={980} y={1640} thick={26} blow={0.6} gap={gap} gx={600} />
          </Doorstep>
          <circle cx={600} cy={1640} r={120} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray={`${754 * ring} 760`} transform="rotate(-90 600 1640)" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} pulse={flashAt(f, hl, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 wet footsteps stop right outside */
export const StepsChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const near = tw(f, [6, hl - 6], [0, 1]);
  const seep = tw(f, [hl, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.15, x: 540, y: 1420 }, { f: dur, s: 1.2, x: 540, y: 1440 }]}>
        <Stage>
          {/* inside: the door from the floor */}
          <rect x={-600} y={-300} width={2300} height={2600} fill="#0E0E12" />
          <rect x={140} y={300} width={800} height={1180} fill="#24180F" filter="url(#rim)" />
          <rect x={140} y={1480} width={800} height={14} fill={moon(0.75)} />
          <ellipse cx={540} cy={1500} rx={460} ry={60} fill={moon(0.18)} filter="url(#blur12)" />
          {/* two feet shadows in the light strip */}
          {[440, 640].map((fx, i) => (
            <rect key={i} x={fx - 50} y={1480} width={100} height={14} fill={bg(near)} />
          ))}
          <rect x={-600} y={1494} width={2300} height={900} fill="#16141A" />
          <path d="M 140 1494 L 940 1494 L 1300 2200 L -220 2200 Z" fill={moon(0.08)} />
          {[440, 640].map((fx, i) => (
            <path key={`s${i}`} d={`M ${fx - 50} 1494 L ${fx + 50} 1494 L ${fx + 50 + (fx - 540) * 0.9} ${1494 + 520 * near} L ${fx - 50 + (fx - 540) * 0.9 - 40} ${1494 + 520 * near} Z`} fill={bg(0.75 * near)} />
          ))}
          {/* water seeping in */}
          <path d={`M 160 1494 C 300 ${1494 + 160 * seep} 780 ${1494 + 200 * seep} 920 1494 Z`} fill={moon(0.25)} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} pulse={flashAt(f, hl, 12) * 0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 silence until morning */
export const SilenceChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const day = tw(f, [hl - 30, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.05, x: 540, y: 1250 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#14161C" />
          <rect x={300} y={560} width={480} height={680} fill={day > 0 ? `rgba(${Math.round(12 + 150 * day)},${Math.round(22 + 120 * day)},${Math.round(38 + 100 * day)},1)` : "#0C1626"} stroke="#3A3440" strokeWidth={26} />
          <ellipse cx={540} cy={900} rx={500} ry={560} fill="url(#haloDawn)" opacity={day * 0.6} />
          <path d="M 540 560 L 540 1240 M 300 900 L 780 900" stroke="#3A3440" strokeWidth={16} />
          <rect x={-600} y={1500} width={2300} height={900} fill="#1C1A24" />
          <rect x={-600} y={-300} width={2300} height={2600} fill={dawn(0.06 * day)} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="HOURS OF SILENCE" steps={[0, 1, 2, 3, 4, 5, 6].map((v) => ({ f: 20 + v * 12, v }))} x={64} y={1700} at={10} />
      <Grade tone={day > 0.5 ? "warm" : undefined} vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 play back the recording */
export const RecordChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 540, y: 1220 }, { f: dur, s: 1.12, x: 540, y: 1210 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#1E1C22" />
          <ellipse cx={900} cy={600} rx={700} ry={500} fill="url(#haloDawn)" opacity={0.4} />
          <RecorderPhone x={540} y={1250} scale={1.25} progress={tw(f, [hl, dur + 200], [0, 1])} />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 one of the voices is yours */
export const ChoirChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.04, x: 540, y: 1220 }, { f: dur, s: 1.06, x: 540, y: 1210 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#12141A" />
          <rect x={60} y={800} width={960} height={680} rx={20} fill={bg(0.8)} stroke={fg(0.2)} strokeWidth={3} />
          <text x={100} y={860} fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing={3} fill={fg(0.7)}>
            VOICE MEMO · 8 VOICES
          </text>
          <VoiceLanes x={100} y={930} w={760} lanes={8} you={5} lit={tw(f, [hl - 4, hl + 6], [0, 1])} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 your lips taste of salt */
export const LipsChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const salt = tw(f, [hl - 10, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 540, y: 1250 }, { f: dur, s: 1.16, x: 540, y: 1250 }]}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#3A3438" />
          <ellipse cx={540} cy={1250} rx={760} ry={620} fill="#5A5054" />
          <path d="M 240 1250 C 340 1130 460 1120 540 1160 C 620 1120 740 1130 840 1250 C 720 1270 620 1260 540 1270 C 460 1260 360 1270 240 1250 Z" fill="#8A5A5A" />
          <path d="M 240 1250 C 360 1290 460 1380 540 1380 C 620 1380 720 1290 840 1250 C 720 1270 620 1260 540 1270 C 460 1260 360 1270 240 1250 Z" fill="#9A6464" />
          <path d="M 240 1250 C 360 1268 460 1262 540 1270 C 620 1262 720 1268 840 1250" stroke="#2A1A1E" strokeWidth={6} fill="none" />
          {[330, 420, 520, 610, 700].map((cx, i) => (
            <path key={i} d={`M ${cx} ${1290 + (i % 2) * 20} l 8 30 l -6 18`} stroke="#5A3A3A" strokeWidth={3} fill="none" />
          ))}
          {Array.from({ length: 26 }).map((_, i) => {
            const t = i / 26;
            const cx = 250 + t * 580;
            const cy = 1250 + Math.sin(Math.PI * t) * (i % 2 ? 110 : -80);
            const tw2 = 0.5 + 0.5 * Math.sin(f * 0.3 + i);
            return <path key={i} d={`M ${cx} ${cy - 8} l 7 8 l -7 8 l -7 -8 Z`} fill={fg(0.9 * salt)} opacity={0.6 + 0.4 * tw2} />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 in the mirror your mouth is crusted white */
export const MirrorChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const crust = tw(f, [hl - 12, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: hl, s: 1.15, x: 540, y: 1240 }, { f: dur, s: 1.2, x: 540, y: 1230 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <rect x={-600} y={-300} width={2300} height={2600} fill="#1A2024" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M ${-600 + i * 200} -300 L ${-600 + i * 200} 2300`} stroke={fg(0.04)} strokeWidth={4} />
          ))}
          <Mirror x={540} y={1780} scale={1.25} id="ch">
            <WandererFace x={0} y={-400} scale={1.0} wide={0.9} />
            <g opacity={crust}>
              <ellipse cx={0} cy={-400 + 108} rx={60} ry={30} fill="none" stroke={fg(0.92)} strokeWidth={14} />
              {Array.from({ length: 14 }).map((_, i) => {
                const a = (i / 14) * Math.PI * 2;
                return <path key={i} d={`M ${Math.cos(a) * 66} ${-292 + Math.sin(a) * 34 - 6} l 6 6 l -6 6 l -6 -6 Z`} fill={fg(0.95)} />;
              })}
            </g>
          </Mirror>
          <rect x={160} y={1780} width={760} height={60} fill="#C9D2D6" filter="url(#rim)" />
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} pulse={flashAt(f, hl, 12) * 0.4} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 a white robe waiting with your name */
export const BeachChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1250 }, { f: hl, s: 1.3, x: 540, y: 1500 }, { f: dur, s: 1.35, x: 540, y: 1510 }]}>
        <Stage>
          <NightSea y={1150} mx={820} moonY={760} />
          <path d="M -600 1400 C -100 1360 500 1420 1700 1380 L 1700 2400 L -600 2400 Z" fill="#2A2A2E" />
          <path d="M -600 1400 C -100 1360 500 1420 1700 1380" stroke={fg(0.4)} strokeWidth={4} fill="none" />
          <FoldedRobe x={540} y={1640} scale={1.1} name="[ YOUR NAME ]" glow={tw(f, [0, hl], [0.2, 0.8])} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 you'll be singing the lead */
export const EndChScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const part = tw(f, [hl - 20, hl + 30], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 540, y: 1280 }, { f: dur, s: 1.14, x: 540, y: 1290 }]}>
        <Stage>
          <NightSea y={1050} mx={540} moonY={640} glow={0.8} />
          {[-1, 1].map((side) =>
            [0, 1, 2].map((i) => (
              <SaltSinger key={`${side}${i}`} x={540 + side * (180 + i * 150 + part * 80)} y={1500 - i * 70} scale={0.62 - i * 0.08} phase={i + side} mouth={0.9} />
            )),
          )}
          {/* the empty place at the front */}
          <ellipse cx={540} cy={1560} rx={150} ry={26} fill={moon(0.35 * part)} filter="url(#blur4)" />
          <ellipse cx={540} cy={1300} rx={130} ry={300} fill={moon(0.12 * part)} filter="url(#blur12)" />
          <rect x={-600} y={1420} width={2300} height={1000} fill="#0A1420" opacity={0.7} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.88} />
      <EndTitle dur={dur} code="M-01" pre="THE SALT" word="CHOIR" />
    </AbsoluteFill>
  );
};
