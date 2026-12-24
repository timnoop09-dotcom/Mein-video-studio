import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  bg: '#0B1021',
  bgGradient: '#162040',
  textMain: '#FFFFFF',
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
  const isActive = frame >= startFrame && frame < startFrame + duration;

  if (!isActive) return null;

  const progress = (frame - startFrame) / duration;
  const opacity = spring({
    fps: 30,
    frame: frame - startFrame,
    config: { damping: 0.8, mass: 1, overshootClamping: false },
    durationInFrames: 15,
  });

  const parts = highlightWord
    ? text.split(new RegExp(`(${highlightWord})`, 'gi'))
    : [text];

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: 80,
          paddingLeft: 60,
          paddingRight: 60,
          opacity: Math.min(opacity, 1),
        }}
      >
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 'bold',
            color: COLORS.textMain,
            fontSize,
            lineHeight: 1.3,
            textShadow: '0 2px 8px rgba(0,0,0,0.6)',
            maxWidth: '90%',
          }}
        >
          {parts.map((part, idx) =>
            highlightWord &&
            part.toLowerCase() === highlightWord.toLowerCase() ? (
              <span
                key={idx}
                style={{
                  color: highlightColor,
                  textShadow: `0 0 12px ${highlightColor}80`,
                  fontWeight: 900,
                }}
              >
                {part}
              </span>
            ) : (
              <span key={idx}>{part}</span>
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
  type: 'circle' | 'square' | 'wave';
  color: string;
}> = ({ startFrame, duration, type, color }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;

  if (!isActive) return null;

  const progress = (frame - startFrame) / duration;
  const scale = spring({
    fps: 30,
    frame: frame - startFrame,
    config: { damping: 0.7, mass: 1.2 },
    durationInFrames: 20,
  });

  const rotation = progress * 360;
  const yOffset = Math.sin(progress * Math.PI * 2) * 40;

  if (type === 'circle') {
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
            width: 120 * scale,
            height: 120 * scale,
            borderRadius: '50%',
            background: color,
            boxShadow: `0 0 30px ${color}80`,
            transform: `rotate(${rotation}deg) translateY(${yOffset}px)`,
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
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width="300"
          height="150"
          viewBox="0 0 300 150"
          style={{
            filter: `drop-shadow(0 0 20px ${color}60)`,
          }}
        >
          <path
            d={`M 0,${75 + Math.sin(progress * Math.PI * 4) * 20} Q 75,${50 + Math.sin((progress + 0.25) * Math.PI * 4) * 20} 150,${75 + Math.sin((progress + 0.5) * Math.PI * 4) * 20} T 300,${75 + Math.sin((progress + 1) * Math.PI * 4) * 20}`}
            stroke={color}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </AbsoluteFill>
    );
  }

  return null;
};

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const rotation = (frame / 30) * 0.5;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.bg} 0%, ${COLORS.bgGradient} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Animated background particles */}
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 2,
            height: 2,
            background: COLORS.cyan,
            borderRadius: '50%',
            opacity: 0.3,
            left: `${(i * 12.5 + (frame % 30) * 2) % 100}%`,
            top: `${(i * 12.5) % 100}%`,
            filter: 'blur(0.5px)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ width, height, overflow: 'hidden' }}>
      <Background />

      {/* Block 1: Hook (0-112 frames, ~3.7s) */}
      <Sequence from={0} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="What if the Sun"
            highlightWord="Sun"
            highlightColor={COLORS.gold}
            startFrame={0}
            duration={56}
            fontSize={56}
          />
          <TextBlock
            text="suddenly disappeared?"
            highlightWord="disappeared"
            highlightColor={COLORS.coral}
            startFrame={56}
            duration={56}
            fontSize={56}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={0}
          duration={56}
          type="circle"
          color={COLORS.gold}
        />
      </Sequence>

      {/* Block 2: Lead – Immediate consequence (112-224 frames, ~3.7s) */}
      <Sequence from={112} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="In 8 minutes:"
            highlightWord="8 minutes"
            highlightColor={COLORS.coral}
            startFrame={112}
            duration={56}
            fontSize={52}
          />
          <TextBlock
            text="Earth goes dark"
            highlightWord="dark"
            highlightColor={COLORS.cyan}
            startFrame={168}
            duration={56}
            fontSize={52}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={112}
          duration={112}
          type="wave"
          color={COLORS.cyan}
        />
      </Sequence>

      {/* Block 3: Body 1 – Temperature collapse (224-336 frames, ~3.7s) */}
      <Sequence from={224} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="Temperature drops"
            highlightWord="drops"
            highlightColor={COLORS.cyan}
            startFrame={224}
            duration={56}
            fontSize={52}
          />
          <TextBlock
            text="50°C per hour"
            highlightWord="50°C"
            highlightColor={COLORS.coral}
            startFrame={280}
            duration={56}
            fontSize={52}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={224}
          duration={112}
          type="circle"
          color={COLORS.coral}
        />
      </Sequence>

      {/* Block 4: Open Loop 1 – Survival question (336-448 frames, ~3.7s) */}
      <Sequence from={336} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="But here's the twist:"
            highlightWord="twist"
            highlightColor={COLORS.green}
            startFrame={336}
            duration={56}
            fontSize={52}
          />
          <TextBlock
            text="We might survive"
            highlightWord="survive"
            highlightColor={COLORS.green}
            startFrame={392}
            duration={56}
            fontSize={52}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={336}
          duration={112}
          type="wave"
          color={COLORS.green}
        />
      </Sequence>

      {/* Block 5: Body 2 – How we survive (448-560 frames, ~3.7s) */}
      <Sequence from={448} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="Earth's core heat"
            highlightWord="core heat"
            highlightColor={COLORS.gold}
            startFrame={448}
            duration={56}
            fontSize={52}
          />
          <TextBlock
            text="keeps us alive for weeks"
            highlightWord="weeks"
            highlightColor={COLORS.cyan}
            startFrame={504}
            duration={56}
            fontSize={52}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={448}
          duration={112}
          type="circle"
          color={COLORS.gold}
        />
      </Sequence>

      {/* Block 6: Open Loop 2 – The real danger (560-672 frames, ~3.7s) */}
      <Sequence from={560} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="The REAL threat:"
            highlightWord="REAL threat"
            highlightColor={COLORS.coral}
            startFrame={560}
            duration={56}
            fontSize={52}
          />
          <TextBlock
            text="Earth leaves orbit"
            highlightWord="leaves orbit"
            highlightColor={COLORS.cyan}
            startFrame={616}
            duration={56}
            fontSize={52}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={560}
          duration={112}
          type="wave"
          color={COLORS.coral}
        />
      </Sequence>

      {/* Block 7: Body 3 – Final revelation (672-784 frames, ~3.7s) */}
      <Sequence from={672} durationInFrames={112}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="Drifting into space"
            highlightWord="space"
            highlightColor={COLORS.cyan}
            startFrame={672}
            duration={56}
            fontSize={52}
          />
          <TextBlock
            text="We'd freeze in days"
            highlightWord="freeze"
            highlightColor={COLORS.coral}
            startFrame={728}
            duration={56}
            fontSize={52}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={672}
          duration={112}
          type="circle"
          color={COLORS.cyan}
        />
      </Sequence>

      {/* Block 8: CTA – Call to action (784-900 frames, ~3.8s) */}
      <Sequence from={784} durationInFrames={116}>
        <AbsoluteFill style={{ background: 'transparent' }}>
          <TextBlock
            text="The Sun isn't just light."
            highlightWord="light"
            highlightColor={COLORS.gold}
            startFrame={784}
            duration={58}
            fontSize={48}
          />
          <TextBlock
            text="It's our anchor."
            highlightWord="anchor"
            highlightColor={COLORS.green}
            startFrame={842}
            duration={58}
            fontSize={48}
          />
        </AbsoluteFill>
        <AnimatedShape
          startFrame={784}
          duration={116}
          type="circle"
          color={COLORS.gold}
        />
      </Sequence>
    </AbsoluteFill>
  );
};