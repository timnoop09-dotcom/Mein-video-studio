import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade, Moon } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { CalloutLabel } from "../components/CalloutLabel";
import { MapPin } from "../components/MapPin";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { Speedlines, Stars } from "../components/TokoSet";
import { CabinRoom, VoiceRipple } from "../components/WendigoSet";
import { Bed, Bedroom, ForestFloor, IzbaRoom, Phone, Plaque, RusSky, Spores, Woods } from "../components/YagaSet";
import { Kid, KidBack, KidHead, WD, Walker } from "../components/characters/Wendigo";
import { BY, ChickenHut, Granny, KidBow, WoodDoll, Yaga, YagaHead, YagaMortar } from "../components/characters/BabaYaga";
import { kf, tw } from "../lib/anim";
import { FONT } from "../theme";
import { Dark, Flash, HORROR_RED, Shot, TitleCard, flashAt, seg } from "./TokolosheScenes";
import { SceneProps } from "./types";

/* ------------------------------------------------------------------ shared */

/** night forest with a clearing gap */
const NightWoods: React.FC<{ gy?: number; gap?: [number, number]; fog?: number; moon?: boolean }> = ({ gy = 1500, gap, fog = 0.6, moon = true }) => (
  <g>
    <RusSky night={1} />
    <Stars n={70} h={800} seed="yn" />
    {moon && <Moon x={800} y={380} r={80} />}
    <Woods y={gy - 120} h={1000} n={14} dark={1} seed="nw1" />
    <Fog density={fog} y={gy - 320} height={280} />
    <Woods y={gy} h={1400} n={8} dark={1} seed="nw2" gap={gap} />
    <ForestFloor y={gy} night={1} />
  </g>
);

const Card: React.FC<{ x: number; y: number; o: number; s: number; title: string; lines: string[]; good: boolean }> = ({ x, y, o, s, title, lines, good }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 480,
      opacity: o,
      transform: `scale(${s}) rotate(${good ? 2 : -2}deg)`,
      fontFamily: FONT,
      background: "rgba(10,8,8,0.85)",
      border: `5px solid ${good ? "#F2F2F2" : HORROR_RED}`,
      borderRadius: 14,
      padding: "26px 24px",
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: 92, fontWeight: 900, color: good ? "#F2F2F2" : HORROR_RED, letterSpacing: 3 }}>{title}</div>
    {lines.map((l, i) => (
      <div key={i} style={{ fontSize: 46, fontWeight: 800, color: "#D8D8D8", marginTop: 10, letterSpacing: 2 }}>
        {l}
      </div>
    ))}
  </div>
);

/* ================================================================== 3  TITLE */

export const ByTitle: React.FC<SceneProps> = (p) => (
  <TitleCard {...p} title="BABA YAGA" tagline="BE POLITE" cell="ZELLE 71" figure={<YagaMortar x={0} y={0} scale={0.62} lean={0} rim="rimR" />} />
);

/* ================================================================== 4  FOREST + NO SIGNAL */

export const ByAerial: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const pop = tw(f, [hl - 26, hl - 16], [0, 1]);
  const bars = Math.round(kf(f, [hl - 16, hl], [4, 0]));
  return (
    <AbsoluteFill style={{ background: "#0A0816" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 900 }, { f: dur, s: 1.35, x: 540, y: 1120 }]} drift={0.4}>
        <Stage>
          <RusSky night={0.3} />
          <circle cx={700} cy={900} r={240} fill="#F08A5A" opacity={0.35} filter="url(#blur30)" />
          <path d="M -400 980 L 200 860 L 500 940 L 900 840 L 1500 960 L 1500 1040 L -400 1040 Z" fill="#2A2440" />
          <Fog density={0.6} y={920} height={220} />
          <rect x={-1200} y={1000} width={3500} height={1600} fill="#1A2414" />
          {Array.from({ length: 6 }).map((_, row) => (
            <Woods key={row} y={1050 + row * row * 18 + row * 70} h={160 + row * 110} n={18 - row} dark={row < 2 ? 1 : 0} seed={"ra" + row} />
          ))}
          <Spores n={20} seed="ras" col="#F8D898" />
        </Stage>
      </CameraRig>
      <MapPin at={18} x={120} y={560} label="RUSSIA" sub="SOMEWHERE. NOBODY KNOWS." />
      {pop > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <Phone x={790} y={880} s={0.6 + 0.4 * pop} rot={8 - 8 * pop} o={pop} bars={bars} />
        </svg>
      )}
      <Grade vignette={0.7} />
    </AbsoluteFill>
  );
};

/* ================================================================== 5  LOST */

export const ByLost: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const night = tw(f, [hl, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#0A0816" }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 540, y: 1100 }, { f: dur, s: 1.0, x: 540, y: 1020 }]} drift={0.6}>
        <Stage>
          <RusSky night={0.3} />
          <g opacity={night}>
            <RusSky night={1} />
          </g>
          <Woods y={1400} h={1100} n={12} dark={night > 0.5 ? 1 : 0} seed="lo1" />
          <Fog density={0.6} y={1200} height={260} />
          <ForestFloor y={1440} night={0.4 + night * 0.6} seed="lof" />
          <Kid x={540} y={1640} scale={1.15} mood={f < hl ? "neutral" : "tense"} look={Math.sin(f * 0.08) * 0.9} />
          <Woods y={1900} h={1900} n={3} dark={1} seed="lo2" gap={[150, 930]} />
        </Stage>
      </CameraRig>
      <Dark a={0.35 * night} />
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ================================================================== 6  A HUT */

export const ByHut: React.FC<SceneProps> = ({ dur, hl }) => (
  <AbsoluteFill style={{ background: "#05060E" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: hl, s: 1.18, x: 560, y: 1080 }, { f: dur, s: 1.24, x: 560, y: 1070 }]} drift={0.4} shakeAt={hl} shakeAmount={4}>
      <Stage>
        <NightWoods gy={1500} gap={[340, 780]} fog={0.8} />
        <ChickenHut x={560} y={1480} scale={0.5} turn={1} lit={1} />
        <Fog density={0.9} y={1260} height={260} front />
        <Woods y={1960} h={2000} n={3} dark={1} seed="hu" gap={[120, 960]} />
        <Spores n={16} seed="hus" />
      </Stage>
    </CameraRig>
    <Grade vignette={0.84} />
  </AbsoluteFill>
);

/* ================================================================== 7  CHICKEN LEGS */

export const ByLegs: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const step = f > hl - 10 ? Math.max(0, Math.sin(((f - hl + 10) / 14) * Math.PI)) * (f < hl + 4 ? 1 : 0) : 0;
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 540, y: 560 }, { f: hl - 6, s: 1.0, x: 540, y: 1200 }, { f: dur, s: 1.06, x: 540, y: 1220 }]} drift={0.4} shakeAt={hl} shakeAmount={16}>
        <Stage>
          <NightWoods gy={1700} gap={[160, 920]} />
          <ChickenHut x={540} y={1700} scale={1.0} turn={1} lit={1} step={step} />
          {f >= hl && (
            <g opacity={tw(f, [hl, hl + 20], [1, 0])}>
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i / 12) * Math.PI;
                const d = (f - hl) * 8;
                return <circle key={i} cx={450 + Math.cos(a) * d * 1.6} cy={1720 - Math.sin(a) * d * 0.5} r={14} fill="#3A3226" opacity={0.6} />;
              })}
            </g>
          )}
        </Stage>
      </CameraRig>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 8  YES. CHICKEN LEGS. */

export const ByYes: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.06, x: 540, y: 940 }]} drift={0.3}>
        <Stage>
          <NightWoods gy={1700} gap={[500, 1100]} moon={false} />
          <g filter="url(#blur4)">
            <ChickenHut x={820} y={2050} scale={0.95} turn={1} lit={1} scratch={f > 10 ? 1 : 0} />
          </g>
          {/* deadpan kid, foreground */}
          <g transform="translate(330 1640)">
            <path d="M -300 400 C -300 120 -170 40 0 40 C 170 40 300 120 300 400 Z" fill={WD.parka} />
            <path d="M -200 70 Q 0 150 200 70 Q 120 30 0 30 Q -120 30 -200 70 Z" fill={WD.fur} />
            <g transform="scale(2.4)" filter="url(#rimR)">
              <KidHead mood="neutral" look={f < hl - 20 ? 0.9 : 0} />
              {/* half-lidded deadpan lids */}
              <path d="M -48 -110 L -16 -110 L -16 -98 L -48 -98 Z M 16 -110 L 48 -110 L 48 -98 L 16 -98 Z" fill={WD.skin} opacity={f >= hl - 20 ? 1 : 0} />
            </g>
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.78} />
    </AbsoluteFill>
  );
};

/* ================================================================== 9  GRANDMOTHER'S STORY (sepia) */

export const ByRules: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#120A06", filter: "sepia(0.65) saturate(1.1)" }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 540, y: 1000 }, { f: dur, s: 1.0, x: 540, y: 980 }]} drift={0.5}>
        <Stage>
          <CabinRoom fy={1580} fx={820} wx={null} fire={1} />
          <Granny x={460} y={1660} scale={1.15} finger={f >= hl} talk look={-0.6} />
          <Kid x={180} y={1700} scale={0.78} mood="smile" look={0.8} lookY={-0.6} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px 60px rgba(30,16,6,0.9)" }} />
      <Grade vignette={0.8} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 10  THE WITCH IN HER MORTAR */

export const ByWitch: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const x = f < 40 ? kf(f, [0, 40], [-300, 520]) : f < hl + 14 ? 520 + Math.sin(f * 0.05) * 20 : kf(f, [hl + 14, dur], [520, 1500]);
  const y = 960 + Math.sin(f * 0.09) * 26;
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.08, x: 560, y: 940 }]} drift={0.3}>
        <Stage>
          <RusSky night={1} />
          <Stars n={90} h={1100} seed="wi" />
          <circle cx={560} cy={760} r={300} fill="#E8ECF4" opacity={0.95} />
          <circle cx={560} cy={760} r={420} fill="#E8ECF4" opacity={0.15} filter="url(#blur30)" />
          <circle cx={480} cy={700} r={40} fill="#C8CCD8" opacity={0.6} />
          <circle cx={640} cy={840} r={26} fill="#C8CCD8" opacity={0.6} />
          <YagaMortar x={x} y={y} scale={0.95} lean={0.15} rim="rimR" />
          <Woods y={1960} h={560} n={16} dark={1} seed="wiw" />
          <ForestFloor y={1960} night={1} seed="wif" />
        </Stage>
      </CameraRig>
      {f >= 72 && f < hl + 14 && <CalloutLabel at={72} x={60} y={300} tx={500} ty={700} label="IRON TEETH" sub="NOT A DENTIST'S DREAM" accent />}
      {f >= hl && f < hl + 14 && <CalloutLabel at={hl} x={1020} y={1180} tx={600} ty={900} label="MORTAR" sub="A GIANT STONE BOWL" align="right" />}
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ================================================================== 11  ROAD RAGE */

export const ByRage: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const s = kf(f, [0, dur], [0.7, 1.25]);
  return (
    <AbsoluteFill style={{ background: "#0A0816" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }]} drift={1.2} shakeAt={hl} shakeAmount={18}>
        <Stage>
          <RusSky night={1} />
          {/* streaking trees */}
          {Array.from({ length: 14 }).map((_, i) => {
            const xx = ((random("rs" + i) * 1600 - f * 60) % 1600 + 1600) % 1600 - 260;
            return <rect key={i} x={xx} y={-200} width={30 + random("rw" + i) * 40} height={2400} fill={i % 3 ? "#0E140E" : "#C8C4BA"} opacity={0.5} filter="url(#blur12)" />;
          })}
          <Speedlines cx={540} cy={1000} amount={1} />
          <YagaMortar x={540} y={1300} scale={s} lean={-0.25} shake={1} grin={0.9} />
          {/* exhaust puff */}
          {Array.from({ length: 6 }).map((_, i) => {
            const ph = ((f + i * 6) % 36) / 36;
            return <circle key={i} cx={540 - 200 * s - ph * 400} cy={1300 - 80 * s + Math.sin(i) * 30} r={20 + ph * 60} fill="rgba(200,200,210,0.25)" opacity={1 - ph} filter="url(#blur4)" />;
          })}
        </Stage>
      </CameraRig>
      <AnimatedCounter label="KM/H" steps={[0, 40, 90, 140, 190, 240, 299].map((v, i) => ({ f: 6 + i * 14, v }))} x={64} y={300} at={2} danger={190} />
      <Grade vignette={0.75} />
    </AbsoluteFill>
  );
};

/* ================================================================== 12  SHE EATS YOU */

export const ByEats: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const jaw = f < hl - 2 ? tw(f, [8, hl - 6], [0, 1]) : tw(f, [hl - 2, hl + 1], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#120806" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 900 }, { f: hl, s: 1.18, x: 540, y: 980 }, { f: dur, s: 1.22, x: 540, y: 990 }]} drift={0.4} shakeAt={hl} shakeAmount={20}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#2A140C" />
          <circle cx={540} cy={1400} r={900} fill="url(#halo)" opacity={0.6} />
          <g transform="translate(540 1300) scale(3.2)" filter="url(#rimR)">
            <YagaHead grin={1} jaw={jaw} look={0} squint={0.6} glint={0.6} />
          </g>
        </Stage>
      </CameraRig>
      <Flash a={0.4 * flashAt(f, hl, 4)} color="#FFFFFF" />
      <Grade vignette={0.85} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 13  THE RULES (cards) */

export const ByPolite: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const a = tw(f, [0, 8], [0, 1]);
  const b = tw(f, [hl - 4, hl + 6], [0, 1]);
  const work = f >= 58;
  const go = f >= 92;
  return (
    <AbsoluteFill style={{ background: "#0A0816" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.08, x: 540, y: 980 }]} drift={0.3}>
        <Stage>
          <NightWoods gy={1700} gap={[280, 800]} />
          <g filter="url(#blur12)" opacity={0.8}>
            <ChickenHut x={540} y={1760} scale={0.75} turn={0} lit={0.5} />
          </g>
        </Stage>
      </CameraRig>
      <Dark a={0.35} />
      <Card x={40} y={330} o={a * (1 - 0.5 * b)} s={1 - 0.08 * b} title="RUDE" lines={["= DINNER"]} good={false} />
      <Card x={560} y={640} o={b} s={0.9 + 0.1 * b} title="POLITE" lines={[work ? "+ HARD WORK" : " ", go ? "= MAYBE FREE" : " "]} good />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 14  THE OLD WORDS */

export const ByWords: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1120 }, { f: dur, s: 1.12, x: 540, y: 1060 }]} drift={0.4}>
        <Stage>
          <NightWoods gy={1560} gap={[240, 840]} />
          <ChickenHut x={540} y={1560} scale={0.68} turn={0} lit={0.4} />
          {f >= 44 && <VoiceRipple x={540} y={1540} a={-90} o={tw(f, [44, 52], [0, 0.85])} col="#F2E6C8" speed={0.04} />}
          <KidBack x={540} y={2040} scale={1.05} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 15  THE HUT TURNS */

export const ByTurn: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const turn = tw(f, [8, 76], [0, 1]);
  const stomps = [36, 57, 78];
  let step = 0;
  for (const s of stomps) if (f > s - 10 && f < s + 2) step = Math.max(step, Math.sin(((f - s + 10) / 12) * Math.PI));
  const lastStomp = stomps.filter((s) => f >= s).pop() ?? -99;
  const sigh = f >= hl - 4 ? tw(f, [hl - 4, hl + 20], [0, 1]) : 0;
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.1, x: 540, y: 1060 }]} drift={0.4} shakeAt={lastStomp} shakeAmount={10}>
        <Stage>
          <NightWoods gy={1640} gap={[200, 880]} />
          <ChickenHut x={540} y={1640} scale={0.82} turn={turn} lit={turn} step={step} />
          {/* bored sigh from the chimney */}
          {sigh > 0 && sigh < 1 && <circle cx={540 + 120 * 0.82} cy={1640 - 1200 * 0.82 - sigh * 220} r={40 + sigh * 90} fill="rgba(220,220,230,0.3)" opacity={1 - sigh} filter="url(#blur4)" />}
          {/* feathers drifting */}
          {Array.from({ length: 10 }).map((_, i) => {
            const ph = ((f * 0.6 + i * 13) % 80) / 80;
            return <ellipse key={i} cx={300 + random("fe" + i) * 500 + Math.sin(f * 0.1 + i) * 30} cy={900 + ph * 800} rx={14} ry={5} fill="#D8C8A0" opacity={0.7 * (1 - ph)} transform={`rotate(${Math.sin(f * 0.1 + i) * 40} ${300 + random("fe" + i) * 500} ${900 + ph * 800})`} />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 16  THE DOOR CREAKS */

export const ByDoor: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const door = tw(f, [hl - 8, hl + 14], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.6, x: 640, y: 980 }, { f: dur, s: 1.8, x: 640, y: 960 }]} drift={0.4}>
        <Stage>
          <NightWoods gy={1640} gap={[100, 1000]} moon={false} />
          <ChickenHut x={540} y={1640} scale={0.82} turn={1} lit={1} door={door} bob={false} />
          <path d={`M 560 1000 L 680 1000 L ${760 + door * 160} 1400 L ${500 - door * 60} 1400 Z`} fill={WD.lantern} opacity={0.25 * door} />
          {Array.from({ length: 5 }).map((_, i) => {
            const ph = ((f + i * 8) % 40) / 40;
            return <circle key={i} cx={620 + Math.sin(i) * 30} cy={960 - ph * 200} r={20 + ph * 50} fill="rgba(240,230,220,0.2)" opacity={door * (1 - ph)} filter="url(#blur4)" />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 17  INSIDE: IRON TEETH */

export const ByInside: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const grin = tw(f, [hl - 10, hl + 2], [0.15, 1]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl - 6, s: 1.0, x: 480, y: 1000 }, { f: hl + 6, s: 1.7, x: 380, y: 1160 }, { f: dur, s: 1.8, x: 380, y: 1150 }]} drift={0.4} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <IzbaRoom fy={1600} sx={800} fire={1} />
          <Yaga x={370} y={1660} scale={1.15} grin={grin} hold="ladle" look={0.3} glint={tw(f, [hl, hl + 8], [0, 0.8])} />
        </Stage>
      </CameraRig>
      <Flash a={0.25 * flashAt(f, hl, 4)} color="#FFFFFF" />
      <Grade vignette={0.78} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 18  VERY, VERY POLITELY */

export const ByHello: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bow = f < 50 ? tw(f, [6, 22], [0, 0.8]) : f < hl - 16 ? tw(f, [50, 62], [0.8, 0.2]) : tw(f, [hl - 16, hl - 2], [0.2, 1]);
  const meter = Math.min(1.35, kf(f, [10, hl], [0.1, 1.35]));
  const over = meter > 1;
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1060 }, { f: dur, s: 1.1, x: 560, y: 1080 }]} drift={0.4}>
        <Stage>
          <IzbaRoom fy={1600} sx={null} fire={0} />
          <circle cx={900} cy={1100} r={700} fill="url(#halo)" opacity={0.5} />
          <KidBow x={330} y={1700} scale={1.05} bow={bow} />
          <Yaga x={800} y={1700} scale={1.05} grin={0.5} look={-0.8} hold="none" />
        </Stage>
      </CameraRig>
      {/* politeness meter */}
      <div style={{ position: "absolute", left: 64, top: 300, width: 952, fontFamily: FONT }}>
        <div style={{ color: "#E8E8E8", fontSize: 30, fontWeight: 900, letterSpacing: 4, marginBottom: 10 }}>POLITENESS</div>
        <div style={{ height: 46, background: "rgba(10,8,8,0.85)", border: "4px solid #E8E8E8", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ width: `${Math.min(100, meter * 100)}%`, height: "100%", background: over ? HORROR_RED : "#E8E8E8" }} />
        </div>
        <div style={{ color: over ? HORROR_RED : "#E8E8E8", fontSize: 56, fontWeight: 900, marginTop: 6, transform: `scale(${over ? 1 + 0.1 * Math.sin(f * 0.6) : 1})`, transformOrigin: "left center" }}>
          {Math.round(meter * 100)}%
        </div>
      </div>
      <Grade vignette={0.75} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 19  CHORES MONTAGE */

export const ByChores: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const c1 = 38;
  const c2 = 70;
  const sweep = Math.sin(f * 0.5) * 30;
  const chop = Math.abs(Math.sin(f * 0.35));
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <Shot o={seg(f, 0, c1)}>
        <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 1060 }, { f: c1, s: 1.12, x: 540, y: 1040 }]} drift={0.6}>
          <Stage>
            <IzbaRoom fy={1620} sx={null} />
            <Kid x={500} y={1720} scale={1.15} mood="tense" look={0.4} lookY={0.6} />
            <g transform={`translate(${620 + sweep} 1300) rotate(${-20 + sweep * 0.4})`}>
              <rect x={-8} y={-240} width={16} height={400} fill={BY.woodD} />
              <path d="M -40 150 L 40 150 L 70 260 L -70 260 Z" fill="#B0904A" />
            </g>
            {Array.from({ length: 10 }).map((_, i) => {
              const ph = ((f + i * 5) % 30) / 30;
              return <circle key={i} cx={640 + sweep + (random("du" + i) - 0.5) * 300} cy={1640 - ph * 120} r={10 + ph * 26} fill="rgba(180,160,130,0.35)" opacity={1 - ph} filter="url(#blur4)" />;
            })}
          </Stage>
        </CameraRig>
      </Shot>
      <Shot o={seg(f, c1, c2)}>
        <CameraRig keys={[{ f: c1, s: 1.1, x: 540, y: 1100 }, { f: c2, s: 1.2, x: 540, y: 1080 }]} drift={0.6} shakeAt={c1 + 10} shakeAmount={8}>
          <Stage>
            <RusSky night={1} />
            <Woods y={1500} h={1000} n={10} dark={1} seed="ch" />
            <ForestFloor y={1500} night={1} />
            <rect x={420} y={1440} width={240} height={160} rx={20} fill={BY.wood} />
            <ellipse cx={540} cy={1440} rx={120} ry={30} fill={BY.woodL} />
            <Kid x={300} y={1680} scale={1.0} mood="tense" look={1} />
            <g transform={`translate(420 ${1180 + chop * 160}) rotate(${-60 + chop * 80})`}>
              <rect x={-8} y={-10} width={16} height={260} fill={BY.woodD} />
              <path d="M -10 -10 L 70 -40 L 80 40 L -10 30 Z" fill="#9AA4AE" />
            </g>
            {chop > 0.9 &&
              Array.from({ length: 6 }).map((_, i) => <rect key={i} x={540 + (i - 3) * 30} y={1380 - i * 10} width={18} height={8} fill={BY.woodL} transform={`rotate(${i * 30} ${540 + (i - 3) * 30} ${1380 - i * 10})`} />)}
          </Stage>
        </CameraRig>
      </Shot>
      <Shot o={seg(f, c2, 9999)}>
        <CameraRig keys={[{ f: c2, s: 1.0, x: 540, y: 1020 }, { f: dur, s: 1.15, x: 600, y: 980 }]} drift={0.6}>
          <Stage>
            <IzbaRoom fy={1620} sx={760} fire={1} shelves={false} />
            <rect x={240} y={1500} width={160} height={120} fill={BY.woodD} />
            <Kid x={320} y={1500} scale={0.95} mood="tense" look={1} />
            <g transform={`translate(${740 + Math.sin(f * 0.4) * 40} 1300) rotate(${Math.sin(f * 0.4) * 14})`}>
              <rect x={-8} y={-300} width={16} height={300} fill={BY.woodD} />
            </g>
          </Stage>
        </CameraRig>
      </Shot>
      <AnimatedCounter label="CHORES" steps={[{ f: 0, v: 1 }, { f: c1, v: 2 }, { f: c2, v: 3 }]} x={64} y={300} at={0} />
      <Grade vignette={0.78} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 20  NEVER WORKED THIS HARD */

export const ByHard: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const n = Math.round(kf(f, [0, hl], [3, 47]));
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.18, x: 540, y: 1000 }]} drift={0.6} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <IzbaRoom fy={1620} sx={820} fire={0.7} />
          {/* pile of chores done */}
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={120 + (i % 3) * 80} y={1560 - Math.floor(i / 3) * 40} width={76} height={36} rx={14} fill={i % 2 ? BY.wood : BY.woodL} />
          ))}
          <g transform={`rotate(${Math.sin(f * 0.1) * 3} 540 1700)`}>
            <Kid x={540} y={1720} scale={1.2} mood="tense" look={0} lookY={0.8} />
          </g>
          {/* sweat drops */}
          {[0, 1, 2, 3].map((i) => {
            const ph = ((f + i * 11) % 34) / 34;
            return <ellipse key={i} cx={430 + i * 70} cy={1060 + ph * 140} rx={8} ry={13} fill="#9FD0F0" opacity={1 - ph} />;
          })}
        </Stage>
      </CameraRig>
      <div style={{ position: "absolute", left: 64, top: 300, fontFamily: FONT, background: "rgba(10,8,8,0.8)", padding: "14px 22px", borderRadius: 8, border: `2px solid ${f >= hl ? HORROR_RED : "rgba(240,240,240,0.35)"}` }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 3, color: "rgba(240,240,240,0.75)" }}>CHORES DONE</div>
        <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1, color: f >= hl ? HORROR_RED : "#F2F2F2", fontVariantNumeric: "tabular-nums" }}>{n}</div>
      </div>
      <Grade vignette={0.78} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 21  EMPLOYEE OF THE MONTH */

export const ByProud: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const drop = tw(f, [0, 12], [-300, 0]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 0.95, x: 540, y: 900 }, { f: dur, s: 1.1, x: 540, y: 880 }]} drift={0.4} shakeAt={12} shakeAmount={6}>
        <Stage>
          <IzbaRoom fy={1700} sx={null} shelves={false} />
          <circle cx={540} cy={860} r={600} fill="url(#halo)" opacity={0.7} />
          <g transform={`translate(0 ${drop})`}>
            <Plaque x={540} y={860} s={1.1}>
              <rect x={-170} y={-180} width={340} height={360} fill="#3A5A8A" />
              <path d="M -170 180 C -170 80 -90 40 0 40 C 90 40 170 80 170 180 Z" fill={WD.parka} />
              <g transform="translate(0 70) scale(0.95)">
                <KidHead mood="smile" />
              </g>
            </Plaque>
          </g>
          {f >= hl - 4 &&
            Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI * 2 + f * 0.02;
              const r = 380 + Math.sin(f * 0.2 + i) * 30;
              const s = 0.6 + 0.4 * Math.abs(Math.sin(f * 0.25 + i));
              return <path key={i} d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#F8E6A0" transform={`translate(${540 + Math.cos(a) * r} ${860 + Math.sin(a) * r * 1.2}) scale(${s})`} />;
            })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.72} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 22  DAWN */

export const ByDawn: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1A1A2E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.08, x: 600, y: 1080 }]} drift={0.4}>
        <Stage>
          <RusSky dawn />
          <circle cx={820} cy={1240} r={160} fill="#FFD8A0" opacity={0.9} />
          <circle cx={820} cy={1240} r={360} fill="#FFB878" opacity={0.3} filter="url(#blur30)" />
          <Woods y={1420} h={900} n={14} seed="da1" />
          <ForestFloor y={1440} night={0} seed="daf" />
          <ChickenHut x={260} y={1600} scale={0.55} turn={1} lit={0.2} door={1} bob />
          <Yaga x={262} y={1600 - 560 * 0.55 - 4} scale={0.3} hold="wave" grin={0.6} rim="none" />
          <Walker x={kf(f, [0, dur], [620, 900])} y={1700} scale={0.95} kind="kid" />
          {/* birds */}
          {Array.from({ length: 4 }).map((_, i) => {
            const bx = (f * 4 + i * 160) % 1400 - 100;
            const by = 700 + i * 50 + Math.sin(f * 0.2 + i) * 10;
            const w = Math.sin(f * 0.5 + i) * 10;
            return <path key={i} d={`M ${bx - 20} ${by + w} Q ${bx - 10} ${by - 6} ${bx} ${by} Q ${bx + 10} ${by - 6} ${bx + 20} ${by + w}`} stroke="#2A2030" strokeWidth={4} fill="none" />;
          })}
        </Stage>
      </CameraRig>
      <Grade vignette={0.6} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 23  THE GIFT */

export const ByDoll: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rise = tw(f, [0, 16], [200, 0]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.12, x: 540, y: 960 }, { f: dur, s: 1.2, x: 540, y: 940 }]} drift={0.4}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#3A2414" />
          <circle cx={540} cy={1000} r={700} fill="url(#halo)" opacity={0.6} />
          <g filter="url(#blur12)" opacity={0.6}>
            <IzbaRoom fy={1900} sx={null} />
          </g>
          <g transform={`translate(0 ${rise})`}>
            {/* wrinkled palm */}
            {/* wrinkled open hand: sleeve, palm, fingers */}
            <path d="M 760 1980 L 1200 1700 L 1300 1980 Z" fill={BY.dress} />
            <path d="M 280 1520 C 300 1440 420 1400 560 1400 C 700 1400 820 1440 860 1520 C 880 1620 820 1700 700 1720 L 420 1720 C 320 1700 260 1620 280 1520 Z" fill={BY.skin} />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M ${820 + i * 6} ${1470 + i * 50} C ${900 + i * 10} ${1430 + i * 50} ${960} ${1400 + i * 56} ${980 - i * 10} ${1350 + i * 60}`} stroke={i % 2 ? BY.skinD : BY.skin} strokeWidth={46} strokeLinecap="round" fill="none" />
            ))}
            <path d="M 300 1560 C 220 1520 200 1450 230 1390" stroke={BY.skin} strokeWidth={52} strokeLinecap="round" fill="none" />
            <path d="M 380 1600 Q 560 1640 760 1590 M 420 1660 Q 560 1680 720 1650" stroke={BY.skinD} strokeWidth={5} fill="none" />
            <path d="M 236 1390 l -6 -14 M 976 1356 l 8 -10" stroke={BY.claw} strokeWidth={6} strokeLinecap="round" />
            <WoodDoll x={560} y={1560} scale={1.5} smile={0} look={f >= hl + 6 ? 1 : 0} />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.78} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 24  ON THE SHELF */

export const ByShelf: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const place = tw(f, [hl - 12, hl], [-120, 0]);
  const lamp = f < hl + 10 ? 1 : tw(f, [hl + 10, hl + 13], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#0A0C18" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.1, x: 420, y: 1040 }]} drift={0.4}>
        <Stage>
          <Bedroom fy={1600} lamp={lamp} />
          {/* shelf */}
          <rect x={60} y={980} width={420} height={24} fill="#6E4A2A" />
          <rect x={120} y={900} width={60} height={80} fill="#3E6AA8" />
          <rect x={190} y={920} width={40} height={60} fill="#C8352A" />
          {f >= hl - 12 && (
            <g transform={`translate(0 ${place})`} opacity={tw(f, [hl - 12, hl - 8], [0, 1])}>
              <WoodDoll x={360} y={980} scale={0.42} />
            </g>
          )}
          <Bed x={260} y={1720} scale={1.15}>
            <g transform="translate(520 -220) rotate(-90) scale(0.75)">
              <KidHead mood={f < hl + 14 ? "smile" : "neutral"} look={-0.6} />
            </g>
          </Bed>
        </Stage>
      </CameraRig>
      <Dark a={0.35 * (1 - lamp)} />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 25  YOU HEAR SOMETHING */

export const ByHear: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 700, y: 1460 }, { f: hl - 6, s: 1.35, x: 700, y: 1450 }, { f: hl + 10, s: 1.0, x: 420, y: 1200 }, { f: dur, s: 1.05, x: 380, y: 1180 }]} drift={0.4}>
        <Stage>
          <Bedroom fy={1600} moon={1} />
          <rect x={60} y={980} width={420} height={24} fill="#6E4A2A" />
          <rect x={120} y={900} width={60} height={80} fill="#3E6AA8" />
          <rect x={190} y={920} width={40} height={60} fill="#C8352A" />
          {/* the doll's spot: empty */}
          <ellipse cx={360} cy={984} rx={40} ry={6} fill="#000" opacity={0.3} />
          <Bed x={260} y={1720} scale={1.15}>
            <g transform="translate(520 -220) rotate(-90) scale(0.75)">
              <KidHead mood={f >= hl - 4 ? "scared" : "neutral"} look={-0.6} lookY={-0.4} />
            </g>
          </Bed>
        </Stage>
      </CameraRig>
      <Dark a={0.45} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ================================================================== 26  TINY WOODEN FEET */

export const ByFeet: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const dx = kf(f, [0, dur], [-60, 760]);
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f, s: 1.15, x: dx + 230, y: 1560 }]} drift={0.3}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={1700} fill="#1A1E30" />
          <rect x={-600} y={1300} width={2300} height={1400} fill="#2A1E18" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M -600 ${1330 + i * i * 14} L 1700 ${1330 + i * i * 14}`} stroke="#1A120E" strokeWidth={4} />
          ))}
          {/* moonbeam strip on the floor */}
          <path d="M 200 1300 L 700 1300 L 860 2000 L 120 2000 Z" fill="rgba(200,214,240,0.16)" />
          {/* bed leg and blanket edge on the right */}
          <rect x={1060} y={900} width={60} height={760} fill="#5E3A22" />
          <path d="M 980 600 C 1060 900 1100 1200 1090 1420 L 1700 1420 L 1700 600 Z" fill="#2A4A7A" />
          {/* long shadow of the doll */}
          <ellipse cx={dx + 140} cy={1660} rx={180} ry={22} fill="#000" opacity={0.4} />
          <WoodDoll x={dx} y={1660} scale={1.2} walk={1} eyes={tw(f, [hl, hl + 14], [0, 0.7])} look={1} />
        </Stage>
      </CameraRig>
      <Dark a={0.3} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ================================================================== 27  YOU FORGOT TO SAY THANK YOU */

export const ByEnd: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const eyes = tw(f, [30, 54], [0, 1]);
  const smile = f >= hl - 4 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl - 4, s: 1.2, x: 520, y: 980 }, { f: dur, s: 1.35, x: 520, y: 960 }]} drift={0.3} shakeAt={hl} shakeAmount={10}>
        <Stage>
          <Bedroom fy={1700} moon={0.8} />
          <Dark a={0} />
          {/* bed edge with the kid's terrified face on the pillow (left) */}
          <rect x={-200} y={1200} width={700} height={900} fill="#3E6AA8" />
          <g transform="translate(250 1150) scale(1.3)">
            <KidHead mood="scared" look={1} />
          </g>
          {/* the doll on the bedside table, right */}
          <rect x={500} y={1300} width={520} height={40} fill="#5E3A22" />
          <rect x={540} y={1340} width={440} height={600} fill="#3E2614" />
          <circle cx={730} cy={960} r={300} fill="#E8F060" opacity={0.06 * eyes} filter="url(#blur30)" />
          <WoodDoll x={730} y={1300} scale={1.6} smile={smile} eyes={eyes} look={-1} />
        </Stage>
      </CameraRig>
      <Dark a={0.25} />
      <Dark a={tw(f, [dur - 16, dur - 2], [0, 1])} />
      <Grade vignette={0.88} pulse={flashAt(f, hl, 6)} />
    </AbsoluteFill>
  );
};
