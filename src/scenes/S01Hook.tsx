import React from "react";
import { useCurrentFrame, random } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { Figure } from "../components/Figure";
import { InfoPanel } from "../components/InfoPanel";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { C, FONT, fgA, prog } from "../theme";

const CX = 540, CY = 560, R = 430;
const BLIPS = Array.from({ length: 12 }).map((_, i) => {
  const a = random(`a${i}`) * 360, r = 90 + random(`r${i}`) * (R - 130);
  return { a, x: CX + Math.cos((a * Math.PI) / 180) * r, y: CY + Math.sin((a * Math.PI) / 180) * r };
});

export const S01Hook: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const sweep = (frame * 4) % 360;
  const stage = (
    <CameraRig keys={scene.camera}>
      {[1, 2, 3, 4].map((i) => (
        <circle key={i} cx={CX} cy={CY} r={(R * i) / 4} fill="none" stroke={fgA(i === 4 ? 0.5 : 0.2)} strokeWidth={i === 4 ? 3 : 2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, sec(b.rings) + i * 4, 22)} />
      ))}
      <g stroke={fgA(0.12)} strokeWidth={2} opacity={prog(frame, 10, 15)}>
        <line x1={CX - R} x2={CX + R} y1={CY} y2={CY} />
        <line x1={CX} x2={CX} y1={CY - R} y2={CY + R} />
      </g>
      {[0, 90, 180, 270].map((d, i) => (
        <text key={d} x={CX + Math.cos((d * Math.PI) / 180) * (R + 34)} y={CY + Math.sin((d * Math.PI) / 180) * (R + 34) + 8} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={3} fill={fgA(0.4)} opacity={prog(frame, 16, 12)}>
          {["E", "S", "W", "N"][i]}
        </text>
      ))}
      {/* sweep */}
      <g transform={`rotate(${sweep} ${CX} ${CY})`} opacity={prog(frame, 8, 12)}>
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M${CX} ${CY} L${CX + R} ${CY} A${R} ${R} 0 0 0 ${CX + Math.cos((-(i + 1) * 3 * Math.PI) / 180) * R} ${CY + Math.sin((-(i + 1) * 3 * Math.PI) / 180) * R} Z`} fill={fgA(0.05 * (1 - i / 14))} />
        ))}
        <line x1={CX} y1={CY} x2={CX + R} y2={CY} stroke={fgA(0.8)} strokeWidth={3} />
      </g>
      {BLIPS.map((bl, i) => {
        const d = (sweep - bl.a + 360) % 360;
        const glow = Math.exp(-d / 110);
        return <Figure key={i} x={bl.x} y={bl.y + 18} scale={0.75} variant={i % 2 ? "woman" : "man"} flip={i % 3 === 0} appear={sec(b.blips) + i * 3} vanish={scene.hl + i * 2} opacity={0.45 + 0.55 * glow} />;
      })}
      <circle cx={CX} cy={CY} r={6} fill={C.fg} />
    </CameraRig>
  );
  const after = frame >= scene.hl + 12;
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="SIGNALS DETECTED" appear={sec(b.counter)} accent={after}>
          <AnimatedCounter from={12} to={0} start={scene.hl} dur={22} pad={2} />
        </InfoPanel>
      }
    />
  );
};
