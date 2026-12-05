// One font, three UI colors: dark night background, light text, warm fridge-light accent.
export const BG = '#0A0F1E'; // dark night blue
export const INK = '#F7F3EA'; // light main text
export const ACCENT = '#FFC23D'; // warm fridge-light / pizza gold: key words + highlights

export const FONT = "Inter, 'Inter Display', 'Noto Color Emoji', sans-serif";
export const W = 1080;
export const H = 1920;
export const FPS = 30;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');
export const ink = (a: number) => `rgba(${rgb(INK)},${a})`;
export const acc = (a: number) => `rgba(${rgb(ACCENT)},${a})`;
export const bg = (a: number) => `rgba(${rgb(BG)},${a})`;
