import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ACCENT, BG, FONT} from '../theme';

// Drop-in location pin with label, used to mark people on the tracks.
export const MapPin: React.FC<{x: number; y: number; label: string; at?: number; scale?: number}> = ({x, y, label, at = 0, scale = 1}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 11}});
  const bob = Math.sin((f - at) / 9) * 4;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob - (1 - s) * 60, opacity: interpolate(s, [0, 0.3], [0, 1]), transform: `translate(-50%,-100%) scale(${scale})`, transformOrigin: '50% 100%', textAlign: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: BG, background: ACCENT, borderRadius: 8, padding: '6px 14px', whiteSpace: 'nowrap'}}>{label}</div>
      <svg width={40} height={30} style={{display: 'block', margin: '0 auto'}}><path d="M4 0 L36 0 L20 26 Z" fill={ACCENT} /></svg>
    </div>
  );
};
