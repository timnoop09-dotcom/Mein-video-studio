import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, bg, fg, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade, Lantern, Moon, Sea } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { MapPin } from "../components/MapPin";
import { Stone, VoiceCompare } from "../components/SetPieces";
import { Wanderer } from "../components/characters/Wanderer";
import { Ferryman } from "../components/characters/Ferryman";
import { Echowick } from "../components/characters/Echowick";
import { WandererFace } from "../components/characters/Faces";
import { kf, tw, wobble } from "../lib/anim";
import { SceneProps } from "./types";

const Sky: React.FC = () => <rect x={-800} y={-400} width={2700} height={2800} fill="url(#sky)" />;
const breathOf = (f: number, speed = 1) => Math.sin(f * 0.12 * speed) * 3;

/* ------------------------------------------------------------------ s03 dock */
export const DockScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ferryX = kf(f, [0, dur], [640, 900]);
  const ferryS = kf(f, [0, dur], [0.55, 0.38]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 470, y: 1250 }, { f: hl, s: 1.12, x: 560, y: 1260 }, { f: dur, s: 1.2, x: 620, y: 1250 }]}>
        <Stage>
          <Sky />
          <Moon x={830} y={820} r={60} />
          <Sea y={1190} h={1500} />
          {/* departing ferry: hull, cabin, stern light */}
          <g transform={`translate(${ferryX} 1190) scale(${ferryS})`}>
            <circle cx={60} cy={-80} r={140} fill="url(#halo)" opacity={0.8} />
            <path d="M -160 0 L 170 0 L 140 40 L -140 40 Z" fill={C.bg} stroke={fg(0.4)} strokeWidth={3} />
            <rect x={-60} y={-60} width={120} height={60} fill={C.bg} stroke={fg(0.4)} strokeWidth={3} />
            <rect x={-40} y={-48} width={24} height={18} fill={fg(0.8)} />
            <rect x={0} y={-48} width={24} height={18} fill={fg(0.8)} />
            <rect x={20} y={-110} width={14} height={50} fill={C.bg} stroke={fg(0.4)} strokeWidth={3} />
            <circle cx={150} cy={-20} r={8} fill={C.red} />
          </g>
          {/* pier */}
          <g>
            {[60, 220, 380, 540].map((px) => (
              <rect key={px} x={px} y={1400} width={22} height={260} fill={C.bg} stroke={fg(0.2)} strokeWidth={2} />
            ))}
            <rect x={-300} y={1380} width={1000} height={30} fill={C.bg} stroke={fg(0.35)} strokeWidth={3} />
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={i} x1={-300 + i * 62} y1={1383} x2={-300 + i * 62} y2={1408} stroke={fg(0.15)} strokeWidth={2} />
            ))}
            {/* bollard + rope */}
            <rect x={600} y={1340} width={34} height={42} rx={6} fill={C.bg} stroke={fg(0.4)} strokeWidth={3} />
            <path d="M 634 1352 C 700 1380 720 1430 700 1500" stroke={fg(0.35)} strokeWidth={4} fill="none" />
          </g>
          <Wanderer x={470} y={1382} scale={0.62} breath={breathOf(f)} look={f > hl + 10 ? 0.3 : 0} />
          {/* reflection of the ferry light */}
          <rect x={ferryX - 6} y={1215} width={12} height={160} fill={fg(0.12)} filter="url(#blur4)" />
        </Stage>
        <Fog density={0.55} y={1250} height={500} seed={5} />
      </CameraRig>
      <TimelineHeader time="23:47" place="HARROW POINT" at={4} />
      <CalloutLabel at={hl - 4} x={640} y={940} tx={kf(hl, [0, dur], [640, 900]) * 1.12 - 560 * 1.12 + 540 + 15} ty={1190 * 1.12 - 1260 * 1.12 + 960 - 25} label="LAST FERRY" sub="DEPARTED 23:40" accent />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 path */
const PATH_PTS: [number, number][] = [
  [180, 1700], [420, 1620], [640, 1560], [520, 1470], [330, 1400], [480, 1310], [700, 1250], [780, 1150],
];
export const PathScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const wx = kf(f, [0, dur], [150, 300]);
  const d = PATH_PTS.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.45, x: 300, y: 1500 }, { f: hl - 6, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 0.96, x: 560, y: 1200 }]}>
        <Stage>
          <Sky />
          <Moon x={260} y={760} r={44} />
          <Sea y={1330} h={700} opacity={0.8} />
          {/* headland */}
          <path d="M -400 2700 L -400 1390 C 100 1300 300 1250 500 1200 C 650 1160 720 1110 790 1090 C 880 1070 960 1080 1400 1110 L 1400 2700 Z" fill={C.bg} filter="url(#rim)" />
          <path d={d} stroke={fg(0.22)} strokeWidth={10} fill="none" strokeDasharray="2 18" strokeLinecap="round" />
          {/* dark lighthouse */}
          <g transform="translate(870 1090)" filter="url(#rim)">
            <path d="M -50 0 L -34 -360 L 34 -360 L 50 0 Z" fill={C.bg} />
            <rect x={-46} y={-410} width={92} height={50} fill={C.bg} stroke={fg(0.5)} strokeWidth={3} />
            <path d="M -50 -410 L 0 -460 L 50 -410 Z" fill={C.bg} />
            <path d="M -34 -300 L 34 -300 M -40 -200 L 40 -200 M -44 -100 L 44 -100" stroke={fg(0.18)} strokeWidth={10} />
          </g>
          {PATH_PTS.slice(1).map((p, i) => (
            <Lantern key={i} x={p[0] + 20} y={p[1]} scale={0.32 - i * 0.018} seed={i} cairn />
          ))}
          <Wanderer x={wx} y={kf(f, [0, dur], [1700, 1650])} scale={0.42} phase={f * 0.26} stride={1} breath={0} />
        </Stage>
        <Fog density={0.6} y={1500} height={600} seed={6} />
      </CameraRig>
      <CalloutLabel at={hl - 2} x={600} y={1500} tx={860 * 1.0 - 540 + 540} ty={(1090 - 420) - 1250 + 960} label="OLD LIGHTHOUSE PATH" sub="3.2 KM · 14 LANTERNS · NO LIGHT" align="left" />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 ferryman flashback */
export const FerrymanScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lean = kf(f, [20, 50], [0, 9]);
  const point = kf(f, [hl - 30, hl - 10], [0, 1]);
  const rewind = tw(f, [0, 12], [1, 0]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 520, y: 1320 }, { f: 50, s: 1.05, x: 540, y: 1300 }, { f: hl, s: 1.45, x: 610, y: 1180 }, { f: dur, s: 1.55, x: 620, y: 1160 }]}>
        <Stage>
          {/* ferry office wall + window + hanging lamp */}
          <rect x={-300} y={700} width={1700} height={1300} fill={fg(0.04)} />
          <ellipse cx={480} cy={950} rx={700} ry={600} fill="url(#halo)" opacity={0.45} />
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={i} x1={-300 + i * 80} y1={700} x2={-300 + i * 80} y2={1700} stroke={fg(0.05)} strokeWidth={3} />
          ))}
          <rect x={60} y={860} width={220} height={260} fill={C.bg} stroke={fg(0.4)} strokeWidth={6} />
          <path d="M 170 860 L 170 1120 M 60 990 L 280 990" stroke={fg(0.4)} strokeWidth={5} />
          {[0, 1, 2].map((i) => <path key={i} d={`M 70 ${1010 + i * 30} q 25 -8 50 0 t 50 0 t 50 0 t 50 0`} stroke={fg(0.25)} strokeWidth={2} fill="none" />)}
          {/* timetable board */}
          <g transform="translate(820 900)">
            <rect x={-110} y={0} width={220} height={150} fill={C.bg} stroke={fg(0.4)} strokeWidth={4} />
            <text x={0} y={42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} letterSpacing={3} fill={C.fg}>LAST FERRY</text>
            <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={C.red}>23:40</text>
          </g>
          <Lantern x={480} y={980} scale={0.6} cairn={false} seed={3} />
          <line x1={480} y1={700} x2={480} y2={872} stroke={fg(0.3)} strokeWidth={3} />
          <rect x={-300} y={1700} width={1700} height={1000} fill={C.bg} />
          <line x1={-300} y1={1700} x2={1400} y2={1700} stroke={fg(0.3)} strokeWidth={3} />
          <Wanderer x={260} y={1700} scale={0.9} breath={breathOf(f)} />
          <Ferryman x={700} y={1700} scale={0.95} lean={lean} point={point} breath={breathOf(f, 0.8)} lit={0.6} />
        </Stage>
      </CameraRig>
      {/* flashback treatment: frame + rewind streaks */}
      <AbsoluteFill style={{ border: `14px solid ${fg(0.12)}`, boxShadow: `inset 0 0 120px ${bg(0.9)}` }} />
      {rewind > 0 &&
        Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 600 + i * 110 + ((f * 37 + i * 53) % 90), height: 3, background: fg(0.4 * rewind) }} />
        ))}
      <TimelineHeader time="EARLIER · 21:10" place="FERRY OFFICE" at={2} y={1740} />
      <Grade vignette={0.85} tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule 1 */
export const Rule1Scene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const puff = tw(f, [hl + 14, hl + 30], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300, r: -1 }, { f: dur, s: 1.16, x: 540, y: 1270, r: 1 }]}>
        <Stage>
          <rect x={-300} y={1830} width={1700} height={800} fill={fg(0.03)} />
          <Lantern x={540} y={1840} scale={3.0} seed={1} lit={1 - 0.25 * puff * (Math.sin(f * 1.3) * 0.5 + 0.5)} />
          {/* breath / wind lines toward the flame, struck out */}
          <g opacity={puff} transform="translate(90 1380)">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M 0 ${i * 40} C 80 ${i * 40 - 20} 140 ${i * 40 + 20} ${200 * puff} ${i * 40}`} stroke={fg(0.6)} strokeWidth={6} fill="none" strokeLinecap="round" />
            ))}
            <path d="M -20 -40 L 240 140 M 240 -40 L -20 140" stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          </g>
          {/* warning finger of the ferryman, foreground right */}
          <g transform={`translate(${kf(f, [0, 18], [1240, 850])} 1420) rotate(-12)`} filter="url(#rimR)">
            <path d="M 0 400 L 20 60 C 22 20 60 10 80 30 L 90 180 Z" fill={C.bg} />
            <path d="M 18 70 L 4 -140 C 2 -170 40 -172 44 -140 L 56 60 Z" fill={C.bg} />
            <path d="M 60 40 C 100 30 120 60 110 90 L 90 120 Z" fill={C.bg} />
          </g>
        </Stage>
        <Fog density={0.5} y={1650} height={400} seed={7} />
      </CameraRig>
      <RuleChip n="01" at={4} />
      <CalloutLabel at={hl + 2} x={64} y={1700} tx={540} ty={1150} label="KEEP IT BURNING" sub="EVERY LANTERN, EVERY NIGHT" />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 rule 2 */
export const Rule2Scene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const dbl = tw(f, [20, 50], [0, 1]);
  const redOn = tw(f, [hl - 2, hl + 2], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 540, y: 1240 }, { f: dur, s: 1.14, x: 560, y: 1240 }]}>
        <Stage>
          <Sky />
          <circle cx={250} cy={1290} r={430} fill="url(#haloCold)" opacity={0.85} />
          <circle cx={830} cy={1290} r={430} fill={redOn > 0.5 ? "url(#haloRed)" : "url(#haloCold)"} opacity={0.85 * dbl} />
          <rect x={-300} y={1560} width={1700} height={1000} fill={C.bg} />
          <line x1={-300} y1={1560} x2={1400} y2={1560} stroke={fg(0.3)} strokeWidth={3} />
          <Wanderer x={250} y={1560} scale={1.2} breath={breathOf(f)} />
          <g opacity={dbl}>
            <Wanderer x={830 + (1 - dbl) * 60} y={1560} scale={1.2} flip breath={breathOf(f)} rim={redOn > 0.5 ? "rimRed" : "rimR"} />
          </g>
          <line x1={540} y1={1040} x2={540} y2={1560} stroke={fg(0.25)} strokeWidth={3} strokeDasharray="10 14" />
        </Stage>
        <Fog density={0.6} y={1500} height={500} seed={8} />
      </CameraRig>
      <RuleChip n="02" at={4} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <VoiceCompare x={120} y={1660} w={840} match={tw(f, [30, hl], [0, 1])} redOn={redOn} labelA="YOUR VOICE" labelB="VOICE IN THE FOG" appear={tw(f, [8, 20], [0, 1])} />
      </svg>
      <Grade pulse={redOn * Math.exp(-Math.max(0, f - hl) / 10)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 fog rolls in */
export const FogScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const dens = kf(f, [0, hl, dur], [0.3, 0.9, 1.6]);
  const wx = kf(f, [0, dur], [330, 560]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 420, y: 1420 }, { f: dur, s: 1.1, x: 640, y: 1400 }]}>
        <Stage>
          <Sky />
          <Sea y={1560} h={500} />
          {/* cliff edge with path */}
          <path d="M -400 1500 L 1600 1470 L 1600 1560 C 1200 1600 900 1560 600 1620 C 300 1700 -100 1640 -400 1700 Z" fill={C.bg} filter="url(#rim)" />
          <path d="M -400 1500 L 1600 1470" stroke={fg(0.3)} strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Lantern key={i} x={-50 + i * 310} y={1496 - i * 4} scale={0.42} seed={i} lit={i < 2 ? 1 : 1 - tw(f, [hl + i * 6, hl + 30 + i * 6], [0, 0.55])} />
          ))}
          <Wanderer x={wx} y={1494} scale={0.48} phase={f * 0.24} stride={1} breath={0} />
        </Stage>
        <Fog density={dens} y={1350} height={500} seed={9} speed={2.2} />
        <Fog density={dens * 0.7} y={1500} height={300} seed={10} speed={3} front />
      </CameraRig>
      <TimelineHeader time="00:06" place="CLIFF PATH · VISIBILITY 10 M" at={hl} accent />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 lanterns go dark */
const SNUFF0 = 15;
const SNUFF_GAP = 16.5;
export const LanternsScene: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  // 7 lanterns, far → near; 5 farthest go out one by one (synced to the snuff SFX)
  const L = Array.from({ length: 7 }).map((_, i) => {
    const depth = i / 6; // 0 far .. 1 near
    const side = i % 2 ? 1 : -1;
    const sc = 0.25 + depth * 1.1;
    const x = 540 + side * (40 + depth * 380);
    const y = 1050 + depth * 720;
    const outAt = i < 5 ? SNUFF0 + i * SNUFF_GAP : 9999;
    const lit = 1 - tw(f, [outAt, outAt + 4], [0, 1]);
    const smoke = tw(f, [outAt, outAt + 30], [0, 1]) * (1 - tw(f, [outAt + 30, outAt + 60], [0, 1]));
    return { i, sc, x, y, lit, smoke };
  });
  const steps = [{ f: 0, v: 7 }, ...[0, 1, 2, 3, 4].map((i) => ({ f: Math.round(SNUFF0 + i * SNUFF_GAP), v: 6 - i }))];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.25, x: 540, y: 1180 }]}>
        <Stage>
          <Sky />
          {/* receding path */}
          <path d="M 520 1030 L 560 1030 L 1314 2700 L -234 2700 Z" fill={fg(0.05)} />
          <path d="M 520 1030 L -234 2700 M 560 1030 L 1314 2700" stroke={fg(0.15)} strokeWidth={3} />
          {L.map((l) => (
            <Lantern key={l.i} x={l.x} y={l.y} scale={l.sc} lit={l.lit} smoke={l.smoke} seed={l.i} />
          ))}
        </Stage>
        <Fog density={kf(f, [0, dur], [0.8, 0.3])} y={1080} height={300} seed={11} />
      </CameraRig>
      <AnimatedCounter label="LANTERNS LIT" steps={steps} x={64} y={620} danger={3} />
      <Grade vignette={kf(f, [0, dur], [0.7, 0.95])} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 chime behind you */
export const ChimeScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const snap = tw(f, [hl - 1, hl + 4], [0, 1]);
  const rings = f - hl;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1330 }, { f: hl - 1, s: 1.05, x: 540, y: 1320 }, { f: hl + 6, s: 1.28, x: 500, y: 1250 }, { f: dur, s: 1.34, x: 490, y: 1240 }]} shakeAt={hl} shakeAmount={8}>
        <Stage>
          {/* red ripple rings from the fog behind (screen-left) */}
          {rings > 0 &&
            [0, 8, 16].map((d) => {
              const t = Math.max(0, rings - d);
              const r = 40 + t * 22;
              const o = Math.max(0, 1 - t / 30);
              return <circle key={d} cx={80} cy={1150} r={r} fill="none" stroke={C.red} strokeWidth={6} opacity={o} />;
            })}
          <WandererFace x={560} y={1290} scale={1.15} wide={0.25 + snap * 0.7} gaze={kf(f, [0, hl - 2, hl + 2], [0.4, 0.4, -1])} turn={kf(f, [0, hl - 1, hl + 4], [0.4, 0.4, -0.8])} breath={breathOf(f, 1.6)} sweat={tw(f, [hl, dur], [0, 0.9])} />
        </Stage>
        <Fog density={0.9} y={1100} height={500} seed={12} />
      </CameraRig>
      {f > hl && <CalloutLabel at={hl + 6} x={64} y={760} tx={150} ty={1100} label="♪ CHIME" sub="9 M BEHIND YOU" accent />}
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 footsteps matching yours */
const STEP0 = 9;
const STEP_GAP = 15;
export const FootstepsScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const redOn = tw(f, [hl - 2, hl + 3], [0, 1]);
  const n = 7;
  const prints = Array.from({ length: n }).map((_, i) => ({ i, at: STEP0 + i * STEP_GAP, x: 540 + (i % 2 ? 70 : -70), y: 1820 - i * 170 }));
  const lastY = 1820 - Math.min(n - 1, Math.max(0, Math.floor((f - STEP0) / STEP_GAP))) * 170;
  const steps = [{ f: 0, v: 0 }, ...prints.map((p) => ({ f: p.at + 1, v: p.i + 1 }))];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1500 }, { f: dur, s: 1.05, x: 540, y: Math.min(1500, lastY + 300) }]} drift={0.6}>
        <Stage>
          {/* gravel path top-down */}
          <rect x={250} y={-200} width={580} height={2400} fill={fg(0.05)} />
          {Array.from({ length: 160 }).map((_, i) => {
            const gx = 260 + ((i * 97) % 560);
            const gy = ((i * 173) % 2300) - 200;
            return <circle key={i} cx={gx} cy={gy} r={2 + (i % 3)} fill={fg(0.12)} />;
          })}
          <line x1={250} y1={-200} x2={250} y2={2200} stroke={fg(0.2)} strokeWidth={3} />
          <line x1={830} y1={-200} x2={830} y2={2200} stroke={fg(0.2)} strokeWidth={3} />
          {prints.map((p) => {
            const o = tw(f, [p.at, p.at + 4], [0, 1]);
            const o2 = tw(f, [p.at + 1, p.at + 5], [0, 1]);
            const col = redOn > 0.5 ? C.red : fg(0.55);
            return (
              <g key={p.i}>
                {/* your boot print */}
                <g transform={`translate(${p.x} ${p.y})`} opacity={o}>
                  <path d="M -22 -20 C -24 -60 22 -66 24 -24 C 26 4 16 14 14 22 L -16 22 C -18 10 -21 2 -22 -20 Z" fill={fg(0.8)} />
                  <path d="M -16 36 L 16 36 C 18 60 12 72 0 72 C -12 72 -18 60 -16 36 Z" fill={fg(0.8)} />
                  <path d="M -14 -30 L 14 -30 M -16 -10 L 16 -10 M -14 8 L 14 8" stroke={bg(0.7)} strokeWidth={4} />
                </g>
                {/* the other print: long, narrow, three-toed, right on top of yours a step behind */}
                <g transform={`translate(${p.x + (p.i % 2 ? 18 : -18)} ${p.y + 95})`} opacity={o2}>
                  <path d="M 0 60 C -10 30 -12 -10 -6 -40 M 0 60 C 2 20 4 -20 2 -56 M 0 60 C 10 30 16 -10 14 -38" stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" />
                </g>
              </g>
            );
          })}
        </Stage>
        <Fog density={0.5} y={900} height={600} seed={13} />
      </CameraRig>
      <AnimatedCounter label="STEPS MATCHED" steps={steps} x={64} y={620} danger={4} />
      <div style={{ position: "absolute", right: 64, top: 620, fontFamily: FONT, textAlign: "left", background: bg(0.85), padding: "14px 22px", borderRadius: 8, border: `2px solid ${fg(0.3)}` }}>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 3, color: C.fg }}>● YOU</div>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 3, color: redOn > 0.5 ? C.red : fg(0.6), marginTop: 8 }}>▲ NOT YOU</div>
      </div>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 something tall keeping pace */
export const StalkerScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ex = kf(f, [0, dur], [-40, 470]);
  const wx = kf(f, [0, dur], [640, 800]);
  const cam = { s: kf(f, [0, dur], [1.12, 1.0]), x: kf(f, [0, dur], [470, 590]), y: 1340 };
  // screen position of the ember for the callout (world → screen through the camera)
  const emberW = { x: ex + 156 * 0.8, y: 1600 - 790 * 0.8 };
  const sx = 540 + (emberW.x - cam.x) * cam.s;
  const sy = 960 + (emberW.y - cam.y) * cam.s;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.12, x: 470, y: 1340 }, { f: dur, s: 1.0, x: 590, y: 1340 }]}>
        <Stage>
          <Sky />
          <Moon x={880} y={830} r={40} />
          <rect x={-400} y={1600} width={2000} height={1100} fill={C.bg} />
          <line x1={-400} y1={1600} x2={1600} y2={1600} stroke={fg(0.25)} strokeWidth={3} />
          <Stone x={-80} y={1610} h={330} lean={-4} />
          <Echowick x={ex} y={1600} scale={0.8} phase={f * 0.12} stride={1} ember={0.7 + 0.3 * Math.sin(f * 0.3)} />
          <Stone x={130} y={1615} h={420} lean={3} />
          <Stone x={330} y={1612} h={300} lean={-2} />
          <Stone x={560} y={1618} h={380} lean={5} />
          <Stone x={1000} y={1610} h={340} lean={-3} />
          <Wanderer x={wx} y={1780} scale={0.5} phase={f * 0.27} stride={1} />
          <path d="M -400 1780 L 1600 1770" stroke={fg(0.2)} strokeWidth={3} />
        </Stage>
        <Fog density={0.75} y={1450} height={400} seed={14} />
      </CameraRig>
      <CalloutLabel at={hl - 2} x={640} y={880} tx={sx} ty={sy} label="HEIGHT: UNKNOWN" sub="KEEPING PACE · 40 M" accent />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 your own voice */
export const VoiceScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const redOn = tw(f, [hl - 2, hl + 2], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1200 }, { f: hl, s: 1.15, x: 540, y: 1160 }, { f: dur, s: 1.22, x: 540, y: 1150 }]}>
        <Stage>
          <WandererFace x={540} y={1210} scale={1.25} wide={kf(f, [0, hl], [0.35, 0.95])} gaze={wobble(f, 2, 2) * 0.6} breath={breathOf(f, 1.8)} sweat={tw(f, [10, dur], [0, 0.95])} />
        </Stage>
        <Fog density={0.8} y={1000} height={700} seed={15} />
      </CameraRig>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <VoiceCompare x={120} y={1600} w={840} match={tw(f, [25, hl - 4], [0, 1])} redOn={redOn} labelA="YOUR VOICE" labelB={redOn > 0.5 ? "MATCH · 100%" : "SOMETHING IN THE FOG"} appear={tw(f, [20, 32], [0, 1])} />
      </svg>
      <Grade vignette={0.9} pulse={redOn * Math.exp(-Math.max(0, f - hl) / 12)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 you do not answer */
export const SilenceScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const beat = (at: number) => Math.exp(-Math.max(0, f - at) / 6) * (f >= at ? 1 : 0);
  const pulse = beat(3) + beat(28) + beat(52) + beat(76);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 1260, r: 0 }, { f: dur, s: 1.25, x: 540, y: 1300, r: -2 }]}>
        <Stage>
          <WandererFace x={540} y={1240} scale={1.2} wide={0.6} closed={kf(f, [hl - 25, hl - 10], [0, 1])} handOverMouth={tw(f, [4, 22], [0, 1])} breath={breathOf(f, 2.2) + pulse * 3} sweat={tw(f, [0, dur], [0.3, 0.95])} />
        </Stage>
        <Fog density={kf(f, [0, dur], [0.6, 1.3])} y={1300} height={900} seed={16} front speed={1.5} />
      </CameraRig>
      <RuleChip n="02" at={hl - 4} label="KEPT · YOU STAY SILENT" />
      <Grade vignette={0.9} pulse={Math.min(1, pulse) * 0.7} />
    </AbsoluteFill>
  );
};
