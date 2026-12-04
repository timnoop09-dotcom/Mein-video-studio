import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {FONT, ACCENT, amber} from '../theme';

export const AnimatedCounter: React.FC<{to: number; from?: number; at: number; dur: number; prefix?: string; suffix?: string; size?: number; style?: React.CSSProperties}> = ({to, from = 0, at, dur, prefix = '€', suffix = '', size = 120, style}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at, at + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color: ACCENT, letterSpacing: -3, fontVariantNumeric: 'tabular-nums',
      textShadow: `0 0 40px ${amber(0.5)}`, ...style}}>
      {prefix}{Math.round(v).toLocaleString('en-US')}{suffix}
    </div>
  );
};
