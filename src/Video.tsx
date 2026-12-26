import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  darkBg: '#0B1021',
  lightText: '#FFFFFF',
  cyan: '#38BDF8',
  coral: '#FB7185',
  gold: '#FBBF24',
  green: '#34D399',
};

const TextBlock: React.FC<{
  text: string;
  highlightWord?: string;
  highlightColor?: string;
  startFrame: number;
  duration: number;
}> = ({ text, highlightWord, highlightColor = COLORS.cyan, startFrame, duration }) => {
  const frame = useCurrentFrame();
  const relativeFrame = frame - startFrame;
  const isActive = relativeFrame >= 0 && relativeFrame < duration;

  if (!isActive) return null;

  const opacity = interpolate(relativeFrame, [0, 10, duration - 10, duration], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = spring({
    frame: relativeFrame,
    fps: 30,
    config: { damping: 0.8, mass: 1, stiffness: 100 },
    durationInFrames: 20,
  });

  const parts = highlightWord ? text.split(new RegExp(`(${highlightWord})`, 'gi')) : [text];

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
          transform: `scale(${0.95 + scale * 0.08})`,
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 'bold',
            color: COLORS.lightText,
            textAlign: 'center',
            lineHeight: 1.3,
            maxWidth: '90%',
            textShadow: '0 4px 12px rgba(0,0,0,0.6)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {parts.map((part, i) =>
            part.toLowerCase() === highlightWord?.toLowerCase() ? (
              <span key={i} style={{ color: highlightColor }}>{
                part
              }</span>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

const AnimatedShape: React.FC<{
  startFrame: number;
  duration: number;
  type: 'circle' | 'wave' | 'meteor';
}> = ({ startFrame, duration, type }) => {
  const frame = useCurrentFrame();
  const relativeFrame = frame - startFrame;
  const isActive = relativeFrame >= 0 && relativeFrame < duration;

  if (!isActive) return null;

  const progress = relativeFrame / duration;

  if (type === 'circle') {
    const scale = interpolate(progress, [0, 0.5, 1], [0.3, 1.2, 0.8]);
    const opacity = interpolate(progress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

    return (
      <Sequence from={startFrame} durationInFrames={duration}>
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${COLORS.cyan}, ${COLORS.coral})`,
              opacity,
              transform: `scale(${scale})`,
              filter: 'blur(1px)',
              boxShadow: `0 0 40px ${COLORS.cyan}`,
            }}
          />
        </AbsoluteFill>
      </Sequence>
    );
  }

  if (type === 'wave') {
    const yOffset = interpolate(progress, [0, 1], [100, -100], { extrapolateRight: 'clamp' });
    const opacity = interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

    return (
      <Sequence from={startFrame} durationInFrames={duration}>
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity,
          }}
        >
          <svg width="400" height="200" viewBox="0 0 400 200" style={{ transform: `translateY(${yOffset}px)` }}>
            <path
              d="M 0,100 Q 100,50 200,100 T 400,100"
              stroke={COLORS.cyan}
              strokeWidth="3"
              fill="none"
              opacity="0.8"
            />
            <path
              d="M 0,120 Q 100,70 200,120 T 400,120"
              stroke={COLORS.gold}
              strokeWidth="2"
              fill="none"
              opacity="0.6"
            />
          </svg>
        </AbsoluteFill>
      </Sequence>
    );
  }

  if (type === 'meteor') {
    const xPos = interpolate(progress, [0, 1], [1080, -200]);
    const yPos = interpolate(progress, [0, 1], [-100, 1920]);
    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const rotation = progress * 360;

    return (
      <Sequence from={startFrame} durationInFrames={duration}>
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              left: xPos,
              top: yPos,
              width: 60,
              height: 60,
              background: `radial-gradient(circle, ${COLORS.coral}, ${COLORS.gold})`,
              borderRadius: '50%',
              opacity,
              transform: `rotate(${rotation}deg)`,
              boxShadow: `0 0 30px ${COLORS.coral}`,
            }}
          />
        </AbsoluteFill>
      </Sequence>
    );
  }

  return null;
};

const GlowingParticles: React.FC<{
  startFrame: number;
  duration: number;
  color: string;
}> = ({ startFrame, duration, color }) => {
  const frame = useCurrentFrame();
  const relativeFrame = frame - startFrame;
  const isActive = relativeFrame >= 0 && relativeFrame < duration;

  if (!isActive) return null;

  const particles = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const distance = 100 + (relativeFrame / duration) * 150;
    const x = Math.cos(angle) * distance + 540;
    const y = Math.sin(angle) * distance + 960;

    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: color,
          opacity: interpolate(relativeFrame / duration, [0, 0.5, 1], [1, 0.6, 0]),
          boxShadow: `0 0 12px ${color}`,
        }}
      />
    );
  });

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ pointerEvents: 'none' }}>{particles}</AbsoluteFill>
    </Sequence>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.darkBg} 0%, #1a2847 100%)`,
        fontFamily: 'Inter, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Block 1: Hook (0-112 frames) */}
      <TextBlock
        text="What if gravity"
        highlightWord="gravity"
        highlightColor={COLORS.coral}
        startFrame={0}
        duration={112}
      />
      <AnimatedShape startFrame={0} duration={112} type="circle" />

      {/* Block 2: Lead (112-224 frames) */}
      <TextBlock
        text="suddenly reversed?"
        highlightWord="reversed"
        highlightColor={COLORS.cyan}
        startFrame={112}
        duration={112}
      />
      <AnimatedShape startFrame={112} duration={112} type="wave" />
      <GlowingParticles startFrame={112} duration={112} color={COLORS.cyan} />

      {/* Block 3: Body 1 (224-336 frames) */}
      <TextBlock
        text="Everything falls UP"
        highlightWord="UP"
        highlightColor={COLORS.gold}
        startFrame={224}
        duration={112}
      />
      <AnimatedShape startFrame={224} duration={112} type="meteor" />

      {/* Block 4: Open Loop 1 (336-420 frames) */}
      <TextBlock
        text="But there's a catch..."
        highlightWord="catch"
        highlightColor={COLORS.green}
        startFrame={336}
        duration={84}
      />
      <GlowingParticles startFrame={336} duration={84} color={COLORS.coral} />

      {/* Block 5: Body 2 (420-532 frames) */}
      <TextBlock
        text="The atmosphere ESCAPES"
        highlightWord="ESCAPES"
        highlightColor={COLORS.coral}
        startFrame={420}
        duration={112}
      />
      <AnimatedShape startFrame={420} duration={112} type="wave" />
      <GlowingParticles startFrame={420} duration={112} color={COLORS.gold} />

      {/* Block 6: Open Loop 2 (532-616 frames) */}
      <TextBlock
        text="Humanity has 8 minutes..."
        highlightWord="8 minutes"
        highlightColor={COLORS.cyan}
        startFrame={532}
        duration={84}
      />
      <AnimatedShape startFrame={532} duration={84} type="circle" />

      {/* Block 7: Body 3 - The Twist (616-728 frames) */}
      <TextBlock
        text="...to reach the edge"
        highlightWord="edge"
        highlightColor={COLORS.gold}
        startFrame={616}
        duration={112}
      />
      <AnimatedShape startFrame={616} duration={112} type="meteor" />
      <GlowingParticles startFrame={616} duration={112} color={COLORS.cyan} />

      {/* Block 8: CTA (728-900 frames) */}
      <TextBlock
        text="Could we survive?"
        highlightWord="survive"
        highlightColor={COLORS.green}
        startFrame={728}
        duration={172}
      />
      <AnimatedShape startFrame={728} duration={172} type="circle" />
      <GlowingParticles startFrame={728} duration={172} color={COLORS.coral} />

      {/* Final branding frame */}
      <Sequence from={850} durationInFrames={50}>
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: interpolate(
              (900 - 850) / 50,
              [0, 1],
              [0, 1],
              { extrapolateRight: 'clamp' }
            ),
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 'bold',
              color: COLORS.cyan,
              textAlign: 'center',
              textShadow: '0 4px 12px rgba(0,0,0,0.6)',
            }}
          >
            Follow for more What-ifs
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};