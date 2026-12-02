export const FPS = 30;
export const VO_OFFSET = 10; // frames into each clip before narration starts
export const END_CARD = 90;

/** Typography rule: ONE font, THREE colours. */
export const FONT = 'Anton, Impact, sans-serif';
export const T = {cream: '#fff1d6', yellow: '#ffd23f', red: '#ff4d4d'};
export const OUTLINE = '#140a10';

/** Illustration palette (shapes only, never text). */
export const C = {
  ink: '#1c1020', plum: '#3b1f3f', dusk: '#5a2d4f', sun: '#ffcf6b', orange: '#f58a4b', pink: '#e9677a',
  cream: T.cream, tan: '#c9a26a', tanDark: '#9c7746', skin: '#5b3a29', skinLight: '#7a4f37',
  denim: '#2d3a5e', hair: '#120b0b', yellow: T.yellow, red: T.red,
};

export const textStroke = (w: number): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${OUTLINE}`, paintOrder: 'stroke fill',
});

/** Retro title look built only from the three text colours. */
export const retro = (size: number): React.CSSProperties => ({
  fontFamily: FONT, fontSize: size, color: T.cream, lineHeight: 0.95, textAlign: 'center',
  textShadow: `5px 5px 0 ${T.yellow}, 10px 10px 0 ${T.red}, 14px 14px 0 ${OUTLINE}`,
});
