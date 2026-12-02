import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, fg, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade, Lantern, Moon, Sea } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { MapPin } from "../components/MapPin";
import { Cabin, Fire, VoiceCompare } from "../components/SetPieces";
import { Wanderer } from "../components/characters/Wanderer";
import { Ferryman } from "../components/characters/Ferryman";
import { Echowick } from "../components/characters/Echowick";
import { FerrymanFace } from "../components/characters/Faces";
import { kf, tw, flicker } from "../lib/anim";
import { SceneProps } from "./types";

const Sky: React.FC = () => <rect x={-800} y={-400} width={2700} height={2800} fill="url(#sky)" />;
const breathOf = (f: number, speed = 1) => Math.sin(f * 0.12 * speed) * 3;

/** Interior wall planks lit by the fire (left). */
const Interior: React.FC<{ fireX?: number }> = ({ fireX = 180 }) => {
  const f = useCurrentFrame();
  const fl = flicker(f, 2);
  return (
    <g>
      <rect x={-400} y={400} width={1900} height={1600} fill={amber(0.06)} />
      <ellipse cx={fireX} cy={1500} rx={1000 * fl} ry={900 * fl} fill="url(#halo)" opacity={0.55} />
      <ellipse cx={fireX} cy={1500} rx={900 * fl} ry={800 * fl} fill="url(#haloRed)" opacity={0.35} />
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1={-400 + i * 80} y1={400} x2={-400 + i * 80} y2={1760} stroke={bg(0.6)} strokeWidth={4} />
      ))}
      <rect x={-400} y={1760} width={1900} height={1000} fill={C.bg} />
      <line x1={-400} y1={1760} x2={1500} y2={1760} stroke={fg(0.25)} strokeWidth={3} />
    </g>
  );
};

/** Converts any drawing into a soft black wall shadow. */
const ShadowDefs: React.FC = () => (
  <defs>
    <filter id="toShadow" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0.035  0 0 0 0 0.039  0 0 0 0 0.059  0 0 0 0.92 0" />
      <feGaussianBlur stdDeviation="5" />
    </filter>
  </defs>
);

/* ------------------------------------------------------------------ s15 cabin window glowing */
export const CabinScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const part = tw(f, [0, 40], [1.4, 0.45]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1340 }, { f: hl, s: 1.05, x: 540, y: 1330 }, { f: dur, s: 1.3, x: 500, y: 1300 }]}>
        <Stage>
          <Sky />
          <Moon x={220} y={800} r={46} />
          <Sea y={1520} h={600} />
          <path d="M -400 2700 L -400 1560 C 0 1540 300 1500 520 1480 C 800 1460 1000 1470 1500 1500 L 1500 2700 Z" fill={C.bg} filter="url(#rim)" />
          <Cabin x={600} y={1482} scale={0.8} />
          <Lantern x={760} y={1484} scale={0.42} seed={5} cairn={false} />
          <Wanderer x={150} y={1800} scale={0.6} breath={breathOf(f, 1.4)} />
        </Stage>
        {/* fog parts to both sides */}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-(1 - part) * 420}px)` }}>
          <Fog density={part} y={1350} height={500} seed={17} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - part) * 420}px)` }}>
          <Fog density={part} y={1400} height={500} seed={18} />
        </div>
      </CameraRig>
      <CalloutLabel at={hl} x={640} y={760} tx={545} ty={1010} label="SHELTER" sub="LIGHTS ON · DOOR UNLOCKED" />
      <Grade />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 run + slam */
export const RunScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cut = hl - 2;
  if (f < cut) {
    const wx = kf(f, [0, cut], [-60, 560]);
    return (
      <AbsoluteFill style={{ background: C.bg }}>
        <CameraRig keys={[{ f: 0, s: 1.15, x: 300, y: 1450 }, { f: cut, s: 1.35, x: 640, y: 1420 }]} drift={2}>
          <Stage>
            <Sky />
            <Cabin x={820} y={1640} scale={1.25} />
            <rect x={-400} y={1640} width={2000} height={1100} fill={C.bg} />
            <line x1={-400} y1={1640} x2={1600} y2={1640} stroke={fg(0.3)} strokeWidth={3} />
            <Wanderer x={wx} y={1640} scale={0.72} phase={f * 0.6} stride={1} run={1} />
            {/* the thing behind, a blur at the edge of frame */}
            <g opacity={0.8}>
              <Echowick x={wx - 520} y={1640} scale={0.75} phase={f * 0.3} stride={1} reach={0.8} />
            </g>
          </Stage>
          <Fog density={0.8} y={1500} height={400} seed={19} speed={4} />
        </CameraRig>
        <Grade vignette={0.85} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const close = tw(g, [0, 4], [0.25, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur - cut, s: 1.1, x: 540, y: 1300 }]} shakeAt={2} shakeAmount={30}>
        <Stage>
          <Interior fireX={-200} />
          {/* door seen from inside */}
          <g transform={`translate(380 1760) scale(${close} 1)`}>
            <rect x={0} y={-760} width={340} height={760} fill={C.bg} stroke={fg(0.5)} strokeWidth={6} />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={85 * i} y1={-760} x2={85 * i} y2={0} stroke={fg(0.12)} strokeWidth={4} />
            ))}
            <rect x={-10} y={-600} width={360} height={30} fill={C.bg} stroke={fg(0.3)} strokeWidth={3} />
            <rect x={-10} y={-200} width={360} height={30} fill={C.bg} stroke={fg(0.3)} strokeWidth={3} />
          </g>
          {/* dust shaken loose */}
          {Array.from({ length: 30 }).map((_, i) => {
            const t = g / 30;
            return <circle key={i} cx={380 + ((i * 53) % 340)} cy={1000 + t * (200 + (i % 7) * 60)} r={2 + (i % 3)} fill={fg(0.5 * (1 - t))} />;
          })}
          <Wanderer x={330} y={1760} scale={0.95} flip breath={Math.sin(g * 0.5) * 6} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: fg(0.5 * Math.exp(-g / 3)) }} />
      <Grade vignette={0.85} tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 ferryman waiting by the fire */
export const FireScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const smileAt = Math.round(dur * 0.72);
  const smile = tw(f, [smileAt, smileAt + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1360 }, { f: 45, s: 1.05, x: 520, y: 1340 }, { f: smileAt, s: 1.35, x: 470, y: 1220 }, { f: dur, s: 1.45, x: 460, y: 1200 }]}>
        <Stage>
          <Interior fireX={160} />
          {/* hearth */}
          <rect x={-60} y={1380} width={440} height={380} fill={C.bg} stroke={fg(0.3)} strokeWidth={5} />
          <rect x={-90} y={1350} width={500} height={40} fill={C.bg} stroke={fg(0.3)} strokeWidth={4} />
          <Fire x={160} y={1740} scale={0.95} />
          {/* armchair */}
          <path d="M 470 1760 L 470 1340 C 470 1300 640 1300 640 1340 L 640 1560 L 720 1560 L 720 1760 Z" fill={C.bg} stroke={fg(0.25)} strokeWidth={4} />
          <Ferryman x={600} y={1760} scale={1.1} seated flip breath={breathOf(f, 0.7)} smile={smile} lit={0.9} rim="rimRed" />
          {/* a clock on the wall: stopped at 23:40 */}
          <g transform="translate(860 980)">
            <circle r={70} fill={C.bg} stroke={fg(0.5)} strokeWidth={5} />
            <line x1={0} y1={0} x2={0} y2={-50} stroke={C.fg} strokeWidth={5} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-30} y2={-10} stroke={C.fg} strokeWidth={7} strokeLinecap="round" transform="rotate(50)" />
            <circle r={6} fill={C.red} />
          </g>
          <Wanderer x={1010} y={1760} scale={0.95} flip breath={breathOf(f, 2)} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 4} x={64} y={730} tx={600} ty={915} label="THE FERRYMAN" sub="LEFT ON THE 23:40 FERRY" accent />
      <Grade vignette={0.8} tone="warm" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 "you made it" in your voice */
export const WhisperScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const redOn = tw(f, [hl - 2, hl + 2], [0, 1]);
  const talk = f < 40 ? Math.abs(Math.sin(f * 0.6)) : 0;
  const steps = [{ f: 0, v: 12 }, { f: 30, v: 47 }, { f: 55, v: 81 }, { f: hl - 10, v: 96 }, { f: hl, v: 100 }];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1260 }, { f: hl, s: 1.12, x: 540, y: 1280 }, { f: dur, s: 1.2, x: 540, y: 1300 }]}>
        <Stage>
          <Interior fireX={-100} />
          <FerrymanFace x={540} y={1240} scale={1.05} smile={kf(f, [0, dur], [0.55, 1])} mouthOpen={talk} breath={breathOf(f, 0.6)} lit={0.9} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="VOICE MATCH %" steps={steps} x={64} y={620} danger={99} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <VoiceCompare x={120} y={1640} w={840} match={tw(f, [10, hl], [0.3, 1])} redOn={redOn} labelA="YOUR VOICE" labelB={redOn > 0.5 ? "HIS VOICE · IDENTICAL" : "HIS VOICE"} />
      </svg>
      <Grade vignette={0.85} tone="warm" pulse={redOn * Math.exp(-Math.max(0, f - hl) / 12)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 the shadow wears a hooked wick */
export const ShadowScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const morph = tw(f, [hl - 45, hl - 2], [0, 1]);
  const ember = tw(f, [hl - 2, hl + 6], [0, 1]);
  const camY = kf(f, [0, hl - 10, dur], [1460, 1080, 1040]);
  const camS = kf(f, [0, hl - 10, dur], [1.1, 1.0, 1.1]);
  // ember tip in world space → screen for callout
  const ex = 470 + 156 * 1.35;
  const ey = 1780 - 790 * 1.35;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 540, y: 1460 }, { f: hl - 10, s: 1.0, x: 540, y: 1080 }, { f: dur, s: 1.1, x: 560, y: 1040 }]}>
        <Stage>
          <ShadowDefs />
          <Interior fireX={-200} />
          {/* bright firelit patch on the wall */}
          <ellipse cx={560} cy={1150} rx={560} ry={720} fill={amber(0.3)} filter="url(#blur30)" />
          <ellipse cx={560} cy={1250} rx={600} ry={700} fill="url(#haloRed)" opacity={0.5} />
          {/* his human shadow fades as the true shape rises */}
          <g filter="url(#toShadow)" opacity={1 - morph}>
            <Ferryman x={720} y={1780} scale={1.6} seated rim="none" />
          </g>
          <g filter="url(#toShadow)" opacity={morph}>
            <g transform={`translate(0 ${(1 - morph) * 200})`}>
              <Echowick x={470} y={1780} scale={1.35} ember={0} rim="none" />
            </g>
          </g>
          {/* red ember on the shadow's wick tip */}
          <g opacity={ember}>
            <circle cx={ex} cy={ey} r={70} fill="url(#haloRed)" />
            <circle cx={ex} cy={ey} r={11} fill={C.red} />
          </g>
          {/* the man himself in the chair, foreground (back to us) */}
          <path d="M 300 1960 L 300 1700 C 300 1640 560 1640 560 1700 L 560 1960 Z" fill={C.bg} stroke={fg(0.25)} strokeWidth={4} />
          <Ferryman x={400} y={1960} scale={0.9} seated rim="rimRed" lit={0.4} />
        </Stage>
      </CameraRig>
      {f > hl - 4 && <CalloutLabel at={hl} x={640} y={1500} tx={540 + (ex - 560) * camS} ty={960 + (ey - camY) * camS} label="HOOKED WICK" sub="THE ECHOWICK · M-07" accent />}
      <Grade vignette={0.85} tone="warm" pulse={ember * Math.exp(-Math.max(0, f - hl) / 14)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 the rule was never meant to save you */
export const TwistScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [
    [180, 1800], [260, 1680], [380, 1610], [330, 1500], [450, 1420], [600, 1380], [560, 1270], [700, 1200], [820, 1110],
  ];
  const reveal = (i: number) => tw(f, [hl + i * 3, hl + i * 3 + 6], [0, 1]);
  const crack = tw(f, [hl + 30, hl + 45], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.25, x: 400, y: 1600, r: -6 }, { f: hl + 20, s: 1.0, x: 520, y: 1420, r: 0 }, { f: dur, s: 0.96, x: 540, y: 1400, r: 2 }]}>
        <Stage>
          {/* top-down map: land vs sea */}
          <rect x={-400} y={600} width={1900} height={2100} fill={fg(0.04)} />
          <path d="M -400 2700 L -400 1300 C 0 1250 100 1100 300 1050 C 500 1000 700 1050 900 980 C 1100 920 1300 950 1500 900 L 1500 2700 L -400 2700 Z" fill={C.bg} stroke={fg(0.35)} strokeWidth={4} />
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M -400 ${1280 - i * 40} C 0 ${1230 - i * 40} 100 ${1080 - i * 40} 300 ${1030 - i * 40} C 500 ${980 - i * 40} 700 ${1030 - i * 40} 900 ${960 - i * 40} C 1100 ${900 - i * 40} 1300 ${930 - i * 40} 1500 ${880 - i * 40}`} stroke={fg(0.06)} strokeWidth={2} fill="none" />
          ))}
          {/* every lantern funnels toward one point */}
          {pts.map((p, i) => (
            <g key={i}>
              <line x1={p[0]} y1={p[1]} x2={820} y2={1110} stroke={red(0.5)} strokeWidth={2.5} strokeDasharray="6 8" opacity={reveal(i)} />
            </g>
          ))}
          <path d={pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ")} stroke={C.red} strokeWidth={8} fill="none" strokeLinejoin="round" strokeDasharray="1600" strokeDashoffset={1600 - 1600 * tw(f, [4, hl + 10], [0, 1])} />
          {pts.slice(0, -1).map((p, i) => (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={30} fill="url(#haloRed)" opacity={reveal(i)} />
              <circle cx={p[0]} cy={p[1]} r={9} fill={reveal(i) > 0.5 ? C.red : fg(0.7)} />
            </g>
          ))}
          {/* the dock where you started */}
          <rect x={150} y={1810} width={70} height={18} fill={fg(0.6)} />
          <text x={240} y={1830} fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={2} fill={fg(0.75)}>DOCK</text>
          {/* cabin icon */}
          <rect x={800} y={1090} width={40} height={36} fill={C.fg} />
          <path d="M 794 1092 L 820 1066 L 846 1092 Z" fill={C.fg} />
        </Stage>
      </CameraRig>
      <MapPin at={hl + 20} x={540 + (820 - 540) * 1.0} y={960 + (1090 - 1420) * 1.0} label="THE CABIN" sub="WHERE EVERY LANTERN LEADS" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1640, display: "flex", justifyContent: "center", gap: 30 }}>
        {["01", "02"].map((n) => (
          <div key={n} style={{ position: "relative" }}>
            <div style={{ fontFamily: FONT, border: `4px solid ${C.red}`, color: C.red, fontWeight: 900, fontSize: 36, letterSpacing: 4, padding: "6px 18px", background: bg(0.85), opacity: tw(f, [8, 16], [0, 1]), transform: `rotate(${crack * (n === "01" ? -6 : 5)}deg) translateY(${crack * 16}px)` }}>
              RULE {n}
            </div>
            <svg width={240} height={70} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M 120 0 L 110 22 L 128 34 L 112 70" stroke={C.fg} strokeWidth={4} fill="none" strokeDasharray="90" strokeDashoffset={90 - 90 * crack} />
            </svg>
          </div>
        ))}
      </div>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 bring you home */
export const HomeScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const winOff = tw(f, [hl + 8, hl + 14], [1, 0]);
  const snuffAt = dur - 48;
  const lanternLit = 1 - tw(f, [snuffAt, snuffAt + 4], [0, 1]);
  const smoke = tw(f, [snuffAt, snuffAt + 30], [0, 1]);
  const title = tw(f, [snuffAt + 10, snuffAt + 22], [0, 1]);
  const black = tw(f, [dur - 10, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 560, y: 1330 }, { f: dur, s: 1.0, x: 540, y: 1300 }]}>
        <Stage>
          <Sky />
          <Moon x={820} y={820} r={44} />
          <Sea y={1520} h={600} />
          <path d="M -400 2700 L -400 1560 C 0 1540 300 1500 520 1480 C 800 1460 1000 1470 1500 1500 L 1500 2700 Z" fill={C.bg} filter="url(#rim)" />
          <Cabin x={560} y={1482} scale={0.85} window={winOff} smoke={0.6} />
          <Lantern x={740} y={1484} scale={0.45} seed={2} cairn={false} lit={lanternLit} />
          {/* lantern smoke curls into the hook */}
          {smoke > 0 && (
            <path
              d="M 740 1408 C 730 1340 760 1300 750 1240 C 740 1170 790 1120 840 1130 C 890 1140 896 1200 860 1210"
              stroke={fg(0.6 * (1 - title * 0.3))}
              strokeWidth={8}
              fill="none"
              strokeLinecap="round"
              strokeDasharray="600"
              strokeDashoffset={600 - 600 * smoke}
              filter="url(#blur4)"
            />
          )}
          {smoke > 0.95 && <circle cx={860} cy={1210} r={6} fill={C.red} opacity={title} />}
        </Stage>
        <Fog density={kf(f, [0, dur], [0.5, 1.2])} y={1450} height={500} seed={20} />
      </CameraRig>
      {/* end title */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT, opacity: title, transform: `scale(${0.95 + 0.05 * title})` }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 8, color: fg(0.7) }}>M-07 · STILL LOOSE</div>
        <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: 6, color: C.fg, marginTop: 6 }}>
          THE <span style={{ color: C.red }}>ECHOWICK</span>
        </div>
      </div>
      <Grade vignette={0.85} />
      <AbsoluteFill style={{ background: C.bg, opacity: black }} />
    </AbsoluteFill>
  );
};
