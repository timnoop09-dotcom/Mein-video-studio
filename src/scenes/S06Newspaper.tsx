import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { C, FONT, fgA, prog, lerp, easeInOut, bgA } from "../theme";

const ROWS = ["NO FOOTSTEPS", "NO DOORS", "NO SCREAMS"];

export const S06Newspaper: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const fallStart = sec(b.fall), land = sec(b.land);
  const p = prog(frame, fallStart, land - fallStart, easeInOut);
  const t = (frame - fallStart) / 30;
  const still = 1 - p;
  const px = 540 + Math.sin(t * 2.1) * 120 * still;
  const py = lerp(440, 880, p);
  const rot = Math.sin(t * 2.6) * 28 * still + 8 * p;
  const sq = 1 - 0.45 * Math.abs(Math.sin(t * 2.6)) * still; // fake flutter via horizontal squash
  const ripple = prog(frame, land, 30);
  const stage = (
    <CameraRig keys={scene.camera}>
      {/* floor tiles */}
      <g stroke={fgA(0.06)} strokeWidth={2}>
        {Array.from({ length: 20 }).map((_, i) => <line key={`v${i}`} x1={-360 + i * 100} x2={-360 + i * 100} y1={-200} y2={1600} />)}
        {Array.from({ length: 19 }).map((_, i) => <line key={`h${i}`} x1={-400} x2={1500} y1={-200 + i * 100} y2={-200 + i * 100} />)}
      </g>
      {/* landing shadow */}
      <ellipse cx={px} cy={925} rx={180 * (0.4 + 0.6 * p)} ry={36 * (0.4 + 0.6 * p)} fill={fgA(0.05 + 0.07 * p)} opacity={frame >= fallStart ? 1 : 0} />
      {ripple > 0 && ripple < 1 && <ellipse cx={px} cy={925} rx={180 + ripple * 260} ry={36 + ripple * 56} fill="none" stroke={fgA(0.5 * (1 - ripple))} strokeWidth={3} />}
      {/* newspaper silhouette */}
      <g transform={`translate(${px} ${py}) rotate(${rot}) scale(${sq * 1.7} 1.7)`} opacity={prog(frame, fallStart - 6, 10)}>
        <rect x={-95} y={-65} width={190} height={130} fill={C.bg} stroke={C.fg} strokeWidth={3} rx={2} />
        <rect x={-80} y={-52} width={160} height={18} fill={fgA(0.85)} />
        {[0, 1, 2].map((c) => [0, 1, 2, 3, 4].map((r) => <rect key={`${c}${r}`} x={-80 + c * 56} y={-24 + r * 16} width={46} height={6} fill={fgA(0.35)} />))}
        <line x1={0} x2={0} y1={-65} y2={65} stroke={fgA(0.4)} strokeWidth={2} />
      </g>
    </CameraRig>
  );
  const hud = (
    <>
      <div style={{ position: "absolute", top: 690, left: 70, right: 70, fontFamily: FONT }}>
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
