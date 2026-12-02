import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { Scene, sec } from "../scenes";
import { Shell } from "./Shell";
import { CameraRig, useCam } from "../components/CameraRig";
import { MapPin } from "../components/MapPin";
import { Person } from "../components/art/Person";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { C, FONT, STAGE, fgA, prog, easeInOut, bgA } from "../theme";

const DepthLabel: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const { s } = useCam();
  const k = 1 / s;
  const frame = useCurrentFrame();
  return (
    <g opacity={prog(frame, start, 12)}>
      <rect x={950 - 190 * k} y={y - 34 * k} width={170 * k} height={64 * k} rx={4 * k} fill={bgA(0.9)} stroke={fgA(0.4)} strokeWidth={1.5 * k} />
      <text x={950 - 105 * k} y={y + 12 * k} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40 * k} fill={C.fg} style={{ fontVariantNumeric: "tabular-nums" }}>
        <AnimatedCounter from={0} to={-38} start={start} dur={sec(1.6)} suffix=" m" />
      </text>
    </g>
  );
};

export const S02Clock: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;
  const secs = 12 + Math.floor(frame / 30);
  const colon = frame % 30 < 18 ? 1 : 0.25;
  const shrink = prog(frame, sec(b.section), 22, easeInOut);
  const sectionIn = prog(frame, sec(b.section) + 6, 18);
  const depth = prog(frame, sec(b.depth), sec(1.6), easeInOut);
  const tick = interpolate(frame % 30, [0, 6], [1.04, 1], { extrapolateRight: "clamp" });

  const stage = (
    <>
      <CameraRig keys={scene.camera}>
        <g opacity={sectionIn}>
          {/* skyline silhouettes */}
          {[[40, 120], [150, 70], [230, 150], [380, 95], [640, 130], [760, 60], [850, 170], [980, 100]].map(([x, h], i) => (
            <rect key={i} x={x} y={200 - h} width={i % 2 ? 90 : 120} height={h} fill={fgA(0.1)} />
          ))}
          <line x1={-200} x2={1300} y1={200} y2={200} stroke={fgA(0.7)} strokeWidth={3} />
          <text x={640} y={238} fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={5} fill={fgA(0.5)}>STREET LEVEL</text>
          {/* ground hatch */}
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={i} x1={-200 + i * 50} y1={215} x2={-200 + i * 50 - 60} y2={275} stroke={fgA(0.06)} strokeWidth={2} />
          ))}
          {/* shaft + escalator */}
          <path d="M470 200 L470 880 M610 200 L610 880" stroke={fgA(0.55)} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, sec(b.section) + 10, 30)} />
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={i} x1={485} x2={595} y1={240 + i * 64} y2={280 + i * 64} stroke={fgA(0.18)} strokeWidth={2} opacity={prog(frame, sec(b.section) + 16 + i * 2, 8)} />
          ))}
          {/* platform level */}
          <rect x={240} y={880} width={600} height={50} fill={fgA(0.12)} stroke={fgA(0.6)} strokeWidth={3} />
          {[200, 880].map((x) => (
            <circle key={x} cx={x} cy={880} r={82} fill="none" stroke={fgA(0.45)} strokeWidth={3} />
          ))}
          <text x={540} y={970} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} letterSpacing={5} fill={fgA(0.5)}>DEEP LEVEL · LAST TRAIN 02:58</text>
          {/* depth line */}
          <g opacity={prog(frame, sec(b.depth), 8)}>
            <line x1={950} x2={950} y1={200} y2={200 + 705 * depth} stroke={C.red} strokeWidth={3} />
            <line x1={930} x2={970} y1={200} y2={200} stroke={C.red} strokeWidth={3} />
            {depth > 0.98 && <line x1={930} x2={970} y1={905} y2={905} stroke={C.red} strokeWidth={3} />}
          </g>
          {/* commuters: one riding down, a crowd waiting below */}
          <Person x={520 + Math.min(1, frame / 200) * 30} y={420 + Math.min(1, frame / 200) * 120} size={90} pose="phone" tone={0.35} />
          {[[280, "phone"], [340, "stand"], [395, "phone"], [660, "coffee"], [720, "phone"], [790, "stand"]].map(([px, pose], i) => (
            <Person key={i} x={px as number} y={880} size={92} pose={pose as "phone"} hair={i % 2 ? "long" : "short"} facing={i % 3 ? 1 : -1} tone={0.32} appear={sec(b.section) + 14 + i * 3} />
          ))}
          <DepthLabel y={560} start={sec(b.depth) + 6} />
          <MapPin x={540} y={880} label="PLATFORM B" appear={sec(b.pin)} />
        </g>
      </CameraRig>
      {/* digital clock: big & centred, then docks top-left */}
      <div
        style={{
          position: "absolute",
          left: interpolate(shrink, [0, 1], [STAGE.width / 2, 70]),
          top: interpolate(shrink, [0, 1], [430, 100]),
          transform: `translate(${interpolate(shrink, [0, 1], [-50, 0])}%, -50%) scale(${interpolate(shrink, [0, 1], [1, 0.42]) * (shrink < 1 ? tick : 1)})`,
          transformOrigin: "left center",
          fontFamily: FONT, fontWeight: 800, color: C.fg, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums",
          background: bgA(0.85 * shrink), padding: `${20 * shrink}px ${40 * shrink}px`, border: `${4 * shrink}px solid ${fgA(0.35 * shrink)}`, borderRadius: 14,
          opacity: prog(frame, 0, 10),
        }}
      >
        <span style={{ fontSize: 200, letterSpacing: "-0.03em" }}>
          02<span style={{ opacity: colon }}>:</span>47
        </span>
        <span style={{ fontSize: 80, color: fgA(0.55), marginLeft: 10 }}>:{String(secs).padStart(2, "0")}</span>
        <span style={{ fontSize: 58, color: fgA(0.55), marginLeft: 22 }}>AM</span>
      </div>
    </>
  );
  return <Shell scene={scene} stage={stage} />;
};
