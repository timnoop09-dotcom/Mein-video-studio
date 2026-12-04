import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ACCENT, FONT, INK, amber, shade} from '../theme';

// Large sentence at the top; words appear in sync with the narration, key word in the accent colour.
export const TimelineHeader: React.FC<{text: string; accent: string; chip?: string; d: number; speech: number}> = ({text, accent, chip, speech}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  const acc = accent.split(' ');
  const total = text.length;
  let chars = 0;
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 640, background: `linear-gradient(${shade(0.92)} 55%, ${shade(0)})`, pointerEvents: 'none'}}>
      {chip && (
        <div style={{position: 'absolute', top: 150, left: 80, fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: ACCENT,
          border: `2px solid ${amber(0.6)}`, borderRadius: 8, padding: '8px 18px', opacity: interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'})}}>
          {chip}
        </div>
      )}
      <div style={{position: 'absolute', top: 228, left: 80, right: 80, fontFamily: FONT, fontWeight: 800, fontSize: 80, lineHeight: 1.12, letterSpacing: -1.5, color: INK}}>
        {words.map((w, i) => {
          const at = (chars / total) * speech * 0.92; chars += w.length + 1;
          const isAcc = acc.some((a) => w.replace(/[.,?—…!]/g, '').toLowerCase() === a.toLowerCase() || w.includes(a));
          const sp = spring({frame: f - at, fps, config: {damping: 16, stiffness: 140}});
          return (
            <span key={i} style={{display: 'inline-block', marginRight: 22, opacity: sp, transform: `translateY(${(1 - sp) * 26}px)`,
              color: isAcc ? ACCENT : INK, textShadow: isAcc ? `0 0 28px ${amber(0.45)}` : '0 4px 18px rgba(0,0,0,0.6)'}}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
