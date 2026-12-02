import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig } from "../components/CameraRig";
import { SignalWave } from "../components/SignalWave";
import { InfoPanel } from "../components/InfoPanel";
import { C, FONT, fgA, prog } from "../theme";

export const S08Signal: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const rows = [
    { label: "RADIO · 98.4 FM", die: sec(b.radio), y: 200 },
    { label: "PHONE · 4G LTE", die: sec(b.phone), y: 470 },
    { label: "CCTV · CAM 04 LINK", die: scene.hl, y: 740 },
  ];
  const alive = rows.filter((r) => frame < r.die + 6).length;
  const stage = (
    <CameraRig keys={scene.camera}>
      {rows.map((r, i) => {
        const dead = frame >= r.die + 6;
        const a = prog(frame, i * 4, 12);
        return (
          <g key={r.label} opacity={a}>
            <rect x={70} y={r.y - 150} width={940} height={240} rx={6} fill={fgA(0.025)} stroke={dead ? C.red : fgA(0.18)} strokeWidth={2} />
            <text x={100} y={r.y - 106} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={3} fill={C.fg}>{r.label}</text>
            <circle cx={834} cy={r.y - 116} r={8} fill={dead ? C.red : C.fg} opacity={dead ? 1 : 0.5 + 0.5 * Math.sin(frame / 4)} />
            <text x={980} y={r.y - 106} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={3} fill={dead ? C.red : fgA(0.7)}>{dead ? "SILENT" : "LIVE"}</text>
            <SignalWave x={100} y={r.y + 10} w={880} amp={62} freq={2 + i * 0.8} seed={i * 2.3} dieAt={r.die} />
          </g>
        );
      })}
    </CameraRig>
  );
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="ACTIVE CHANNELS" appear={4} accent={alive === 0}>
          {alive} / 3
        </InfoPanel>
      }
    />
  );
};
