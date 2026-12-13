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
}> = ({ text, highlightWord, highlightColor = COLORS.cyan, startFrame, duration, fontSize = 48 }) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / 10));

  if (!isVisible) return null;

  const parts = highlightWord
    ? text.split(new RegExp(`(${highlightWord})`, 'gi'))
    : [text];

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: progress,
        transform: `scale(${0.95 + progress * 0.05})`,
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 'bold',
          fontFamily: 'Inter, sans-serif',
          color: COLORS.textMain,
          textAlign: 'center',
          maxWidth: '90%',
          textShadow: '0 2px 8px rgba(0,0,0,0.6)',
          lineHeight: 1.2,
        }}
      >
        {parts.map((part, i) =>
          highlightWord && part.toLowerCase() === highlightWord.toLowerCase() ? (
            <span key={i} style={{ color: highlightColor, textShadow: `0 0 12px ${highlightColor}80` }}>
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </div>
    </AbsoluteFill>
  );
};

const AnimatedCircle: React.FC<{
  startFrame: number;
  duration: number;
  color: string;
  size: number;
  x: number;
  y: number;
}> = ({ startFrame, duration, color, size, x, y }) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));

  if (!isVisible) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: color,
        opacity: progress * 0.7,
        transform: `translate(-50%, -50%) scale(${0.5 + progress * 0.5})`,
        boxShadow: `0 0 ${20 * progress}px ${color}`,
      }}
    />
  );
};

const BrainVisualization: React.FC<{ startFrame: number; duration: number }> = ({ startFrame, duration }) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));

  if (!isVisible) return null;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="300" height="300" viewBox="0 0 300 300" style={{ opacity: progress }}>
        {/* Brain outline */}
        <circle cx="150" cy="150" r="80" fill="none" stroke={COLORS.cyan} strokeWidth="2" opacity="0.5" />
        {/* Inner neurons */}
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={150 + 50 * Math.cos((i / 4) * Math.PI * 2)}
            cy={150 + 50 * Math.sin((i / 4) * Math.PI * 2)}
            r="6"
            fill={COLORS.gold}
            opacity={0.3 + progress * 0.4}
          />
        ))}
        {/* Pulsing glow */}
        <circle
          cx="150"
          cy="150"
          r={70 + 10 * Math.sin(progress * Math.PI * 2)}
          fill="none"
          stroke={COLORS.coral}
          strokeWidth="1"
          opacity={0.2 * progress}
        />
      </svg>
    </AbsoluteFill>
  );
};

const SunMoonCycle: React.FC<{ startFrame: number; duration: number }> = ({ startFrame, duration }) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));

  if (!isVisible) return null;

  const sunX = 20 + progress * 60;
  const moonOpacity = Math.sin(progress * Math.PI);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ position: 'relative', width: '200px', height: '200px' }}>
        {/* Sun */}
        <div
          style={{
            position: 'absolute',
            left: `${sunX}%`,
            top: '20%',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: COLORS.gold,
            boxShadow: `0 0 40px ${COLORS.gold}`,
            transform: 'translate(-50%, -50%)',
          }}
        />
        {/* Moon */}
        <div
          style={{
            position: 'absolute',
            right: `${20 - progress * 60}%`,
            top: '20%',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: COLORS.cyan,
            opacity: moonOpacity * 0.6,
            boxShadow: `0 0 30px ${COLORS.cyan}`,
            transform: 'translate(50%, -50%)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.bg} 0%, ${COLORS.bgGradient} 100%)`,
        fontFamily: 'Inter, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Block 1: Hook (0–112 frames / 3.7s) */}
      <Sequence from={0} durationInFrames={112}>
        <TextBlock
          text="Your brain works differently at night."
          highlightWord="differently"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={52}
        />
        <BrainVisualization startFrame={20} duration={92} />
      </Sequence>

      {/* Block 2: Lead (112–224 frames / 3.7s) */}
      <Sequence from={112} durationInFrames={112}>
        <TextBlock
          text="Decision-making, creativity, and risk-taking all shift."
          highlightWord="creativity"
          highlightColor={COLORS.green}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <AnimatedCircle startFrame={30} duration={82} color={COLORS.gold} size={80} x={25} y={70} />
        <AnimatedCircle startFrame={40} duration={72} color={COLORS.cyan} size={60} x={75} y={65} />
      </Sequence>

      {/* Block 3: Body 1 (224–336 frames / 3.7s) */}
      <Sequence from={224} durationInFrames={112}>
        <TextBlock
          text="At night, your prefrontal cortex slows down."
          highlightWord="prefrontal cortex"
          highlightColor={COLORS.cyan}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <BrainVisualization startFrame={20} duration={92} />
      </Sequence>

      {/* Block 4: Open Loop 1 (336–448 frames / 3.7s) */}
      <Sequence from={336} durationInFrames={112}>
        <TextBlock
          text="But there's one thing your brain gets better at."
          highlightWord="better"
          highlightColor={COLORS.gold}
          startFrame={0}
          duration={112}
          fontSize={50}
        />
        <AnimatedCircle startFrame={30} duration={82} color={COLORS.coral} size={70} x={50} y={70} />
      </Sequence>

      {/* Block 5: Body 2 (448–560 frames / 3.7s) */}
      <Sequence from={448} durationInFrames={112}>
        <TextBlock
          text="Your brain makes creative connections at night."
          highlightWord="creative"
          highlightColor={COLORS.green}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <BrainVisualization startFrame={20} duration={92} />
      </Sequence>

      {/* Block 6: Open Loop 2 (560–672 frames / 3.7s) */}
      <Sequence from={560} durationInFrames={112}>
        <TextBlock
          text="Why? Your emotional brain takes over."
          highlightWord="emotional"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={50}
        />
        <AnimatedCircle startFrame={30} duration={82} color={COLORS.gold} size={75} x={50} y={70} />
      </Sequence>

      {/* Block 7: Body 3 (672–784 frames / 3.7s) */}
      <Sequence from={672} durationInFrames={112}>
        <TextBlock
          text="Less logic. More ideas. That's why you dream better solutions."
          highlightWord="solutions"
          highlightColor={COLORS.green}
          startFrame={0}
          duration={112}
          fontSize={46}
        />
        <SunMoonCycle startFrame={20} duration={92} />
      </Sequence>

      {/* Block 8: CTA (784–900 frames / 3.9s) */}
      <Sequence from={784} durationInFrames={116}>
        <TextBlock
          text="Save this. Sleep on your next big decision."
          highlightWord="decision"
          highlightColor={COLORS.cyan}
          startFrame={0}
          duration={116}
          fontSize={50}
        />
        <AnimatedCircle startFrame={30} duration={86} color={COLORS.gold} size={90} x={50} y={70} />
      </Sequence>
    </AbsoluteFill>
  );
};

export default MainVideo;