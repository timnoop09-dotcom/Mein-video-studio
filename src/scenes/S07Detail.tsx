import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell, FocusDim } from "./Shell";
import { CameraRig, useCam } from "../components/CameraRig";
import { CalloutLabel } from "../components/CalloutLabel";
import { TunnelMouth, TUNNEL_CLOCK } from "../components/art/TunnelMouth";
import { Person } from "../components/art/Person";
import { C, FONT, bgA, fgA, prog } from "../theme";

const FocusBrackets: React.FC<{ appear: number }> = ({ appear }) => {
  const frame = useCurrentFrame();
  const { s } = useCam();
  const p = prog(frame, appear, 14);
  if (p <= 0) return null;
  const k = 1 / s;
  const { x, y, w: cw, h: ch } = TUNNEL_CLOCK;
  const w = cw / 2 + 18 + (1 - p) * 50, h = ch / 2 + 16 + (1 - p) * 40, l = 18 * k;
  return (
    <g opacity={p} stroke={C.red} strokeWidth={4 * k} fill="none" style={{ filter: "drop-shadow(0 0 6px rgba(220,38,38,0.8))" }}>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => (
        <path key={i} d={`M${x + sx * w} ${y + sy * h - sy * l} L${x + sx * w} ${y + sy * h} L${x + sx * w - sx * l} ${y + sy * h}`} />
      ))}
    </g>
  );
};

export const S07Detail: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const alert = prog(frame, scene.hl, 8);
  const tl = prog(frame, sec(b.timeline), 14);
  const jitter = frame > sec(b.timeline) + 14 ? Math.sin(frame * 1.7) * 3 : 0;
  const c = TUNNEL_CLOCK;
  const stage = (
    <CameraRig keys={scene.camera}>
      <TunnelMouth clockAlert={alert} />
      <Person x={150} y={1080} size={420} pose="stand" tone={0.42} />
      <FocusDim id="fd7" x={c.x} y={c.y} r={110} amount={prog(frame, sec(b.zoom), 30) * 0.75} />
      <CalloutLabel x={c.x + c.w / 2} y={c.y} dx={60} dy={-130} label="TUNNEL CLOCK" sub="ABOVE TRACK 1" appear={10} vanish={sec(b.zoom) + 10} />
      <FocusBrackets appear={scene.hl} />
      <CalloutLabel x={c.x} y={c.y + c.h / 2 + 4} dx={40} dy={150} label="FROZEN" sub="LAST TICK · 02:47:00" appear={scene.hl + 6} accent />
    </CameraRig>
  );
  const hud = (
    <div style={{ position: "absolute", top: 1630, left: 70, right: 70, opacity: tl, transform: `translateY(${(1 - tl) * 16}px)`, fontFamily: FONT, background: bgA(0.88), padding: "16px 24px 20px", borderRadius: 4, borderLeft: `6px solid ${C.red}` }}>
      <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.2em", color: fgA(0.6) }}>TIME SINCE THE BLINK</div>
      <div style={{ position: "relative", height: 64, marginTop: 12 }}>
        <div style={{ position: "absolute", top: 16, left: 0, right: 0, height: 4, background: fgA(0.2) }} />
        <div style={{ position: "absolute", top: 16, left: 0, width: `calc(50% + ${jitter}px)`, height: 4, background: C.red }} />
        {["02:46", "02:47", "02:48"].map((t, i) => (
          <div key={t} style={{ position: "absolute", left: `${i * 50}%`, top: 8, transform: `translateX(${i === 0 ? 0 : i === 2 ? -100 : -50}%)`, display: "flex", flexDirection: "column", alignItems: i === 0 ? "flex-start" : i === 2 ? "flex-end" : "center" }}>
            <div style={{ width: 3, height: 20, background: fgA(0.5) }} />
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6, color: i === 1 ? C.red : fgA(0.6), fontVariantNumeric: "tabular-nums" }}>{t}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: `calc(50% + ${jitter}px)`, top: 6, width: 24, height: 24, borderRadius: 12, background: C.red, transform: "translateX(-50%)", boxShadow: `0 0 14px ${C.red}` }} />
      </div>
    </div>
  );
  return <Shell scene={scene} stage={stage} hud={hud} />;
};
