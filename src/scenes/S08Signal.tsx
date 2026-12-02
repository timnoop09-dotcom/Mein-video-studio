import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { SignalWave } from "../components/SignalWave";
import { InfoPanel } from "../components/InfoPanel";
import { PhoneHand } from "../components/art/PhoneHand";
import { C, FONT, fgA, prog } from "../theme";

/** Your phone in your hand: the bars die one by one; radio, phone and CCTV flatline together. */
export const S08Signal: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const rows = [
    { label: "RADIO · 98.4 FM", die: sec(b.radio), y: 700 },
    { label: "PHONE · 4G LTE", die: sec(b.phone), y: 805 },
    { label: "CCTV · CAM 04 LINK", die: scene.hl, y: 910 },
  ];
  const alive = rows.filter((r) => frame < r.die + 6).length;
  const bars = frame < sec(b.radio) ? 4 : frame < sec(b.phone) ? 2 : frame < scene.hl ? 1 : 0;
  const stage = (
    <CameraRig keys={scene.camera}>
      <PhoneHand x={540} y={290} s={0.72} bars={bars} dead={prog(frame, scene.hl, 4)} />
      {rows.map((r, i) => {
        const dead = frame >= r.die + 6;
        return (
          <g key={r.label} opacity={prog(frame, i * 4, 12) * (1 - prog(frame, sec(3.4), 16))}>
            <text x={90} y={r.y - 22} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={3} fill={fgA(0.85)}>{r.label}</text>
            <text x={990} y={r.y - 22} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={3} fill={dead ? C.red : fgA(0.6)}>{dead ? "SILENT" : "LIVE"}</text>
            <SignalWave x={90} y={r.y + 26} w={900} amp={30} freq={2 + i * 0.8} seed={i * 2.3} dieAt={r.die} color={["#FFC870", "#8FD0FF", "#3DDC84"][i]} />
          </g>
        );
      })}
    </CameraRig>
  );
  return (
    <Shell scene={scene} stage={stage} hud={<InfoPanel label="ACTIVE CHANNELS" appear={4} accent={alive === 0}>{alive} / 3</InfoPanel>} />
  );
};
