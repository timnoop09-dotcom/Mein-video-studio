import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, cyan, dawn, fg, magenta, red, violet } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { MapPin } from "../components/MapPin";
import { Car, Door, MotelBuilding, NeonSign, Room } from "../components/Motel";
import { MothsOnGlass, Swarm, Moth } from "../components/Moths";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { Clerk } from "../components/characters/Clerk";
import { Mothwife } from "../components/characters/Mothwife";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const breathOf = (f: number, speed = 1) => Math.sin(f * 0.12 * speed) * 3;

/* ---------- shared scenery */
const NightSky: React.FC<{ dawnMix?: number }> = ({ dawnMix = 0 }) => (
  <g>
    <rect x={-800} y={-400} width={2700} height={2800} fill="url(#skyNeon)" />
    <rect x={-800} y={-400} width={2700} height={2800} fill={dawn(0.35 * dawnMix)} />
    {Array.from({ length: 60 }).map((_, i) => (
      <circle key={i} cx={-300 + random(`st${i}`) * 1700} cy={500 + random(`sy${i}`) * 700} r={1 + random(`sr${i}`) * 2} fill={fg(0.7 * (1 - dawnMix))} />
    ))}
  </g>
);
const Trees: React.FC<{ y: number; seed?: string; tint?: string }> = ({ y, seed = "t", tint }) => (
  <g>
    {Array.from({ length: 26 }).map((_, i) => {
      const x = -400 + i * 75 + random(`${seed}x${i}`) * 30;
      const h = 220 + random(`${seed}h${i}`) * 260;
      return <path key={i} d={`M ${x} ${y} L ${x + 50} ${y - h} L ${x + 100} ${y} Z`} fill={C.bg} stroke={tint ?? violet(0.35)} strokeWidth={3} />;
    })}
    <rect x={-400} y={y} width={2000} height={1200} fill={C.bg} />
  </g>
);
const Road: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-600} y={y} width={2400} height={220} fill={fg(0.06)} />
    {Array.from({ length: 16 }).map((_, i) => (
      <rect key={i} x={-600 + i * 160} y={y + 100} width={90} height={10} fill={amber(0.7)} />
    ))}
    <rect x={-600} y={y + 220} width={2400} height={1200} fill={C.bg} />
  </g>
);
const Flashback: React.FC<{ f: number }> = ({ f }) => {
  const rewind = tw(f, [0, 12], [1, 0]);
  return (
    <>
      <AbsoluteFill style={{ border: `14px solid ${violet(0.35)}`, boxShadow: `inset 0 0 140px ${bg(0.9)}` }} />
      {rewind > 0 &&
        Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 600 + i * 110 + ((f * 37 + i * 53) % 90), height: 3, background: i % 2 ? magenta(0.5 * rewind) : cyan(0.5 * rewind) }} />
        ))}
    </>
  );
};
/** Small voice-waveform panel (screen space). */
export const VoicePanel: React.FC<{ y: number; label: string; color: string; appear: number }> = ({ y, label, color, appear }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g opacity={appear}>
        <rect x={90} y={y} width={900} height={170} rx={14} fill={bg(0.85)} stroke={fg(0.3)} strokeWidth={2} />
        <text x={120} y={y + 44} fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={color}>{label}</text>
        {Array.from({ length: 56 }).map((_, i) => {
          const h = 8 + Math.abs(Math.sin(i * 0.7 + f * 0.5) * Math.sin(i * 0.21 + f * 0.13)) * 70;
          return <rect key={i} x={120 + i * 15} y={y + 112 - h / 2} width={9} height={h} rx={3} fill={color} />;
        })}
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ s03 car dies on Route 9 */
export const RoadScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const stopF = 40;
  const carX = kf(f, [0, stopF], [-80, 430]);
  const roll = kf(f, [0, stopF], [0, 720]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 300, y: 1330 }, { f: stopF, s: 1.1, x: 470, y: 1330 }, { f: dur, s: 1.25, x: 520, y: 1360 }]}>
        <Stage>
          <NightSky />
          <Trees y={1500} />
          <Road y={1500} />
          <ellipse cx={carX + 300} cy={1660} rx={260} ry={40} fill={amber(0.35)} filter="url(#blur12)" />
          <ellipse cx={carX - 260} cy={1660} rx={120} ry={30} fill={red(0.45 * (Math.floor(f / 8) % 2))} filter="url(#blur12)" />
          <Car x={carX} y={1640} scale={0.95} hazard={f > stopF - 8} steam={tw(f, [stopF, stopF + 20], [0, 1])} wheelRot={roll} />
          {f > stopF + 15 && <Wanderer x={kf(f, [stopF + 15, dur], [650, 720])} y={1660} scale={0.62} phase={f * 0.2} stride={0.7} />}
        </Stage>
        <Fog density={0.4} y={1450} height={300} seed={31} />
      </CameraRig>
      <TimelineHeader time="23:52" place="ROUTE 9 · NO SIGNAL" at={3} accent />
      <CalloutLabel at={hl - 6} x={560} y={1640} tx={700} ty={1080} label="ENGINE DEAD" sub="NEAREST TOWN: 38 MI" />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the Starlite Motel */
export const MotelScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 520, y: 1420 }, { f: dur, s: 1.15, x: 600, y: 1400 }]}>
        <Stage>
          <NightSky />
          <Trees y={1560} seed="m" tint={magenta(0.3)} />
          <MotelBuilding x={300} y={1700} scale={0.78} office={1} />
          <ellipse cx={540} cy={1720} rx={800} ry={60} fill={magenta(0.12)} filter="url(#blur12)" />
          <NeonSign x={880} y={1720} scale={0.72} on={tw(f, [0, 10], [0.3, 1])} />
          <Wanderer x={kf(f, [0, dur], [-40, 220])} y={1800} scale={0.5} phase={f * 0.25} stride={1} />
          <rect x={-600} y={1800} width={2400} height={900} fill={C.bg} />
          <line x1={-600} y1={1800} x2={1800} y2={1800} stroke={magenta(0.4)} strokeWidth={3} />
          {/* wet asphalt: neon reflections */}
          <ellipse cx={880} cy={1900} rx={200} ry={26} fill={magenta(0.45)} filter="url(#blur12)" />
          <ellipse cx={880} cy={1990} rx={150} ry={20} fill={cyan(0.4)} filter="url(#blur12)" />
          <ellipse cx={300} cy={1880} rx={420} ry={22} fill={amber(0.22)} filter="url(#blur12)" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-200 + i * 420} y={2050} width={200} height={10} fill={fg(0.12)} />)}
        </Stage>
      </CameraRig>
      <MapPin at={hl} x={300} y={980} label="STARLITE MOTEL" sub="ROUTE 9 · MILE 41" />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 the clerk, a key and a rule */
export const ClerkScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const keyX = kf(f, [25, 48], [620, 330]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 520, y: 1300 }, { f: 48, s: 1.05, x: 500, y: 1320 }, { f: hl, s: 1.4, x: 640, y: 1150 }, { f: dur, s: 1.48, x: 650, y: 1140 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1500} fill={violet(0.12)} />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-400 + i * 160} y={300} width={6} height={1500} fill={magenta(0.08)} />)}
          {/* key board */}
          <rect x={780} y={820} width={260} height={300} rx={10} fill={C.bg} stroke={amber(0.6)} strokeWidth={4} />
          {Array.from({ length: 9 }).map((_, i) => (
            <g key={i}>
              <circle cx={820 + (i % 3) * 90} cy={870 + Math.floor(i / 3) * 90} r={6} fill={fg(0.5)} />
              {i !== 6 && <path d={`M ${820 + (i % 3) * 90} ${876 + Math.floor(i / 3) * 90} l 0 34`} stroke={amber(0.9)} strokeWidth={5} />}
            </g>
          ))}
          {/* ceiling lamp + swarm */}
          <line x1={420} y1={300} x2={420} y2={700} stroke={fg(0.3)} strokeWidth={3} />
          <ellipse cx={420} cy={740} rx={360} ry={260} fill="url(#halo)" opacity={0.8} />
          <path d="M 360 700 L 480 700 L 450 750 L 390 750 Z" fill={amber(0.9)} />
          <Swarm cx={420} cy={760} r={220} n={16} seed="lamp" scale={0.55} />
          <Wanderer x={140} y={1760} scale={1.0} breath={breathOf(f)} />
          <Clerk x={720} y={1760} scale={1.15} keyReach={tw(f, [20, 45], [0, 1]) * (1 - tw(f, [55, 75], [0, 1]))} smile={0.4} breath={breathOf(f, 0.8)} />
          {/* counter */}
          <rect x={260} y={1470} width={900} height={700} fill={C.bg} stroke={fg(0.3)} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={290 + i * 175} y={1520} width={140} height={600} rx={8} fill={violet(0.1)} stroke={violet(0.35)} strokeWidth={3} />)}
          <rect x={250} y={1450} width={920} height={24} fill={cyan(0.7)} />
          <rect x={560} y={1560} width={300} height={70} rx={8} fill={amber(0.9)} />
          <text x={710} y={1608} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={4} fill={C.bg}>NIGHT DESK</text>
          <path d="M 960 1450 a 34 34 0 0 1 68 0 Z" fill={amber(0.95)} />
          <circle cx={994} cy={1408} r={6} fill={amber(0.95)} />
          {/* key with red tag 7 */}
          <g transform={`translate(${keyX} 1430)`}>
            <circle cx={0} cy={0} r={14} fill="none" stroke={amber(0.95)} strokeWidth={6} />
            <rect x={14} y={-4} width={50} height={8} fill={amber(0.95)} />
            <path d="M -14 0 L -40 14 L -70 14 L -70 -14 L -40 -14 Z" fill={C.red} />
            <text x={-52} y={8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={C.fg}>7</text>
          </g>
        </Stage>
      </CameraRig>
      <TimelineHeader time="23:58" place="FRONT OFFICE" at={2} />
      <Grade tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule 1: every light off */
const LightIcon: React.FC<{ kind: "lamp" | "bulb" | "tv"; x: number; y: number; on: number }> = ({ kind, x, y, on }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={-20} r={150} fill={kind === "tv" ? "url(#haloCyan)" : "url(#halo)"} opacity={on} />
    {kind === "lamp" && (
      <g>
        <path d="M -60 -90 L 60 -90 L 40 0 L -40 0 Z" fill={on > 0.5 ? amber(0.95) : fg(0.15)} stroke={fg(0.4)} strokeWidth={4} />
        <rect x={-6} y={0} width={12} height={80} fill={fg(0.4)} />
        <rect x={-50} y={80} width={100} height={14} rx={6} fill={fg(0.4)} />
      </g>
    )}
    {kind === "bulb" && (
      <g>
        <line x1={0} y1={-160} x2={0} y2={-80} stroke={fg(0.4)} strokeWidth={4} />
        <circle cx={0} cy={-30} r={50} fill={on > 0.5 ? amber(0.95) : fg(0.12)} stroke={fg(0.4)} strokeWidth={4} />
        <rect x={-20} y={-86} width={40} height={20} fill={fg(0.4)} />
      </g>
    )}
    {kind === "tv" && (
      <g>
        <rect x={-90} y={-90} width={180} height={130} rx={16} fill={on > 0.5 ? cyan(0.75) : fg(0.1)} stroke={fg(0.45)} strokeWidth={5} />
        <path d="M -40 60 L 0 40 L 40 60" stroke={fg(0.45)} strokeWidth={5} fill="none" />
      </g>
    )}
    <path d={on < 0.5 ? "M -50 110 L 50 110" : ""} stroke={C.red} strokeWidth={6} />
  </g>
);
export const Rule1MwScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const offs = [0, 6, 12].map((d) => 1 - tw(f, [hl + d, hl + d + 2], [0, 1]));
  const flipped = f >= hl;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1260 }, { f: dur, s: 1.1, x: 540, y: 1280 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1700} fill={violet(0.08)} />
          <LightIcon kind="lamp" x={220} y={1180} on={offs[0]} />
          <LightIcon kind="bulb" x={540} y={1180} on={offs[1]} />
          <LightIcon kind="tv" x={860} y={1180} on={offs[2]} />
          {/* wall switch */}
          <g transform="translate(540 1620)">
            <rect x={-80} y={-120} width={160} height={240} rx={20} fill={fg(0.12)} stroke={fg(0.5)} strokeWidth={5} />
            <rect x={-30} y={flipped ? 0 : -80} width={60} height={80} rx={10} fill={flipped ? C.red : amber(0.9)} />
          </g>
        </Stage>
      </CameraRig>
      <RuleChip n="01" at={4} label="THE CLERK'S RULE" />
      <CalloutLabel at={hl + 12} x={640} y={1760} tx={580} ty={1640} label="AT 00:00" sub="NO LIGHT. NONE." accent />
      <Grade vignette={0.8} tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 rule 2: never open the door */
export const Rule2MwScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const k1 = 66;
  const shake = [k1, k1 + 10].reduce((a, k) => a + (f >= k ? Math.sin((f - k) * 3) * 10 * Math.exp(-(f - k) / 4) : 0), 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1340 }, { f: dur, s: 1.08, x: 540, y: 1340 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={2000} fill={magenta(0.07)} />
          <ellipse cx={540} cy={1500} rx={600} ry={700} fill="url(#haloViolet)" opacity={0.6} />
          <Door x={540} y={1900} scale={0.78} shake={shake} light={0.5} />
          <rect x={-400} y={1900} width={1900} height={600} fill={C.bg} />
        </Stage>
      </CameraRig>
      <RuleChip n="02" at={4} label="THE CLERK'S RULE" />
      <CalloutLabel at={hl + 20} x={64} y={1660} tx={620} ty={1040} label="CHAIN ON" sub="NO MATTER WHO KNOCKS" accent />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 midnight → darkness */
export const DarkScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const off = hl - 8;
  const lamp = f < off ? 1 : 0;
  const black = tw(f, [off, off + 2], [0, 0.55]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 520, y: 1250 }, { f: off, s: 1.08, x: 480, y: 1260 }, { f: dur, s: 1.12, x: 560, y: 1200 }]} shakeAt={off} shakeAmount={5}>
        <Stage>
          <Room lamp={lamp} neon={f < off ? 0.35 : 1} curtain={0.55} />
          <Wanderer x={380} y={1700} scale={0.95} breath={breathOf(f)} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: bg(black) }} />
      <TimelineHeader time={f < off - 20 ? "23:59" : "00:00"} place={f < off ? "ROOM 7" : "ROOM 7 · LIGHTS OUT"} at={2} accent={f >= off - 20} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 the sign flickers */
export const NeonScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 1150 }, { f: dur, s: 1.22, x: 560, y: 1120 }]} drift={1.6}>
        <Stage>
          <NightSky />
          <NeonSign x={540} y={2000} scale={1.45} flick={f > hl - 24} />
          <Swarm cx={540} cy={1000} r={520} n={34} seed="sign" scale={0.9} />
        </Stage>
      </CameraRig>
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 hundreds of moths */
export const MothsScene: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const count = kf(f, [0, dur], [8, 150]);
  const steps = Array.from({ length: 10 }).map((_, i) => ({ f: Math.round((i * dur) / 10), v: Math.round(kf((i * dur) / 10, [0, dur], [8, 150]) * 2.4) }));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.18, x: 540, y: 1220 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1700} fill={violet(0.1)} />
          <rect x={120} y={760} width={840} height={820} fill={C.bg} stroke={fg(0.4)} strokeWidth={10} />
          <rect x={130} y={770} width={820} height={800} fill={magenta(0.3)} />
          <rect x={130} y={1170} width={820} height={400} fill={cyan(0.22)} />
          <MothsOnGlass x0={150} y0={790} x1={930} y1={1550} count={count} total={150} />
          <line x1={540} y1={770} x2={540} y2={1570} stroke={fg(0.4)} strokeWidth={8} />
          <line x1={130} y1={1170} x2={950} y2={1170} stroke={fg(0.4)} strokeWidth={8} />
          <Wanderer x={320} y={2050} scale={1.35} breath={breathOf(f)} rim="rimR" />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="MOTHS ON THE GLASS" steps={steps} x={640} y={1660} danger={200} />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 something soft brushes the glass */
export const BrushScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const sweep = tw(f, [hl - 6, hl + 26], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.06, x: 560, y: 1240 }, { f: dur, s: 1.16, x: 520, y: 1250 }]}>
        <Stage>
          {/* window behind, right */}
          <rect x={560} y={700} width={600} height={900} fill={magenta(0.3)} />
          <rect x={560} y={1150} width={600} height={450} fill={cyan(0.24)} />
          <MothsOnGlass x0={580} y0={720} x1={1100} y1={1580} count={60} total={60} seed="b" />
          {/* the pale furred wing edge sweeping past, outside the glass */}
          <clipPath id="mwWin"><rect x={560} y={700} width={600} height={900} /></clipPath>
          <g clipPath="url(#mwWin)"><g transform={`translate(${1500 - sweep * 1300} ${1100 - sweep * 120}) rotate(-12)`}>
            <path d="M 0 -500 C 300 -480 520 -300 560 0 C 520 300 300 480 0 500 C 120 200 120 -200 0 -500 Z" fill="url(#wingGrad)" opacity={0.95} />
            <path d="M 20 -460 C 140 -200 140 200 20 460" stroke="#F3E6CC" strokeWidth={30} fill="none" strokeDasharray="6 10" opacity={0.85} />
            <circle cx={300} cy={-60} r={90} fill={amber(0.95)} />
            <circle cx={300} cy={-60} r={62} fill={cyan(0.95)} />
            <circle cx={300} cy={-60} r={34} fill={C.bg} />
          </g></g>
          <rect x={540} y={680} width={40} height={940} fill={C.bg} />
          <ellipse cx={360} cy={1250} rx={420} ry={520} fill="url(#haloMagenta)" opacity={0.35} />
          <WandererFace x={360} y={1300} scale={1.05} wide={kf(f, [0, hl, hl + 8], [0.4, 0.4, 0.9])} gaze={kf(f, [0, hl, hl + 6], [0.2, 0.2, 1])} turn={kf(f, [0, hl + 6], [0, 0.4])} breath={breathOf(f, 1.6)} sweat={tw(f, [hl, dur], [0, 0.8])} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 wings as wide as the door */
export const WingsScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const spread = kf(f, [8, hl + 10], [0.15, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.25, x: 540, y: 1180 }, { f: dur, s: 0.98, x: 540, y: 1240 }]}>
        <Stage>
          {/* backlit curtain */}
          <rect x={-400} y={300} width={1900} height={1800} fill={violet(0.35)} />
          <ellipse cx={540} cy={1150} rx={900} ry={800} fill="url(#haloMagenta)" opacity={0.9} />
          <ellipse cx={540} cy={1500} rx={700} ry={500} fill="url(#haloCyan)" opacity={0.6} />
          <g opacity={0.95}>
            <Mothwife x={540} y={1900} scale={1.15} spread={spread} eyes={tw(f, [hl - 4, hl + 6], [0.2, 1])} mode="shadow" />
          </g>
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M ${-300 + i * 120} 300 C ${-280 + i * 120} 900 ${-320 + i * 120} 1400 ${-300 + i * 120} 2000`} stroke={bg(0.35)} strokeWidth={22} fill="none" />
          ))}
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 4} x={600} y={1720} tx={560} ty={1180} label="WINGSPAN ≈ 3 M" sub="BEHIND THE CURTAIN" accent />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 a knock */
export const KnockScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const ks = [hl, hl + 10, hl + 19];
  const shake = ks.reduce((a, k) => a + (f >= k ? Math.sin((f - k) * 3) * 14 * Math.exp(-(f - k) / 4) : 0), 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.12, x: 540, y: 1230 }, { f: dur, s: 1.2, x: 540, y: 1220 }]} shakeAt={hl} shakeAmount={10}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1700} fill={violet(0.1)} />
          <Door x={540} y={1880} scale={1.2} shake={shake} light={0.2} />
          {ks.map((k) =>
            f >= k ? (
              <circle key={k} cx={540} cy={1250} r={60 + (f - k) * 24} fill="none" stroke={C.red} strokeWidth={8} opacity={Math.max(0, 1 - (f - k) / 16)} />
            ) : null,
          )}
          {f >= hl &&
            Array.from({ length: 24 }).map((_, i) => {
              const t = (f - hl) / 40;
              return <circle key={i} cx={260 + random(`kd${i}`) * 560} cy={700 + t * (300 + random(`kv${i}`) * 400)} r={2 + (i % 3)} fill={amber(0.7 * Math.max(0, 1 - t))} />;
            })}
        </Stage>
      </CameraRig>
      <TimelineHeader time="03:12" place="ROOM 7" at={2} y={1720} accent />
      <Grade vignette={0.9} pulse={f >= hl ? Math.exp(-(f - hl) / 10) * 0.6 : 0} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 the clerk's voice, begging */
export const VoiceMwScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const k = 72;
  const shake = [k, k + 10].reduce((a, kk) => a + (f >= kk ? Math.sin((f - kk) * 3) * 10 * Math.exp(-(f - kk) / 4) : 0), 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1340 }, { f: dur, s: 1.06, x: 560, y: 1340 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1700} fill={violet(0.1)} />
          <Door x={300} y={1820} scale={0.85} shake={shake} light={0.6} />
          <rect x={-400} y={1820} width={1900} height={800} fill={C.bg} />
          <Wanderer x={kf(f, [0, dur], [760, 900])} y={1820} scale={1.0} flip look={0} breath={breathOf(f, 2)} rim="rimR" />
        </Stage>
      </CameraRig>
      <VoicePanel y={1600} label={f > hl ? "VOICE AT THE DOOR · CLERK?" : "VOICE AT THE DOOR"} color={f > hl ? C.cyan : fg(0.8)} appear={tw(f, [10, 20], [0, 1])} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 you stay perfectly still */
export const StillScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const beat = (at: number) => (f >= at ? Math.exp(-(f - at) / 6) : 0);
  const pulse = beat(3) + beat(28) + beat(52) + beat(77) + beat(101);
  const feet = Math.sin(f * 0.05) * 20;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1360 }, { f: dur, s: 1.15, x: 540, y: 1380 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1700} fill={violet(0.08)} />
          <Door x={540} y={1700} scale={0.85} light={0.9} />
          {/* two shadows of feet breaking the light under the door */}
          <rect x={470 + feet} y={1683} width={40} height={14} fill={C.bg} />
          <rect x={560 + feet} y={1683} width={40} height={14} fill={C.bg} />
          <rect x={-400} y={1700} width={1900} height={800} fill={C.bg} />
          <path d="M 300 1700 L 0 2000 L 1080 2000 L 780 1700 Z" fill={amber(0.06)} />
          <Wanderer x={790} y={2150} scale={1.5} breath={breathOf(f, 2.4) + pulse * 2} rim="rimR" />
        </Stage>
      </CameraRig>
      <RuleChip n="02" at={hl - 4} label="KEPT · YOU DON'T MOVE" y={1720} />
      <Grade vignette={0.92} pulse={Math.min(1, pulse) * 0.6} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 dawn, the sign dies */
export const DawnScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const dawnMix = kf(f, [0, dur], [0.1, 1]);
  const on = 1 - tw(f, [hl, hl + 14], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 640, y: 1340 }, { f: dur, s: 0.98, x: 560, y: 1380 }]}>
        <Stage>
          <NightSky dawnMix={dawnMix} />
          <ellipse cx={200} cy={1560} rx={900} ry={300} fill="url(#haloDawn)" opacity={dawnMix} />
          <Trees y={1560} seed="d" tint={dawn(0.4)} />
          <MotelBuilding x={360} y={1700} scale={0.6} office={on} />
          <NeonSign x={880} y={1720} scale={0.72} on={on} flick={on > 0.05 && on < 1} />
          {Array.from({ length: 4 }).map((_, i) => (
            <path key={i} d={`M ${-100 + f * (4 + i) + i * 140} ${900 + i * 50} q 12 -10 24 0 q 12 -10 24 0`} stroke={C.bg} strokeWidth={4} fill="none" />
          ))}
          <rect x={-600} y={1800} width={2400} height={900} fill={C.bg} />
          <ellipse cx={600} cy={1830} rx={900} ry={40} fill={dawn(0.25 * dawnMix)} filter="url(#blur12)" />
          <Car x={620} y={2000} scale={0.8} steam={0.3} />
        </Stage>
      </CameraRig>
      <TimelineHeader time="05:48" place="SUNRISE · THE KNOCKING STOPPED" at={hl - 10} />
      <Grade tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 switch on the lamp */
export const LampScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const on = tw(f, [hl, hl + 3], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 480, y: 1420 }, { f: hl, s: 1.4, x: 500, y: 1440 }, { f: dur, s: 1.25, x: 480, y: 1400 }]} shakeAt={hl} shakeAmount={3}>
        <Stage>
          <Room lamp={on} neon={0.25} curtain={1} />
          <ellipse cx={420} cy={1790} rx={420} ry={60} fill={magenta(0.12 + 0.18 * on)} stroke={amber(0.3 * on)} strokeWidth={6} />
          <Wanderer x={350} y={1700} scale={0.95} breath={breathOf(f)} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: bg(0.5 * (1 - on)) }} />
      <Grade tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 dust falling from the ceiling */
export const DustScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cols = [amber(0.95), violet(0.95), cyan(0.9), magenta(0.9), "#F3E6CC"];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 460, y: 1450 }, { f: hl - 10, s: 1.0, x: 520, y: 1050 }, { f: dur, s: 1.05, x: 520, y: 860 }]}>
        <Stage>
          <rect x={-400} y={-600} width={1900} height={900} fill={amber(0.05)} />
          {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={-400} y1={-600 + i * 90} x2={1500} y2={-600 + i * 90} stroke={bg(0.6)} strokeWidth={6} />)}
          <Room lamp={1} neon={0.2} curtain={1} />
          <Wanderer x={420} y={1700} scale={0.95} breath={breathOf(f)} />
          {Array.from({ length: 90 }).map((_, i) => {
            const sp = 3 + random(`ds${i}`) * 4;
            const y = ((random(`dy${i}`) * 1700 + f * sp) % 1800) + 200;
            const x = -100 + random(`dx${i}`) * 1300 + Math.sin(f * 0.05 + i) * 20;
            const tw2 = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.3 + i));
            return <circle key={i} cx={x} cy={y} r={2 + (i % 4)} fill={cols[i % cols.length]} opacity={tw2} />;
          })}
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 she has been above you */
export const AboveScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const flash = f >= hl ? Math.exp(-(f - hl) / 6) : 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 2.1, x: 540, y: 820 }, { f: hl, s: 1.15, x: 540, y: 1150 }, { f: dur, s: 1.0, x: 540, y: 1200 }]} shakeAt={hl} shakeAmount={8}>
        <Stage>
          {/* ceiling planks lit from below by the lamp */}
          <rect x={-400} y={200} width={1900} height={2000} fill={amber(0.1)} />
          {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={-400} y1={200 + i * 90} x2={1500} y2={200 + i * 90} stroke={bg(0.6)} strokeWidth={6} />)}
          <ellipse cx={540} cy={1900} rx={900} ry={700} fill="url(#halo)" opacity={0.7} />
          <Mothwife x={540} y={1860} scale={1.45} spread={1} eyes={1} look={kf(f, [0, hl], [0.6, 0])} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: red(0.35 * flash) }} />
      <Grade vignette={0.85} tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 the woman at the desk */
export const TwistMwScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.45, x: 660, y: 1150 }, { f: hl, s: 1.1, x: 620, y: 1250 }, { f: dur, s: 1.05, x: 600, y: 1260 }]}>
        <Stage>
          <rect x={-400} y={300} width={1900} height={1500} fill={violet(0.14)} />
          <ellipse cx={420} cy={740} rx={360} ry={260} fill="url(#halo)" opacity={0.6} />
          <Swarm cx={420} cy={760} r={220} n={14} seed="tw" scale={0.55} />
          <Clerk x={680} y={1760} scale={1.2} smile={kf(f, [0, hl], [0.4, 1])} wings={tw(f, [10, hl], [0, 1])} dust={tw(f, [hl - 10, hl + 10], [0, 1])} breath={breathOf(f, 0.8)} />
          <rect x={260} y={1470} width={900} height={330} fill={C.bg} stroke={fg(0.3)} strokeWidth={4} />
          <rect x={250} y={1450} width={920} height={24} fill={cyan(0.7)} />
          {/* guest book */}
          <rect x={360} y={1400} width={220} height={60} fill={fg(0.7)} transform="skewX(-20)" />
        </Stage>
      </CameraRig>
      <Flashback f={f} />
      <CalloutLabel at={hl + 6} x={64} y={1640} tx={600} ty={1180} label="MOTH DUST" sub="ON HER CARDIGAN, ALL NIGHT" accent />
      <TimelineHeader time="EARLIER · 23:58" place="FRONT OFFICE" at={2} y={1760} />
      <Grade tone="warm" vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 the real clerk */
export const RealScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const title = tw(f, [dur - 62, dur - 48], [0, 1]);
  const black = tw(f, [dur - 10, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.35, x: 600, y: 1600 }, { f: hl + 30, s: 1.05, x: 560, y: 1450 }, { f: dur, s: 0.95, x: 540, y: 1380 }]}>
        <Stage>
          {/* motel wall at dawn */}
          <rect x={-400} y={300} width={1900} height={1500} fill={dawn(0.16)} />
          <rect x={-400} y={300} width={1900} height={1500} fill={magenta(0.05)} />
          <Door x={540} y={1700} scale={0.8} light={0} />
          <rect x={-400} y={1700} width={1900} height={900} fill={fg(0.05)} />
          {/* doormat */}
          <rect x={380} y={1712} width={320} height={40} rx={6} fill={violet(0.4)} />
          {/* dropped flashlight, still on */}
          <path d="M 150 1790 L 900 1700 L 900 1900 Z" fill={cyan(0.18)} />
          <g transform="translate(120 1800) rotate(-6)">
            <rect x={-60} y={-16} width={110} height={32} rx={8} fill={fg(0.5)} />
            <rect x={50} y={-22} width={22} height={44} rx={6} fill={cyan(0.9)} />
          </g>
          {/* name tag */}
          <g transform="translate(760 1800) rotate(8)">
            <rect x={-70} y={-24} width={140} height={48} rx={6} fill={amber(0.95)} />
            <text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={C.bg}>MARGARET</text>
          </g>
          {/* glittering dust trail leading away */}
          {Array.from({ length: 50 }).map((_, i) => (
            <circle key={i} cx={760 + i * 14} cy={1830 + Math.sin(i * 0.6) * 20} r={2 + (i % 3)} fill={i % 2 ? amber(0.9) : violet(0.9)} opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.2 + i))} />
          ))}
          {f > dur - 60 && <Moth x={kf(f, [dur - 60, dur], [700, 300])} y={kf(f, [dur - 60, dur], [1500, 1100])} scale={1.6} color={C.violet} />}
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 10} x={480} y={1420} tx={720} ty={1250} label="MARGARET · NIGHT CLERK" sub="SHE CAME TO WARN YOU" accent />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1690, textAlign: "center", fontFamily: FONT, opacity: title }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 8, color: fg(0.75) }}>M-03 · STILL LOOSE</div>
        <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: 6, color: C.fg }}>
          THE <span style={{ color: C.red }}>MOTHWIFE</span>
        </div>
      </div>
      <Grade tone="warm" />
      <AbsoluteFill style={{ background: C.bg, opacity: black }} />
    </AbsoluteFill>
  );
};
