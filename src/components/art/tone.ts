// Opaque blends of the two base colours (equivalent to Cold White at alpha `a` over the background).
// Keeps the 3-colour rule while letting silhouettes overlap without alpha artefacts.
const BG = [9, 10, 15], FG = [248, 250, 252];
export const tone = (a: number) => {
  const t = Math.max(0, Math.min(1, a));
  const c = BG.map((b, i) => Math.round(b + (FG[i] - b) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
