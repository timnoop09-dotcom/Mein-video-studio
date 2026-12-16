import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  bg: '#0B1021',
  bgGradient: '#162040',
  text: '#FFFFFF',
  cyan: '#38BDF8',
  gold: '#FBBF24',
  coral: '#FB7185',
  green: '#34D399',
};

const TextBlock: React.FC<{
  text: string;
  highlightWord?: string;
  highlightColor?: string;
  startFrame: number;
  duration: number;
  fontSize?: number;
}> = ({
  text,
  highlightWord,
  highlightColor = COLORS.cyan,
  startFrame,
  duration,
  fontSize = 48,
}) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;

  if (!isVisible) return null;

  const progress = (frame - startFrame) / duration;
  const opacity = spring({ fps: 30, frame: frame - startFrame, config: { damping: 0.8 } });
  const scale = interpolate(progress, [0, 0.1, 1], [0.85, 1.05, 1]);

  const parts = text.split(new RegExp(`(${highlightWord})`, 'gi'));

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: opacity * 0.95,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 'bold',
          color: COLORS.text,
          textAlign: 'center',
          maxWidth: '90%',
          lineHeight: 1.3,
          textShadow: '0 2px 10px rgba(0,0,0,0.6)',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {parts.map((part, i) =>
          part.toLowerCase() === highlightWord?.toLowerCase() ? (
            <span key={i} style={{ color: highlightColor, fontWeight: 900 }}>
              {part}
            </span>
          ) : (
            part
          )
        )}
      </div>
    </AbsoluteFill>
  );
};

const AnimatedShape: React.FC<{
  startFrame: number;
  duration: number;
  type: 'circle' | 'wave' | 'meteor';
}> = ({ startFrame, duration, type }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;

  if (!isActive) return null;

  const progress = (frame - startFrame) / duration;

  if (type === 'circle') {
    const scale = interpolate(progress, [0, 0.5, 1], [0, 1.2, 0.8]);
    const opacity = interpolate(progress, [0, 0.5, 1], [0.8, 1, 0.3]);

    return (
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${COLORS.cyan}80, ${COLORS.gold}40)`,
            filter: 'blur(20px)',
            transform: `scale(${scale})`,
            opacity,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (type === 'wave') {
    const offsetX = interpolate(progress, [0, 1], [-200, 1280]);
    const opacity = interpolate(progress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

    return (
      <AbsoluteFill
        style={{
          overflow: 'hidden',
        }}
      >
        <svg
          width="1080"
          height="1920"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            opacity,
          }}
        >
          <path
            d={`M ${offsetX} 1000 Q ${offsetX + 100} 950, ${offsetX + 200} 1000 T ${offsetX + 400} 1000`}
            stroke={COLORS.coral}
            strokeWidth="3"
            fill="none"
            opacity="0.6"
          />
        </svg>
      </AbsoluteFill>
    );
  }

  if (type === 'meteor') {
    const x = interpolate(progress, [0, 1], [1200, -100]);
    const y = interpolate(progress, [0, 1], [-100, 1000]);
    const rotation = progress * 360;

    return (
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: COLORS.gold,
            boxShadow: `0 0 30px ${COLORS.coral}`,
            transform: `rotate(${rotation}deg)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  return null;
};

const Background: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.bg} 0%, ${COLORS.bgGradient} 100%)`,
      }}
    >
      {/* Subtle particle glow */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle at 30% 50%, rgba(56, 189, 248, 0.1) 0%, transparent 50%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const videoConfig = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <Background />

      {/* BLOCK 1: HOOK (0–112 frames / 3.7s) */}
      <Sequence from={0} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="circle" />
        <TextBlock
          text="What if Earth stopped spinning?"
          highlightWord="stopped"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={56}
        />
      </Sequence>

      {/* BLOCK 2: LEAD – Raise stakes (112–224 frames / 3.7s) */}
      <Sequence from={112} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="wave" />
        <TextBlock
          text="In just 6 hours, civilization collapses."
          highlightWord="collapses"
          highlightColor={COLORS.gold}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
      </Sequence>

      {/* BLOCK 3: BODY 1 – First concrete fact (224–336 frames / 3.7s) */}
      <Sequence from={224} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="meteor" />
        <TextBlock
          text="The atmosphere rips away into space."
          highlightWord="atmosphere"
          highlightColor={COLORS.cyan}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
      </Sequence>

      {/* BLOCK 4: OPEN LOOP 1 – Curiosity tease (336–448 frames / 3.7s) */}
      <Sequence from={336} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="circle" />
        <TextBlock
          text="But there's one place humans could survive..."
          highlightWord="survive"
          highlightColor={COLORS.green}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
      </Sequence>

      {/* BLOCK 5: BODY 2 – Resolve Loop 1 (448–560 frames / 3.7s) */}
      <Sequence from={448} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="wave" />
        <TextBlock
          text="Deep underground caves stay cool for weeks."
          highlightWord="underground"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
      </Sequence>

      {/* BLOCK 6: OPEN LOOP 2 – Build anticipation (560–672 frames / 3.7s) */}
      <Sequence from={560} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="meteor" />
        <TextBlock
          text="Yet even that wouldn't save us from one thing..."
          highlightWord="one thing"
          highlightColor={COLORS.gold}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
      </Sequence>

      {/* BLOCK 7: BODY 3 – Final payoff (672–784 frames / 3.7s) */}
      <Sequence from={672} durationInFrames={112}>
        <AnimatedShape startFrame={0} duration={112} type="circle" />
        <TextBlock
          text="The Sun's radiation would cook us alive within days."
          highlightWord="radiation"
          highlightColor={COLORS.cyan}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
      </Sequence>

      {/* BLOCK 8: CTA (784–900 frames / 3.9s) */}
      <Sequence from={784} durationInFrames={116}>
        <AnimatedShape startFrame={0} duration={116} type="wave" />
        <TextBlock
          text="Save this. Share your survival plan."
          highlightWord="survival"
          highlightColor={COLORS.green}
          startFrame={0}
          duration={116}
          fontSize={52}
        />
      </Sequence>
    </AbsoluteFill>
  );
};