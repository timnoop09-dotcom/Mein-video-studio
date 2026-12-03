import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade, Moon } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { CalloutLabel } from "../components/CalloutLabel";
import { MapPin } from "../components/MapPin";
import {
  AcaciaTree,
  Bucket,
  BucketTop,
  CreatureSil,
  Cylinder,
  DraugrSil,
  DuskSky,
  Footprint,
  GrassTufts,
  HazardFloor,
  Hill,
  HutRoom,
  KuchisakeSil,
  MetalBed,
  MothmanSil,
  NoteLogo,
  OilLantern,
  Reeds,
  Rondavel,
  Slippers,
  Speedlines,
  Stars,
  SilKind,
  ice,
  warn,
} from "../components/TokoSet";
import { useEpisode } from "../lib/episode";
import { Brick, Gogo, GogoHead, Kid, KidHead, TK, TokoEyes, TokoHand, Tokoloshe } from "../components/characters/Tokoloshe";
import { kf, tw } from "../lib/anim";
import { SceneProps } from "./types";

/* ------------------------------------------------------------------ helpers */

export const flashAt = (f: number, at: number, k = 5) => (f >= at ? Math.exp(-(f - at) / k) : 0);
/** opacity of a sub-shot living in [a, b) with short crossfades */
export const seg = (f: number, a: number, b: number, k = 5) => Math.min(a <= 0 ? 1 : tw(f, [a - k / 2, a + k / 2], [0, 1]), b >= 9999 ? 1 : tw(f, [b - k / 2, b + k / 2], [1, 0]));
export const Shot: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o <= 0.001 ? null : <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>);
export const Flash: React.FC<{ a: number; color?: string }> = ({ a, color = "#FFFFFF" }) => (a <= 0.01 ? null : <AbsoluteFill style={{ background: color, opacity: a }} />);
export const Dark: React.FC<{ a: number }> = ({ a }) => (a <= 0.001 ? null : <AbsoluteFill style={{ background: "#020308", opacity: a }} />);
/** cold blue night tint over a whole shot */
export const NightTint: React.FC<{ a?: number }> = ({ a = 1 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,34,80,0.35), rgba(5,8,20,0.55))", opacity: a, mixBlendMode: "multiply" }} />
);

export const HORROR_RED = "#DC2626";
export const Brand: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 124,
        letterSpacing: 2,
        color: HORROR_RED,
        WebkitTextStroke: "10px #FFFFFF",
        paintOrder: "stroke fill",
        textShadow: `0 10px 0 #000, 0 0 50px rgba(220,38,38,${0.4 + 0.2 * Math.sin(f * 0.3)})`,
        opacity: o * tw(f, [0, 8], [0, 1]),
        transform: `scale(${tw(f, [0, 10], [1.25, 1])})`,
      }}
    >
      HORRORLORE
    </div>
  );
};

/** child lying in bed, seen from straight above. Origin = bed centre (bed ≈ 540 × 1540). */
const KidInBed: React.FC<{
  x: number;
  y: number;
  scale?: number;
  mood?: "smile" | "laugh" | "neutral" | "tense" | "scared";
  eyes?: number;
  look?: number;
  lookY?: number;
  slide?: number;
  grip?: number;
}> = ({ x, y, scale = 1, mood = "neutral", eyes = 1, look = 0, lookY = 0, slide = 0, grip = 0 }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f * 0.12) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-290} y={-790} width={580} height={1580} rx={20} fill="#000" opacity={0.5} filter="url(#blur12)" />
      <rect x={-270} y={-770} width={540} height={1540} rx={14} fill="none" stroke="#9EA3AC" strokeWidth={18} />
      <rect x={-250} y={-750} width={500} height={1500} rx={30} fill="#D8D2C2" />
      <ellipse cx={0 + slide * 0.5} cy={-590} rx={180} ry={86} fill="#ECE6D8" />
      <g transform={`translate(${slide} 0)`}>
        {/* shirt neckline */}
        <path d="M -130 -440 Q 0 -400 130 -440 L 150 -370 L -150 -370 Z" fill={TK.shirt} />
        <g transform="translate(0 -430) scale(1.45)">
          <KidHead mood={mood} eyes={eyes} look={look} lookY={lookY} />
        </g>
        {/* blanket */}
        <path d={`M -240 ${-380 + br} Q 0 ${-410 + br} 240 ${-380 + br} L 250 740 L -250 740 Z`} fill="#8E3524" />
        <path d={`M -240 ${-380 + br} Q 0 ${-410 + br} 240 ${-380 + br}`} stroke="#E9C27A" strokeWidth={10} strokeDasharray="26 16" fill="none" />
        {[-120, 40, 200, 360, 520].map((yy, i) => (
          <path key={i} d={`M -240 ${yy} L 240 ${yy + 10}`} stroke="#6E2618" strokeWidth={8} opacity={0.6} />
        ))}
        <path d="M -70 -360 C -110 -40 -80 300 -60 640 M 70 -360 C 110 -40 80 300 60 640" stroke="#000" strokeWidth={30} opacity={0.12} fill="none" />
        {/* arms on the blanket: short sleeves, bare forearms */}
        <path d="M -150 -372 L -168 -290" stroke={TK.shirt} strokeWidth={50} strokeLinecap="round" />
        <path d="M 150 -372 L 168 -290" stroke={TK.shirtD} strokeWidth={50} strokeLinecap="round" />
        <path d={`M -168 -290 C -176 -220 -170 -170 ${-150 - grip * 60} ${-110 + grip * 20}`} stroke={TK.skin} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={`M 168 -290 C 176 -220 170 -170 ${150 + grip * 60} ${-110 + grip * 20}`} stroke={TK.skinD} strokeWidth={34} fill="none" strokeLinecap="round" />
        <circle cx={-150 - grip * 60} cy={-100 + grip * 20} r={26} fill={TK.skin} />
        <circle cx={150 + grip * 60} cy={-100 + grip * 20} r={26} fill={TK.skin} />
      </g>
    </g>
  );
};

/** earth floor seen from above (for top-down shots) */
const FloorTop: React.FC<{ light?: number }> = ({ light = 0.4 }) => (
  <g>
    <rect x={-700} y={-500} width={2500} height={3000} fill="#4A3020" />
    {Array.from({ length: 40 }).map((_, i) => (
      <ellipse key={i} cx={-500 + random("ft" + i) * 2100} cy={-300 + random("fty" + i) * 2500} rx={30 + random("ftr" + i) * 70} ry={10 + random("ftq" + i) * 20} fill="#000" opacity={0.12} />
    ))}
    <rect x={-700} y={-500} width={2500} height={3000} fill="#05070F" opacity={1 - light} />
  </g>
);

export const MoonBeam: React.FC<{ x: number; y: number; w?: number; o?: number }> = ({ x, y, w = 260, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      <path d={`M ${x - w / 2} ${y} L ${x + w / 2} ${y} L ${x + w * 1.6} ${y + 1300} L ${x - w * 0.2} ${y + 1300} Z`} fill={ice(0.08)} />
      {Array.from({ length: 16 }).map((_, i) => {
        const ph = (f * 0.004 + random("mb" + i)) % 1;
        return <circle key={i} cx={x - w / 2 + random("mbx" + i) * w * 1.6 + ph * 120} cy={y + 100 + random("mby" + i) * 1100 - ph * 60} r={2 + random("mbr" + i) * 2} fill={ice(0.5 * Math.sin(ph * Math.PI))} />;
      })}
    </g>
  );
};

/* ================================================================== 1–2  LAB */

/** the containment row: 14 capsules, the selector steps through 0 → 11 and locks on TOKOLOSHE */
const ROW: { label: string; glow: string; kind: string }[] = [
  { label: "KUCHISAKE-ONNA", glow: "#8A62C0", kind: "kuchisake" },
  { label: "WENDIGO", glow: "#4F7FA8", kind: "wendigo" },
  { label: "DRAUGR", glow: "#3E8FA8", kind: "draugr" },
  { label: "BANSHEE", glow: "#7FA3C8", kind: "banshee" },
  { label: "KRAMPUS", glow: "#A8463E", kind: "krampus" },
  { label: "LA LLORONA", glow: "#6E7FB8", kind: "llorona" },
  { label: "SKINWALKER", glow: "#9A6A3E", kind: "skinwalker" },
  { label: "BABA YAGA", glow: "#6A8A4E", kind: "babayaga" },
  { label: "JERSEY DEVIL", glow: "#9A3E5A", kind: "jerseydevil" },
  { label: "CHUPACABRA", glow: "#5E9A5A", kind: "chupacabra" },
  { label: "MOTHMAN", glow: "#B0473E", kind: "mothman" },
  { label: "TOKOLOSHE", glow: "#5FA8D3", kind: "tokoloshe" },
  { label: "KAPPA", glow: "#3E9A8A", kind: "kappa" },
  { label: "GOLEM", glow: "#A8743E", kind: "golem" },
];
const SP = 250;
const rowX = (i: number) => 150 + i * SP;

const RowFigure: React.FC<{ kind: string; i: number; lit: number }> = ({ kind, i, lit }) => {
  switch (kind) {
    case "kuchisake":
      return <KuchisakeSil x={0} y={-80} s={0.92} />;
    case "draugr":
      return <DraugrSil x={0} y={-80} s={0.92} />;
    case "mothman":
      return <MothmanSil x={0} y={-80} s={0.9} />;
    case "tokoloshe":
      return <Tokoloshe x={0} y={-80} scale={0.58} eyes={0.4 + 0.6 * lit} rim="none" wet={0} />;
    default:
      return <CreatureSil kind={kind as SilKind} x={0} y={-80} s={kind === "chupacabra" ? 0.85 : 0.9} seed={i} />;
  }
};

type Scan = { start: number; pick: number; lock: number; power: number; cell?: string };

/** reel position (capsule index under the centre marker) at frame f: launches at full speed, brakes, stops on `pick` */
const reelIdx = (f: number, sc: Scan) => {
  const p = Math.min(1, Math.max(0, f / sc.lock));
  return sc.start + (sc.pick - sc.start) * (1 - Math.pow(1 - p, sc.power));
};

/** HORRORLORE intro reel; reads scan config (pick, lock, cell) from the episode script */
export const TkLab: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { script } = useEpisode();
  const sc = ((script as unknown as { scan?: Scan }).scan ?? { start: 4, pick: 39, lock: 126, power: 2.6 }) as Scan;
  const lock = sc.lock;
  const idx = reelIdx(f, sc);
  const settle = f > lock ? 0.05 * Math.exp(-(f - lock) / 4) * Math.sin((f - lock) * 0.9) : 0;
  const camX = rowX(idx + settle);
  const speed = Math.abs(rowX(reelIdx(f + 0.5, sc)) - rowX(reelIdx(f - 0.5, sc)));
  const s = f <= lock ? kf(f, [0, lock], [0.72, 1.0]) : kf(f, [lock, dur], [1.0, 1.38]);
  const camY = f <= lock ? kf(f, [0, lock], [900, 880]) : kf(f, [lock, dur], [880, 860]);
  const blur = Math.min(26, speed * s * 0.16);
  const N = sc.pick + 4;
  const lockK = tw(f, [lock - 2, lock + 8], [0, 1]);
  const alarm = 0.5 + 0.5 * Math.sin(f * 0.45);
  const xT = rowX(sc.pick);
  const half = 540 / s + 320;
  const x0 = camX - half - 400;
  const x1 = camX + half + 400;
  return (
    <AbsoluteFill style={{ background: "#07080C" }}>
      <CameraRig keys={[{ f, s, x: camX, y: camY }]} drift={0.5} shakeAt={lock} shakeAmount={14}>
        <Stage>
          <defs>
            <filter id="tkMotion" x="-20%" y="-5%" width="140%" height="110%">
              <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
            </filter>
          </defs>
          <rect x={x0} y={-1200} width={x1 - x0} height={2400} fill="#0E1018" />
          <g filter={blur > 0.6 ? "url(#tkMotion)" : undefined}>
            {Array.from({ length: Math.ceil((x1 - x0) / 170) + 2 }).map((_, i) => {
              const px = Math.floor(x0 / 170) * 170 + i * 170;
              return <rect key={px} x={px + 20} y={-1100} width={150} height={2240} fill="#12151F" stroke="#1B1F2B" strokeWidth={4} />;
            })}
            <rect x={x0} y={60} width={x1 - x0} height={14} fill={ice(0.25)} />
            <HazardFloor y0={1180} y1={1920} x0={Math.floor(x0 / 140) * 140} x1={x1} />
            {Array.from({ length: N }).map((_, i) => {
              const x = rowX(i);
              if (Math.abs(x - camX) > half) return null;
              const c = ROW[i % ROW.length];
              const isT = i === sc.pick;
              const near = Math.max(0, 1 - Math.abs(i - idx) * 1.6);
              const lit = isT ? Math.max(0.45 + 0.55 * lockK, 0.45 + 0.5 * near) : (0.45 + 0.5 * near) * (1 - 0.65 * lockK);
              return (
                <Cylinder
                  key={i}
                  x={x}
                  y={1180}
                  w={200}
                  h={560}
                  label={c.label}
                  glow={isT && f >= lock ? TK.ice : c.glow}
                  lit={lit}
                  cell={isT ? sc.cell ?? "ZELLE 104" : `ZELLE ${String(65 + i).padStart(3, "0")}`}
                  warnSign={isT}
                  dim={isT ? 0 : lockK}
                >
                  <RowFigure kind={c.kind} i={i} lit={isT ? lockK : 0} />
                </Cylinder>
              );
            })}
          </g>
          <rect x={x0} y={-1200} width={x1 - x0} height={2400} fill={HORROR_RED} opacity={0.1 * alarm * (1 - lockK * 0.6)} />
          {lockK > 0 && <ellipse cx={xT} cy={900} rx={260} ry={520} fill={ice(0.22 * lockK)} filter="url(#blur30)" />}
          {/* selector marker fixed at the centre: vertical yellow line with two triangles */}
          <g transform={`translate(${camX} 0)`}>
            <rect x={-70} y={330} width={140} height={890} fill={warn(0.1 + 0.08 * Math.min(1, speed / 60))} />
            <rect x={-4} y={330} width={8} height={890} fill={TK.warn} />
            <path d="M -32 284 L 32 284 L 0 330 Z" fill={TK.warn} />
            <path d="M -32 1266 L 32 1266 L 0 1220 Z" fill={TK.warn} />
          </g>
          {lockK > 0 && (
            <g transform={`translate(${xT} 840) scale(${1.3 - 0.3 * lockK})`} opacity={lockK} stroke={TK.warn} strokeWidth={10} fill="none">
              <path d="M -150 -380 L -150 -330 M -150 -380 L -100 -380 M 150 -380 L 150 -330 M 150 -380 L 100 -380 M -150 380 L -150 330 M -150 380 L -100 380 M 150 380 L 150 330 M 150 380 L 100 380" />
            </g>
          )}
        </Stage>
      </CameraRig>
      <Flash a={0.55 * flashAt(f, lock, 4)} color={TK.ice} />
      <Grade vignette={0.8} />
      <Brand o={tw(f, [lock + 4, lock + 16], [1, 0])} />
    </AbsoluteFill>
  );
};

/* ================================================================== 3  TITLE */

/** title card: red speedlines, the monster in its lit capsule, big title + tagline */
export const TitleCard: React.FC<SceneProps & { title: string; tagline: string; cell: string; figure: React.ReactNode }> = ({ dur, hl, title, tagline, cell, figure }) => {
  const f = useCurrentFrame();
  const slam = tw(f, [hl - 4, hl + 3], [1.8, 1]);
  const o = tw(f, [hl - 4, hl], [0, 1]);
  const sub = tw(f, [hl + 8, hl + 16], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3A0A0A 0%, #0A0405 70%)" }}>
      <CameraRig keys={[{ f: 0, s: 1.12, y: 1000 }, { f: dur, s: 1.0, y: 980 }]} shakeAt={hl} shakeAmount={20}>
        <Stage>
          <Speedlines cx={540} cy={1080} amount={tw(f, [0, 6], [0, 1])} />
          <ellipse cx={540} cy={1150} rx={340} ry={560} fill={ice(0.18)} filter="url(#blur30)" />
          <Cylinder x={540} y={1560} w={300} h={620} label={title} cell={cell} glow={TK.ice} lit={1}>
            <g transform="translate(0 -80)">{figure}</g>
          </Cylinder>
        </Stage>
      </CameraRig>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: FONT, opacity: o, transform: `scale(${slam})` }}>
        <div
          style={{
            fontWeight: 900,
            fontSize: 150,
            letterSpacing: 4,
            color: HORROR_RED,
            WebkitTextStroke: "12px #FFFFFF",
            paintOrder: "stroke fill",
            textShadow: "0 12px 0 #000, 0 0 60px rgba(220,38,38,0.6)",
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 450,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: 10,
          color: "#FFFFFF",
          opacity: sub,
          transform: `translateY(${(1 - sub) * 20}px)`,
          textShadow: "0 4px 0 #000, 0 0 20px #000",
        }}
      >
        {tagline}
      </div>
      <Flash a={0.7 * flashAt(f, hl, 4)} color="#FFFFFF" />
      <Grade vignette={0.7} />
    </AbsoluteFill>
  );
};

export const TkTitle: React.FC<SceneProps> = (p) => (
  <TitleCard {...p} title="TOKOLOSHE" tagline="STAY OUT OF REACH" cell="ZELLE 104" figure={<Tokoloshe x={0} y={0} scale={0.82} eyes={1} mouth={0.3} rim="rimR" wet={0.5} />} />
);

/* ================================================================== 4  AERIAL */

const HUTS: [number, number, number][] = [
  [180, 1180, 90], [330, 1230, 120], [520, 1150, 80], [700, 1250, 130], [880, 1190, 95], [260, 1380, 150], [620, 1400, 170], [900, 1420, 140],
  [440, 1560, 200], [120, 1580, 160], [780, 1620, 210], [980, 1300, 100], [60, 1300, 110],
];

export const TkAerial: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#120C24" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 860 }, { f: dur, s: 1.32, x: 520, y: 1180 }]} drift={0.4}>
        <Stage>
          <DuskSky />
          <Stars n={40} h={500} seed="ad" y0={-300} />
          <circle cx={760} cy={880} r={260} fill="#FFB27A" opacity={0.35} filter="url(#blur30)" />
          <circle cx={760} cy={900} r={70} fill="#FFC79A" opacity={0.8} />
          <Hill y={900} amp={160} col="#4A2E66" seed={1} />
          <Hill y={1000} amp={150} col="#382452" seed={2.4} />
          <Fog density={0.5} y={980} height={200} />
          <Hill y={1120} amp={120} col="#2A1B40" seed={4.1} />
          {/* red clay paths */}
          <path d="M 540 1900 C 500 1700 640 1600 600 1450 C 560 1300 420 1260 360 1150" stroke="#8E3E26" strokeWidth={26} fill="none" opacity={0.9} />
          <path d="M 600 1450 C 760 1400 860 1300 900 1180" stroke="#8E3E26" strokeWidth={18} fill="none" opacity={0.8} />
          {[...HUTS].sort((a, b) => a[1] - b[1]).map(([x, y, w], i) => (
            <g key={i}>
              <Rondavel x={x} y={y} w={w} lit={i % 3 === 0 ? 0.8 : 0} door={false} />
              {i % 4 === 1 && (
                <path d={`M ${x + 6} ${y - w * 1.1} q ${-20 + Math.sin(f * 0.05 + i) * 10} -60 ${10} -120 q 20 -50 -10 -110`} stroke="rgba(220,210,230,0.25)" strokeWidth={14} fill="none" filter="url(#blur4)" />
              )}
            </g>
          ))}
          <GrassTufts y={1700} n={30} h={70} col="#3A2A30" seed="ag" />
        </Stage>
      </CameraRig>
      <MapPin at={20} x={560} y={980} label="SOUTH AFRICA" sub="EASTERN CAPE HILLS" />
      <Grade vignette={0.7} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 5  FRONT OF THE HUT */

export const TkFront: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const focus = tw(f, [hl - 4, hl + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#120C24" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: hl, s: 1.04, x: 520, y: 990 }, { f: dur, s: 1.2, x: 400, y: 1030 }]}>
        <Stage>
          <DuskSky />
          <Hill y={860} amp={120} col="#4A2E66" seed={3} />
          <Hill y={960} amp={90} col="#382452" seed={5} />
          <Rondavel x={1000} y={1020} w={240} lit={0.6} />
          <Rondavel x={60} y={1000} w={200} />
          {/* ground */}
          <rect x={-600} y={1060} width={2300} height={1200} fill="#5C3A26" />
          <GrassTufts y={1070} n={50} h={60} col="#8C7A3E" seed="fg1" />
          {/* red clay path */}
          <path d="M 470 1200 L 610 1200 L 980 1950 L 120 1950 Z" fill="#A4482C" />
          <path d="M 520 1220 L 470 1950 M 580 1240 L 700 1950" stroke="#C25C3A" strokeWidth={8} opacity={0.5} />
          <Rondavel x={540} y={1210} w={640} bricks />
          <GrassTufts y={1500} n={14} h={110} col="#9C8848" seed="fg2" x0={-200} x1={300} />
          <GrassTufts y={1500} n={14} h={110} col="#9C8848" seed="fg3" x0={800} x1={1300} />
          {/* focus glow behind Gogo */}
          <ellipse cx={250} cy={1150} rx={260} ry={420} fill="#FFB27A" opacity={0.22 * focus} filter="url(#blur30)" />
          <Gogo x={250} y={1580} scale={1.12} mood="smile" look={0.6} />
          <Kid x={830} y={1580} scale={1.12} mood="smile" look={-0.8} wave={tw(f, [10, 24], [0, 1]) * (0.6 + 0.4 * Math.sin(f * 0.4))} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 30% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,${0.35 * focus}) 100%)` }} />
      <Grade vignette={0.65} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 6  BRICKS UNDER THE BED */

export const TkBricks: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cut = 32;
  const land = hl + 3;
  const bx = tw(f, [cut, land], [-700, 0]);
  const legDrop = kf(f, [cut, land - 2, land + 3, land + 8], [-120, -120, 6, 0]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <Shot o={seg(f, 0, cut)}>
        <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: cut + 4, s: 1.1, x: 520, y: 1080 }]}>
          <Stage>
            <HutRoom fy={1350} light={1} />
            <OilLantern x={900} y={760} scale={0.8} lit={1} />
            <rect x={780} y={760} width={260} height={20} fill="#3A2616" />
            <MetalBed x={640} y={1600} scale={0.9} bricks={false} />
            <Slippers x={420} y={1680} scale={1} />
            <Gogo x={230} y={1620} scale={1.15} hold="brick" mood="serious" look={0.8} />
          </Stage>
        </CameraRig>
      </Shot>
      <Shot o={seg(f, cut, 9999)}>
        <CameraRig keys={[{ f: cut, s: 1.25, x: 540, y: 1150 }, { f: land, s: 1.25, x: 540, y: 1150 }, { f: dur, s: 1.0, x: 540, y: 1000 }]} shakeAt={land} shakeAmount={10}>
          <Stage>
            <HutRoom fy={1300} light={0.85} window={false} door={false} />
            {/* metal leg + bed corner */}
            <g transform={`translate(0 ${legDrop})`}>
              <rect x={500} y={-200} width={70} height={1260} fill="#8A8F98" />
              <rect x={548} y={-200} width={22} height={1260} fill="#5E636C" />
              <rect x={490} y={1040} width={90} height={24} rx={6} fill="#5E636C" />
              <rect x={-200} y={150} width={800} height={60} fill="#9EA3AC" />
              <rect x={-200} y={30} width={760} height={120} rx={30} fill="#D8D2C2" />
              <path d="M -200 20 L 560 20 L 580 230 L -200 230 Z" fill="#8E3524" />
              <path d="M -200 20 L 560 20" stroke="#E9C27A" strokeWidth={8} strokeDasharray="22 14" />
            </g>
            <g transform={`translate(${bx} 0)`}>
              <Brick x={535} y={1180} w={520} h={220} />
            </g>
            {/* dust puff on landing */}
            {f > land &&
              Array.from({ length: 10 }).map((_, i) => {
                const t = (f - land) / 20;
                return <circle key={i} cx={535 + (i - 4.5) * 60 * (1 + t)} cy={1300 - t * 40 - (i % 3) * 14} r={14 + t * 30} fill="rgba(200,170,140,0.35)" opacity={Math.max(0, 1 - t)} filter="url(#blur4)" />;
              })}
            <Slippers x={760} y={1480} scale={1.3} />
          </Stage>
        </CameraRig>
      </Shot>
      <Grade vignette={0.7} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 7  YOU LAUGH */

export const TkLaugh: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const laugh = f >= hl - 6;
  const bob = laugh ? Math.abs(Math.sin(f * 0.7)) * -14 : 0;
  return (
    <AbsoluteFill style={{ background: "#2A1A10" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, y: 960, r: -1 }, { f: dur, s: 1.1, y: 920, r: 1.5 }]}>
        <Stage>
          <HutRoom fy={1700} light={1} window={false} door={false} />
          <circle cx={200} cy={500} r={500} fill="url(#halo)" opacity={0.6} />
          <g transform={`translate(540 ${1200 + bob})`}>
            <path d="M -330 400 C -330 200 -200 120 0 120 C 200 120 330 200 330 400 L 330 900 L -330 900 Z" fill={TK.shirt} />
            <path d="M 120 130 C 260 170 330 260 330 400 L 330 900 L 200 900 C 230 600 220 300 120 130 Z" fill={TK.shirtD} />
            <g transform="translate(0 330)">
              {Array.from({ length: 10 }).map((_, i) => {
                const a = (i / 10) * Math.PI * 2;
                return <path key={i} d={`M ${Math.cos(a) * 70} ${Math.sin(a) * 70} L ${Math.cos(a) * 110} ${Math.sin(a) * 110}`} stroke={TK.sun} strokeWidth={16} strokeLinecap="round" />;
              })}
              <circle r={52} fill={TK.sun} />
            </g>
            <path d="M -60 60 L 60 60 L 70 140 L -70 140 Z" fill={TK.skinD} />
            <g transform="translate(0 110) scale(3.2)" filter="url(#rimR)">
              <KidHead mood={laugh ? "laugh" : "smile"} />
            </g>
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.6} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 8  GOGO DOESN'T */

export const TkSerious: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, y: 960 }, { f: dur, s: 1.14, y: 900 }]} drift={0.5}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#2A1A10" />
          <circle cx={-60} cy={760} r={700} fill="url(#halo)" opacity={0.75} />
          <g transform="translate(540 1220)">
            <path d="M -380 420 C -380 180 -220 80 0 80 C 220 80 380 180 380 420 L 380 900 L -380 900 Z" fill={TK.shawl} />
            <path d="M -300 200 C -150 330 150 330 300 200" stroke={TK.warn} strokeWidth={10} strokeDasharray="20 22" fill="none" opacity={0.7} />
            <path d="M 120 100 C 280 150 380 250 380 420 L 380 900 L 260 900 C 290 600 260 300 120 100 Z" fill={TK.shawlD} />
            <path d="M -70 20 L 70 20 L 80 120 L -80 120 Z" fill={TK.skinD} />
            <g transform="translate(0 70) scale(3.3)" filter="url(#rim)">
              <GogoHead mood="serious" look={f < hl ? 0.7 : 0} blink={f > hl + 20 && f < hl + 24} />
            </g>
          </g>
          {/* hard shadow on the right side of the face */}
          <rect x={720} y={-400} width={1000} height={2800} fill="#000" opacity={0.35} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 9–10  RIVER */

const NightRiver: React.FC<{ water?: number }> = ({ water = 1240 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-400} width={2300} height={2800} fill="url(#tkNight)" />
      <defs>
        <linearGradient id="tkNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04060F" />
          <stop offset="55%" stopColor="#101C3A" />
          <stop offset="100%" stopColor="#1C2C50" />
        </linearGradient>
      </defs>
      <Stars n={120} h={900} seed="rv" />
      <Moon x={720} y={420} r={110} />
      {/* far bank + tree */}
      <Hill y={water - 40} amp={60} col="#0A0F1C" seed={7} />
      <AcaciaTree x={260} y={water - 60} scale={1.3} />
      {/* water */}
      <rect x={-600} y={water} width={2300} height={1400} fill="#0B1428" />
      <rect x={-600} y={water} width={2300} height={1400} fill="url(#skyNeon)" opacity={0} />
      {Array.from({ length: 22 }).map((_, i) => {
        const yy = water + 20 + i * i * 2.2 + i * 14;
        const w = 40 + i * 9;
        const sh = Math.sin(f * 0.15 + i) * 18;
        return <rect key={i} x={720 - w / 2 + sh} y={yy} width={w} height={4 + i * 0.3} rx={2} fill="#C9DAF2" opacity={0.55 - i * 0.02} />;
      })}
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={"w" + i} d={`M ${-200 + random("wv" + i) * 1500 + Math.sin(f * 0.05 + i) * 20} ${water + 60 + random("wvy" + i) * 600} l 80 0`} stroke="#3A5280" strokeWidth={3} opacity={0.6} />
      ))}
    </g>
  );
};

export const TkRiver: React.FC<SceneProps> = ({ dur }) => (
  <AbsoluteFill style={{ background: "#04060F" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.14, x: 600, y: 1000 }]} drift={0.4}>
      <Stage>
        <NightRiver />
        <Fog density={0.6} y={1150} height={260} />
        <Reeds y={1960} n={34} h={620} x0={-200} x1={340} seed="rl" />
        <Reeds y={1960} n={34} h={620} x0={760} x1={1300} seed="rr" />
      </Stage>
    </CameraRig>
    <Grade vignette={0.8} />
  </AbsoluteFill>
);

export const TkReeds: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rise = tw(f, [6, 60], [0, 1]);
  const eyes = tw(f, [hl - 8, hl], [0, 1]);
  const cy = 1050;
  const s = 1.25;
  return (
    <AbsoluteFill style={{ background: "#04060F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: 70, s, x: 540, y: cy }, { f: dur, s: s + 0.05, x: 540, y: cy }]} shakeAt={hl} shakeAmount={8} drift={0.5}>
        <Stage>
          <NightRiver water={1200} />
          <Reeds y={1330} n={30} h={420} x0={-200} x1={1300} seed="rb" col="#09100C" />
          <ellipse cx={540} cy={1000} rx={300} ry={360} fill={ice(0.08)} filter="url(#blur30)" />
          <g transform={`translate(0 ${(1 - rise) * 520})`}>
            <Tokoloshe x={540} y={1460} scale={1.05} eyes={eyes} mouth={tw(f, [hl, hl + 12], [0, 0.4])} rim="rimR" wet={1} />
          </g>
          {/* water surface in front of the legs */}
          <rect x={-600} y={1330} width={2300} height={900} fill="#0B1428" opacity={0.92} />
          {Array.from({ length: 3 }).map((_, i) => {
            const ph = ((f * 0.02 + i / 3) % 1) * rise;
            return <ellipse key={i} cx={540} cy={1336} rx={170 + 240 * ph} ry={18 + 26 * ph} fill="none" stroke="#9FB8E0" strokeWidth={4} opacity={0.6 * (1 - ph) * rise} />;
          })}
          <Reeds y={1720} n={40} h={560} x0={-300} x1={1400} seed="rf" col="#050807" />
        </Stage>
      </CameraRig>
      {f >= 56 && <CalloutLabel at={56} x={60} y={560} tx={275} ty={815} label="EARS" sub="POINTED, BAT-LIKE" />}
      {f >= 68 && <CalloutLabel at={68} x={1020} y={430} tx={578} ty={952} label="EYES" sub="GLOW IN THE DARK" accent align="right" />}
      {f >= 82 && <CalloutLabel at={82} x={1020} y={1520} tx={700} ty={1160} label="HEIGHT" sub="BARELY KNEE-HIGH" align="right" />}
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 11  HE ONLY TAKES WHAT HE CAN REACH */

export const TkWarn: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const raise = tw(f, [20, hl - 4], [0, 1]);
  const ring = flashAt(f, hl, 10);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.12, x: 470, y: 950 }, { f: dur, s: 1.24, x: 430, y: 900 }]}>
        <Stage>
          <HutRoom fy={1360} light={0.9} />
          <OilLantern x={940} y={800} scale={0.75} lit={1} />
          <rect x={830} y={800} width={240} height={20} fill="#3A2616" />
          <MetalBed x={760} y={1640} scale={0.85} />
          <Kid x={820} y={1660} scale={1.0} mood="neutral" look={-1} />
          <Gogo x={320} y={1640} scale={1.18} hold="finger" raise={raise} mood="serious" look={0.6} />
          {ring > 0.01 && <circle cx={320 + 144 * 1.18} cy={1640 - 595 * 1.18} r={60 + 80 * (1 - ring)} fill="none" stroke={HORROR_RED} strokeWidth={8} opacity={ring} />}
        </Stage>
      </CameraRig>
      <Grade vignette={0.72} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 12  HANDS / BUCKET / INVISIBLE */

export const TkBucket: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const A = 84;
  const B = 138;
  const Cc = hl - 12;
  const handsRing = flashAt(f, 31, 14);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      {/* A: hands on the blanket, top-down */}
      <Shot o={seg(f, 0, A)}>
        <CameraRig keys={[{ f: 0, s: 1.25, x: 540, y: 980, r: -3 }, { f: A, s: 1.45, x: 540, y: 940, r: 0 }]}>
          <Stage>
            <FloorTop light={0.6} />
            <KidInBed x={540} y={1260} scale={1.15} mood="tense" look={0.4} grip={0.4} />
            {handsRing > 0.01 &&
              [-1, 1].map((sx) => <circle key={sx} cx={540 + sx * 1.15 * 174} cy={1260 + 1.15 * -82} r={50 + 50 * (1 - handsRing)} fill="none" stroke={HORROR_RED} strokeWidth={8} opacity={handsRing} />)}
          </Stage>
        </CameraRig>
        <NightTint a={0.6} />
      </Shot>
      {/* B: looking down into the bucket */}
      <Shot o={seg(f, A, B)}>
        <CameraRig keys={[{ f: A, s: 1.0, x: 540, y: 960, r: 0 }, { f: B, s: 1.15, x: 540, y: 960, r: 6 }]}>
          <Stage>
            <FloorTop light={0.4} />
            <BucketTop x={540} y={900} r={330} ripple={tw(f, [100, 108], [0, 1])} t={Math.max(0, f - 100)} />
          </Stage>
        </CameraRig>
      </Shot>
      {/* C: Gogo close-up, whispering */}
      <Shot o={seg(f, B, Cc)}>
        <CameraRig keys={[{ f: B, s: 1.0, y: 960 }, { f: Cc, s: 1.1, y: 920 }]}>
          <Stage>
            <rect x={-600} y={-400} width={2300} height={2800} fill="#14100E" />
            <circle cx={900} cy={1500} r={600} fill="url(#haloCold)" opacity={0.7} />
            <g transform="translate(540 1220)">
              <path d="M -380 420 C -380 180 -220 80 0 80 C 220 80 380 180 380 420 L 380 900 L -380 900 Z" fill={TK.shawl} />
              <path d="M -70 20 L 70 20 L 80 120 L -80 120 Z" fill={TK.skinD} />
              <g transform="translate(0 70) scale(3.3)" filter="url(#rimR)">
                <GogoHead mood="whisper" look={-0.4} />
              </g>
            </g>
            <rect x={-600} y={-400} width={900} height={2800} fill="#000" opacity={0.4} />
          </Stage>
        </CameraRig>
      </Shot>
      {/* D: the bucket, something translucent drinking — gone on "invisible" */}
      <Shot o={seg(f, Cc, 9999)}>
        <CameraRig keys={[{ f: Cc, s: 1.0, x: 540, y: 1000 }, { f: dur, s: 1.15, x: 520, y: 1060 }]}>
          <Stage>
            <HutRoom fy={1300} light={0.15} night={1} window door={false} />
            <MoonBeam x={830} y={400} o={0.8} />
            <Bucket x={600} y={1560} scale={1.6} />
            <g opacity={0.3 * tw(f, [hl - 6, hl + 10], [1, 0])} style={{ mixBlendMode: "screen" }}>
              <Tokoloshe x={400} y={1580} scale={0.9} eyes={0.6} rim="none" wet={0} />
            </g>
            {Array.from({ length: 4 }).map((_, i) => {
              const ph = ((f * 0.03 + i / 4) % 1);
              return <ellipse key={i} cx={600} cy={1560 - 190 * 1.6} rx={140 * ph} ry={26 * ph} fill="none" stroke={ice(0.7 * (1 - ph))} strokeWidth={3} />;
            })}
          </Stage>
        </CameraRig>
        <NightTint a={0.7} />
      </Shot>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 13  LAMP */

export const TkLamp: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const lit = tw(f, [hl - 10, hl + 1], [1, 0]);
  const dark = tw(f, [hl - 6, hl + 8], [0, 0.65]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: hl, s: 1.12, x: 600, y: 1000 }, { f: dur, s: 1.16, x: 610, y: 1000 }]} drift={0.4}>
        <Stage>
          <HutRoom fy={1600} light={0.7} window={false} door={false} />
          <rect x={300} y={1450} width={800} height={30} fill="#3A2616" />
          <OilLantern x={660} y={1450} scale={2.1} lit={lit} smoke={tw(f, [hl, dur], [0, 1])} />
          <g transform="translate(150 1080) scale(2.5)" filter="url(#rim)">
            <path d="M -110 90 C -110 40 -60 10 0 10 C 60 10 110 40 110 90 L 110 200 L -110 200 Z" fill={TK.shawl} />
            <GogoHead mood={f > 30 && f < hl + 4 ? "blow" : "serious"} look={1} />
          </g>
          {/* breath */}
          {f > 32 && f < hl + 2 &&
            Array.from({ length: 6 }).map((_, i) => {
              const t = ((f - 32) / 12 + i * 0.2) % 1;
              return <path key={i} d={`M ${230 + t * 300} ${1010 + i * 6 - 20} l 50 ${4 - i * 2}`} stroke="rgba(255,255,255,0.35)" strokeWidth={4} opacity={1 - t} strokeLinecap="round" />;
            })}
        </Stage>
      </CameraRig>
      <Dark a={dark} />
      <NightTint a={tw(f, [hl, hl + 10], [0, 0.8])} />
      <Grade vignette={0.8} tone={f < hl ? "warm" : "cold"} />
    </AbsoluteFill>
  );
};

/* ================================================================== 14  DOOR */

export const TkDoor: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const shut = hl + 10;
  const ang = kf(f, [0, 8, shut], [72, 70, 0]);
  const w = 400 * Math.cos((ang * Math.PI) / 180);
  const gogoO = tw(f, [4, shut - 4], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: shut, s: 1.06, x: 540, y: 960 }, { f: dur, s: 1.12, x: 600, y: 940 }]} shakeAt={shut} shakeAmount={12}>
        <Stage>
          <HutRoom fy={1500} light={0.2} night={1} window={false} door={false} />
          {/* doorway to the moonlit night */}
          <g>
            <rect x={340} y={500} width={400} height={1000} fill="#1B2A55" />
            <Stars n={30} h={500} seed="dw" y0={520} />
            <rect x={340} y={1200} width={400} height={300} fill="#0E1426" />
            <g opacity={gogoO}>
              <g transform="translate(560 1450) scale(0.7)">
                <path d="M -90 0 L -110 -380 C -110 -440 110 -440 110 -380 L 90 0 Z" fill="#090B12" />
                <circle cx={0} cy={-470} r={70} fill="#090B12" />
                {Array.from({ length: 10 }).map((_, i) => (
                  <circle key={i} cx={-60 + i * 13} cy={-520 + Math.abs(i - 4.5) * 4} r={18} fill="#090B12" />
                ))}
              </g>
            </g>
            {/* light spill from the doorway */}
            <path d={`M 340 1500 L ${340 + w} 1500 L ${340 + w * 1.8} 1920 L 200 1920 Z`} fill={ice(0.12 * (w / 400))} />
            {/* door leaf (hinge on the left) */}
            <path d={`M 340 500 L ${340 + w} ${500 - 40 * (ang / 72)} L ${340 + w} ${1500 + 30 * (ang / 72)} L 340 1500 Z`} fill="#5A3A22" stroke="#3A2616" strokeWidth={10} />
            {[0.25, 0.5, 0.75].map((p) => (
              <path key={p} d={`M ${340 + w * p} ${500 - 40 * (ang / 72) * p} L ${340 + w * p} ${1500 + 30 * (ang / 72) * p}`} stroke="#3A2616" strokeWidth={5} />
            ))}
            <rect x={320} y={480} width={440} height={1040} fill="none" stroke="#2A1A10" strokeWidth={30} />
            {/* crack of light under the closed door */}
            {ang < 2 && <rect x={350} y={1494} width={380} height={6} fill={ice(0.5)} />}
          </g>
          {/* small window, right wall */}
          <g transform="translate(900 640)">
            <rect x={-70} y={-60} width={140} height={120} fill="#1B2A55" />
            <Stars n={8} h={100} seed="sw" y0={-55} />
            <path d="M 0 -60 L 0 60 M -70 0 L 70 0" stroke="#3A2616" strokeWidth={10} />
            <rect x={-80} y={-70} width={160} height={140} fill="none" stroke="#3A2616" strokeWidth={14} />
          </g>
        </Stage>
      </CameraRig>
      <NightTint a={0.6} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 15  CRICKETS GO QUIET */

const Cricket: React.FC<{ x: number; y: number; s?: number; chirp?: number }> = ({ x, y, s = 1, chirp = 1 }) => {
  const f = useCurrentFrame();
  const v = chirp * Math.sin(f * 2.2) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -40 0 C -20 -26 30 -26 50 -6 C 30 6 -20 8 -40 0 Z" fill="#1E2A1A" />
      <path d={`M -30 -8 C -10 ${-30 + v} 30 ${-30 + v} 48 -10`} stroke="#3A4A30" strokeWidth={6} fill="none" />
      <circle cx={52} cy={-6} r={10} fill="#1E2A1A" />
      <path d="M 58 -12 C 90 -60 130 -70 160 -60 M 58 -8 C 100 -40 140 -40 170 -30" stroke="#1E2A1A" strokeWidth={2} fill="none" />
      <path d="M -10 -4 L -40 -40 L -70 6 M 10 -2 L 0 20 M 30 -2 L 40 20" stroke="#1E2A1A" strokeWidth={5} fill="none" />
      {chirp > 0.05 &&
        [0, 1, 2].map((i) => {
          const ph = (f * 0.08 + i / 3) % 1;
          return <path key={i} d={`M ${-50 - ph * 60} ${-40 - ph * 30} q -20 30 0 60`} stroke="rgba(220,230,255,0.6)" strokeWidth={3} fill="none" opacity={(1 - ph) * chirp} />;
        })}
    </g>
  );
};

export const TkOutside: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const chirp = f < hl - 2 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: "#04060F" }}>
      <CameraRig keys={[{ f: 0, s: 1.18, x: 500, y: 1100 }, { f: dur, s: 1.0, x: 540, y: 1000 }]} drift={0.4}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="url(#tkNight2)" />
          <defs>
            <linearGradient id="tkNight2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#03040C" />
              <stop offset="100%" stopColor="#16244A" />
            </linearGradient>
          </defs>
          <Stars n={160} h={1100} seed="out" />
          <Moon x={850} y={330} r={80} />
          <Hill y={1000} amp={100} col="#0B1020" seed={9} />
          <rect x={-600} y={1100} width={2300} height={1200} fill="#141620" />
          <Rondavel x={560} y={1230} w={600} night={1} />
          <GrassTufts y={1300} n={50} h={90} col="#1A2018" seed="og" />
          <GrassTufts y={1650} n={30} h={200} col="#101410" seed="og2" />
          <path d="M 120 1820 Q 160 1600 230 1490" stroke="#1A2418" strokeWidth={10} fill="none" />
          <Cricket x={230} y={1500} s={2.0} chirp={chirp} />
        </Stage>
      </CameraRig>
      <NightTint a={0.5} />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 16  SOMETHING DRIPS */

export const TkAwake: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const eyes = tw(f, [hl - 3, hl + 2], [0, 1]);
  const drop = tw(f, [hl - 10, hl], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 540, y: 900, r: -2 }, { f: hl, s: 1.4, x: 540, y: 820, r: 0 }, { f: dur, s: 1.6, x: 560, y: 760, r: 1 }]}>
        <Stage>
          <FloorTop light={0.35} />
          <KidInBed x={540} y={1300} scale={1.0} mood={eyes > 0.5 ? "tense" : "neutral"} eyes={eyes} look={eyes > 0.5 ? -0.8 : 0} />
          {/* drop ring on the floor */}
          {f >= hl && [0, 1].map((i) => {
            const ph = Math.min(1, (f - hl - i * 4) / 18);
            return ph > 0 ? <ellipse key={i} cx={140} cy={1100} rx={20 + 70 * ph} ry={20 + 70 * ph} fill="none" stroke={ice(0.7 * (1 - ph))} strokeWidth={4} /> : null;
          })}
          {f < hl && <ellipse cx={140} cy={1100 - 200 * (1 - drop)} rx={10} ry={14} fill={ice(0.8)} />}
        </Stage>
      </CameraRig>
      <NightTint a={0.75} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 17  BUCKET RIPPLES, NOTHING THERE */

export const TkRipple: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cut = hl - 8;
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <Shot o={seg(f, 0, cut)}>
        <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: cut, s: 1.12, x: 540, y: 960 }]}>
          <Stage>
            <HutRoom fy={1350} light={0.25} night={1} window={false} door={false} />
            <MoonBeam x={300} y={-200} w={340} o={0.9} />
            <Bucket x={540} y={1540} scale={2.6} />
            {Array.from({ length: 5 }).map((_, i) => {
              const ph = (f * 0.03 + i / 5) % 1;
              return <ellipse key={i} cx={540} cy={1540 - 190 * 2.6} rx={228 * ph} ry={42 * ph} fill="none" stroke={ice(0.75 * (1 - ph))} strokeWidth={4} />;
            })}
          </Stage>
        </CameraRig>
      </Shot>
      <Shot o={seg(f, cut, 9999)}>
        <CameraRig keys={[{ f: cut, s: 1.0, x: 540, y: 980 }, { f: dur, s: 1.1, x: 420, y: 1000 }]}>
          <Stage>
            <HutRoom fy={1300} light={0.2} night={1} />
            <MoonBeam x={830} y={400} o={0.9} />
            <MetalBed x={700} y={1560} scale={0.8} />
            {/* child lump under the blanket */}
            <g transform="translate(700 1560) scale(0.8)">
              <path d="M -250 -372 C -150 -460 160 -440 330 -372 Z" fill="#8E3524" />
              <circle cx={-290} cy={-395} r={46} fill={TK.hairK} />
            </g>
            <Bucket x={220} y={1600} scale={0.9} />
            {Array.from({ length: 3 }).map((_, i) => {
              const ph = (f * 0.03 + i / 3) % 1;
              return <ellipse key={i} cx={220} cy={1600 - 171} rx={80 * ph} ry={14 * ph} fill="none" stroke={ice(0.6 * (1 - ph))} strokeWidth={3} />;
            })}
          </Stage>
        </CameraRig>
      </Shot>
      <NightTint a={0.6} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 18–19  FOOTPRINTS */

const PRINTS: [number, number, number, number][] = [
  // x, y, rot, scale (from camera toward the bed)
  [300, 1820, -18, 2.0], [470, 1600, -12, 1.75], [400, 1400, -8, 1.5], [540, 1230, -4, 1.3], [490, 1080, 0, 1.12], [600, 960, 4, 0.98], [570, 860, 8, 0.86],
];

export const TkPrints: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.18, x: 580, y: 950 }]}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#2A1C14" />
          <rect x={-600} y={-400} width={2300} height={900} fill="#3A281C" />
          {Array.from({ length: 40 }).map((_, i) => (
            <ellipse key={i} cx={-300 + random("pf" + i) * 1700} cy={500 + random("pfy" + i) * 1500} rx={30 + random("pfr" + i) * 70} ry={8 + random("pfq" + i) * 16} fill="#000" opacity={0.15} />
          ))}
          <MetalBed x={740} y={760} scale={0.55} />
          <MoonBeam x={200} y={-300} w={300} o={0.8} />
          {PRINTS.map(([x, y, r, s], i) => {
            const at = 10 + i * 11.4;
            return f >= at ? <Footprint key={i} x={x} y={y} rot={r} s={s * tw(f, [at, at + 4], [1.3, 1])} o={tw(f, [at, at + 3], [0, 1])} /> : null;
          })}
        </Stage>
      </CameraRig>
      <NightTint a={0.7} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const TkStop: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 520, y: 1100 }, { f: hl, s: 1.1, x: 600, y: 1060 }, { f: dur, s: 1.22, x: 640, y: 1040 }]}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={1400} fill="#1C130E" />
          <rect x={-600} y={1000} width={2300} height={1400} fill="#2A1C14" />
          {/* under-bed darkness */}
          <rect x={-600} y={300} width={2300} height={720} fill="#000" opacity={0.75} />
          <rect x={-600} y={260} width={2300} height={60} fill="#9EA3AC" />
          <rect x={-600} y={120} width={2300} height={140} fill="#8E3524" />
          {/* bed leg on brick */}
          <rect x={700} y={300} width={50} height={700} fill="#8A8F98" />
          <Brick x={725} y={1060} w={340} h={150} />
          {[
            [180, 1700, -10, 1.6, 7],
            [420, 1420, -4, 1.3, 20],
            [560, 1230, 2, 1.1, 32],
          ].map(([x, y, r, s, at], i) => (f >= at ? <Footprint key={i} x={x} y={y} rot={r} s={s * tw(f, [at, at + 4], [1.3, 1])} o={tw(f, [at, at + 3], [0, 1])} /> : null))}
        </Stage>
      </CameraRig>
      <NightTint a={0.7} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 20  SCRATCHES AT THE BED LEG */

const LegClose: React.FC<{ jitter?: number; scratches?: number; brick?: number; legDrop?: number }> = ({ jitter = 0, scratches = 0, brick = 0, legDrop = 0 }) => (
  <g>
    <rect x={-600} y={-400} width={2300} height={1700} fill="#120D0A" />
    <rect x={-600} y={1300} width={2300} height={1200} fill="#2A1C14" />
    <rect x={-600} y={1300} width={2300} height={30} fill="#000" opacity={0.4} />
    <g transform={`translate(${jitter} ${legDrop})`}>
      <rect x={500} y={-400} width={90} height={1500} fill="#8A8F98" />
      <rect x={560} y={-400} width={30} height={1500} fill="#5E636C" />
      <rect x={488} y={1090} width={114} height={26} rx={6} fill="#5E636C" />
      {Array.from({ length: 6 }).map((_, i) =>
        scratches > i / 6 ? <path key={i} d={`M ${505} ${560 + i * 70} l 80 ${30 + (i % 2) * 14}`} stroke="#D9DDE3" strokeWidth={4} opacity={0.9} /> : null,
      )}
    </g>
    <g transform={`translate(${-brick} 0)`}>
      <Brick x={545} y={1220} w={560} h={210} />
    </g>
  </g>
);

export const TkScratch: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const reach = tw(f, [0, hl], [0, 1]);
  const scr = f >= hl ? Math.min(1, (f - hl) / 40) : 0;
  const jitter = f >= hl && f < hl + 45 ? Math.sin(f * 3.1) * 4 : 0;
  const stroke = f >= hl ? Math.sin((f - hl) * 0.9) * 26 : 0;
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: dur, s: 1.15, x: 520, y: 900 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <LegClose jitter={jitter} scratches={scr} />
          <Footprint x={880} y={1500} rot={-20} s={2.2} />
          <TokoHand x={140 + 220 * reach} y={1500 - 500 * reach + stroke} scale={1.4} rot={52} curl={f >= hl ? 0.4 : 0} />
          <rect x={-600} y={-400} width={500} height={2800} fill="#000" opacity={0.5} />
        </Stage>
      </CameraRig>
      <NightTint a={0.65} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 21  THE BED IS HIGH */

export const TkTense: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cut = hl + 16;
  const gap = tw(f, [hl - 4, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <Shot o={seg(f, 0, cut)}>
        <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: cut, s: 1.05, x: 600, y: 1150 }]}>
          <Stage>
            <HutRoom fy={1500} light={0.2} night={1} window={false} door={false} />
            <MetalBed x={560} y={1640} scale={1.0}>
              <path d="M -270 -372 C -150 -470 160 -450 400 -372 Z" fill="#8E3524" transform="translate(0 0)" />
              <circle cx={-300} cy={-400} r={50} fill={TK.hairK} />
            </MetalBed>
            {/* hand straining up from the floor but falling short */}
            <TokoHand x={1020} y={1700 - 60 * Math.abs(Math.sin(f * 0.25))} scale={0.9} rot={-10} curl={0.3} />
            {gap > 0 && (
              <g opacity={gap} stroke={HORROR_RED} strokeWidth={6}>
                <path d={`M 880 ${1640 - 290} L 880 ${1640 - 290 + 200 * gap}`} />
                <path d="M 856 1350 L 904 1350" />
                <path d={`M 856 ${1350 + 200 * gap} L 904 ${1350 + 200 * gap}`} />
              </g>
            )}
          </Stage>
        </CameraRig>
        <NightTint a={0.6} />
      </Shot>
      <Shot o={seg(f, cut, 9999)}>
        <CameraRig keys={[{ f: cut, s: 2.2, x: 540, y: 760 }, { f: dur, s: 2.4, x: 540, y: 740 }]}>
          <Stage>
            <FloorTop light={0.3} />
            <KidInBed x={540} y={1300} mood="tense" look={Math.sin(f * 0.25) > 0 ? 1 : -1} grip={0.6} />
          </Stage>
        </CameraRig>
        <NightTint a={0.7} />
      </Shot>
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 22  THE SCRATCHING STOPS */

export const TkStops: React.FC<SceneProps> = ({ dur }) => (
  <AbsoluteFill style={{ background: "#05070F" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: dur, s: 1.12, x: 600, y: 1020 }]} drift={0.3}>
      <Stage>
        <HutRoom fy={1300} light={0.15} night={1} />
        <MoonBeam x={830} y={400} o={1} />
        <MetalBed x={620} y={1600} scale={0.85}>
          <path d="M -270 -372 C -150 -470 160 -450 400 -372 Z" fill="#8E3524" />
          <circle cx={-300} cy={-400} r={50} fill={TK.hairK} />
        </MetalBed>
        <Bucket x={170} y={1620} scale={0.9} />
      </Stage>
    </CameraRig>
    <NightTint a={0.7} />
    <Grade vignette={0.88} />
  </AbsoluteFill>
);

/* ================================================================== 23  A NEW SOUND */

export const TkListen: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const look = kf(f, [0, 14, 20, hl, hl + 6], [0, 0, -1, -1, 0.9]);
  const lookY = kf(f, [0, hl, hl + 6], [0, 0, 0.8]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, y: 960 }, { f: dur, s: 1.1, y: 940 }]} drift={0.3}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#6A655E" />
          <ellipse cx={540} cy={800} rx={800} ry={500} fill="#7C766D" />
          <g transform="translate(540 1250) scale(3.5)" filter="url(#rim)">
            <KidHead mood="scared" look={look} lookY={lookY} />
          </g>
          <path d="M -600 1300 Q 540 1240 1700 1300 L 1700 2400 L -600 2400 Z" fill="#8E3524" />
        </Stage>
      </CameraRig>
      <NightTint a={0.85} />
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ================================================================== 24–25  SCRAPE / BRICK */

export const TkScrape: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const a = hl - 10;
  const b = dur - 14;
  const pull = kf(f, [a, b], [0, 1]) + (f > a && f < b ? Math.sin(f * 1.7) * 0.01 : 0);
  const bx = pull * 520;
  const drop = kf(f, [b - 4, b + 4], [0, 210]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 560, y: 1100 }, { f: dur, s: 1.0, x: 420, y: 1060 }]} shakeAt={b + 2} shakeAmount={16}>
        <Stage>
          <LegClose brick={bx} legDrop={drop} />
          {/* drag marks */}
          <path d={`M ${545 - bx + 280} 1330 L ${825} 1330`} stroke="#000" strokeWidth={12} opacity={0.4 * Math.min(1, pull * 3)} />
          <TokoHand x={300 - bx} y={1330} scale={1.3} rot={-90} curl={0.6} />
        </Stage>
      </CameraRig>
      <NightTint a={0.65} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const TkBrick: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.25, x: 540, y: 1000, r: -2 }, { f: dur, s: 1.4, x: 540, y: 980, r: 1 }]} shakeAt={4} shakeAmount={10}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={1200} fill="#120D0A" />
          <rect x={-600} y={800} width={2300} height={1600} fill="#2A1C14" />
          <path d="M 1300 1180 L 760 1180" stroke="#000" strokeWidth={30} opacity={0.4} />
          <Brick x={540} y={1060} w={560} h={210} rot={-4} />
          <Footprint x={460} y={950} rot={20} s={1.0} o={0.9} />
          {Array.from({ length: 14 }).map((_, i) => {
            const t = Math.min(1, f / 30);
            return <circle key={i} cx={300 + i * 40 + t * (i - 7) * 10} cy={1160 - t * 50 - (i % 4) * 16} r={10 + t * 26} fill="rgba(180,150,120,0.3)" opacity={1 - t} filter="url(#blur4)" />;
          })}
        </Stage>
      </CameraRig>
      <NightTint a={0.6} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 26  YOUR BED TIPS */

export const TkTip: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const tilt = kf(f, [hl - 6, hl + 2, hl + 6, hl + 10], [0, 9, 7.5, 8]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100, r: 0 }, { f: hl, s: 1.05, x: 560, y: 1120, r: -3 }, { f: dur, s: 1.12, x: 620, y: 1140, r: -5 }]} shakeAt={hl} shakeAmount={22}>
        <Stage>
          <HutRoom fy={1500} light={0.2} night={1} window={false} door={false} />
          <MetalBed x={560} y={1660} scale={1.0} missingRight={1} tilt={tilt}>
            <g transform={`translate(${tilt * 6} 0)`}>
              <path d="M -270 -372 C -150 -470 160 -450 400 -372 Z" fill="#8E3524" />
              <circle cx={-300} cy={-400} r={50} fill={TK.hairK} />
            </g>
          </MetalBed>
          <Brick x={180} y={1720} w={140} h={80} rot={-6} />
        </Stage>
      </CameraRig>
      <Flash a={0.25 * flashAt(f, hl, 4)} color={HORROR_RED} />
      <NightTint a={0.6} />
      <Grade vignette={0.85} pulse={flashAt(f, hl, 12)} />
    </AbsoluteFill>
  );
};

/* ================================================================== 27  YOU SLIDE TO THE EDGE */

export const TkSlide: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const slide = kf(f, [4, hl + 2], [0, 190]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000, r: 6 }, { f: dur, s: 1.18, x: 640, y: 980, r: 9 }]} drift={1.4}>
        <Stage>
          <FloorTop light={0.25} />
          <KidInBed x={540} y={1150} mood="scared" look={1} lookY={0.4} slide={slide} grip={1} />
          <rect x={830} y={-400} width={900} height={2800} fill="#000" opacity={0.45} />
        </Stage>
      </CameraRig>
      <NightTint a={0.7} />
      <Grade vignette={0.88} pulse={0.4} />
    </AbsoluteFill>
  );
};

/* ================================================================== 28  TWO EYES UNDER THE BED */

export const TkEyes: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = tw(f, [hl - 2, hl + 6], [0, 1]);
  const blink = f > hl + 46 && f < hl + 51 ? 0.1 : 1;
  return (
    <AbsoluteFill style={{ background: "#010103" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.3, x: 540, y: 960 }]} drift={0.3}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#020204" />
          {/* bed underside (frame + springs) */}
          <rect x={-600} y={420} width={2300} height={40} fill="#4A4E56" />
          {Array.from({ length: 24 }).map((_, i) => (
            <path key={i} d={`M ${-400 + i * 80} 460 l 20 30 l 20 -30`} stroke="#2A2D33" strokeWidth={4} fill="none" />
          ))}
          {/* floor with faint moonlight + bricks at the legs */}
          <path d="M -600 1500 L 1700 1500 L 1700 2400 L -600 2400 Z" fill="#141018" />
          <rect x={60} y={460} width={34} height={940} fill="#3A3E46" />
          <rect x={990} y={460} width={34} height={940} fill="#3A3E46" />
          <Brick x={77} y={1440} w={220} h={100} />
          <Brick x={1007} y={1440} w={220} h={100} />
          <rect x={-600} y={-400} width={2300} height={2800} fill="#000" opacity={0.45} />
          <TokoEyes x={540} y={1000} scale={1.9} open={open * blink} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ================================================================== 29  HE ONLY TAKES WHAT HE CAN REACH */

export const TkHand: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const reach = tw(f, [8, hl], [0, 1]);
  const dangle = Math.sin(f * 0.1) * 6;
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.12, x: 560, y: 900 }, { f: dur, s: 1.2, x: 560, y: 860 }]}>
        <Stage>
          <FloorTop light={0.3} />
          {[[200, 1700, -10], [380, 1500, 0], [300, 1300, 8], [520, 1150, 4]].map(([x, y, r], i) => (
            <Footprint key={i} x={x} y={y} rot={r} s={1.3} />
          ))}
          {/* blanket edge across the top, the child's hand dangling over it */}
          <path d="M -600 -400 L 1700 -400 L 1700 520 Q 540 580 -600 520 Z" fill="#8E3524" />
          <path d="M -600 520 Q 540 580 1700 520" stroke="#E9C27A" strokeWidth={10} strokeDasharray="26 16" fill="none" />
          <path d={`M 640 500 C 650 600 640 680 ${650 + dangle} 760`} stroke={TK.skin} strokeWidth={50} fill="none" strokeLinecap="round" />
          <ellipse cx={650 + dangle} cy={790} rx={38} ry={46} fill={TK.skin} />
          {/* the claw creeping up from below */}
          <TokoHand x={600} y={1950 - 900 * reach} scale={1.5} rot={-6} curl={0.2 + 0.2 * Math.sin(f * 0.2)} />
        </Stage>
      </CameraRig>
      <NightTint a={0.7} />
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ================================================================== 30  AND NOW, HE CAN */

export const TkFace: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rise = kf(f, [14, hl - 4], [0, 1]);
  const flare = tw(f, [hl - 2, hl + 4], [0.5, 1]);
  const end = tw(f, [dur - 14, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#010103" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.12, x: 540, y: 940 }, { f: dur, s: 1.3, x: 540, y: 900 }]} shakeAt={hl} shakeAmount={26}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#05060C" />
          <g transform={`translate(0 ${(1 - rise) * 620})`}>
            <g transform="translate(540 1680)">
              <Tokoloshe x={0} y={0} scale={2.0} eyes={flare} mouth={tw(f, [hl, hl + 10], [0.1, 1])} rim="rimR" wet={1} />
            </g>
          </g>
          {/* blanket/mattress edge in the foreground */}
          <path d="M -600 1380 Q 540 1300 1700 1380 L 1700 2400 L -600 2400 Z" fill="#8E3524" />
          <path d="M -600 1380 Q 540 1300 1700 1380" stroke="#E9C27A" strokeWidth={12} strokeDasharray="30 18" fill="none" />
          <path d="M -600 1430 Q 540 1360 1700 1430" stroke="#6E2618" strokeWidth={10} fill="none" />
          {/* claws gripping the edge */}
          {rise > 0.6 &&
            [-1, 1].map((sx) => (
              <g key={sx} transform={`translate(${540 + sx * 330} 1350)`}>
                {[-24, -8, 8, 24].map((dx, i) => (
                  <path key={i} d={`M ${dx * 1.4} -20 q ${dx * 0.3} 30 ${dx * 0.4} 60`} stroke="#D9CFB2" strokeWidth={9} fill="none" strokeLinecap="round" />
                ))}
                <ellipse cx={0} cy={-30} rx={60} ry={30} fill={TK.fur} />
              </g>
            ))}
        </Stage>
      </CameraRig>
      <Flash a={0.4 * flashAt(f, hl, 5)} color={HORROR_RED} />
      <NightTint a={0.4} />
      <Grade vignette={0.85} pulse={flashAt(f, hl, 20)} />
      <Dark a={end} />
    </AbsoluteFill>
  );
};

/* ================================================================== 31  OUTRO */

export const TkOutro: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const pop = tw(f, [4, 18], [0.6, 1]);
  const o = tw(f, [4, 14], [0, 1]);
  const t = tw(f, [14, 26], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#07080C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(220,38,38,0.12) 0%, rgba(0,0,0,0) 60%)" }} />
      <Stage>
        <g opacity={o} transform={`translate(540 820) scale(${pop * 1.5}) translate(-540 -820)`}>
          <rect x={540 - 150} y={820 - 170} width={300} height={300} rx={70} fill="#000" stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
          <NoteLogo x={530} y={850} s={1.0} />
        </g>
      </Stage>
      <div
        style={{
          position: "absolute",
          top: 1130,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 78,
          color: "#FFFFFF",
          opacity: t,
          transform: `translateY(${(1 - t) * 24}px)`,
          letterSpacing: 1,
        }}
      >
        @nullnuclearbr
      </div>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 10, color: HORROR_RED, opacity: t }}>
        HORRORLORE
      </div>
      <Grade vignette={0.7} />
    </AbsoluteFill>
  );
};
