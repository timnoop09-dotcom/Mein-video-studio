import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene, sec, YOU } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig, useCam } from "../components/CameraRig";
import { FloorPlan } from "../components/FloorPlan";
import { Figure } from "../components/Figure";
import { InfoPanel } from "../components/InfoPanel";
import { C, FONT, bgA, fgA, prog } from "../theme";

const LINES = [
  "M180 0 Q180 -250 -450 -250",
  "M900 0 Q900 -250 1530 -250",
  "M180 1160 Q180 1480 -450 1480",
  "M900 1160 Q900 1480 1530 1480",
];
const STATIONS = [
  { x: -450, y: -250, n: "NORTH YARD" },
  { x: 1530, y: -250, n: "CENTRAL" },
  { x: -450, y: 1480, n: "OLD MARKET" },
  { x: 1530, y: 1480, n: "RIVERSIDE" },
];

const Network: React.FC<{ appear: number }> = ({ appear }) => {
  const frame = useCurrentFrame();
  const { s } = useCam();
  const k = 1 / s;
  const p = prog(frame, appear - 10, 30);
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      {LINES.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={fgA(0.45)} strokeWidth={3 * k} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      ))}
      {STATIONS.map((st, i) => {
        const a = prog(frame, appear + 8 + i * 4, 12);
        return (
          <g key={st.n} opacity={a}>
            <circle cx={st.x} cy={st.y} r={14 * k} fill={C.bg} stroke={C.fg} strokeWidth={3 * k} />
            <text x={st.x} y={st.y + 48 * k} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26 * k} letterSpacing={2 * k} fill={C.fg}>{st.n}</text>
            <text x={st.x} y={st.y + 76 * k} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20 * k} letterSpacing={2 * k} fill={fgA(0.55)}>0 SIGNALS</text>
          </g>
        );
      })}
    </g>
  );
};

const YouBeacon: React.FC = () => {
  const frame = useCurrentFrame();
  const { s } = useCam();
  const k = 1 / s;
  const beat = (frame % 26) / 26;
  return (
    <g>
      {[0, 0.5].map((o) => {
        const u = (beat + o) % 1;
        return <circle key={o} cx={YOU.x} cy={YOU.y - 40} r={(30 + u * 110) * k} fill="none" stroke={C.red} strokeWidth={3 * k} opacity={(1 - u) * 0.9} />;
      })}
    </g>
  );
};

const YouTag: React.FC = () => {
  const { s } = useCam();
  const k = 1 / s;
  const ty = YOU.y - 84 - 12 * k;
  return (
    <g>
      <rect x={YOU.x + 18 * k} y={ty - 30 * k} width={86 * k} height={40 * k} rx={4 * k} fill={bgA(0.85)} />
      <text x={YOU.x + 28 * k} y={ty} fontFamily={FONT} fontWeight={800} fontSize={26 * k} letterSpacing={3 * k} fill={C.fg}>YOU</text>
    </g>
  );
};

export const S09Alone: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const stage = (
    <CameraRig keys={scene.camera}>
      <Network appear={sec(b.network)} />
      <FloorPlan lights={0.5} dim={1 - 0.4 * prog(frame, sec(b.network), 20)} />
      <YouBeacon />
      <Figure x={YOU.x} y={YOU.y} variant="you" />
      <YouTag />
    </CameraRig>
  );
  return (
    <Shell
      scene={scene}
      stage={stage}
      hud={
        <InfoPanel label="PEOPLE DETECTED · LINE 9" appear={sec(b.station)} accent>
          01
        </InfoPanel>
      }
    />
  );
};
