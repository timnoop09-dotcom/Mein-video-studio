import React from "react";
import { SceneProps } from "./types";
import { WheelScene } from "./WheelScene";
import * as S from "./StoryScenes";
import * as T from "./TwistScenes";
import * as M from "./MothwifeScenes";

/** visual key (script.json) → component */
export const SCENES: Record<string, React.FC<SceneProps>> = {
  wheel: WheelScene,
  dock: S.DockScene,
  path: S.PathScene,
  ferryman: S.FerrymanScene,
  rule1: S.Rule1Scene,
  rule2: S.Rule2Scene,
  fog: S.FogScene,
  lanterns: S.LanternsScene,
  chime: S.ChimeScene,
  footsteps: S.FootstepsScene,
  stalker: S.StalkerScene,
  voice: S.VoiceScene,
  silence: S.SilenceScene,
  cabin: T.CabinScene,
  run: T.RunScene,
  fire: T.FireScene,
  whisper: T.WhisperScene,
  shadow: T.ShadowScene,
  twist: T.TwistScene,
  home: T.HomeScene,
  // episode 2 · The Mothwife
  mw_road: M.RoadScene,
  mw_motel: M.MotelScene,
  mw_clerk: M.ClerkScene,
  mw_rule1: M.Rule1MwScene,
  mw_rule2: M.Rule2MwScene,
  mw_dark: M.DarkScene,
  mw_neon: M.NeonScene,
  mw_moths: M.MothsScene,
  mw_brush: M.BrushScene,
  mw_wings: M.WingsScene,
  mw_knock: M.KnockScene,
  mw_voice: M.VoiceMwScene,
  mw_still: M.StillScene,
  mw_dawn: M.DawnScene,
  mw_lamp: M.LampScene,
  mw_dust: M.DustScene,
  mw_above: M.AboveScene,
  mw_twist: M.TwistMwScene,
  mw_real: M.RealScene,
};
