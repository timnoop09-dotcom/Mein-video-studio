import type { Timing } from "./episode";

/** MUST mirror wheel_angle() in tts/mix_audio.py (tick sounds are derived from it). */
export const wheelAngle = (f: number, timing: Timing): number => {
  const w = timing.wheel;
  const total = w.turns * 360 + ((360 - w.winnerIndex * 36) % 360);
  if (f <= w.spinStart) return 0;
  const p = Math.min(1, (f - w.spinStart) / (w.spinEnd - w.spinStart));
  let a = total * (1 - Math.pow(1 - p, 2.6));
  if (f > w.spinEnd) {
    const dt = (f - w.spinEnd) / timing.fps;
    a += -3.0 * Math.exp(-dt * 4.5) * Math.sin(dt * 13);
  }
  return a;
};

export const wheelVelocity = (f: number, timing: Timing) => Math.abs(wheelAngle(f + 0.5, timing) - wheelAngle(f - 0.5, timing));
