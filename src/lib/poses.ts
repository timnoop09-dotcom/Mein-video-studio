/** Procedural body animation helpers for BlockyAvatar. */
export const walkCycle = (t: number, freq = 1.6, amp = 24) => {
  const p = Math.sin(t * freq * Math.PI * 2);
  return {
    legL: p * amp,
    legR: -p * amp,
    armL: 4 - p * amp * 0.8,
    armR: 4 + p * amp * 0.8,
    bob: -Math.abs(Math.cos(t * freq * Math.PI * 2)) * 6,
  };
};

/** Idle breathing: small vertical bob + head motion. */
export const breathe = (t: number, rate = 0.35) => {
  const p = Math.sin(t * rate * Math.PI * 2);
  return {bob: p * 1.6, headTilt: p * 1.2};
};
