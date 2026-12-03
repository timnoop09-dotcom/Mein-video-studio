import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg, cyan, fg, magenta, red, teal, violet } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { RuleChip } from "../components/RuleChip";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { Auditorium, Countdown, Credits, FloodedScreen, Marquee, Rain, StaffPhoto, Ticket, Viewer, Water, WetHand } from "../components/Cinema";
import { Usher } from "../components/characters/Usher";
import { Wanderer } from "../components/characters/Wanderer";
import { WandererFace } from "../components/characters/Faces";
import { VoicePanel } from "./MothwifeScenes";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

const breathOf = (f: number, speed = 1) => Math.sin(f * 0.12 * speed) * 3;
const beatAt = (f: number, at: number, k = 6) => (f >= at ? Math.exp(-(f - at) / k) : 0);

/* ---------- shared bits */
const Shoes: React.FC<{ x: number; y: number; scale?: number; shake?: number }> = ({ x, y, scale = 1, shake = 0 }) => (
  <g transform={`translate(${x + shake} ${y}) scale(${scale})`} filter="url(#rim)">
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 120} 0)`}>
        <rect x={-62} y={-300} width={124} height={220} rx={24} fill={C.bg} />
        <path d="M -70 -90 C -70 -140 60 -140 80 -90 L 150 -40 C 170 -20 160 10 130 10 L -70 10 Z" fill={C.bg} />
        <path d="M -70 -6 L 150 -6" stroke={fg(0.5)} strokeWidth={8} />
        <path d="M -20 -110 l 40 -10 M -10 -90 l 40 -10" stroke={fg(0.35)} strokeWidth={5} />
      </g>
    ))}
  </g>
);
const Carpet: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-600} y={y} width={2400} height={1400} fill={red(0.22)} />
    {Array.from({ length: 30 }).map((_, i) => (
      <path key={i} d={`M ${-600 + i * 90} ${y} l 45 40 l 45 -40`} stroke={amber(0.18)} strokeWidth={4} fill="none" transform={`translate(0 ${(i % 3) * 140 + 40})`} />
    ))}
  </g>
);

/* ------------------------------------------------------------------ s03 marquee in the rain */
export const MarqueeScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const on = tw(f, [4, 22], [0, 1]);
  const board = tw(f, [hl - 4, hl + 2], [0.05, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.96, x: 540, y: 1180 }, { f: hl, s: 1.04, x: 540, y: 1170 }, { f: dur, s: 1.1, x: 560, y: 1180 }]}>
        <Stage>
          <rect x={-600} y={-200} width={2400} height={2200} fill="url(#skyNeon)" />
          {/* neighbouring buildings */}
          <rect x={-500} y={700} width={420} height={1200} fill={C.bg} stroke={violet(0.3)} strokeWidth={3} />
          <rect x={1160} y={760} width={420} height={1200} fill={C.bg} stroke={violet(0.3)} strokeWidth={3} />
          <Marquee x={540} y={1800} scale={0.88} on={on} board={board} />
          {/* wet street with reflections */}
          <rect x={-600} y={1800} width={2400} height={800} fill={bg(0.96)} />
          <rect x={60} y={1810} width={960} height={26} fill={amber(0.35 * on)} filter="url(#blur12)" />
          <rect x={720} y={1840} width={140} height={160} fill={magenta(0.35 * on)} filter="url(#blur12)" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={140 + i * 110} y={1860 + (i % 3) * 30} width={60} height={6} fill={amber(0.35 * on)} />
          ))}
          <Wanderer x={kf(f, [0, dur], [80, 300])} y={1820} scale={0.62} phase={f * 0.22} stride={1} rim="rimR" />
        </Stage>
      </CameraRig>
      <Rain n={80} />
      <TimelineHeader time="23:40" place="BIJOU CINEMA · MAIN ST" at={3} />
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s04 the ticket */
export const TicketScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const drop = kf(f, [12, 30], [700, 1180]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1160 }, { f: hl, s: 1.12, x: 560, y: 1180 }, { f: dur, s: 1.2, x: 600, y: 1200 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          {/* blurred lobby bokeh */}
          {Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={random(`tbx${i}`) * 1080} cy={700 + random(`tby${i}`) * 1100} r={40 + random(`tbr${i}`) * 70} fill={i % 3 === 0 ? magenta(0.16) : i % 3 === 1 ? amber(0.2) : cyan(0.12)} filter="url(#blur12)" />
          ))}
          <rect x={-600} y={300} width={2400} height={1800} fill={red(0.08)} />
          {/* gloved hand */}
          <g transform={`translate(540 1300) rotate(${kf(f, [0, dur], [-8, -4])})`}>
            <path d="M -380 160 C -300 60 -200 40 -120 60 L -80 200 L -380 260 Z" fill={C.bg} stroke={fg(0.3)} strokeWidth={4} />
            <Ticket x={0} y={0} scale={1.15} rot={0} punch={tw(f, [hl, hl + 4], [0, 1])} />
            <path d="M -300 210 C -300 150 -250 120 -200 130 L -150 190 C -170 240 -260 250 -300 210 Z" fill={C.bg} stroke={fg(0.3)} strokeWidth={4} />
          </g>
          {/* a single drop falling onto the ticket */}
          {f < 34 && <ellipse cx={420} cy={drop} rx={8} ry={13} fill={cyan(0.9)} />}
          {f >= 30 && <circle cx={420} cy={1190} r={10 + (f - 30) * 3} fill="none" stroke={cyan(Math.max(0, 0.7 - (f - 30) / 25))} strokeWidth={4} />}
          {f >= 30 && <ellipse cx={420} cy={1192} rx={Math.min(46, (f - 30) * 3)} ry={Math.min(26, (f - 30) * 1.8)} fill={teal(0.35)} />}
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 6} x={120} y={1640} tx={460} ty={1250} label="INK STILL WET" sub="PRINTED · NOV 3, 1952" accent />
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s05 the usher shows you in */
export const UsherScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const beam = tw(f, [hl - 6, hl - 2], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 1250 }, { f: hl, s: 1.05, x: 560, y: 1220 }, { f: dur, s: 1.32, x: 640, y: 1120 }]}>
        <Stage>
          {/* lobby wall + doorway into the dark auditorium */}
          <rect x={-600} y={200} width={2400} height={2000} fill={amber(0.1)} />
          <rect x={-600} y={200} width={2400} height={2000} fill={red(0.08)} />
          <rect x={-40} y={760} width={540} height={1040} fill={C.bg} />
          <rect x={-120} y={700} width={90} height={1100} fill="url(#velvet)" />
          <rect x={490} y={700} width={90} height={1100} fill="url(#velvet)" />
          <rect x={-130} y={680} width={720} height={40} fill={amber(0.7)} />
          <text x={225} y={712} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={8} fill={C.bg}>AUDITORIUM</text>
          <ellipse cx={900} cy={860} rx={260} ry={260} fill="url(#halo)" opacity={0.8} />
          <Carpet y={1800} />
          {/* beam into the dark aisle */}
          <Usher x={700} y={1800} scale={1.05} flip beam={beam} beamAngle={18} eyes={0.4} puddle={tw(f, [0, dur], [0.6, 1.1])} tilt={f >= 66 ? Math.exp(-(f - 66) / 8) * 3 : 0} />
          <Wanderer x={kf(f, [0, dur], [1000, 960])} y={1830} scale={1.08} flip breath={breathOf(f)} rim="rim" />
        </Stage>
      </CameraRig>
      <Grade tone="warm" vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s06 rule 1: never leave your seat */
export const Rule1UhScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.28, x: 540, y: 1450 }]}>
        <Stage>
          <Auditorium lights={0.15} curtain={0.2} beam={0.6} rows={5} />
          {/* spotlight on M13 */}
          <ellipse cx={540} cy={1700} rx={170} ry={120} fill="url(#halo)" opacity={tw(f, [6, 18], [0, 1])} />
          <rect x={470} y={1640} width={140} height={110} rx={20} fill="none" stroke={C.amber} strokeWidth={8} opacity={tw(f, [10, 18], [0, 1])} />
          <text x={540} y={1712} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.amber} opacity={tw(f, [10, 18], [0, 1])}>M13</text>
          {/* forbidden exits: red X's along the aisle */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={tw(f, [hl + i * 5, hl + i * 5 + 4], [0, 1])} transform={`translate(${700 + i * 110} ${1760 - i * 90})`}>
              <path d="M -24 -24 L 24 24 M 24 -24 L -24 24" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
            </g>
          ))}
        </Stage>
      </CameraRig>
      <RuleChip n="01" at={4} label="PRINTED ON THE TICKET" />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s07 rule 2: feet wet → don't look down */
export const Rule2UhScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const edge = kf(f, [10, dur], [1500, 520]);
  const arrow = tw(f, [hl - 2, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1300 }, { f: dur, s: 1.1, x: 520, y: 1330 }]}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={1100} fill={C.bg} />
          <Carpet y={1300} />
          {/* water creeping in from the right */}
          <path d={`M ${edge} 1300 C ${edge - 60} 1500 ${edge + 40} 1700 ${edge - 30} 2100 L 1700 2100 L 1700 1300 Z`} fill={teal(0.5)} />
          <path d={`M ${edge} 1300 C ${edge - 60} 1500 ${edge + 40} 1700 ${edge - 30} 2100`} stroke={cyan(0.9)} strokeWidth={6} fill="none" />
          <Shoes x={380} y={1720} scale={0.9} />
          {/* DON'T LOOK DOWN icon */}
          <g transform="translate(860 1000)" opacity={arrow}>
            <circle cx={0} cy={0} r={120} fill={bg(0.85)} stroke={C.red} strokeWidth={10} />
            <path d="M 0 -70 L 0 50 M -45 10 L 0 60 L 45 10" stroke={C.fg} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <line x1={-85} y1={-85} x2={85} y2={85} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          </g>
        </Stage>
      </CameraRig>
      <RuleChip n="02" at={4} label="PRINTED ON THE TICKET" />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s08 lights out, the film begins */
export const FilmScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lights = 1 - tw(f, [9, 14], [0, 1]);
  const curtain = tw(f, [14, 50], [0, 1]);
  const n = 3 - Math.min(2, Math.floor(Math.max(0, f - hl + 30) / 15));
  const sweep = ((f - hl + 30) % 15) / 15;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.92, x: 540, y: 1150 }, { f: dur, s: 1.08, x: 540, y: 1080 }]}>
        <Stage>
          <Auditorium lights={lights} curtain={curtain} beam={tw(f, [18, 26], [0, 1])} rows={5} screen={f > 22 ? <Countdown n={n} sweep={sweep} /> : null}>
            <Viewer x={540} y={1990} scale={1.25} breath={breathOf(f)} />
          </Auditorium>
        </Stage>
      </CameraRig>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s09 on screen: this cinema, flooded */
export const ScreenScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const flood = kf(f, [0, hl - 6, hl + 10, dur], [0.1, 0.25, 0.85, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.5, x: 540, y: 880 }, { f: dur, s: 1.75, x: 540, y: 870 }]} shakeAt={hl} shakeAmount={4}>
        <Stage>
          <Auditorium lights={0} curtain={1} beam={1} rows={4} screen={<FloodedScreen flood={flood} />}>
            <Viewer x={540} y={1990} scale={1.25} />
          </Auditorium>
          <ellipse cx={540} cy={880} rx={600} ry={360} fill="url(#haloTeal)" opacity={0.5 * flood} />
        </Stage>
      </CameraRig>
      {/* film grain flicker */}
      <AbsoluteFill style={{ background: fg(0.03 * (1 + Math.sin(f * 2.3))) }} />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s10 water starts to drip */
export const DripScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const drops = [hl - 14, hl, hl + 18, hl + 33];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: dur, s: 1.14, x: 600, y: 1300 }]}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={2000} fill={C.bg} />
          {/* projector beam slicing diagonally */}
          <path d="M -200 300 L 1400 900 L 1400 1200 L -200 520 Z" fill="url(#beamGrad)" opacity={0.6} />
          {/* armrest and seat top */}
          <rect x={460} y={1500} width={700} height={70} rx={30} fill={red(0.4)} stroke={amber(0.3)} strokeWidth={4} />
          <rect x={-200} y={1560} width={1600} height={600} fill={bg(0.95)} />
          <Carpet y={1900} />
          {/* puddle on the armrest */}
          <ellipse cx={780} cy={1510} rx={tw(f, [hl, dur], [10, 90])} ry={tw(f, [hl, dur], [4, 16])} fill={teal(0.5)} />
          {drops.map((d, i) => {
            const y = kf(f, [d - 16, d], [600, 1495]);
            const inBeam = y > 820 && y < 1100;
            return (
              <g key={i}>
                {f >= d - 16 && f < d && <ellipse cx={780 + i * 6} cy={y} rx={inBeam ? 9 : 7} ry={inBeam ? 15 : 11} fill={inBeam ? cyan(1) : cyan(0.6)} />}
                {f >= d && <circle cx={780 + i * 6} cy={1505} r={8 + (f - d) * 4} fill="none" stroke={cyan(Math.max(0, 0.8 - (f - d) / 16))} strokeWidth={4} />}
              </g>
            );
          })}
          <WandererFace x={230} y={1250} scale={0.8} wide={kf(f, [0, hl, hl + 6], [0.4, 0.5, 0.85])} gaze={kf(f, [0, hl], [0, 0.9])} turn={kf(f, [0, hl], [0, 0.4])} breath={breathOf(f, 1.4)} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s11 cold water soaks your shoes */
export const FeetScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lvl = kf(f, [0, hl - 10, dur], [1760, 1700, 1500]);
  const cm = Math.round(Math.max(0, (1760 - lvl) / 13));
  const steps = Array.from({ length: 12 }).map((_, i) => {
    const fr = Math.round((i * dur) / 12);
    return { f: fr, v: Math.round(Math.max(0, (1760 - kf(fr, [0, hl - 10, dur], [1760, 1700, 1500])) / 13)) };
  });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1360 }, { f: dur, s: 1.12, x: 540, y: 1400 }]} shakeAt={hl} shakeAmount={3}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={1500} fill={C.bg} />
          <rect x={-200} y={900} width={1500} height={380} rx={40} fill={red(0.3)} stroke={amber(0.2)} strokeWidth={4} />
          <Carpet y={1700} />
          <Shoes x={480} y={1780} scale={1.05} shake={f >= hl ? Math.sin(f * 1.6) * 3 : 0} />
          <Water y={lvl} opacity={0.92} />
          <ellipse cx={540} cy={lvl + 40} rx={700} ry={180} fill="url(#haloTeal)" opacity={0.6} />
        </Stage>
      </CameraRig>
      <AnimatedCounter label="WATER LEVEL · CM" steps={steps} x={64} y={1660} danger={cm > 8 ? 0 : 99} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s12 the empty seats creak */
export const RowsScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const arrivals: [number, number, number][] = [
    [0, 3, 18], [1, 9, 34], [2, 2, 50], [1, 4, hl - 12], [3, 10, hl + 9], [2, 7, hl + 27], [0, 8, hl + 40],
  ];
  const occ = (row: number, i: number) => {
    const a = arrivals.find(([r, s]) => r === row && s === i);
    return a ? tw(f, [a[2], a[2] + 8], [0, 1]) : 0;
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 460, y: 1350 }, { f: dur, s: 1.15, x: 640, y: 1380 }]}>
        <Stage>
          <Auditorium lights={0} curtain={1} beam={1} rows={5} occ={occ} screen={<FloodedScreen flood={1} />}>
            <Viewer x={540} y={2020} scale={1.3} breath={breathOf(f, 1.6)} turn={kf(f, [hl - 10, hl + 10], [0, -0.6])} />
          </Auditorium>
        </Stage>
      </CameraRig>
      <Grade vignette={0.85} pulse={arrivals.reduce((a, [, , t]) => a + beatAt(f, t, 5) * 0.25, 0)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s13 a wet hand on your shoulder */
export const HandScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const land = kf(f, [hl - 14, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.08, x: 520, y: 1280 }, { f: dur, s: 1.2, x: 460, y: 1300 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={2000} fill={C.bg} />
          <ellipse cx={600} cy={1100} rx={700} ry={700} fill="url(#haloCyan)" opacity={0.35} />
          <WandererFace x={600} y={1250} scale={1.1} wide={kf(f, [0, hl, hl + 6], [0.4, 0.45, 1])} gaze={kf(f, [hl, hl + 10], [0, -0.8])} turn={kf(f, [hl, hl + 12], [0, -0.3])} sweat={tw(f, [hl, dur], [0, 1])} breath={breathOf(f, 2)} />
          <WetHand x={kf(land, [0, 1], [-200, 210])} y={kf(land, [0, 1], [1100, 1560])} scale={1.1} rot={-8} press={land} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} pulse={beatAt(f, hl, 8) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s14 "let me show you to a better seat" */
export const VoiceUhScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1200 }, { f: dur, s: 1.12, x: 600, y: 1180 }]}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={2000} fill={C.bg} />
          {/* the usher leaning in from behind, beam sweeping past */}
          <Usher x={kf(f, [0, dur], [960, 900])} y={1950} scale={1.5} flip beam={1} beamAngle={kf(f, [0, dur], [30, -10])} mode="shadow" eyes={tw(f, [hl - 6, hl + 4], [0.3, 1])} puddle={0} />
          <WandererFace x={380} y={1240} scale={1.05} wide={0.85} gaze={0.7} closed={tw(f, [hl, hl + 10], [0, 0.5])} turn={0.2} sweat={0.8} breath={breathOf(f, 2.4)} />
        </Stage>
      </CameraRig>
      <VoicePanel y={1600} label={f > hl ? "WHISPER · BEHIND YOU" : "WHISPER"} color={f > hl ? C.cyan : fg(0.8)} appear={tw(f, [12, 22], [0, 1])} />
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s15 you don't look down */
export const StillUhScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pulse = [3, 28, 52, 77].reduce((a, t) => a + beatAt(f, t), 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 540, y: 1350 }, { f: dur, s: 1.25, x: 540, y: 1380 }]}>
        <Stage>
          <Auditorium lights={0} curtain={1} beam={1} rows={4} screen={<FloodedScreen flood={1} />}>
            <Water y={1880} opacity={0.75} />
            <Usher x={930} y={1900} scale={0.9} flip beam={1} beamAngle={80} mode="shadow" eyes={1} puddle={0} />
            <Viewer x={520} y={1990} scale={1.3} breath={pulse * 2} />
          </Auditorium>
        </Stage>
      </CameraRig>
      <RuleChip n="02" at={hl - 4} label="KEPT · EYES ON THE SCREEN" y={1720} />
      <Grade vignette={0.9} pulse={Math.min(1, pulse) * 0.55} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s16 credits, lights up */
export const LightsScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lights = tw(f, [hl, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 540, y: 950 }, { f: dur, s: 1.0, x: 540, y: 1100 }]}>
        <Stage>
          <Auditorium lights={lights} curtain={1 - 0.4 * lights} beam={1} rows={5} screen={<Credits t={f / dur} />}>
            <Viewer x={540} y={1990} scale={1.25} rim={lights > 0.5 ? "rim" : "rimScreen"} />
          </Auditorium>
        </Stage>
      </CameraRig>
      <Grade tone={lights > 0.5 ? "warm" : "cold"} vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s17 every other seat empty, bone dry */
export const EmptyScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 540, y: 1500 }, { f: dur, s: 0.95, x: 540, y: 1300 }]}>
        <Stage>
          <Auditorium lights={1} curtain={0.6} beam={0} rows={5} screen={<rect x={0} y={0} width={800} height={470} fill={fg(0.1)} />}>
            <Viewer x={540} y={1990} scale={1.25} rim="rim" breath={breathOf(f)} />
          </Auditorium>
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 4} x={64} y={1300} tx={470} ty={1720} label="AUDIENCE: 1" sub="CARPET: DRY" accent />
      <Grade tone="warm" vignette={0.72} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s18 lobby: staff photo from 1952 */
export const LobbyScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 0.92, x: 540, y: 1300 }, { f: hl, s: 1.05, x: 540, y: 1220 }, { f: dur, s: 1.22, x: 540, y: 1180 }]}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={2000} fill={amber(0.1)} />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={-600 + i * 150} y={200} width={60} height={1700} fill={red(0.1)} />
          ))}
          {[120, 960].map((sx) => (
            <g key={sx}>
              <ellipse cx={sx} cy={850} rx={200} ry={240} fill="url(#halo)" opacity={0.8} />
              <path d={`M ${sx - 26} 830 L ${sx + 26} 830 L ${sx + 14} 880 L ${sx - 14} 880 Z`} fill={amber(0.9)} />
            </g>
          ))}
          <StaffPhoto x={540} y={1270} scale={kf(f, [0, dur], [0.9, 0.95])} />
          <Carpet y={1900} />
          <Wanderer x={kf(f, [0, dur], [380, 430])} y={2150} scale={1.15} breath={breathOf(f)} rim="rim" />
        </Stage>
      </CameraRig>
      <TimelineHeader time="1952" place="BIJOU FLOOD · 31 LOST" at={hl - 4} accent />
      <Grade tone="warm" vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s19 the usher in the photo, soaking wet */
export const PhotoScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.6, x: 520, y: 1100 }, { f: hl, s: 2.2, x: 540, y: 1100 }, { f: dur, s: 2.35, x: 540, y: 1090 }]} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={2000} fill={amber(0.1)} />
          <StaffPhoto x={540} y={1180} scale={0.95} wet={tw(f, [hl - 20, hl + 10], [0, 1])} />
        </Stage>
      </CameraRig>
      <CalloutLabel at={hl + 6} x={64} y={1600} tx={470} ty={1020} label="HEAD USHER" sub="DROWNED · NOV 3, 1952" accent />
      <Grade tone="warm" vignette={0.85} pulse={beatAt(f, hl, 8) * 0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s20 beside him… is you */
export const YouScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const flash = beatAt(f, hl, 7);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 2.2, x: 540, y: 1100 }, { f: hl - 12, s: 2.3, x: 640, y: 1110 }, { f: hl + 6, s: 2.0, x: 640, y: 1120 }, { f: dur, s: 1.7, x: 620, y: 1140 }]} shakeAt={hl} shakeAmount={9}>
        <Stage>
          <rect x={-600} y={200} width={2400} height={2000} fill={amber(0.1)} />
          <StaffPhoto x={540} y={1180} scale={0.95} wet={1} reveal={tw(f, [hl - 4, hl + 14], [0, 1])} caption={tw(f, [hl + 18, hl + 28], [0, 1])} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: red(0.35 * flash) }} />
      <Grade tone="warm" vignette={0.9} pulse={flash * 0.7} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ s21 you never left your seat */
export const EndUhScene: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const title = tw(f, [dur - 62, dur - 48], [0, 1]);
  const black = tw(f, [dur - 10, dur], [0, 1]);
  const flick = 0.5 + 0.5 * Math.abs(Math.sin(f * 0.9) * Math.sin(f * 0.23));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1250 }, { f: hl, s: 1.25, x: 540, y: 1480 }, { f: dur, s: 1.4, x: 540, y: 1560 }]}>
        <Stage>
          <Auditorium lights={0.08} curtain={1} beam={flick} rows={5} screen={<FloodedScreen flood={1} />}>
            {/* seat M13: wet, the ticket stub left on it */}
            <ellipse cx={540} cy={1760} rx={170} ry={70} fill={teal(0.4)} />
            <Ticket x={540} y={1730} scale={0.28} rot={-12} punch={1} stain={1} />
            {Array.from({ length: 5 }).map((_, i) => (
              <circle key={i} cx={470 + i * 34} cy={1780 + ((f * 3 + i * 23) % 120)} r={5} fill={cyan(0.8)} />
            ))}
          </Auditorium>
        </Stage>
      </CameraRig>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1690, textAlign: "center", fontFamily: FONT, opacity: title }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 8, color: fg(0.75) }}>M-08 · STILL LOOSE</div>
        <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: 4, color: C.fg }}>
          THE DROWNED <span style={{ color: C.red }}>USHER</span>
        </div>
      </div>
      <Grade vignette={0.85} />
      <AbsoluteFill style={{ background: C.bg, opacity: black }} />
    </AbsoluteFill>
  );
};
