import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { tone } from "../components/art/tone";
import { Bench, CoffeeCup, DrapedCoat, Handbag, Lamp } from "../components/art/Props";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { C, FONT, fgA, prog, lerp, easeInOut, bgA, PAL } from "../theme";

const ROWS = ["NO FOOTSTEPS", "NO DOORS", "NO SCREAMS"];

export const S06Newspaper: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const fallStart = sec(b.fall), land = sec(b.land);
  const p = prog(frame, fallStart, land - fallStart, easeInOut);
  const t = (frame - fallStart) / 30;
  const still = 1 - p;
  const px = 540 + Math.sin(t * 2.1) * 120 * still;
  const py = lerp(380, 960, p);
  const rot = Math.sin(t * 2.6) * 28 * still + 8 * p;
  const sq = 1 - 0.45 * Math.abs(Math.sin(t * 2.6)) * still; // fake flutter via horizontal squash
  const ripple = prog(frame, land, 30);
  const stage = (
    <CameraRig keys={scene.camera}>
      {/* wall, floor, bench with what was left on it */}
      <rect x={-600} y={-400} width={2300} height={1100} fill={PAL.teal} />
      <rect x={-600} y={300} width={2300} height={40} fill={PAL.maroon} />
      <g stroke={PAL.tealDark} strokeWidth={4}>
        {Array.from({ length: 30 }).map((_, i) => <line key={`v${i}`} x1={-600 + i * 80} x2={-600 + i * 80} y1={-400} y2={700} />)}
        {Array.from({ length: 14 }).map((_, i) => <line key={`h${i}`} x1={-600} x2={1700} y1={-400 + i * 80} y2={-400 + i * 80} />)}
      </g>
      <rect x={-600} y={700} width={2300} height={800} fill={PAL.floor} />
      {[760, 840, 940, 1060].map((y) => <line key={y} x1={-600} x2={1700} y1={y} y2={y} stroke={PAL.floorDark} strokeWidth={3} />)}
      <Lamp x={540} y={-120} w={360} on={1} drop={1150} />
      <Bench x={140} y={980} w={800} seat={230} t={0.2} />
      <DrapedCoat x={330} y={750} s={2.6} />
      <CoffeeCup x={810} y={750} s={2.6} steam />
      <Handbag x={880} y={1000} s={2.4} />
      {/* landing shadow */}
      <ellipse cx={px} cy={1015} rx={180 * (0.4 + 0.6 * p)} ry={36 * (0.4 + 0.6 * p)} fill={fgA(0.05 + 0.07 * p)} opacity={frame >= fallStart ? 1 : 0} />
      {ripple > 0 && ripple < 1 && <ellipse cx={px} cy={1015} rx={180 + ripple * 260} ry={36 + ripple * 56} fill="none" stroke={fgA(0.5 * (1 - ripple))} strokeWidth={3} />}
      {/* newspaper silhouette */}
      <g transform={`translate(${px} ${py}) rotate(${rot}) scale(${sq * 1.7} 1.7)`} opacity={prog(frame, fallStart - 6, 10)}>
        <rect x={-95} y={-65} width={190} height={130} fill={PAL.cream} stroke="#8A8172" strokeWidth={2} rx={2} />
        <rect x={-80} y={-52} width={160} height={18} fill="#2A2520" />
        {[0, 1, 2].map((c) => [0, 1, 2, 3, 4].map((r) => <rect key={`${c}${r}`} x={-80 + c * 56} y={-24 + r * 16} width={46} height={6} fill="#8A8172" />))}
        <line x1={0} x2={0} y1={-65} y2={65} stroke="#B8AE9C" strokeWidth={2} />
      </g>
    </CameraRig>
  );
  const hud = (
    <>
      <div style={{ position: "absolute", top: 676, left: 50, right: 50, fontFamily: FONT, background: bgA(0.8), borderRadius: 8, padding: "4px 20px" }}>
        {ROWS.map((r, i) => {
          const at = sec([b.a, b.b, b.c][i]);
          const a = prog(frame, at, 12);
          const x = prog(frame, at + 6, 10);
          return (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 26, height: 92, opacity: a, transform: `translateX(${(1 - a) * -30}px)` }}>
              <svg width={46} height={46} viewBox="0 0 46 46">
                <rect x={1.5} y={1.5} width={43} height={43} rx={4} fill={bgA(0.8)} stroke={fgA(0.4)} strokeWidth={2} />
                <path d="M12 12 L34 34" stroke={C.red} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - x} />
                <path d="M34 12 L12 34" stroke={C.red} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, at + 10, 10)} />
              </svg>
              <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "0.02em", color: C.fg, minWidth: 380 }}>{r}</div>
              <div style={{ flex: 1, height: 3, background: fgA(0.25), transformOrigin: "left", transform: `scaleX(${x})` }} />
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.16em", color: fgA(0.5), opacity: x }}>0 dB</div>
            </div>
          );
        })}
      </div>
      <InfoPanel label="AMBIENT SOUND" appear={sec(b.a)} accent={frame > sec(b.c) + 12}>
        <AnimatedCounter from={34} to={0} start={sec(b.a)} dur={sec(b.c) - sec(b.a) + 12} suffix=" dB" />
      </InfoPanel>
    </>
  );
  return <Shell scene={scene} stage={stage} hud={hud} />;
};
