// One font, three colors. Everything else is these three at different opacities.
export const BG = '#080B11'; // dark background (cool night)
export const INK = '#EFE8DA'; // light main text (warm paper / lamp light)
export const ACCENT = '#E5392D'; // signal red: key words, money, life

export const FONT = "Inter, 'Inter Display', sans-serif";
export const W = 1080;
export const H = 1920;
export const FPS = 30;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');
export const ink = (a: number) => `rgba(${rgb(INK)},${a})`;
export const acc = (a: number) => `rgba(${rgb(ACCENT)},${a})`;
export const bg = (a: number) => `rgba(${rgb(BG)},${a})`;
// near-black silhouettes: background color, slightly deeper
export const SIL = '#030407';
