import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Fog, Grade } from "../components/Atmosphere";
import { Stage } from "../components/Stage";
import { CalloutLabel } from "../components/CalloutLabel";
import { MapPin } from "../components/MapPin";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { Stars } from "../components/TokoSet";
import { CabinDoor, CabinRoom, Snowfall, WallClock } from "../components/WendigoSet";
import { Bedroom } from "../components/YagaSet";
import { Dad, Kid, KidHead, WD } from "../components/characters/Wendigo";
import { Dog, DogHead, KR, Krampus, KrampusHead, Nicholas, WickerBasket } from "../components/characters/Krampus";
import { AlpSky, Alps, BrokenWindow, CalendarPage, Chalet, ChocoWrapper, ClockTower, Football, PicnicBasket, RedX, SnowStreet, StreetLamp, Stairwell, Sweat, ThoughtBubble } from "../components/KrampusSet";
import { kf, tw } from "../lib/anim";
import { FONT } from "../theme";
import { Dark, Flash, HORROR_RED, Shot, TitleCard, flashAt, seg } from "./TokolosheScenes";
import { SceneProps } from "./types";

/* ------------------------------------------------------------------ shared */

/** screen-space svg overlay (no camera) */
const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** turns anything into a flat black silhouette */
const SilDefs: React.FC = () => (
  <defs>
    <filter id="krSil" x="-50%" y="-50%" width="200%" height="200%">
      <feColorMatrix type="matrix" values="0 0 0 0 0.01  0 0 0 0 0.01  0 0 0 0 0.03  0 0 0 1 0" />
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
);

/** snowy village street at night: sky, alps, chalets, lamps, street from gy */
const NightVillage: React.FC<{ gy?: number; lit?: number; tower?: boolean }> = ({ gy = 1300, lit = 1, tower = false }) => (
  <g>
    <AlpSky night={1} />
    <Stars n={70} h={700} seed="krs" />
    <Alps y={gy - 420} col="#1A1E34" snow="#7A80A0" seed="kra" amp={380} />
    <Fog density={0.35} y={gy - 380} height={220} />
    {tower && <ClockTower x={880} y={gy - 120} s={0.6} minutes={50} />}
    <Chalet x={-60} y={gy - 60} w={420} lit={lit} col="#5A3A2A" seed="c1" />
    <Chalet x={1140} y={gy - 60} w={440} lit={lit} col="#64402E" seed="c2" />
    <Chalet x={400} y={gy - 140} w={300} lit={lit * 0.8} col="#4E3426" seed="c3" />
    <Chalet x={720} y={gy - 150} w={260} lit={lit * 0.8} col="#5A3A2A" seed="c4" door={false} />
    <SnowStreet y={gy} night={1} />
    <StreetLamp x={200} y={gy + 30} s={1} lit={lit} />
    <StreetLamp x={900} y={gy + 30} s={1} lit={lit} />
  </g>
);

/** a big bold sticker-style label (screen space) */
const Sticker: React.FC<{ x: number; y: number; o: number; s?: number; rot?: number; text: string; sub?: string; red?: boolean; w?: number }> = ({ x, y, o, s = 1, rot = -3, text, sub, red = true, w = 520 }) =>
  o <= 0.01 ? null : (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y,
        width: w,
        opacity: o,
        transform: `scale(${s}) rotate(${rot}deg)`,
        fontFamily: FONT,
        background: "rgba(10,8,8,0.88)",
        border: `5px solid ${red ? HORROR_RED : "#F2F2F2"}`,
        borderRadius: 14,
        padding: "18px 20px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 74, fontWeight: 900, color: red ? HORROR_RED : "#F2F2F2", letterSpacing: 3, lineHeight: 1.05 }}>{text}</div>
      {sub && <div style={{ fontSize: 36, fontWeight: 800, color: "#D8D8D8", marginTop: 8, letterSpacing: 2 }}>{sub}</div>}
    </div>
  );

/** warm living room wall (blurred backdrop for close-ups) */
const WarmWall: React.FC<{ fl?: boolean }> = ({ fl = true }) => {
  const f = useCurrentFrame();
  const k = fl ? 0.75 + 0.25 * Math.sin(f * 0.45) * Math.sin(f * 0.17 + 1) : 1;
  return (
    <g>
      <rect x={-600} y={-400} width={2300} height={2800} fill="#3A2414" />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={-600} y={-400 + i * 170} width={2300} height={150} rx={70} fill={i % 2 ? "#4A2E1A" : "#40281A"} />
      ))}
      <circle cx={1000} cy={1100} r={760} fill="url(#halo)" opacity={0.7 * k} />
    </g>
  );
};

/* ================================================================== 3  TITLE */

export const KrTitle: React.FC<SceneProps> = (p) => (
  <TitleCard {...p} title="KRAMPUS" tagline="NEVER LIE" cell="ZELLE 24" figure={<Krampus x={0} y={60} scale={0.4} eyes={1} grin={0.5} tongue={0.5} rim="rimR" />} />
);

/* ================================================================== 4  ALPINE VILLAGE */

export const KrAerial: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const cal = tw(f, [hl - 4, hl + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#2A2450" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 860 }, { f: dur, s: 1.4, x: 560, y: 1080 }]} drift={0.4}>
        <Stage>
          <AlpSky night={0} />
          <circle cx={300} cy={760} r={240} fill="#F0A080" opacity={0.35} filter="url(#blur30)" />
          <Alps y={900} col="#4A4470" snow="#E8E4F2" seed="aa1" amp={520} />
          <Alps y={1010} col="#363258" snow="#C8C4DC" seed="aa2" amp={320} />
          <Fog density={0.45} y={880} height={220} />
          <rect x={-1200} y={1080} width={3500} height={1500} fill="#C8C4D8" />
          {/* village rows, back to front */}
          {[0, 1, 2].map((row) =>
            Array.from({ length: 6 - row }).map((_, i) => (
              <Chalet key={row + "-" + i} x={60 + i * (200 + row * 40) + row * 60 + (random("vx" + row + i) - 0.5) * 50} y={1140 + row * 110} w={110 + row * 50} lit={1} col={row % 2 ? "#5A3A2A" : "#6A4430"} seed={"v" + row + i} door={false} />
            )),
          )}
          <ClockTower x={560} y={1200} s={0.34} minutes={25} />
          <Snowfall n={70} seed="kas" size={0.8} o={0.6} />
        </Stage>
      </CameraRig>
      <MapPin at={18} x={110} y={470} label="AUSTRIA" sub="A VILLAGE IN THE ALPS" />
      <Overlay>
        <CalendarPage x={820} y={560} s={0.9 * (0.6 + 0.4 * cal)} rot={8 - 4 * cal} o={cal} />
      </Overlay>
      <Grade vignette={0.7} />
    </AbsoluteFill>
  );
};

/* ================================================================== 5  SAINT NICHOLAS */

export const KrNicholas: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const give = tw(f, [hl - 14, hl + 4], [0, 1]);
  const got = f >= hl + 6;
  return (
    <AbsoluteFill style={{ background: "#060A1C" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.12, x: 520, y: 920 }, { f: dur, s: 1.18, x: 500, y: 900 }]} drift={0.4}>
        <Stage>
          <NightVillage gy={1300} />
          <Nicholas x={640} y={1330} scale={0.98} give={give} look={-0.8} />
          <Kid x={250} y={1330} scale={0.82} mood={got ? "laugh" : "smile"} look={0.8} lookY={-0.4} hands={got ? "up" : "down"} />
          <Kid x={80} y={1360} scale={0.7} mood="smile" look={0.9} lookY={-0.3} />
          {got &&
            Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              const r = tw(f, [hl + 6, hl + 20], [20, 120]);
              return <circle key={i} cx={420 + Math.cos(a) * r} cy={900 + Math.sin(a) * r} r={8} fill={KR.gold} opacity={tw(f, [hl + 12, hl + 26], [1, 0])} />;
            })}
          <Snowfall n={60} seed="kns" size={0.8} o={0.7} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.75} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 6  AND HE BRINGS A FRIEND */

export const KrFriend: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const sh = tw(f, [4, hl + 6], [0, 1]);
  const step = tw(f, [0, 24], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#060A1C" }}>
      <CameraRig keys={[{ f: 0, s: 1.15, x: 600, y: 940 }, { f: dur, s: 1.0, x: 540, y: 960 }]} drift={0.4} shakeAt={hl} shakeAmount={10}>
        <Stage>
          <SilDefs />
          <NightVillage gy={1300} lit={1 - 0.5 * sh} />
          {/* a giant horned silhouette rises behind the village, backlit by fire */}
          <circle cx={300} cy={760} r={640} fill="#FF7A2A" opacity={0.38 * sh} filter="url(#blur30)" />
          <g opacity={sh} filter="url(#krSil)" transform={`translate(0 ${(1 - sh) * 420})`}>
            <Krampus x={300} y={1500} scale={1.2} rim="none" chainSwing={0} />
          </g>
          <g opacity={tw(f, [hl - 4, hl + 4], [0, 1])} transform={`translate(0 ${(1 - sh) * 420})`}>
            {[-34, 34].map((ex) => (
              <g key={ex}>
                <ellipse cx={300 + ex} cy={588} rx={34} ry={18} fill={KR.eye} opacity={0.35} filter="url(#blur4)" />
                <ellipse cx={300 + ex} cy={588} rx={16} ry={9} fill={KR.eye} />
              </g>
            ))}
          </g>
          <Chalet x={-60} y={1240} w={420} lit={0.6} col="#5A3A2A" seed="c1f" />
          <Nicholas x={540 + step * 260} y={1330} scale={0.98} look={-1} />
          <Kid x={180} y={1330} scale={0.82} mood={f >= hl - 2 ? "scared" : "smile"} look={-0.8} lookY={-0.6} />
          <Snowfall n={50} seed="kfs" size={0.8} o={0.6} />
        </Stage>
      </CameraRig>
      <Dark a={0.3 * sh} />
      <Flash a={0.25 * flashAt(f, hl, 4)} color="#DC2626" />
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 7  ALL BAD NEWS */

export const KrNews: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const paper = tw(f, [hl - 8, hl + 2], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#060A1C" }}>
      <CameraRig keys={[{ f: 0, s: 2.0, x: 540, y: 700 }, { f: 30, s: 1.85, x: 540, y: 720 }, { f: 44, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.06, x: 540, y: 940 }]} drift={0.5} shakeAt={4} shakeAmount={14}>
        <Stage>
          <NightVillage gy={1500} lit={0.6} />
          <circle cx={540} cy={900} r={700} fill="url(#haloCold)" opacity={0.35} />
          <Krampus x={540} y={1720} scale={1.3} eyes={1} grin={0.5} tongue={0.55} chainSwing={1.4} />
          <Snowfall n={60} seed="kss" size={0.9} o={0.6} />
        </Stage>
      </CameraRig>
      <Dark a={0.15} />
      {f >= 44 && f < hl - 6 && <CalloutLabel at={44} x={70} y={330} tx={360} ty={470} label="HALF GOAT" sub="THE LEGS. THE HORNS." accent />}
      {f >= 62 && f < hl - 6 && <CalloutLabel at={62} x={1010} y={560} tx={590} ty={790} label="HALF DEMON" sub="EVERYTHING ELSE" align="right" accent />}
      {/* the bad-news newspaper spins in */}
      {paper > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 360,
            width: 800,
            opacity: paper,
            transform: `scale(${0.3 + 0.7 * paper}) rotate(${(1 - paper) * 540 - 4}deg)`,
            background: "#ECE6D6",
            padding: "26px 30px",
            fontFamily: FONT,
            boxShadow: "0 30px 60px rgba(0,0,0,0.6)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: "#2A2420", borderBottom: "4px solid #2A2420", paddingBottom: 8 }}>THE ALPINE TIMES · 5 DEC</div>
          <div style={{ fontSize: 120, fontWeight: 900, color: "#DC2626", lineHeight: 1, marginTop: 18 }}>BAD NEWS</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#2A2420", marginTop: 12 }}>KRAMPUS IS IN TOWN</div>
          <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ flex: 1, height: 70, background: `repeating-linear-gradient(180deg, #8A8478 0 6px, transparent 6px 14px)` }} />
            ))}
          </div>
        </div>
      )}
      <Flash a={0.35 * flashAt(f, hl, 4)} />
      <Grade vignette={0.8} />
    </AbsoluteFill>
  );
};

/* ================================================================== 8  HORNS, CHAINS, BASKET */

export const KrGear: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const back = seg(f, hl - 6, 9999, 6);
  return (
    <AbsoluteFill style={{ background: "#060A1C" }}>
      <Shot o={1 - back}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 0, s: 1.25, x: 540, y: 700 }, { f: 30, s: 1.2, x: 540, y: 820 }, { f: hl, s: 1.05, x: 560, y: 920 }]} drift={0.4} shakeAt={38} shakeAmount={8}>
            <Stage>
              <NightVillage gy={1500} lit={0.5} />
              <Krampus x={540} y={1760} scale={1.25} eyes={0.9} grin={0.3} tongue={0.3} chainSwing={f >= 38 ? 2 : 0.6} />
            </Stage>
          </CameraRig>
          <Dark a={0.15} />
          {f >= 16 && <CalloutLabel at={16} x={60} y={300} tx={330} ty={420} label="HORNS" sub="NATURAL. SHARP." accent />}
          {f >= 36 && <CalloutLabel at={36} x={1020} y={700} tx={640} ty={1000} label="CHAINS" sub="MOSTLY FOR DRAMA" align="right" accent />}
        </AbsoluteFill>
      </Shot>
      <Shot o={back}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: hl - 6, s: 1.15, x: 540, y: 1000 }, { f: dur, s: 1.0, x: 540, y: 980 }]} drift={0.4}>
            <Stage>
              {/* his shaggy back with the basket strapped on */}
              <rect x={-600} y={-400} width={2300} height={2800} fill="#0A0C18" />
                            <path d="M -200 2200 C -200 1200 80 700 540 700 C 1000 700 1280 1200 1280 2200 Z" fill={KR.fur} filter="url(#rimR)" />
              {Array.from({ length: 24 }).map((_, i) => (
                <path key={i} d={`M ${-80 + (i % 8) * 170} ${1000 + Math.floor(i / 8) * 260} l ${(i % 3) * 6 - 6} 90`} stroke={KR.furL} strokeWidth={14} strokeLinecap="round" />
              ))}
              <path d="M 330 600 L 300 1500 M 750 600 L 780 1500" stroke="#3A2418" strokeWidth={40} />
              <WickerBasket x={540} y={1280} scale={1.05} lid={0} />
              {[0, 1].map((i) => (
                <path key={i} d={`M ${380 + i * 300} 750 L ${360 + i * 340} 430`} stroke={KR.rod} strokeWidth={10} strokeLinecap="round" />
              ))}
            </Stage>
          </CameraRig>
          {f >= hl - 2 && <CalloutLabel at={hl - 2} x={60} y={300} tx={300} ty={760} label="BASKET" sub="CAPACITY: ONE CHILD" accent />}
          <Grade vignette={0.8} />
        </AbsoluteFill>
      </Shot>
    </AbsoluteFill>
  );
};

/* ================================================================== 9  FOR THE NAUGHTY KIDS */

export const KrNaughty: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const wob = f >= hl - 6 ? Math.sin(f * 0.9) * 3 : 0;
  return (
    <AbsoluteFill style={{ background: "#060A1C" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.1, x: 540, y: 900 }, { f: dur, s: 1.16, x: 540, y: 880 }]} drift={0.4} shakeAt={hl} shakeAmount={8}>
        <Stage>
          <NightVillage gy={1500} lit={0.4} />
          <rect x={-600} y={-400} width={2300} height={2800} fill="#000" opacity={0.45} />
          <g transform={`rotate(${wob} 540 1300)`}>
            <WickerBasket x={540} y={1300} scale={1.1} lid={0.18} boot={f >= hl - 6} />
            {/* paper tag */}
            <path d="M 300 830 L 240 900" stroke="#C8B89A" strokeWidth={4} />
            <g transform="translate(180 900) rotate(-10)">
              <rect x={-110} y={0} width={220} height={90} rx={10} fill="#ECE6D6" />
              <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#DC2626">
                NAUGHTY
              </text>
            </g>
          </g>
          <Snowfall n={40} seed="kns2" size={0.8} o={0.5} />
        </Stage>
      </CameraRig>
      <Grade vignette={0.82} />
    </AbsoluteFill>
  );
};

/* ================================================================== 10  NOT A PICNIC BASKET (gag) */

export const KrPicnic: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const stampAt = hl + 9;
  const x = tw(f, [stampAt - 3, stampAt + 2], [0, 1]);
  const drain = tw(f, [stampAt + 10, stampAt + 26], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#7AC0E8" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: stampAt, s: 1.06, x: 540, y: 960 }, { f: dur, s: 1.12, x: 540, y: 990 }]} drift={0.3} shakeAt={stampAt} shakeAmount={16}>
        <Stage>
          {/* a sunny meadow that has no business in this story */}
          <rect x={-600} y={-400} width={2300} height={2800} fill="#8ACCF0" />
          <circle cx={860} cy={380} r={110} fill="#FFE070" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d="M 0 -140 L 0 -190" stroke="#FFE070" strokeWidth={14} strokeLinecap="round" transform={`translate(860 380) rotate(${i * 30 + f})`} />
          ))}
          <ellipse cx={260} cy={360} rx={140} ry={50} fill="#FFFFFF" opacity={0.9} />
          <ellipse cx={330} cy={330} rx={90} ry={50} fill="#FFFFFF" opacity={0.9} />
          <path d="M -600 1100 Q 540 900 1700 1100 L 1700 2400 L -600 2400 Z" fill="#7AC050" />
          {Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={-100 + i * 100} cy={1180 + (i % 3) * 60} r={12} fill={i % 2 ? "#FFFFFF" : "#FFE070"} />
          ))}
          <PicnicBasket x={540} y={1240} s={1.2} />
          <RedX x={540} y={940} s={1.2 * (2 - x)} o={x} />
          <rect x={-600} y={-400} width={2300} height={2800} fill="#05060E" opacity={0.75 * drain} />
        </Stage>
      </CameraRig>
      <Sticker x={540} y={330} o={x} s={1.6 - 0.6 * x} text="NOT A PICNIC" sub="NO SANDWICHES INSIDE" rot={-4} />
      <Grade vignette={0.5 + 0.3 * drain} />
    </AbsoluteFill>
  );
};

/* ================================================================== 11  THE UNCLE'S RULE */

export const KrRule: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const raise = f >= hl - 10;
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: 50, s: 1.08, x: 600, y: 960 }, { f: hl, s: 1.18, x: 620, y: 920 }, { f: dur, s: 1.22, x: 620, y: 910 }]} shakeAt={hl} shakeAmount={5}>
        <Stage>
          <CabinRoom fy={1560} fx={860} wx={null} fire={1} />
          {/* carved krampus mask on the wall */}
          <g transform="translate(250 760) scale(0.42)">
            <KrampusHead tongue={0.25} grin={0.2} eyes={0} breath={false} />
          </g>
          <Dad x={620} y={1650} scale={1.15} hold={raise ? "finger" : "none"} mood={raise ? "stern" : "serious"} look={-0.6} />
          <Kid x={200} y={1690} scale={1.0} mood={raise ? "tense" : "neutral"} look={0.8} lookY={-0.6} />
        </Stage>
      </CameraRig>
      {f >= hl && <CalloutLabel at={hl} x={60} y={330} tx={720} ty={760} label="RULE #1" sub="NEVER LIE" accent />}
      <Grade vignette={0.74} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 12  THINK ABOUT YOUR YEAR */

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const KrYear: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const b = tw(f, [2, 12], [0, 1]);
  const m = Math.min(11, Math.floor(kf(f, [10, hl], [0, 11.99])));
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.08, x: 520, y: 940 }]} drift={0.4}>
        <Stage>
          <WarmWall />
          <Kid x={300} y={1700} scale={1.15} mood="neutral" look={0.8} lookY={-0.8} />
          <ThoughtBubble x={700} y={620} w={560} h={480} o={b} tailX={-300} tailY={480}>
            <CalendarPage x={0} y={10} s={1.05} rot={-3} day={String(1 + ((m * 7) % 28))} mon={MONTHS[m]} />
            {/* pages flying off */}
            {Array.from({ length: 4 }).map((_, i) => {
              const ph = ((f + i * 5) % 20) / 20;
              return f > 10 && f < hl ? <rect key={i} x={-120 + ph * 260} y={-140 - ph * 160} width={200} height={240} rx={10} fill="#F2EEE2" opacity={1 - ph} transform={`rotate(${ph * 60} 0 0)`} /> : null;
            })}
          </ThoughtBubble>
        </Stage>
      </CameraRig>
      <Grade vignette={0.75} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 13  THE CRIMES (window, chocolate, dog) */

export const KrDog: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const a = seg(f, 0, 44, 6);
  const b = seg(f, 44, 92, 6);
  const c = seg(f, 92, 9999, 6);
  const ballT = tw(f, [2, 18], [0, 1]);
  const crack = tw(f, [17, 21], [0, 1]);
  const eaten = tw(f, [48, 78], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <Shot o={a}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 0, s: 1.05, x: 540, y: 960 }, { f: 18, s: 1.05, x: 540, y: 960 }, { f: 44, s: 1.12, x: 560, y: 920 }]} shakeAt={18} shakeAmount={14}>
            <Stage>
              <rect x={-600} y={-400} width={2300} height={2800} fill="#C8B49A" />
              {Array.from({ length: 30 }).map((_, i) => (
                <rect key={i} x={-600 + (i % 6) * 420 + (Math.floor(i / 6) % 2) * 210} y={-400 + Math.floor(i / 6) * 120} width={400} height={110} fill="#B8A48A" />
              ))}
              <BrokenWindow x={600} y={760} s={1.1} crack={crack} />
              {f < 19 && <Football x={kf(f, [2, 18], [-40, 660])} y={kf(f, [2, 18], [1500, 680])} r={60} rot={f * 30} />}
              {f >= 19 &&
                Array.from({ length: 7 }).map((_, i) => (
                  <path key={i} d="M 0 0 L 30 -10 L 14 26 Z" fill="#DDEBFF" transform={`translate(${620 + (random("sh" + i) - 0.5) * 300} ${700 + (f - 19) * (8 + i * 2)}) rotate(${(f - 19) * (10 + i * 5)})`} />
                ))}
              <Kid x={210} y={1740} scale={1.1} mood={f >= 19 ? "shock" : "smile"} hands={f >= 19 ? "mouth" : "down"} look={0.9} lookY={-0.7} />
            </Stage>
          </CameraRig>
        </AbsoluteFill>
      </Shot>
      <Shot o={b}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 44, s: 1.0, x: 540, y: 960 }, { f: 92, s: 1.1, x: 540, y: 920 }]} drift={0.4}>
            <Stage>
              <WarmWall />
              <rect x={-600} y={1100} width={2300} height={1400} fill="#5E3A22" />
              <ChocoWrapper x={640} y={1000} s={1.15} rot={-8} eaten={eaten} />
              <g transform="translate(250 1080) scale(1.1)">
                <KidHead mood="smile" look={0.6} />
                <ellipse cx={-6} cy={-48} rx={50} ry={16} fill="#5A2E1A" opacity={0.85 * eaten} />
              </g>
            </Stage>
          </CameraRig>
        </AbsoluteFill>
      </Shot>
      <Shot o={c}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 92, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.08, x: 580, y: 920 }, { f: dur, s: 1.12, x: 590, y: 910 }]} drift={0.4}>
            <Stage>
              <WarmWall fl={false} />
              <rect x={-600} y={1300} width={2300} height={1400} fill="#5E3A22" />
              <Dog x={660} y={1310} scale={1.6} sign judge={tw(f, [hl - 4, hl + 10], [0, 0.6])} look={-1} />
              <Kid x={220} y={1700} scale={1.1} mood="smile" look={0.9} lookY={-0.2} />
            </Stage>
          </CameraRig>
        </AbsoluteFill>
      </Shot>
      <AnimatedCounter label="CRIMES" steps={[{ f: 0, v: 0 }, { f: 19, v: 1 }, { f: 60, v: 2 }, { f: hl, v: 3 }]} x={64} y={300} at={8} />
      <Grade vignette={0.72} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 14  THE DOG HAS NOT FORGIVEN YOU */

export const KrForgiven: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const judge = tw(f, [8, hl], [0.2, 1]);
  return (
    <AbsoluteFill style={{ background: "#120A06" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.15, x: 540, y: 900 }, { f: dur, s: 1.2, x: 540, y: 890 }]} drift={0.25}>
        <Stage>
          <g filter="url(#blur12)">
            <WarmWall fl={false} />
          </g>
          <g transform="translate(540 1220) scale(3.1)">
            <DogHead judge={judge} look={-0.4} />
          </g>
        </Stage>
      </CameraRig>
      <AnimatedCounter label="GRUDGE LEVEL %" steps={[{ f: 0, v: 40 }, { f: 14, v: 70 }, { f: 26, v: 90 }, { f: hl, v: 99 }]} x={64} y={300} at={4} />
      <Grade vignette={0.82} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 15  MIDNIGHT BELLS */

export const KrBells: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const mins = kf(f, [0, 12], [58, 60]);
  const ring = tw(f, [0, 6], [0, 1]);
  const lights = tw(f, [hl, hl + 40], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#03050E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: hl, s: 1.15, x: 540, y: 840 }, { f: dur, s: 1.32, x: 540, y: 720 }]} drift={0.4} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <AlpSky night={1} />
          <Stars n={90} h={800} seed="kbs" />
          <Alps y={1000} col="#12162A" snow="#5A6080" seed="kba" amp={360} />
          <ClockTower x={540} y={1420} s={1.05} minutes={mins} ring={ring} />
          {/* sound rings from the belfry */}
          {[0, 12, hl - 3, hl + 9].map((at, i) => {
            const ph = tw(f, [at, at + 22], [0, 1]);
            return ph > 0 && ph < 1 ? <circle key={i} cx={540} cy={560} r={120 + ph * 520} fill="none" stroke="#E0B23A" strokeWidth={10 * (1 - ph)} opacity={1 - ph} /> : null;
          })}
          <Chalet x={60} y={1480} w={460} lit={lights} col="#4E3426" seed="b1" />
          <Chalet x={1040} y={1480} w={460} lit={lights} col="#5A3A2A" seed="b2" />
          <SnowStreet y={1460} night={1} />
          <Snowfall n={60} seed="kbsn" size={0.8} o={0.6} />
        </Stage>
      </CameraRig>
      <Dark a={0.2} />
      <Grade vignette={0.85} />
    </AbsoluteFill>
  );
};

/* ================================================================== 16  HOOVES ON THE STAIRS */

export const KrHooves: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const steps = [18, 36, 54, 72];
  let n = 0;
  for (const s of steps) if (f >= s) n++;
  const lastAt = n > 0 ? steps[n - 1] : -99;
  const settle = tw(f, [lastAt, lastAt + 6], [-40, 0]);
  const shY = 1620 - n * 110 + (n > 0 ? settle : 0);
  return (
    <AbsoluteFill style={{ background: "#05040A" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.1, x: 600, y: 900 }]} drift={0.3} shakeAt={lastAt > 0 ? lastAt : undefined} shakeAmount={7}>
        <Stage>
          <SilDefs />
          <Stairwell dark={0.35} />
          {/* warm light from the landing above */}
          <path d="M 900 -400 L 1700 -400 L 1700 900 Z" fill="rgba(255,190,110,0.14)" />
          <circle cx={760} cy={760} r={720} fill="url(#halo)" opacity={0.55} />
          {/* the horned shadow climbing the wall */}
          <g opacity={0.9} filter="url(#krSil)" transform={`translate(${-n * 70} ${shY - 1620}) translate(0 1620) skewX(-18) translate(0 -1620)`}>
            <Krampus x={900} y={1620} scale={1.35} rim="none" chainSwing={0.5} />
          </g>
          {/* hoof landing in the foreground on every stamp */}
        </Stage>
      </CameraRig>
      <Dark a={0.15} />
      <Grade vignette={0.9} />
    </AbsoluteFill>
  );
};

/* ================================================================== 17  THE DOOR OPENS */

export const KrDoor: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const open = tw(f, [4, 30], [0, 1]);
  const kr = tw(f, [14, 40], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.18, x: 560, y: 820 }, { f: dur, s: 1.24, x: 560, y: 800 }]} drift={0.4} shakeAt={hl} shakeAmount={12}>
        <Stage>
          <Bedroom fy={1500} moon={0.6} />
          <CabinDoor
            x={560}
            y={1500}
            s={1.75}
            open={open}
            outside={
              <g>
                <rect x={-150} y={-640} width={300} height={640} fill="#1A0E0A" />
                <circle cx={0} cy={-360} r={260} fill="#FF8A3A" opacity={0.18 * kr} filter="url(#blur30)" />
                <g opacity={kr} transform={`translate(0 ${40 - 40 * kr})`}>
                  <Krampus x={0} y={60} scale={0.66} eyes={kr} grin={0.4} tongue={0.5} chainSwing={f >= hl ? 2.5 : 0.8} rim="rimR" />
                </g>
              </g>
            }
          />
        </Stage>
      </CameraRig>
      <Dark a={0.2} />
      <Flash a={0.2 * flashAt(f, hl, 4)} />
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ================================================================== 18  HAVE YOU BEEN GOOD? */

export const KrGood: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const tongue = kf(f, [0, 40, hl, dur], [0.3, 0.6, 0.9, 0.7]);
  return (
    <AbsoluteFill style={{ background: "#05040A" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.12, x: 540, y: 900 }, { f: dur, s: 1.2, x: 540, y: 880 }]} drift={0.35} shakeAt={hl} shakeAmount={6}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#140A0A" />
          <circle cx={540} cy={900} r={800} fill="#6A1A10" opacity={0.35} filter="url(#blur30)" />
          <g transform="translate(540 1040) scale(2.0)" filter="url(#rimR)">
            <KrampusHead tongue={tongue} grin={0.4} eyes={1} look={0} />
          </g>
        </Stage>
      </CameraRig>
      {f >= 10 && f < hl - 8 && <CalloutLabel at={10} x={60} y={360} tx={470} ty={990} label="VOICE" sub="LIKE GRAVEL. WET GRAVEL." accent />}
      <Sticker x={540} y={300} o={tw(f, [hl - 4, hl + 4], [0, 1])} s={tw(f, [hl - 4, hl + 4], [1.4, 1])} text="BEEN GOOD?" red rot={3} w={560} />
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ================================================================== 19  YOU TELL THE TRUTH */

export const KrTruth: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const brave = f >= hl - 6;
  const drop = ((f - 8) % 40) / 40;
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.1, x: 540, y: 920 }, { f: dur, s: 1.14, x: 540, y: 910 }]} drift={0.3}>
        <Stage>
          <g filter="url(#blur12)">
            <Bedroom fy={1500} moon={0.8} />
          </g>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#000" opacity={0.35} />
          {/* krampus' glowing eyes behind, out of focus */}
          <g opacity={0.6} filter="url(#blur4)">
            <circle cx={880} cy={420} r={18} fill={KR.eye} />
            <circle cx={960} cy={420} r={18} fill={KR.eye} />
          </g>
          {brave && <circle cx={540} cy={900} r={520} fill="url(#halo)" opacity={tw(f, [hl - 6, hl + 10], [0, 0.4])} />}
          <path d="M 140 1600 C 140 1250 300 1170 540 1170 C 780 1170 940 1250 940 1600 Z" fill={WD.parka} />
          <g transform={`translate(540 ${1230 + (f >= 30 && f < 40 ? Math.sin((f - 30) * 0.6) * 10 : 0)}) scale(2.2)`}>
            <KidHead mood={brave ? "neutral" : "tense"} look={0.4} lookY={-0.3} />
          </g>
          {!brave && f > 8 && <Sweat x={720} y={620 + drop * 220} s={1.3} o={1 - drop} />}
          {/* the deep breath */}
          {brave && <circle cx={540} cy={1180} r={20 + tw(f, [hl - 4, hl + 14], [0, 60])} fill="rgba(230,236,250,0.3)" opacity={tw(f, [hl + 4, hl + 20], [1, 0])} filter="url(#blur4)" />}
        </Stage>
      </CameraRig>
      <Grade vignette={0.86} />
    </AbsoluteFill>
  );
};

/* ================================================================== 20  ALL OF IT */

export const KrAll: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const talk = Math.floor(f / 4) % 2 === 0;
  const pop = (at: number) => tw(f, [at - 2, at + 6], [0, 1]);
  const ats = [30, 51, hl];
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.1, x: 540, y: 940 }]} drift={0.6}>
        <Stage>
          <g filter="url(#blur12)">
            <Bedroom fy={1500} moon={0.8} />
          </g>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#000" opacity={0.3} />
          <path d="M 180 1700 C 180 1380 330 1300 540 1300 C 750 1300 900 1380 900 1700 Z" fill={WD.parka} />
          <g transform={`translate(540 1330) scale(1.9) rotate(${Math.sin(f * 0.5) * 2})`}>
            <KidHead mood={talk ? "laugh" : "neutral"} look={0.2} />
          </g>
          {/* speed lines of fast talking */}
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M ${790 + (i % 2) * 20} ${980 + i * 40} l ${60 + ((f + i * 3) % 10) * 4} 0`} stroke="#F2F2F2" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
          ))}
          {/* the confession icons */}
          <g transform={`translate(200 470) scale(${0.36 * pop(ats[0])}) rotate(-6)`}>
            <BrokenWindow x={0} y={0} />
          </g>
          <g transform={`translate(540 430) scale(${0.62 * pop(ats[1])}) rotate(4)`}>
            <ChocoWrapper x={0} y={0} />
          </g>
          <g transform={`translate(880 560) scale(${0.95 * pop(ats[2])})`}>
            <Dog x={0} y={0} judge={0.8} sign />
          </g>
        </Stage>
      </CameraRig>
      <Grade vignette={0.84} />
    </AbsoluteFill>
  );
};

/* ================================================================== 21  IT TAKES TWENTY MINUTES */

export const KrTwenty: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const mins = tw(f, [0, hl + 10], [0, 20]);
  const yawn = kf(f, [0, 20, 40, dur], [0.3, 1, 1, 0.4]);
  return (
    <AbsoluteFill style={{ background: "#05060E" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: dur, s: 1.06, x: 560, y: 940 }]} drift={0.4}>
        <Stage>
          <Bedroom fy={1600} moon={0.8} lamp={0.6} />
          <WallClock x={250} y={560} r={120} minutes={mins * 60} />
          {/* krampus leaning on the door frame, bored */}
          <rect x={560} y={160} width={480} height={1460} fill="#1A0E0A" />
          <rect x={540} y={140} width={30} height={1480} fill="#3A2418" />
          <g transform="translate(800 1880) scale(1.25) rotate(-6 0 -600)">
            <Krampus x={0} y={0} scale={1} eyes={0.35} grin={yawn} tongue={0.15} chainSwing={0.1} lean={-0.3} />
          </g>
          {/* Zzz */}
          {["Z", "z", "Z"].map((t, i) => {
            const ph = ((f + i * 12) % 36) / 36;
            return (
              <text key={i} x={980 + ph * 40} y={420 - ph * 160} fontFamily={FONT} fontWeight={900} fontSize={60 + i * 10} fill="#F2F2F2" opacity={(1 - ph) * tw(f, [10, 20], [0, 1])}>
                {t}
              </text>
            );
          })}
        </Stage>
      </CameraRig>
      <AnimatedCounter label="MINUTES OF CONFESSION" steps={Array.from({ length: 21 }).map((_, i) => ({ f: Math.round((i / 20) * (hl + 10)), v: i }))} x={64} y={820} at={0} />
      <Dark a={0.15} />
      <Grade vignette={0.82} tone="warm" />
    </AbsoluteFill>
  );
};

/* ================================================================== 22  HE SMILES AND OPENS HIS BASKET */

export const KrOpen: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const a = seg(f, 0, 50, 6);
  const b = seg(f, 50, 94, 6);
  const c = seg(f, 94, 9999, 6);
  const nod = Math.sin(f * 0.18) * 3;
  const smile = tw(f, [60, 80], [0, 1]);
  const lid = tw(f, [hl - 6, hl + 14], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#05040A" }}>
      <Shot o={a}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: 50, s: 1.08, x: 540, y: 940 }]} drift={0.3}>
            <Stage>
              <rect x={-600} y={-400} width={2300} height={2800} fill="#140A0A" />
              <g transform={`translate(540 1100) scale(2.0) rotate(${nod})`} filter="url(#rimR)">
                <KrampusHead tongue={0.1} grin={0} eyes={0.6} look={-0.5} />
              </g>
              {/* tiny ear-cup gesture: listening lines */}
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M ${880 + i * 30} ${640 - i * 10} q 30 60 0 120`} stroke="#F2F2F2" strokeWidth={6} fill="none" opacity={0.5 + 0.5 * Math.sin(f * 0.3 + i)} />
              ))}
            </Stage>
          </CameraRig>
        </AbsoluteFill>
      </Shot>
      <Shot o={b}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 50, s: 1.35, x: 540, y: 760 }, { f: 94, s: 1.45, x: 540, y: 740 }]} drift={0.3}>
            <Stage>
              <Bedroom fy={1600} moon={0.6} />
              <rect x={-600} y={-400} width={2300} height={2800} fill="#000" opacity={0.4} />
              <Krampus x={540} y={1900} scale={1.35} eyes={1} grin={smile} tongue={0.3} />
            </Stage>
          </CameraRig>
        </AbsoluteFill>
      </Shot>
      <Shot o={c}>
        <AbsoluteFill>
          <CameraRig keys={[{ f: 94, s: 1.0, x: 540, y: 1000 }, { f: hl, s: 1.1, x: 540, y: 960 }, { f: dur, s: 1.5, x: 540, y: 900 }]} drift={0.3} shakeAt={hl} shakeAmount={8}>
            <Stage>
              <Bedroom fy={1500} moon={0.5} />
              <rect x={-600} y={-400} width={2300} height={2800} fill="#000" opacity={0.45} />
              <WickerBasket x={540} y={1460} scale={1.25} lid={lid} />
              {/* something in the dark of the basket */}
              <circle cx={540} cy={840} r={200} fill="#000" opacity={0.6 * lid} filter="url(#blur30)" />
            </Stage>
          </CameraRig>
        </AbsoluteFill>
      </Shot>
      <Grade vignette={0.88} />
    </AbsoluteFill>
  );
};

/* ================================================================== 23  THANK YOU FOR YOUR HONESTY */

export const KrHonesty: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const glow = 0.8 + 0.2 * flashAt(f, hl, 10);
  return (
    <AbsoluteFill style={{ background: "#05040A" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: hl, s: 1.12, x: 540, y: 900 }, { f: dur, s: 1.25, x: 540, y: 860 }]} drift={0.25} shakeAt={hl} shakeAmount={8}>
        <Stage>
          <rect x={-600} y={-400} width={2300} height={2800} fill="#0E0606" />
          <circle cx={540} cy={820} r={700} fill="#7A1A10" opacity={0.3} filter="url(#blur30)" />
          <g transform="translate(540 1300) scale(3.3)" filter="url(#rimR)">
            <KrampusHead tongue={0.15} grin={0.9} eyes={glow} look={0} />
          </g>
        </Stage>
      </CameraRig>
      <Flash a={0.18 * flashAt(f, hl, 5)} color="#FFB02A" />
      <Grade vignette={0.9} pulse={flashAt(f, hl, 8)} />
    </AbsoluteFill>
  );
};

/* ================================================================== 24  BUT NOBODY SAID IT WOULD SAVE YOU */

export const KrEnd: React.FC<SceneProps> = ({ dur, hl }) => {
  const f = useCurrentFrame();
  const slam = hl + 6;
  const lid = tw(f, [slam - 10, slam], [0, 1], (t) => t * t * t);
  const black = f >= slam ? 1 : 0;
  const eyes = tw(f, [slam + 14, slam + 26], [0, 1]) * tw(f, [dur - 20, dur - 6], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <CameraRig keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: slam, s: 1.08, x: 540, y: 940 }]} drift={0.3} shakeAt={slam} shakeAmount={22}>
        <Stage>
          {/* view from inside the basket, looking up */}
          <rect x={-600} y={-400} width={2300} height={2800} fill="#140C06" />
          {Array.from({ length: 9 }).map((_, i) => (
            <ellipse key={i} cx={540} cy={760} rx={1300 - i * 110} ry={1500 - i * 130} fill="none" stroke={i % 2 ? KR.wickerD : "#4A3014"} strokeWidth={60} opacity={0.9} />
          ))}
          {/* the opening, with krampus peering in */}
          <ellipse cx={540} cy={760} rx={400} ry={460} fill="#2A2A40" />
          <g transform="translate(540 1050) scale(1.55)">
            <KrampusHead tongue={0.4} grin={1} eyes={1} breath={false} />
          </g>
          {/* lid sliding over the opening */}
          <g transform={`translate(${kf(lid, [0, 1], [1300, 540])} 760)`}>
            <ellipse cx={0} cy={0} rx={460} ry={520} fill={KR.wicker} />
            {Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d={`M -440 ${-360 + i * 120} Q 0 ${-330 + i * 120} 440 ${-360 + i * 120}`} stroke={KR.wickerD} strokeWidth={24} fill="none" />
            ))}
          </g>
        </Stage>
      </CameraRig>
      {black > 0 && <AbsoluteFill style={{ background: "#000" }} />}
      {/* two glowing eyes through the wicker gaps */}
      {black > 0 && eyes > 0 && (
        <Overlay>
          <g opacity={eyes}>
            <ellipse cx={470} cy={760} rx={34} ry={10} fill={KR.eye} />
            <ellipse cx={610} cy={760} rx={34} ry={10} fill={KR.eye} />
            <ellipse cx={540} cy={760} rx={200} ry={40} fill={KR.eye} opacity={0.15} />
          </g>
        </Overlay>
      )}
      <Flash a={0.6 * flashAt(f, slam, 3)} color="#DC2626" />
    </AbsoluteFill>
  );
};
