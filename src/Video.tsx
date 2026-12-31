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
}> = ({ text, highlightWord, highlightColor = COLORS.cyan, startFrame, duration, fontSize = 48 }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / 15));

  const opacity = isActive ? interpolate(progress, [0, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const scale = isActive ? interpolate(progress, [0, 1], [0.95, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0.95;

  const parts = highlightWord ? text.split(new RegExp(`(${highlightWord})`, 'gi')) : [text];

  return (
    <div
      style={{
        position: 'absolute',
        top: '80px',
        left: '60px',
        right: '60px',
        fontSize: `${fontSize}px`,
        fontWeight: 'bold',
        color: COLORS.text,
        fontFamily: 'Inter, sans-serif',
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
        lineHeight: '1.2',
        textAlign: 'center',
        textShadow: '2px 2px 8px rgba(0,0,0,0.6)',
      }}
    >
      {parts.map((part, i) =>
        part.toLowerCase() === highlightWord?.toLowerCase() ? (
          <span key={i} style={{ color: highlightColor, textShadow: `0 0 12px ${highlightColor}80` }}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </div>
  );
};

const AnimatedShape: React.FC<{
  startFrame: number;
  duration: number;
  type: 'circle' | 'wave' | 'meteor';
}> = ({ startFrame, duration, type }) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));

  if (type === 'circle') {
    const scale = spring({ fps: 30, frame: frame - startFrame, config: { damping: 0.8 }, durationInFrames: duration });
    const opacity = interpolate(progress, [0, 0.8, 1], [0, 1, 0.3]);
    return (
      <div
        style={{
          position: 'absolute',
          bottom: '200px',
          left: '50%',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.cyan}40, ${COLORS.cyan}10)`,
          border: `2px solid ${COLORS.cyan}`,
          transform: `translate(-50%, 0) scale(${scale})`,
          opacity,
          boxShadow: `0 0 20px ${COLORS.cyan}60`,
        }}
      />
    );
  }

  if (type === 'wave') {
    const offsetX = interpolate(progress, [0, 1], [0, 100]);
    return (
      <svg
        style={{
          position: 'absolute',
          bottom: '100px',
          left: `${offsetX}px`,
          width: '300px',
          height: '80px',
          opacity: interpolate(progress, [0, 0.5, 1], [0.3, 1, 0.3]),
        }}
        viewBox="0 0 300 80"
      >
        <path
          d="M0,40 Q75,10 150,40 T300,40"
          stroke={COLORS.gold}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'meteor') {
    const x = interpolate(progress, [0, 1], [1000, 0]);
    const y = interpolate(progress, [0, 1], [0, 500]);
    return (
      <div
        style={{
          position: 'absolute',
          top: `${y}px`,
          left: `${x}px`,
          width: '30px',
          height: '30px',
          borderRadius: '50%',
          background: COLORS.coral,
          boxShadow: `0 0 15px ${COLORS.coral}, -20px -20px 30px ${COLORS.coral}80`,
          opacity: interpolate(progress, [0, 0.8, 1], [1, 1, 0]),
        }}
      />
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
      {[...Array(15)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: `${Math.random() * 3 + 1}px`,
            height: `${Math.random() * 3 + 1}px`,
            borderRadius: '50%',
            background: COLORS.cyan,
            opacity: Math.random() * 0.5 + 0.2,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ width, height, overflow: 'hidden' }}>
      <Background />

      {/* Block 1: Hook (0-112 frames, ~3.7s) */}
      <Sequence from={0} durationInFrames={112}>
        <TextBlock
          text="What if Earth stopped rotating?"
          highlightWord="stopped rotating"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={56}
        />
        <AnimatedShape startFrame={15} duration={80} type="circle" />
      </Sequence>

      {/* Block 2: Lead (112-224 frames, ~3.7s) */}
      <Sequence from={112} durationInFrames={112}>
        <TextBlock
          text="In just 24 hours, everything would collapse."
          highlightWord="collapse"
          highlightColor={COLORS.gold}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <AnimatedShape startFrame={30} duration={70} type="wave" />
      </Sequence>

      {/* Block 3: Body 1 (224-336 frames, ~3.7s) */}
      <Sequence from={224} durationInFrames={112}>
        <TextBlock
          text="The atmosphere would keep spinning at 1,000 mph."
          highlightWord="1,000 mph"
          highlightColor={COLORS.cyan}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <AnimatedShape startFrame={20} duration={85} type="meteor" />
      </Sequence>

      {/* Block 4: Open Loop 1 (336-448 frames, ~3.7s) */}
      <Sequence from={336} durationInFrames={112}>
        <TextBlock
          text="But that's not the worst part."
          highlightWord="worst"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={52}
        />
        <AnimatedShape startFrame={25} duration={80} type="circle" />
      </Sequence>

      {/* Block 5: Body 2 (448-560 frames, ~3.7s) */}
      <Sequence from={448} durationInFrames={112}>
        <TextBlock
          text="Half the planet would freeze. Half would burn."
          highlightWord="freeze"
          highlightColor={COLORS.green}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <AnimatedShape startFrame={30} duration={75} type="wave" />
      </Sequence>

      {/* Block 6: Open Loop 2 (560-672 frames, ~3.7s) */}
      <Sequence from={560} durationInFrames={112}>
        <TextBlock
          text="The oceans would become tsunamis."
          highlightWord="tsunamis"
          highlightColor={COLORS.gold}
          startFrame={0}
          duration={112}
          fontSize={48}
        />
        <AnimatedShape startFrame={20} duration={85} type="meteor" />
      </Sequence>

      {/* Block 7: Body 3 (672-784 frames, ~3.7s) */}
      <Sequence from={672} durationInFrames={112}>
        <TextBlock
          text="Life on Earth? Impossible to survive."
          highlightWord="Impossible"
          highlightColor={COLORS.coral}
          startFrame={0}
          duration={112}
          fontSize={52}
        />
        <AnimatedShape startFrame={25} duration={80} type="circle" />
      </Sequence>

      {/* Block 8: CTA (784-900 frames, ~3.8s) */}
      <Sequence from={784} durationInFrames={116}>
        <TextBlock
          text="Save this. Comment: What would you do?"
          highlightWord="Comment"
          highlightColor={COLORS.cyan}
          startFrame={0}
          duration={116}
          fontSize={48}
        />
        <AnimatedShape startFrame={30} duration={80} type="wave" />
      </Sequence>
    </AbsoluteFill>
  );
};