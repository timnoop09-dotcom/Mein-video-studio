import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, bg, fg, moon, red } from "../theme";
import { CameraRig } from "../components/CameraRig";
import { Defs, Fog, Grade } from "../components/Atmosphere";
import { MonsterIcon } from "../components/MonsterIcons";
import { CalloutLabel } from "../components/CalloutLabel";
import { Echowick } from "../components/characters/Echowick";
import { kf, tw } from "../lib/anim";
import { wheelAngle, wheelVelocity } from "../lib/wheel";
import { Script, useEpisode } from "../lib/episode";
import { Mothwife } from "../components/characters/Mothwife";
import { Usher } from "../components/characters/Usher";

/** per-segment hues for colourful episodes */
const HUES = ["#22D3EE", "#F59E0B", "#A855F7", "#10B981", "#EC4899", "#84CC16", "#F97316", "#3B82F6", "#E879F9", "#14B8A6"];
import { SceneProps } from "./types";

const CX = 540;
const CY = 1210;
const R = 420;
const pt = (deg: number, r: number) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];

const Wheel: React.FC<{ script: Script; angle: number; lock: number; winner: number; ghost?: number; lite?: boolean }> = ({ script, angle, lock, winner, ghost = 1, lite }) => (
  <g transform={`translate(${CX} ${CY}) rotate(${angle})`} opacity={ghost}>
    {script.monsters.map((m, i) => {
      const a0 = i * 36 - 18;
      const a1 = i * 36 + 18;
      const [x0, y0] = pt(a0, R);
      const [x1, y1] = pt(a1, R);
      const isW = i === winner;
      const fill = isW && lock > 0 ? red(0.25 + 0.65 * lock) : script.wheel.colorful ? `${HUES[i]}${i % 2 ? "4D" : "33"}` : i % 2 ? moon(0.16) : fg(0.045);
      return (
        <g key={m.code}>
          <path d={`M0 0 L ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1} Z`} fill={fill} stroke={fg(0.55)} strokeWidth={3} />
          {!lite && <g transform={`rotate(${i * 36}) translate(0 ${-R * 0.58}) scale(${isW ? 1 + lock * 0.15 : 1})`}>
            <MonsterIcon kind={m.icon} color={isW && lock > 0.5 ? C.fg : fg(0.92)} hole={isW && lock > 0.5 ? C.red : C.bg} />
          </g>}
          {!lite && <g transform={`rotate(${i * 36}) translate(0 ${-R * 0.875})`}>
            <text textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={m.name.length > 11 ? 21 : 24} letterSpacing={1.5} fill={C.fg}>
              {m.name}
            </text>
          </g>}
          {!lite && <g transform={`rotate(${i * 36}) translate(0 ${-R * 0.3})`}>
            <text textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={700} fontSize={19} letterSpacing={2} fill={isW && lock > 0.5 ? C.fg : fg(0.6)}>
              {m.code}
            </text>
          </g>}
        </g>
      );
    })}
  </g>
);

export const WheelScene: React.FC<SceneProps> = ({ dur, abs, sub }) => {
  const f = useCurrentFrame();
  const { script, timing, id } = useEpisode();
  const winM = script.monsters[timing.wheel.winnerIndex];
  const F = f + abs;
  const w = timing.wheel;
  const angle = wheelAngle(F, timing);
  const v = wheelVelocity(F, timing);
  const lockL = w.lockFrame - abs; // local
  const lock = tw(f, [lockL - 2, lockL + 6], [0, 1]);
  const appear = tw(f, [0, 16], [0, 1]);
  // pointer flick: distance (in degrees) since last segment boundary passed
  const since = (((angle + 18) % 36) + 36) % 36;
  const flick = v > 8 ? -10 - Math.random() * 0 : -26 * Math.exp(-since / 5);
  const spinS = w.spinStart - abs;
  const endS = w.spinEnd - abs;
  const flash = f >= lockL ? tw(f, [lockL, lockL + 14], [1, 0]) : 0;
  const beat = (n: number) => Math.exp(-Math.max(0, ((f - n) % 25)) / 6) * (f >= n ? 1 : 0);
  const heart = f > timing.scenes[1].start - abs && f < lockL ? beat(timing.scenes[1].start - abs + 9) : 0;
  const riseL = lockL + 10;
  // optional verdict line after the lock (e.g. "You are fried."): punch-in, red flash, embers
  const last = sub && sub.length > 0 ? sub[sub.length - 1] : undefined;
  const vL = last && last.start > lockL ? last.hl : -1;
  const vHit = vL > 0 && f >= vL ? Math.exp(-(f - vL) / 7) : 0;
  const vOn = vL > 0 ? tw(f, [vL - 2, vL + 4], [0, 1]) : 0;
  const vShake = vHit * 16;
  const camKeys =
    vL > 0
      ? [
          { f: 0, s: 0.78, x: 540, y: 1180 },
          { f: spinS + 10, s: 0.95, x: 540, y: 1200 },
          { f: endS - 40, s: 1.05, x: 540, y: 1160 },
          { f: lockL, s: 1.08, x: 540, y: 1100 },
          { f: lockL + 26, s: 1.75, x: 540, y: 1000 },
          { f: vL - 4, s: 1.85, x: 540, y: 990 },
          { f: vL + 5, s: 1.3, x: 540, y: 1060 },
          { f: dur, s: 1.42, x: 540, y: 1020 },
        ]
      : [
          { f: 0, s: 0.78, x: 540, y: 1180 },
          { f: spinS + 10, s: 0.95, x: 540, y: 1200 },
          { f: endS - 40, s: 1.05, x: 540, y: 1160 },
          { f: lockL, s: 1.08, x: 540, y: 1100 },
          { f: lockL + 26, s: 1.75, x: 540, y: 1000 },
          { f: dur, s: 1.9, x: 540, y: 980 },
        ];
  const EMBER = [C.red, C.amber, C.magenta, C.dawn];

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 2.7) * vShake}px, ${Math.cos(f * 3.1) * vShake}px)` }}>
      <CameraRig keys={camKeys} shakeAt={lockL} shakeAmount={14}>
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
          <Defs />
          {/* the selected monster rises behind the wheel after lock */}
          <g opacity={tw(f, [riseL, riseL + 20], [0, 0.9]) * (1 - vOn)}>
            {id === "mothwife" ? (
              <Mothwife x={540} y={2000 - tw(f, [riseL, riseL + 40], [0, 300])} scale={1.3} spread={0.9} />
            ) : id === "usher" ? (
              <Usher x={540} y={2050 - tw(f, [riseL, riseL + 40], [0, 300])} scale={1.4} eyes={1} puddle={0} />
            ) : (
              <Echowick x={540 - 160 * 0.75} y={1980 - tw(f, [riseL, riseL + 40], [0, 260])} scale={1.35} ember={1} />
            )}
          </g>
          <circle cx={CX} cy={CY} r={R + 160} fill="url(#haloCold)" opacity={0.6 * appear} />
          <circle cx={CX} cy={CY} r={R + 60} fill="url(#haloRed)" opacity={0.35 * appear * (0.6 + 0.4 * lock)} />
          <g opacity={appear * (1 - 0.8 * vOn)} transform={`translate(${CX} ${CY}) scale(${0.85 + 0.15 * appear}) translate(${-CX} ${-CY})`}>
            <circle cx={CX} cy={CY} r={R + 26} fill={C.bg} stroke={fg(0.7)} strokeWidth={5} />
            {/* rim studs */}
            {Array.from({ length: 10 }).map((_, i) => {
              const [x, y] = pt(i * 36 - 18 + angle, R + 13);
              return <circle key={i} cx={CX + x} cy={CY + y} r={6} fill={fg(0.85)} />;
            })}
            {v > 6 && <Wheel script={script} angle={angle - v * 0.5} lock={0} winner={-1} ghost={0.5} lite />}
            <Wheel script={script} angle={angle} lock={lock} winner={w.winnerIndex} ghost={v > 6 ? 0.85 : 1} />
            <circle cx={CX} cy={CY} r={58} fill={C.bg} stroke={fg(0.8)} strokeWidth={5} />
            <circle cx={CX} cy={CY} r={16} fill={lock > 0.5 ? C.red : fg(0.8)} />
            {/* pointer */}
            <g transform={`translate(${CX} ${CY - R - 30}) rotate(${flick})`}>
              <path d="M -30 -44 L 30 -44 L 0 26 Z" fill={C.red} stroke={C.fg} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={0} cy={-44} r={10} fill={C.fg} />
            </g>
          </g>
          {/* verdict: the monster steps out in front of the dimmed wheel */}
          {vOn > 0 && (
            <g opacity={vOn}>
              <ellipse cx={540} cy={1250} rx={620} ry={760} fill="url(#haloRed)" opacity={0.7} />
              {id === "mothwife" ? (
                <Mothwife x={540} y={1960 - 40 * vOn} scale={1.22 + 0.08 * vOn} spread={1} eyes={1} />
              ) : id === "usher" ? (
                <Usher x={540} y={1990 - 30 * vOn} scale={1.3 + 0.08 * vOn} eyes={1} beam={1} beamAngle={-30} reach={0.6} puddle={1.4} />
              ) : (
                <Echowick x={540 - 160 * 0.75} y={1960} scale={1.4} ember={1} />
              )}
            </g>
          )}
          {/* lock flash ring */}
          {f >= lockL && (
            <circle cx={CX} cy={CY - R * 0.58} r={80 + (1 - flash) * 260} fill="none" stroke={C.red} strokeWidth={10 * flash} opacity={flash} />
          )}
        </svg>
        <Fog density={kf(f, [0, 30, lockL], [1.4, 0.7, 0.5])} y={1500} height={900} seed={3} />
      </CameraRig>
      </AbsoluteFill>
      {vL > 0 && f >= vL - 2 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {/* heat glow from below + rising embers */}
          <ellipse cx={540} cy={2000} rx={900} ry={520} fill="url(#haloRed)" opacity={0.85 * vOn} />
          {Array.from({ length: 46 }).map((_, i) => {
            const age = f - vL + (i % 9) * 3;
            if (age < 0) return null;
            const sp = 9 + (i % 7) * 2.2;
            const x0 = 60 + ((i * 197) % 960);
            const y = 2000 - age * sp;
            const x = x0 + Math.sin(age * 0.18 + i) * 26;
            const life = Math.max(0, 1 - age / 70);
            return <circle key={i} cx={x} cy={y} r={3 + (i % 4) * 1.6} fill={EMBER[i % EMBER.length]} opacity={life * vOn} />;
          })}
        </svg>
      )}
      {/* screen-space info layer */}
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1600, fontFamily: FONT, opacity: tw(f, [4, 16], [0, 1]) * (1 - tw(f, [lockL, lockL + 8], [0, 1])) }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 4, color: fg(0.7) }}>CONTAINMENT LOG · 10 ENTITIES</div>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 4, color: C.red, marginTop: 6 }}>
          ● SELECTING… {String(Math.floor((F * 7) % 10)).padStart(2, "0")}
        </div>
      </div>
      {f >= lockL && vOn < 1 && (
        <AbsoluteFill style={{ opacity: 1 - vOn }}>
          <CalloutLabel at={lockL + 22} x={250} y={1560} tx={540} ty={1010} label={`${winM.code} · THE ${winM.name}`} sub="STATUS: ESCAPED TONIGHT" accent />
        </AbsoluteFill>
      )}
      {vHit > 0 && <AbsoluteFill style={{ background: red(0.38 * vHit) }} />}
      <Grade vignette={kf(f, [0, lockL - 30, lockL], [0.7, 0.92, 0.75])} pulse={heart * 0.8 + flash * 0.6 + vHit * 0.8} />
    </AbsoluteFill>
  );
};
