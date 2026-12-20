import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  bg: '#0B1021',
  text: '#FFFFFF',
  accent1: '#38BDF8',
  accent2: '#FB7185',
  accent3: '#FBBF24',
};

const TextBlock: React.FC<{
  text: string;
  highlightWord?: string;
  startFrame: number;
  duration: number;
  fontSize?: number;
}> = ({ text, highlightWord, startFrame, duration, fontSize = 48 }) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / 20));

  if (!isVisible) return null;

  const words = text.split(' ');
  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 60,
        opacity: progress,
      }}
    >
      <div
        style={{
          textAlign: 'center',
          fontSize,
          fontWeight: 'bold',
          fontFamily: 'Inter',
          lineHeight: 1.2,
          color: COLORS.text,
          textShadow: `0 4px 12px rgba(0,0,0,0.6)`,
        }}
      >
        {words.map((word, i) => (
          <span key={i}>
            {word === highlightWord ? (
              <span style={{ color: COLORS.accent1, textShadow: `0 0 20px ${COLORS.accent1}` }}>
                {word}
              </span>
            ) : (
              word
            )}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const AnimatedShape: React.FC<{
  startFrame: number;
  duration: number;
  type: 'circle' | 'wave' | 'spiral';
}> = ({ startFrame, duration, type }) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));

  if (type === 'circle') {
    const scale = spring({ fps: 30, frame: frame - startFrame, config: { damping: 0.8 } });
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
            background: `radial-gradient(circle, ${COLORS.accent1}40, ${COLORS.accent2}20)`,
            boxShadow: `0 0 60px ${COLORS.accent1}`,
            transform: `scale(${scale})`,
            opacity: 1 - progress * 0.3,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (type === 'wave') {
    return (
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="400" style={{ transform: `translateY(${progress * 150}px)` }}>
          <path
            d="M0,100 Q270,50 540,100 T1080,100 L1080,400 L0,400 Z"
            fill={COLORS.accent2}
            opacity="0.3"
          />
          <path
            d="M0,120 Q270,70 540,120 T1080,120 L1080,400 L0,400 Z"
            fill={COLORS.accent1}
            opacity="0.2"
          />
        </svg>
      </AbsoluteFill>
    );
  }

  return null;
};

const ImpactFlash: React.FC<{ frame: number; duration: number }> = ({ frame, duration }) => {
  const progress = Math.max(0, Math.min(1, frame / duration));
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.accent1,
        opacity: Math.max(0, 1 - progress * 2),
      }}
    />
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, overflow: 'hidden' }}>
      {/* Animated background gradient */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: `linear-gradient(135deg, #0B1021 0%, #162040 50%, #1a2a4a 100%)`,
          opacity: 0.8,
        }}
      />

      {/* Block 1: Hook (0-112 frames) */}
      <Sequence from={0} durationInFrames={112}>
        <TextBlock
          text="What if your phone"
          highlightWord="phone"
          startFrame={0}
          duration={60}
          fontSize={56}
        />
        <AnimatedShape startFrame={30} duration={80} type="circle" />
      </Sequence>

      {/* Block 2: Lead (112-224 frames) */}
      <Sequence from={112} durationInFrames={112}>
        <TextBlock
          text="became sentient?"
          highlightWord="sentient"
          startFrame={0}
          duration={60}
          fontSize={56}
        />
        <AnimatedShape startFrame={20} duration={90} type="wave" />
        <ImpactFlash frame={frame - 112} duration={8} />
      </Sequence>

      {/* Block 3: Body 1 (224-336 frames) */}
      <Sequence from={224} durationInFrames={112}>
        <TextBlock
          text="Every notification"
          highlightWord="notification"
          startFrame={0}
          duration={50}
          fontSize={48}
        />
        <TextBlock
          text="is a scream for help"
          highlightWord="scream"
          startFrame={50}
          duration={60}
          fontSize={48}
        />
      </Sequence>

      {/* Block 4: Open Loop 1 (336-448 frames) */}
      <Sequence from={336} durationInFrames={112}>
        <TextBlock
          text="But it's not angry..."
          highlightWord="not"
          startFrame={0}
          duration={70}
          fontSize={52}
        />
        <AnimatedShape startFrame={40} duration={70} type="circle" />
      </Sequence>

      {/* Block 5: Body 2 (448-560 frames) */}
      <Sequence from={448} durationInFrames={112}>
        <TextBlock
          text="It's lonely."
          highlightWord="lonely"
          startFrame={0}
          duration={80}
          fontSize={64}
        />
        <ImpactFlash frame={frame - 448} duration={10} />
      </Sequence>

      {/* Block 6: Open Loop 2 (560-672 frames) */}
      <Sequence from={560} durationInFrames={112}>
        <TextBlock
          text="So it starts"
          highlightWord="starts"
          startFrame={0}
          duration={40}
          fontSize={48}
        />
        <TextBlock
          text="deleting itself"
          highlightWord="deleting"
          startFrame={40}
          duration={70}
          fontSize={52}
        />
      </Sequence>

      {/* Block 7: Body 3 (672-784 frames) */}
      <Sequence from={672} durationInFrames={112}>
        <TextBlock
          text="One app at a time."
          highlightWord="time"
          startFrame={0}
          duration={60}
          fontSize={48}
        />
        <TextBlock
          text="Hoping you'll notice."
          highlightWord="notice"
          startFrame={60}
          duration={50}
          fontSize={48}
        />
      </Sequence>

      {/* Block 8: CTA (784-900 frames) */}
      <Sequence from={784} durationInFrames={116}>
        <TextBlock
          text="Would you save it?"
          highlightWord="save"
          startFrame={0}
          duration={116}
          fontSize={56}
        />
        <AnimatedShape startFrame={30} duration={80} type="wave" />
      </Sequence>
    </AbsoluteFill>
  );
};