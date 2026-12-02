import React from "react";
import { SceneProps } from "./types";
import { WheelScene } from "./WheelScene";
import * as S from "./StoryScenes";
import * as T from "./TwistScenes";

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
};
