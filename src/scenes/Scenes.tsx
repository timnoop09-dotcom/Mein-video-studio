import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, N, amber, bg, cool, fg } from "../theme";
import { easeIn, easeInOut, flicker, kf, tw } from "../lib/anim";
import { SceneTiming, TIMING, wordAt } from "../lib/timing";
import { CameraRig } from "../components/CameraRig";
import { CalloutLabel } from "../components/CalloutLabel";
import { TimelineHeader } from "../components/TimelineHeader";
import { GlassMirror, PocketWatch } from "../components/Objects";
import { Face, Hand } from "../components/People";
import { City, Platform, Room, StoneRelief } from "../components/Sets";
import { Rain, rnd } from "../components/Atmosphere";

type P = { s: SceneTiming };
const sceneById = (id: string) => TIMING.scenes.find((x) => x.id === id)!;

/* 1 ─ "Choose how far back you go — a day, ten years, your childhood."
   Glide along the table edge onto the pocket watch; its hands spin backward while the timeline marker
   searches, then jumps to -1 DAY, -10 YRS and -25 YRS exactly on the spoken words. */
export const S1Table: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const d = s.duration;
  const hl = s.highlightFrame;
  const spin = kf(f, [0, 8, d], [0, 0, 1], easeIn);
  const day = wordAt(s, "day");
  const ten = wordAt(s, "ten");
  const kid = wordAt(s, "childhood");
  const search = 0.18 + 0.12 * Math.sin(f * 0.12);
  const pick = kf(f, [day - 6, day, ten - 4, ten + 2, kid - 4, kid + 4], [search, 0.04, 0.04, 0.4, 0.4, 1]);
  const progress = f < day - 6 ? search : pick;
  const label = f < day - 2 ? "HOW FAR?" : f < ten - 1 ? "−1 DAY" : f < kid - 1 ? "−10 YRS" : "−25 YRS";
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.08, x: 700, y: 1290 }, { f: 55, s: 1.22, x: 520, y: 1360 }, { f: d, s: 1.52, x: 360, y: 1420 }]} drift={0.7}
        shakeAt={0} shakeAmount={10}>
        <Room>
          <PocketWatch cx={330} cy={1470} r={125} minuteAngle={60 - spin * 360 * 4} glow={0.5 + 0.4 * tw(f, [hl - 4, hl + 6], [0, 1])} />
          <GlassMirror cx={780} cy={1395} w={250} h={330} />
          <CalloutLabel x={330} y={1470} lx={560} ly={1700} text="PAST" at={hl} ring={165} size={32} />
        </Room>
      </CameraRig>
      <TimelineHeader dir="past" label={label} at={10} progress={progress} />
      {/* impact flash on the opening bass hit */}
      <AbsoluteFill style={{ background: fg(0.22), opacity: tw(f, [0, 7], [1, 0]) }} />
    </AbsoluteFill>
  );
};

/* 2 ─ "Or how far ahead — next year, or fifty years from now."
   Whip-pan onto the glowing glass; the year inside ticks to 2027 on "next year", then races to 2076 on "fifty". */
export const S2Mirror: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const d = s.duration;
  const nx = wordAt(s, "next");
  const ch = wordAt(s, "fifty");
  const yrs = wordAt(s, "years");
  const year = kf(f, [nx, nx + 8, ch - 2, yrs + 6], [2026, 2027, 2027, 2076]);
  const flash = tw(f, [yrs + 6, yrs + 14], [1, 0]) * (f >= yrs + 6 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.22, x: 180, y: 1230 }, { f: 11, s: 1.04, x: 540, y: 1220 }, { f: d, s: 1.16, x: 540, y: 1200 }]} drift={0.8}
        shakeAt={yrs + 6} shakeAmount={9}>
        <svg width={1080} height={1920} style={{ overflow: "visible" }}>
          <defs>
            <radialGradient id="bok">
              <stop offset="0%" stopColor={C.amber} stopOpacity={0.4} />
              <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-600} y={-400} width={2280} height={3000} fill={N.n0} />
          {[[120, 900, 90], [980, 760, 120], [60, 1500, 70], [1000, 1600, 100]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="url(#bok)" />
          ))}
          <path d="M -600 1720 L 1680 1720 L 1680 2600 L -600 2600 Z" fill={N.n1} />
          <line x1={-600} y1={1720} x2={1680} y2={1720} stroke={amber(0.3)} strokeWidth={3} />
          <GlassMirror cx={540} cy={1240} w={660} h={880} intensity={1.15}>
            {/* reflected future skyline */}
            {Array.from({ length: 12 }, (_, i) => {
              const h = 120 + rnd(i, 2) * 280;
              const x = 210 + i * 56;
              return (
                <g key={i} opacity={0.85}>
                  <rect x={x} y={1680 - h} width={50} height={h} fill={N.n3} />
                  {Array.from({ length: Math.floor(h / 30) }, (_, j) =>
                    rnd(i * 10 + j, 4) > 0.55 ? <rect key={j} x={x + 8 + (j % 2) * 20} y={1690 - h + j * 30} width={12} height={8} fill={j % 3 ? cool(0.8) : amber(0.7)} /> : null,
                  )}
                </g>
              );
            })}
            <Rain x={200} y={800} w={680} h={880} count={40} speed={20} len={90} color={cool(0.3)} slant={0.02} seed={3} />
            <text x={540} y={1170} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={190} fill={C.fg}
              style={{ filter: `drop-shadow(0 0 26px ${cool(0.8)})` }} letterSpacing={4}>
              {Math.round(year)}
            </text>
            <text x={540} y={1250} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill={N.n7} letterSpacing={10}
              opacity={tw(f, [10, 20], [0, 1])}>
              {Math.round(year) === 2026 ? "NOW" : Math.round(year) === 2027 ? "+1 YEAR" : `+${Math.round(year) - 2026} YEARS`}
            </text>
            <rect x={210} y={800} width={660} height={880} fill={fg(flash * 0.35)} />
          </GlassMirror>
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};

/* 3 ─ "Go back, and you can fix the one moment that cost you everything —"
   Face lit amber/blue; eyes drift left to the past; the camera dives into the memory: a rainy platform,
   rain running upward (rewind). A ring marks "the moment"; the other person turns and walks away. */
export const S3Memory: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const d = s.duration;
  const mo = wordAt(s, "moment");
  const gaze = kf(f, [0, 8, 22], [0.2, 0.2, -1]);
  const dive = tw(f, [30, 50], [0, 1], easeInOut);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* memory (grows from a ghost on the left into the full frame) */}
      <AbsoluteFill style={{ opacity: 0.35 + 0.65 * dive }}>
        <CameraRig keys={[{ f: 0, s: 0.62, x: 980, y: 1200 }, { f: 32, s: 0.7, x: 900, y: 1220 }, { f: 52, s: 1.06, x: 540, y: 1260 }, { f: d, s: 1.16, x: 560, y: 1280 }]}
          drift={0.6}>
          <Platform t={f} rainDir={-1} walkFrom={wordAt(s, "that")} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <CalloutLabel x={490} y={1400} lx={590} ly={1830} text="THE MOMENT" at={mo} ring={250} size={34} />
          </svg>
        </CameraRig>
        <AbsoluteFill style={{ background: amber(0.1 * dive), mixBlendMode: "screen" }} />
      </AbsoluteFill>
      {/* the face, pulling past camera as we dive into the memory */}
      <AbsoluteFill style={{ opacity: 1 - tw(f, [32, 46], [0, 1]) }}>
        <CameraRig keys={[{ f: 0, s: 1.05, x: 600, y: 1150 }, { f: 30, s: 1.14, x: 560, y: 1150 }, { f: 48, s: 2.3, x: 430, y: 1120 }]} drift={0.6}>
          <svg width={1080} height={1920} style={{ overflow: "visible" }}>
            <Face gaze={gaze} warm={0.7} coolAmt={0.4} tension={0.7} blinkAt={[4]} />
          </svg>
        </CameraRig>
      </AbsoluteFill>
      <TimelineHeader dir="past" label="THE PAST" at={44} />
    </AbsoluteFill>
  );
};

/* crack pattern radiating from an impact point (screen space) */
const CRACKS = (() => {
  const cx = 560;
  const cy = 1260;
  const rays: string[] = [];
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * Math.PI * 2 + rnd(i, 2) * 0.4;
    let x = cx;
    let y = cy;
    let d = `M ${cx} ${cy}`;
    const L = 500 + rnd(i, 3) * 900;
    for (let k = 0; k < 9; k++) {
      a += (rnd(i * 20 + k, 5) - 0.5) * 0.5;
      x += Math.cos(a) * (L / 9);
      y += Math.sin(a) * (L / 9);
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    rays.push(d);
  }
  const rings: string[] = [];
  for (const r of [90, 200, 330]) {
    for (let i = 0; i < 11; i++) {
      if (rnd(i + r, 7) < 0.4) continue;
      const a0 = (i / 11) * Math.PI * 2 + 0.2;
      const a1 = a0 + 0.45;
      const rr = r * (0.9 + rnd(i, r) * 0.25);
      rings.push(`M ${cx + Math.cos(a0) * rr} ${cy + Math.sin(a0) * rr} L ${cx + Math.cos(a1) * rr * 1.05} ${cy + Math.sin(a1) * rr * 1.05}`);
    }
  }
  return { rays, rings, cx, cy };
})();

/* 4 ─ "but you can never come back."   The memory freezes; on "never" the way back shatters like glass. */
export const S4Crack: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const at = s.highlightFrame - 2;
  const t0 = sceneById("s3_goback").duration;
  const draw = tw(f, [at - 1, at + 9], [0, 1]);
  const dim = tw(f, [0, 10], [0, 0.3]) + tw(f, [at, at + 14], [0, 0.25]);
  const shake = f >= at ? Math.exp(-(f - at) / 6) : 0;
  const sx = Math.sin(f * 2.9) * 16 * shake;
  const sy = Math.cos(f * 3.4) * 12 * shake;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <CameraRig keys={[{ f: 0, s: 1.16, x: 560, y: 1280 }, { f: s.duration, s: 1.3, x: 540, y: 1300 }]} drift={0.4}>
          <Platform t={t0} freezeAt={t0} walkFrom={wordAt(sceneById("s3_goback"), "that")} rainDir={-1} dim={dim} />
        </CameraRig>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* split shards: thin dark gaps along the main rays */}
          {CRACKS.rays.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke={bg(0.9)} strokeWidth={9} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinejoin="round" />
              <path d={d} fill="none" stroke={fg(0.85)} strokeWidth={2.5} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinejoin="round"
                transform="translate(3 2)" />
            </g>
          ))}
          {CRACKS.rings.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={fg(0.7)} strokeWidth={2.5} opacity={tw(f, [at + 4 + (i % 5), at + 10 + (i % 5)], [0, 1])} />
          ))}
          {f >= at && (
            <>
              <circle cx={CRACKS.cx} cy={CRACKS.cy} r={26 * draw} fill={fg(0.9)} opacity={tw(f, [at, at + 12], [1, 0.4])} />
              <circle cx={CRACKS.cx} cy={CRACKS.cy} r={60 + 400 * tw(f, [at, at + 12], [0, 1])} fill="none" stroke={C.amber} strokeWidth={6}
                opacity={tw(f, [at, at + 12], [0.9, 0])} />
            </>
          )}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: fg(0.3), opacity: tw(f, [at, at + 5], [1, 0]) * (f >= at ? 1 : 0) }} />
    </AbsoluteFill>
  );
};

/* 5 ─ "Go ahead, and you'll see who stays, who leaves — and you have to live there."
   Night city of the future through rain-streaked glass; labels land on the words. */
export const S5Future: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const d = s.duration;
  const st = wordAt(s, "stays");
  const lv = wordAt(s, "leaves");
  const sd = wordAt(s, "live");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.3, x: 420, y: 1200 }, { f: lv - 10, s: 1.16, x: 520, y: 1300 }, { f: d, s: 1.22, x: 640, y: 1330 }]} drift={0.7}>
        <City t={f} leaveFrom={lv - 4} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <CalloutLabel x={250} y={1260} lx={330} ly={1085} text="STAYS" at={st} size={34} />
          <CalloutLabel x={620} y={1250} lx={700} ly={1105} text="LEAVES" at={lv} size={34} out={lv + 40} />
          <CalloutLabel x={880} y={1440} lx={760} ly={1250} text="YOU, FOREVER" at={sd} size={34} color={C.fg} />
        </svg>
      </CameraRig>
      <TimelineHeader dir="future" label="+50 YEARS" at={4} out={st - 12} color={N.n6} />
    </AbsoluteFill>
  );
};

/* 6 ─ "Wherever you land, you stay — set in stone, no matter how much it hurts."
   The future petrifies, slams in as a carved relief on "stone"; then the face, looking right, one tear. */
export const S6Stone: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const d = s.duration;
  const stone = wordAt(s, "stone");
  const no = wordAt(s, "no");
  const hurts = wordAt(s, "hurts");
  const t5 = sceneById("s5_ahead");
  const slamAt = stone - 3;
  const phase = f < slamAt ? 0 : f < no - 2 ? 1 : 2;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {phase === 0 && (
        <CameraRig keys={[{ f: 0, s: 1.22, x: 640, y: 1330 }, { f: slamAt, s: 1.32, x: 600, y: 1300 }]} drift={0.4}>
          <City t={t5.duration} leaveFrom={wordAt(t5, "leaves") - 4} petrify={tw(f, [4, slamAt], [0, 1], easeIn)} />
        </CameraRig>
      )}
      {phase === 1 && (
        <CameraRig keys={[{ f: slamAt, s: 1.3, x: 540, y: 1150 }, { f: slamAt + 5, s: 0.98, x: 540, y: 1130 }, { f: no, s: 1.04, x: 540, y: 1140 }]}
          drift={0.3} shakeAt={slamAt + 4} shakeAmount={26}>
          <StoneRelief glow={tw(f, [slamAt + 4, slamAt + 20], [0.8, 0])} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {Array.from({ length: 40 }, (_, i) => {
              const t = f - slamAt - 4;
              if (t < 0) return null;
              const x = 100 + rnd(i, 1) * 880;
              const y = 640 + t * t * (0.25 + rnd(i, 2) * 0.5) + rnd(i, 3) * 40;
              return <rect key={i} x={x} y={y} width={3 + rnd(i, 4) * 5} height={3 + rnd(i, 5) * 5} fill={fg(0.4)} />;
            })}
          </svg>
        </CameraRig>
      )}
      {phase === 2 && (
        <CameraRig keys={[{ f: no - 2, s: 1.45, x: 560, y: 1170 }, { f: d, s: 1.62, x: 590, y: 1180 }]} drift={0.5}>
          <svg width={1080} height={1920} style={{ overflow: "visible" }}>
            <rect x={-600} y={-400} width={2280} height={3000} fill={N.n0} />
            <ellipse cx={900} cy={1100} rx={500} ry={700} fill={cool(0.12)} />
            <Face gaze={0.85} warm={0.25} coolAmt={0.75} tension={0.9} tear={tw(f, [hurts - 18, hurts + 22], [0, 1])} blinkAt={[hurts - 22]} />
          </svg>
        </CameraRig>
      )}
      {f >= slamAt && f < slamAt + 4 && <AbsoluteFill style={{ background: fg(0.35) }} />}
    </AbsoluteFill>
  );
};

/* 7 ─ "So how far would you go — into the past, or the future?"
   Music is gone. Two trembling hands hover over the watch and the glass; the lamp flickers. */
export const S7Hands: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const d = s.duration;
  const past = wordAt(s, "past");
  const fut = wordAt(s, "future");
  const fl = flicker(f * 0.9, 4) * (f > 26 && f < 31 ? 0.55 : 1);
  const tremble = 0.8 + tw(f, [0, d], [0, 1.4]);
  const end = tw(f, [d - 26, d], [0, 0.65]);
  const pulseL = f > fut + 10 ? 0.5 + 0.5 * Math.sin((f - fut) * 0.16) : 0.5;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraRig keys={[{ f: 0, s: 1.02, x: 540, y: 1330 }, { f: d, s: 1.14, x: 550, y: 1400 }]} drift={1.8}>
        <svg width={1080} height={1920} style={{ overflow: "visible" }}>
          <defs>
            <radialGradient id="h7lamp" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={C.amber} stopOpacity={0.4} />
              <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-600} y={-400} width={2280} height={3000} fill={N.n1} />
          <ellipse cx={560} cy={1350} rx={760} ry={420} fill="url(#h7lamp)" opacity={fl} />
          <path d="M -600 1150 L 1680 1150 L 1680 2600 L -600 2600 Z" fill={N.n0} />
          <line x1={-600} y1={1150} x2={1680} y2={1150} stroke={amber(0.3 * fl)} strokeWidth={3} />
          <ellipse cx={540} cy={1420} rx={640} ry={260} fill="url(#h7lamp)" opacity={fl * 0.8} />
          <PocketWatch cx={300} cy={1330} r={150} squash={0.8} minuteAngle={-60 + Math.sin(f * 0.05) * 2} glow={0.4 + 0.5 * (1 - pulseL)} chain />
          <GlassMirror cx={800} cy={1245} w={290} h={390} pulse={pulseL} intensity={1.1} />
          {/* hand shadows on the table */}
          <ellipse cx={350} cy={1500} rx={170} ry={40} fill={bg(0.55)} />
          <ellipse cx={770} cy={1490} rx={170} ry={40} fill={bg(0.55)} />
          <Hand x={330} y={1640} s={1.18} tremble={tremble} light={amber(0.75 * fl)} seed={1} curl={tw(f, [past, past + 20], [0, 0.4])} />
          <Hand x={780} y={1630} s={1.18} mirror tremble={tremble} light={cool(0.75)} seed={7} curl={tw(f, [fut, fut + 20], [0, 0.4])} />
          <CalloutLabel x={300} y={1190} lx={330} ly={1060} text="PAST" at={past} size={36} />
          <CalloutLabel x={800} y={1050} lx={770} ly={1010} text="FUTURE" at={fut} size={36} color={N.n6} />
        </svg>
      </CameraRig>
      <AbsoluteFill style={{ background: bg(end) }} />
    </AbsoluteFill>
  );
};

export const SCENES: Record<string, React.FC<P>> = {
  table: S1Table,
  mirror: S2Mirror,
  memory: S3Memory,
  crack: S4Crack,
  future: S5Future,
  stone: S6Stone,
  hands: S7Hands,
};
