import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade, Moon } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { CalloutLabel } from "../components/CalloutLabel";
import { MapPin } from "../components/MapPin";
import { Stars } from "../components/TokoSet";
import { Chabudai, JpSky, Minka, Mountains, Paddies, Rain, RainSplashes, SlidingDoor, TatamiRoom } from "../components/KappaSet";
import { Boy, BoyHead, Cucumber, KP, Kappa, KappaSide, Ojii, OjiiHead, PersonSide } from "../components/characters/Kappa";
import { kf, tw } from "../lib/anim";
import { Dark, Flash, HORROR_RED, NightTint, Shot, TitleCard, flashAt, seg } from "./TokolosheScenes";
import { SceneProps } from "./types";

const water = (a: number) => `rgba(127,195,224,${a})`;

/* ------------------------------------------------------------------ shared bits */

/** dusk river: sky, mountains, water band from wy down, reflections */
const DuskRiver: React.FC<{ wy?: number; night?: number }> = ({ wy = 1220, night = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <JpSky night={night} />
      {night > 0.4 && <Stars n={80} h={700} seed="kr" />}
      <Mountains y={wy - 120} night={night > 0.5 ? 1 : 0} />
      <rect x={-1200} y={wy - 60} width={3500} height={80} fill={night > 0.5 ? "#0E1418" : "#24321E"} />
      <rect x={-1200} y={wy} width={3500} height={1600} fill={night > 0.5 ? "#0A1424" : "#2A3A5A"} />
      {Array.from({ length: 18 }).map((_, i) => {
        const yy = wy + 20 + i * i * 2.4 + i * 16;
        const w = 60 + i * 12;
        return <rect key={i} x={640 - w / 2 + Math.sin(f * 0.12 + i) * 16} y={yy} width={w} height={4 + i * 0.3} rx={2} fill={night > 0.5 ? "#9FB8E0" : "#F2A878"} opacity={0.5 - i * 0.02} />;
      })}
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={"w" + i} d={`M ${-300 + random("kw" + i) * 1600 + Math.sin(f * 0.05 + i) * 20} ${wy + 50 + random("kwy" + i) * 600} l 90 0`} stroke="#5A6E98" strokeWidth={3} opacity={0.5} />
      ))}
    </g>
  );
};

const Reedline: React.FC<{ y: number; x0?: number; x1?: number; h?: number; seed?: string; col?: string; n?: number }> = ({ y, x0 = -300, x1 = 1400, h = 400, seed = "kre", col = "#0E1A12", n = 30 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + random(seed + i) * (x1 - x0);
        const hh = h * (0.5 + random(seed + "h" + i) * 0.6);
        const sw = Math.sin(f * 0.04 + i * 0.7) * 12;
        return <path key={i} d={`M ${x - 5} ${y} Q ${x + sw * 0.4} ${y - hh * 0.6} ${x + sw} ${y - hh} L ${x + sw + 3} ${y - hh} Q ${x + sw * 0.4 + 4} ${y - hh * 0.6} ${x + 5} ${y} Z`} fill={col} />;
      })}
    </g>
  );
};

/** water surface ripple rings around (x, y) */
const Ripples: React.FC<{ x: number; y: number; r?: number; n?: number; a?: number; speed?: number }> = ({ x, y, r = 260, n = 4, a = 1, speed = 0.025 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const ph = (f * speed + i / n) % 1;
        return <ellipse key={i} cx={x} cy={y} rx={r * ph} ry={r * 0.16 * ph} fill="none" stroke={water(0.7 * (1 - ph) * a)} strokeWidth={4} />;
      })}
    </g>
  );
};

/** a flat river stone. Origin = centre. */
const Stone: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={30} rx={230} ry={40} fill="#000" opacity={0.35} />
    <path d="M -220 20 C -220 -40 -120 -70 0 -70 C 140 -70 230 -40 220 20 C 200 50 -200 50 -220 20 Z" fill="#6E6A60" />
    <path d="M -200 -10 C -120 -56 120 -60 200 -16" stroke="#8E8A7E" strokeWidth={10} fill="none" />
    <path d="M 60 -40 l 40 10 M -80 -30 l 30 -6" stroke="#4E4A40" strokeWidth={4} />
  </g>
);

/** big close-up of the dish on the kappa's head. level 0..1, drops = raindrops falling into it */
const DishClose: React.FC<{ level: number; glow?: number; drops?: boolean }> = ({ level, glow = 0, drops = false }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <g transform="translate(540 2480) scale(3.2)">
        <Kappa x={0} y={0} dish={level} eyes={0.8} rim="rimR" />
      </g>
      {glow > 0 && <ellipse cx={540} cy={900} rx={330} ry={110} fill={water(0.45 * glow)} filter="url(#blur30)" />}
      {drops &&
        Array.from({ length: 6 }).map((_, i) => {
          const per = 16 + i * 3;
          const ph = ((f + i * 7) % per) / per;
          const x = 440 + random("dd" + i) * 200;
          return ph < 0.5 ? (
            <ellipse key={i} cx={x} cy={500 + ph * 2 * 400} rx={5} ry={14} fill={water(0.8)} />
          ) : (
            <ellipse key={i} cx={x} cy={900} rx={(ph - 0.5) * 2 * 70} ry={(ph - 0.5) * 2 * 18} fill="none" stroke={water(0.9 * (1 - (ph - 0.5) * 2))} strokeWidth={4} />
          );
        })}
    </g>
  );
};

/** interior by the open entrance at night, rain outside; origin layout shared by the bow scenes */
const Genkan: React.FC<{ open?: number; children?: React.ReactNode; outside?: React.ReactNode }> = ({ open = 1, children, outside }) => (
  <g>
    <TatamiRoom fy={1560} light={0.35} night={1} lamp={false} />
    <SlidingDoor
      x={540}
      y={1560}
      open={open}
      outside={
        <g>
          <rect x={-400} y={-1200} width={800} height={1300} fill="#0A1222" />
          <Rain amount={1} heavy x0={-300} x1={400} y0={-1200} y1={0} seed="gk" />
          {outside}
        </g>
      }
    />
    {children}
  </g>
);

/* ================================================================== 1–3  INTRO + TITLE */

export const KpTitle: React.FC<SceneProps> = (p) => (
  <TitleCard {...p} title="KAPPA" tagline="ALWAYS BOW" cell="ZELLE 112" figure={<Kappa x={0} y={0} scale={0.8} eyes={1} smile={0.4} rim="rimR" />} />
);

/* ================================================================== 4  AERIAL */

export const KpAerial: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const houses: [number, number, number][] = [
    [140, 1180, 150], [380, 1150, 120], [640, 1200, 170], [880, 1160, 140], [260, 1330, 210], [820, 1360, 220], [520, 1460, 260],
  ];
  return (
    <AbsoluteFill style={{ background: "#141230" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 880 }, { f: dur, s: 1.3, x: 560, y: 1220 }]} drift={0.4}>
        <Stage>
          <JpSky />
          <circle cx={700} cy={860} r={260} fill="#FFB27A" opacity={0.35} filter="url(#blur30)" />
          <circle cx={700} cy={880} r={70} fill="#FFD2A0" opacity={0.85} />
          <Mountains y={1000} />
          <Fog density={0.5} y={980} height={220} />
          <rect x={-1200} y={1080} width={3500} height={1200} fill="#2E4A2A" />
          <Paddies y={1100} rows={6} />
          {/* river */}
          <path d="M -300 1700 C 100 1600 300 1720 600 1640 C 900 1560 1100 1640 1500 1580 L 1500 1760 C 1100 1820 900 1740 600 1820 C 300 1900 100 1780 -300 1880 Z" fill="#8A7AB0" />
          <path d="M -300 1720 C 100 1620 300 1740 600 1660 C 900 1580 1100 1660 1500 1600" stroke="#F2B488" strokeWidth={6} fill="none" opacity={0.6} />
          {[...houses].sort((a, b) => a[1] - b[1]).map(([x, y, w], i) => (
            <g key={i}>
              <Minka x={x} y={y} w={w} lit={i % 2 ? 0.8 : 0} />
              {i % 3 === 1 && <path d={`M ${x} ${y - w * 0.75} q ${-20 + Math.sin(f * 0.05 + i) * 10} -60 10 -120 q 20 -50 -10 -110`} stroke="rgba(230,220,230,0.25)" strokeWidth={14} fill="none" filter="url(#blur4)" />}
            </g>
          ))}
          {/* small red torii by the river */}
          <g transform="translate(980 1600) scale(0.9)">
            <path d="M -70 0 L -60 -150 M 70 0 L 60 -150" stroke="#C8352A" strokeWidth={16} />
            <path d="M -100 -160 Q 0 -178 100 -160 L 96 -146 Q 0 -160 -96 -146 Z" fill="#C8352A" />
            <rect x={-80} y={-130} width={160} height={10} fill="#C8352A" />
            <path d="M -104 -166 Q 0 -186 104 -166" stroke="#1A120C" strokeWidth={8} fill="none" />
          </g>
        </Stage>
      </CameraRig>
      <MapPin at={20} x={540} y={980} label="JAPAN" sub="RIVER VILLAGE · SUMMER" />
      <Grade vignette={0.7} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 5  GRANDFATHER */

const Hydrangea: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = "#6A7AD0" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={110} ry={50} fill="#2E4A2A" />
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={-80 + random("hy" + i) * 160} cy={-30 - random("hyy" + i) * 60} r={22 + random("hyr" + i) * 10} fill={i % 3 ? col : "#9A7AD0"} opacity={0.9} />
    ))}
  </g>
);

export const KpFront: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const focus = tw(f, [hl - 6, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#141230" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: hl, s: 1.05, x: 500, y: 990 }, { f: dur, s: 1.2, x: 380, y: 1020 }]}>
        <Stage>
          <JpSky />
          <Mountains y={900} />
          <rect x={-1200} y={1060} width={3500} height={1300} fill="#3A3426" />
          <Minka x={540} y={1180} w={980} lit={0.9} lanterns />
          {/* stepping-stone path */}
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={540 + (i % 2 ? 30 : -30)} cy={1240 + i * i * 22 + i * 50} rx={70 + i * 16} ry={18 + i * 5} fill="#8E8A7E" />
          ))}
          <Hydrangea x={60} y={1260} s={1.3} />
          <Hydrangea x={1030} y={1270} s={1.4} col="#5A8AD8" />
          <ellipse cx={280} cy={1150} rx={260} ry={420} fill="#FFB27A" opacity={0.2 * focus} filter="url(#blur30)" />
          <Ojii x={280} y={1590} scale={1.12} mood="smile" look={0.6} />
          <Boy x={820} y={1590} scale={1.12} mood="smile" look={-0.8} />
        </Stage>
      </CameraRig>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 30% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,${0.35 * focus}) 100%)` }} />
      <Grade vignette={0.65} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 6  CUCUMBER ON THE RIVERBANK */

export const KpCucumber: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cut = 38;
  const land = hl + 2;
  const drop = kf(f, [cut, land], [-420, 0]);
  return (
    <AbsoluteFill style={{ background: "#141230" }}>
      <Shot o={seg(f, 0, cut)}>
        <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: cut + 4, s: 1.1, x: 560, y: 1040 }]}>
          <Stage>
            <DuskRiver wy={1250} night={0.1} />
            <rect x={-1200} y={1440} width={3500} height={900} fill="#3A3220" />
            <Reedline y={1460} x0={760} x1={1300} h={420} col="#1E2A16" />
            <Stone x={720} y={1520} s={0.8} />
            <Ojii x={420} y={1650} scale={1.15} hold="cucumber" mood="serious" look={0.8} />
          </Stage>
        </CameraRig>
      </Shot>
      <Shot o={seg(f, cut, 9999)}>
        <CameraRig keys={[{ f: cut, s: 1.2, x: 540, y: 1100 }, { f: land, s: 1.2, x: 540, y: 1100 }, { f: dur, s: 1.05, x: 540, y: 1040 }]} shakeAt={land} shakeAmount={5}>
          <Stage>
            <DuskRiver wy={900} night={0.15} />
            <Ripples x={640} y={1050} r={420} n={3} a={0.5} />
            <Reedline y={1400} x0={-300} x1={260} h={600} col="#1E2A16" />
            <Reedline y={1400} x0={860} x1={1400} h={600} col="#1E2A16" seed="kre2" />
            <rect x={-1200} y={1300} width={3500} height={900} fill="#3A3220" />
            <Stone x={540} y={1220} s={1.6} />
            <g transform={`translate(0 ${drop})`}>
              <Cucumber x={540} y={1130} rot={-6} s={1.8} />
              {/* hand + sleeve holding it until it lands */}
              {f < land + 6 && (
                <g transform={`translate(0 ${-tw(f, [land, land + 8], [0, 120])})`}>
                  <path d="M 820 820 L 660 1050 L 740 1110 L 900 880 Z" fill={KP.indigo} />
                  <ellipse cx={660} cy={1100} rx={48} ry={36} fill={KP.pskin} />
                </g>
              )}
            </g>
          </Stage>
        </CameraRig>
      </Shot>
      <Grade vignette={0.7} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 7–8  CLOSE-UPS */

const CloseUp: React.FC<{ dur: number; warm?: boolean; children: React.ReactNode; shoulders: string; shouldersD: string }> = ({ dur, warm = true, children, shoulders, shouldersD }) => (
  <AbsoluteFill style={{ background: "#1A140E" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, y: 960 }, { f: dur, s: 1.12, y: 910 }]} drift={0.5}>
      <Stage>
        <rect x={-600} y={-400} width={2300} height={2800} fill={warm ? "#3A2A1C" : "#141A26"} />
        {/* shoji behind */}
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M ${-100 + i * 260} -400 L ${-100 + i * 260} 2400`} stroke="#000" strokeWidth={10} opacity={0.25} />
        ))}
        <circle cx={-60} cy={700} r={700} fill="url(#halo)" opacity={warm ? 0.7 : 0.25} />
        <g transform="translate(540 1220)">
          <path d="M -380 420 C -380 180 -220 80 0 80 C 220 80 380 180 380 420 L 380 900 L -380 900 Z" fill={shoulders} />
          <path d="M 120 100 C 280 150 380 250 380 420 L 380 900 L 260 900 C 290 600 260 300 120 100 Z" fill={shouldersD} />
          <path d="M -70 20 L 70 20 L 80 120 L -80 120 Z" fill={KP.pskinD} />
          {children}
        </g>
        <rect x={760} y={-400} width={1000} height={2800} fill="#000" opacity={0.3} />
      </Stage>
    </CameraRig>
    <Grade vignette={0.8} tone={warm ? "warm" : "cold"} />
  </AbsoluteFill>
);

export const KpAsk: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <CloseUp dur={dur} shoulders={KP.shirt} shouldersD={KP.shirtD}>
      <g transform={`translate(0 70) scale(3.2) rotate(${tw(f, [hl - 10, hl + 4], [0, -6])})`} filter="url(#rimR)">
        <BoyHead mood="curious" look={-0.6} lookY={-0.3} />
      </g>
    </CloseUp>
  );
};

export const KpSerious: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <CloseUp dur={dur} shoulders={KP.indigo} shouldersD={KP.indigoD}>
      <g transform="translate(0 70) scale(3.3)" filter="url(#rim)">
        <OjiiHead mood="serious" look={f < hl ? 0.6 : 0} />
      </g>
    </CloseUp>
  );
};

/* ================================================================== 9–11  RIVER / REVEAL / DISH */

export const KpRiver: React.FC<SceneProps> = ({ dur, hl }) => (
  <AbsoluteFill style={{ background: "#05070F" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.14, x: 600, y: 1020 }]} drift={0.4}>
      <Stage>
        <DuskRiver wy={1150} night={0.75} />
        <Moon x={760} y={420} r={90} />
        <Ripples x={560} y={1400} r={380} n={4} a={tw(useCurrentFrame(), [hl - 6, hl + 4], [0.2, 1])} />
        <Fog density={0.6} y={1100} height={260} />
        <Reedline y={1960} x0={-300} x1={330} h={640} seed="rl" col="#050A07" />
        <Reedline y={1960} x0={760} x1={1400} h={640} seed="rr" col="#050A07" />
      </Stage>
    </CameraRig>
    <Grade vignette={0.82} />
  </AbsoluteFill>
);

export const KpReveal: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const rise = tw(f, [6, 62], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: 70, s: 1.2, x: 540, y: 1000 }, { f: dur, s: 1.24, x: 540, y: 990 }]} drift={0.4} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <DuskRiver wy={1180} night={0.75} />
          <Moon x={800} y={360} r={80} />
          <Reedline y={1330} x0={-300} x1={1400} h={380} seed="rb" col="#08100A" />
          <ellipse cx={540} cy={1000} rx={300} ry={380} fill={water(0.08)} filter="url(#blur30)" />
          <g transform={`translate(0 ${(1 - rise) * 600})`}>
            <Kappa x={540} y={1470} scale={1.1} dish={1} eyes={tw(f, [40, 60], [0, 1])} rim="rimR" />
          </g>
          {/* glint on the dish at "dish" */}
          <ellipse cx={540} cy={927} rx={110} ry={34} fill={water(0.5 * flashAt(f, hl, 14))} filter="url(#blur12)" />
          <rect x={-1200} y={1330} width={3500} height={900} fill="#0A1424" opacity={0.93} />
          <Ripples x={540} y={1336} r={420} n={3} a={rise} />
          <Reedline y={1760} x0={-300} x1={1400} h={520} seed="rf" col="#030605" n={40} />
        </Stage>
      </CameraRig>
      {f >= 59 && <CalloutLabel at={59} x={60} y={560} tx={342} ty={1180} label="SKIN" sub="GREEN, SLIMY" />}
      {f >= 85 && <CalloutLabel at={85} x={1020} y={690} tx={738} ty={1150} label="SHELL" sub="LIKE A TURTLE" align="right" />}
      {f >= hl && <CalloutLabel at={hl} x={1020} y={440} tx={560} ty={872} label="DISH" sub="FILLED WITH WATER" accent align="right" />}
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

export const KpDish: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 0.9, x: 540, y: 1000 }, { f: hl, s: 1.1, x: 540, y: 930 }, { f: dur, s: 1.2, x: 540, y: 910 }]} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <DuskRiver wy={1500} night={0.85} />
          <DishClose level={1} glow={0.4 + 0.6 * flashAt(f, hl, 18) + 0.15 * Math.sin(f * 0.2)} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 12–13  BOW / DEEPLY */

const BowRoom: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <TatamiRoom fy={1450} light={0.95} />
    {children}
  </g>
);

export const KpBow: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bow = kf(f, [hl - 4, hl + 8], [0, 0.45]);
  return (
    <AbsoluteFill style={{ background: "#1A140E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: hl, s: 1.08, x: 600, y: 1080 }, { f: dur, s: 1.15, x: 620, y: 1060 }]}>
        <Stage>
          <BowRoom>
            <PersonSide x={320} y={1700} scale={1.15} kind="boy" dir={1} />
            <PersonSide x={760} y={1700} scale={1.15} kind="ojii" dir={-1} bow={bow} />
          </BowRoom>
        </Stage>
      </CameraRig>
      <Grade vignette={0.7} tone="warm" />
    </AbsoluteFill>
  );
};

export const KpDeep: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bowO = kf(f, [0, hl + 6], [0.45, 0.72]);
  const bowB = kf(f, [hl, hl + 18], [0, 0.7]);
  return (
    <AbsoluteFill style={{ background: "#1A140E" }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 560, y: 1160 }, { f: dur, s: 1.25, x: 540, y: 1180 }]}>
        <Stage>
          <BowRoom>
            <PersonSide x={320} y={1700} scale={1.15} kind="boy" dir={1} bow={bowB} />
            <PersonSide x={760} y={1700} scale={1.15} kind="ojii" dir={-1} bow={bowO} />
          </BowRoom>
        </Stage>
      </CameraRig>
      <Grade vignette={0.72} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 14  A KAPPA ALWAYS BOWS BACK */

export const KpSpill: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bow = kf(f, [28, 48], [0, 1]);
  const spill = tw(f, [50, 60], [0, 1]) * tw(f, [86, 100], [1, 0]);
  const level = tw(f, [52, 90], [1, 0]);
  const slump = tw(f, [hl - 8, hl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#141230" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: 60, s: 1.15, x: 480, y: 1180 }, { f: dur, s: 1.25, x: 500, y: 1240 }]} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <DuskRiver wy={1150} night={0.35} />
          <rect x={-1200} y={1500} width={3500} height={900} fill="#3A3220" />
          <Reedline y={1520} x0={860} x1={1400} h={500} col="#1A2414" />
          <g transform={`translate(0 ${slump * 50})`}>
            <KappaSide x={600} y={1660} scale={1.15} bow={bow} dish={level} spill={spill} eyes={1 - 0.8 * slump} />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.75} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 15  FORGET THE CUCUMBER */

export const KpForget: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cut = 50;
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <Shot o={seg(f, 0, cut)}>
        <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1100 }, { f: cut, s: 1.25, x: 540, y: 1180 }]}>
          <Stage>
            <TatamiRoom fy={1300} light={0.3} night={1} lamp={false} />
            <Chabudai x={540} y={1600} s={1.4} />
            <Cucumber x={560} y={1410} rot={8} s={1.3} />
            <ellipse cx={560} cy={1410} rx={170} ry={50} fill="rgba(191,230,255,0.12)" opacity={flashAt(f, hl, 20)} />
          </Stage>
        </CameraRig>
        <NightTint a={0.5} />
      </Shot>
      <Shot o={seg(f, cut, 9999)}>
        <CameraRig keys={[{ f: cut, s: 1.0, x: 540, y: 1100 }, { f: dur, s: 1.15, x: 540, y: 1140 }]} drift={0.3}>
          <Stage>
            <DuskRiver wy={900} night={1} />
            <rect x={-1200} y={1300} width={3500} height={900} fill="#16140E" />
            <Stone x={540} y={1240} s={1.5} />
            <Reedline y={1400} x0={-300} x1={260} h={600} col="#050806" />
            <Reedline y={1400} x0={860} x1={1400} h={600} col="#050806" seed="kre3" />
          </Stage>
        </CameraRig>
        <NightTint a={0.6} />
      </Shot>
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 16  RAIN */

export const KpRain: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const amount = tw(f, [hl - 12, hl + 6], [0.05, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 540, y: 1100 }, { f: dur, s: 1.0, x: 540, y: 1040 }]} drift={0.4}>
        <Stage>
          <JpSky night={1} />
          <Mountains y={900} night={1} />
          <rect x={-1200} y={1100} width={3500} height={1300} fill="#10121A" />
          <Minka x={540} y={1260} w={900} lit={0.5} night={1} lanterns />
          <RainSplashes y={1300} n={Math.round(40 * amount)} />
          <Rain amount={amount} heavy x0={-500} x1={1600} />
        </Stage>
      </CameraRig>
      <NightTint a={0.55} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 17–19  KNOCK / WET / OPEN */

export const KpKnock: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const knocks = [hl - 3, hl + 10, hl + 22];
  const k = Math.max(...knocks.map((a) => flashAt(f, a, 3)));
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1060 }, { f: dur, s: 1.15, x: 540, y: 1040 }]} shakeAt={knocks[0]} shakeAmount={6}>
        <Stage>
          <TatamiRoom fy={1560} light={0.5} night={1} lamp={false} />
          <g transform={`translate(${k * 4} 0)`}>
            <SlidingDoor x={540} y={1560} open={0} shadow={tw(f, [2, 16], [0, 1])} knock={k} />
          </g>
        </Stage>
      </CameraRig>
      <NightTint a={0.5} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const KpWet: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const spread = tw(f, [0, dur], [0.2, 1]);
  const knock = flashAt(f, hl + 6, 3);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.6, x: 540, y: 1480 }, { f: dur, s: 1.8, x: 540, y: 1520 }]} shakeAt={hl + 6} shakeAmount={6}>
        <Stage>
          <TatamiRoom fy={1560} light={0.4} night={1} lamp={false} />
          {/* polished wooden step in front of the door */}
          <rect x={-800} y={1580} width={2700} height={800} fill="#4A3020" />
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M -800 ${1600 + i * 40} L 1900 ${1600 + i * 40}`} stroke="#2E1E12" strokeWidth={4} />
          ))}
          <g transform={`translate(${knock * 3} 0)`}>
            <SlidingDoor x={540} y={1560} open={0} />
          </g>
          {/* water seeping under the door */}
          <path d={`M ${540 - 260 * spread} 1585 C ${540 - 200 * spread} ${1600 + 60 * spread} ${540 + 200 * spread} ${1610 + 70 * spread} ${540 + 280 * spread} 1585 Z`} fill={water(0.35)} />
          <path d={`M ${540 - 200 * spread} 1590 Q 540 ${1600 + 40 * spread} ${540 + 220 * spread} 1590`} stroke={water(0.7)} strokeWidth={3} fill="none" />
          {Array.from({ length: 5 }).map((_, i) => {
            const ph = (f * 0.05 + i / 5) % 1;
            return <circle key={i} cx={380 + i * 80} cy={1586 + ph * 30} r={5 * (1 - ph) + 2} fill={water(0.8 * (1 - ph))} />;
          })}
        </Stage>
      </CameraRig>
      <NightTint a={0.5} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const KpOpen: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = kf(f, [hl - 8, hl + 22], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 1060 }, { f: dur, s: 1.2, x: 600, y: 1040 }]}>
        <Stage>
          <TatamiRoom fy={1560} light={0.4} night={1} lamp={false} />
          <SlidingDoor
            x={540}
            y={1560}
            open={open}
            outside={
              <g>
                <rect x={-400} y={-1200} width={800} height={1300} fill="#0A1222" />
                <Rain amount={1} heavy x0={-300} x1={400} y0={-1200} y1={0} seed="op" />
              </g>
            }
          />
          {/* the boy's hand pulling the leaf */}
          <g transform={`translate(${open * 240} 0)`}>
            <path d="M 900 1180 L 1260 1240 L 1260 1330 L 900 1260 Z" fill={KP.shirt} />
            <ellipse cx={890} cy={1220} rx={44} ry={36} fill={KP.pskin} />
          </g>
        </Stage>
      </CameraRig>
      <NightTint a={0.5} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 20  A SMALL GREEN FIGURE */

export const KpFigure: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.1, x: 540, y: 1180 }, { f: hl, s: 1.35, x: 540, y: 1200 }, { f: dur, s: 1.6, x: 540, y: 1200 }]} shakeAt={hl} shakeAmount={8}>
        <Stage>
          <Genkan
            outside={
              <g>
                <g transform="translate(0 -60)">
                  <Kappa x={0} y={0} scale={0.82} dish={1} eyes={tw(f, [hl - 6, hl + 4], [0.5, 1])} rim="rimR" />
                </g>
                <RainSplashes y={-60} x0={-260} x1={260} n={14} seed="fs" />
              </g>
            }
          />
        </Stage>
      </CameraRig>
      <Flash a={0.25 * flashAt(f, hl, 5)} color={HORROR_RED} />
      <NightTint a={0.45} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 21–23  BOWS */

const Doorway: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={-800} y={-600} width={2700} height={3000} fill="#0A1222" />
    {/* outside half (right): rain; inside half (left): dark wood */}
    <rect x={-800} y={-600} width={1340} height={3000} fill="#1E1812" />
    <rect x={500} y={-600} width={60} height={3000} fill="#3A2416" />
    <Rain amount={1} heavy x0={560} x1={1600} seed="dw" />
    <rect x={-800} y={1700} width={1340} height={800} fill="#4A3020" />
    <rect x={540} y={1700} width={1400} height={800} fill="#14161E" />
    <RainSplashes y={1710} x0={600} x1={1300} n={18} seed="dws" />
    {children}
  </g>
);

export const KpYouBow: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bow = kf(f, [hl - 8, hl + 6], [0, 0.6]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 500, y: 1180 }, { f: dur, s: 1.12, x: 460, y: 1200 }]}>
        <Stage>
          <Doorway>
            <PersonSide x={200} y={1720} scale={1.2} kind="boy" dir={1} bow={bow} tremble={1} />
            <KappaSide x={820} y={1720} scale={0.95} dish={1} />
          </Doorway>
        </Stage>
      </CameraRig>
      <NightTint a={0.45} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const KpBowsBack: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bow = kf(f, [hl - 14, hl + 4], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.12, x: 640, y: 1200 }, { f: dur, s: 1.22, x: 700, y: 1240 }]}>
        <Stage>
          <Doorway>
            <PersonSide x={200} y={1720} scale={1.2} kind="boy" dir={1} bow={0.6} tremble={1} />
            <KappaSide x={820} y={1720} scale={0.95} dish={1} bow={bow} />
          </Doorway>
        </Stage>
      </CameraRig>
      <NightTint a={0.45} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const KpSpillOut: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const spill = tw(f, [hl - 6, hl + 2], [0, 1]) * tw(f, [dur - 16, dur - 4], [1, 0.4]);
  const level = tw(f, [hl - 4, dur - 8], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.6, x: 700, y: 1380 }, { f: dur, s: 1.75, x: 680, y: 1420 }]}>
        <Stage>
          <Doorway>
            <KappaSide x={820} y={1720} scale={0.95} dish={level} bow={1} spill={spill} />
          </Doorway>
        </Stage>
      </CameraRig>
      <NightTint a={0.4} />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 24–26  THE RAIN REFILLS IT */

export const KpKeeps: React.FC<SceneProps> = ({ dur }) => (
  <AbsoluteFill style={{ background: "#05070F" }}>
    <CameraRig keys={[{ f: 0, s: 1.0, x: 700, y: 1100 }, { f: dur, s: 1.35, x: 740, y: 1280 }]}>
      <Stage>
        <Doorway>
          <KappaSide x={820} y={1720} scale={0.95} dish={0.05} bow={1} />
          <Rain amount={1} heavy x0={560} x1={1600} seed="kk2" />
        </Doorway>
      </Stage>
    </CameraRig>
    <NightTint a={0.45} />
    <Grade vignette={0.85} />
  </AbsoluteFill>
);

export const KpFills: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const level = tw(f, [hl - 8, dur - 6], [0.05, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 930 }, { f: dur, s: 1.2, x: 540, y: 910 }]}>
        <Stage>
          <rect x={-800} y={-600} width={2700} height={3000} fill="#0A1222" />
          <DishClose level={level} drops glow={level * 0.6} />
          <Rain amount={0.8} x0={-300} x1={1400} seed="fl" />
        </Stage>
      </CameraRig>
      <NightTint a={0.4} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

export const KpSmile: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const smile = tw(f, [hl - 6, hl + 20], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 900 }, { f: dur, s: 1.15, x: 540, y: 880 }]} drift={0.3}>
        <Stage>
          <rect x={-800} y={-600} width={2700} height={3000} fill="#0A1222" />
          <g transform="translate(540 2260) scale(3.0)">
            <Kappa x={0} y={0} dish={1} smile={smile} eyes={0.6 + 0.4 * smile} rim="rimR" />
          </g>
          <Rain amount={0.9} x0={-300} x1={1400} seed="sm" />
        </Stage>
      </CameraRig>
      <NightTint a={0.4} />
      <Grade vignette={0.85} pulse={0.3 * smile} />
    </AbsoluteFill>
  );
};

/* ================================================================== 27–28  YOU BOW AGAIN / THIS TIME */

export const KpAgain: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const bow = kf(f, [hl - 10, hl + 8], [0, 0.65]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.2, x: 420, y: 1240 }, { f: dur, s: 1.3, x: 440, y: 1260 }]}>
        <Stage>
          <Doorway>
            <PersonSide x={200} y={1720} scale={1.2} kind="boy" dir={1} bow={bow} tremble={1.6} />
            <KappaSide x={820} y={1720} scale={0.95} dish={1} bow={0} eyes={1} />
          </Doorway>
        </Stage>
      </CameraRig>
      <NightTint a={0.45} />
      <Grade vignette={0.86} pulse={0.3} />
    </AbsoluteFill>
  );
};

export const KpEnd: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const step = kf(f, [hl, dur - 20], [0, 1]);
  const end = tw(f, [dur - 16, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.08, x: 540, y: 960 }, { f: dur, s: 1.25, x: 540, y: 900 }]} shakeAt={hl} shakeAmount={24}>
        <Stage>
          <rect x={-800} y={-600} width={2700} height={3000} fill="#0A1222" />
          <Rain amount={1} heavy x0={-400} x1={1500} seed="en" />
          <g transform={`translate(540 ${1700 + step * 300}) scale(${1.4 + step * 1.3})`}>
            <Kappa x={0} y={0} dish={1} smile={1} eyes={tw(f, [hl - 4, hl + 2], [0.6, 1])} reach={step} rim="rimR" />
          </g>
          <Rain amount={0.6} x0={-400} x1={1500} seed="en2" />
        </Stage>
      </CameraRig>
      <Flash a={0.4 * flashAt(f, hl, 5)} color={HORROR_RED} />
      <NightTint a={0.35} />
      <Grade vignette={0.85} pulse={flashAt(f, hl, 20)} />
      <Dark a={end} />
    </AbsoluteFill>
  );
};
