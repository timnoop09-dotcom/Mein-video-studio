/** Props every scene receives. Frames are local to the scene (group) start. */
export type SceneProps = {
  dur: number; // scene length in frames (from timing.json)
  hl: number; // frame (local) where the key word is spoken
  abs: number; // absolute start frame of this scene/group
  sub?: { start: number; dur: number; hl: number }[]; // for grouped scenes (wheel)
};
