import React from "react";
import { Echowick } from "./Echowick";
import { Mothwife } from "./Mothwife";
import { Usher } from "./Usher";
import { KnockBack } from "./KnockBack";
import { PaleTenant } from "./PaleTenant";
import { GulletTree } from "./GulletTree";
import { StillChild } from "./StillChild";
import { RainDeacon } from "./RainDeacon";
import { SaltChoir } from "./SaltChoir";
import { TallowMan } from "./TallowMan";

/**
 * The selected monster on the wheel, per episode id.
 * mode "rise": t = 0..1 rise behind the wheel after the lock. mode "verdict": t = 0..1 step-out in front ("You are fried.").
 */
export const MonsterFigure: React.FC<{ id: string; mode: "rise" | "verdict"; t: number }> = ({ id, mode, t }) => {
  const rise = mode === "rise";
  switch (id) {
    case "mothwife":
      return rise ? <Mothwife x={540} y={2000 - 300 * t} scale={1.3} spread={0.9} /> : <Mothwife x={540} y={1960 - 40 * t} scale={1.22 + 0.08 * t} spread={1} eyes={1} />;
    case "usher":
      return rise ? (
        <Usher x={540} y={2050 - 300 * t} scale={1.4} eyes={1} puddle={0} />
      ) : (
        <Usher x={540} y={1990 - 30 * t} scale={1.3 + 0.08 * t} eyes={1} beam={1} beamAngle={-30} reach={0.6} puddle={1.4} />
      );
    case "knockback":
      return rise ? <KnockBack x={540} y={2080 - 320 * t} scale={1.25} eyes={1} /> : <KnockBack x={540} y={2010 - 30 * t} scale={1.18 + 0.08 * t} eyes={1} knock={1} reach={0.2} />;
    case "tenant":
      return rise ? <PaleTenant x={540} y={2080 - 320 * t} scale={1.25} eyes={1} /> : <PaleTenant x={540} y={2010 - 30 * t} scale={1.2 + 0.08 * t} eyes={1} reach={0.9} smile={1} />;
    case "gullet":
      return rise ? (
        <GulletTree x={540} y={2250 - 330 * t} scale={0.85} open={0.6} glow={1} eyes={1} />
      ) : (
        <GulletTree x={540} y={1990 - 20 * t} scale={0.9 + 0.05 * t} open={1} glow={1} eyes={1} reach={1} />
      );
    case "stillchild":
      return rise ? (
        <StillChild x={540} y={2120 - 360 * t} scale={1.6} smile={0.6} />
      ) : (
        <StillChild x={540} y={2000 - 20 * t} scale={1.65 + 0.1 * t} eyes="black" smile={1} tilt={-22 * t} pose={0.3} breathe={false} rim="rimRed" />
      );
    case "deacon":
      return rise ? (
        <RainDeacon x={540} y={2150 - 360 * t} scale={1.0} eyes={1} />
      ) : (
        <RainDeacon x={540} y={2020 - 20 * t} scale={1.05 + 0.05 * t} eyes={1} reach={1} smoke={1} umbrella={0.85} />
      );
    case "choir":
      return rise ? <SaltChoir x={540} y={2150 - 360 * t} scale={1.05} mouth={0.8} /> : <SaltChoir x={540} y={2010 - 20 * t} scale={1.1 + 0.06 * t} mouth={1} eyes="hollow" />;
    case "tallow":
      return rise ? (
        <TallowMan x={540} y={2150 - 380 * t} scale={1.0} eyes={1} />
      ) : (
        <TallowMan x={540} y={2010 - 20 * t} scale={1.05 + 0.05 * t} eyes={1} reach={1} lean={0.2} lit={t > 0.5 ? 1 : 0} melt={1} />
      );
    default:
      return rise ? <Echowick x={420} y={1980 - 260 * t} scale={1.35} ember={1} /> : <Echowick x={420} y={1960} scale={1.4} ember={1} />;
  }
};
