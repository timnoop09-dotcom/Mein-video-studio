import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene, SCENES } from "../scenes";
import { Headline } from "../components/Headline";
import { TimelineHeader } from "../components/TimelineHeader";
import { useCam } from "../components/CameraRig";
import { C, FONT, STAGE, bgA, fgA, prog } from "../theme";

/** Shared layout: header, headline (top), stage (camera world), HUD (screen-space infographics). */
export const Shell: React.FC<{ scene: Scene; stage: React.ReactNode; hud?: React.ReactNode }> = ({ scene, stage, hud }) => {
  const frame = useCurrentFrame();
  const fadeIn = prog(frame, 0, 9);
  const fadeOut = 1 - prog(frame, scene.dur - 5, 5);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", top: STAGE.top, left: 0, width: STAGE.width, height: STAGE.height, overflow: "hidden", opacity: fadeIn * fadeOut }}>
        {stage}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: `linear-gradient(${C.bg}, ${bgA(0)})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 240, background: `linear-gradient(${bgA(0)}, ${C.bg})` }} />
      </div>
      <div style={{ opacity: fadeIn * fadeOut }}>{hud}</div>
      <Headline text={scene.text} highlight={scene.highlight} hlFrame={scene.hl} dur={scene.dur} />
      <TimelineHeader label={scene.location} index={scene.index} total={SCENES.length} />
    </AbsoluteFill>
  );
};

/** "YOU" tag above a head (y = top of head), constant on-screen size. */
export const YouLabel: React.FC<{ x: number; y: number; appear?: number; dx?: number }> = ({ x, y, appear = 0, dx = -30 }) => {
  const frame = useCurrentFrame();
  const { s } = useCam();
  const k = 1 / s;
  const p = prog(frame, appear, 12);
  return (
    <text x={x + dx * k} y={y - 16 * k} opacity={p} fontFamily={FONT} fontWeight={800} fontSize={26 * k} letterSpacing={3 * k} fill={C.fg} stroke={C.bg} strokeWidth={6 * k} paintOrder="stroke">
      YOU
    </text>
  );
};

/** Darkens everything except a circle around (x,y): 2D depth / focus. */
export const FocusDim: React.FC<{ id: string; x: number; y: number; r: number; amount: number }> = ({ id, x, y, r, amount }) => (
  <g opacity={amount}>
    <defs>
      <radialGradient id={id} cx={x} cy={y} r={r * 3} gradientUnits="userSpaceOnUse">
        <stop offset="0.3" stopColor={C.bg} stopOpacity={0} />
        <stop offset="1" stopColor={C.bg} stopOpacity={0.85} />
      </radialGradient>
    </defs>
    <rect x={-4000} y={-4000} width={9000} height={9000} fill={`url(#${id})`} />
  </g>
);

export const hudText: React.CSSProperties = { fontFamily: FONT, fontWeight: 600, letterSpacing: "0.18em", color: fgA(0.6) };
