import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  bg: '#0B1021',
  bgGradient: '#162040',
  textPrimary: '#FFFFFF',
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
  const relFrame = frame - startFrame;
  const isActive = relFrame >= 0 && relFrame < duration;
  const opacity = isActive ? interpolate(relFrame, [0, 10, duration - 10, duration], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const scale = isActive ? interpolate(relFrame, [0, 15], [0.9, 1], { extrapolateRight: 'clamp' }) : 0.9;

  const parts = text.split(new RegExp(`(${highlightWord || 'NOMATCH'})`, 'gi'));

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-start', paddingTop: 120 }}>
        <div
          style={{
            fontSize: 54,
            fontWeight: 'bold',
            fontFamily: 'Inter, sans-serif',
            color: COLORS.textPrimary,
            textAlign: 'center',
            maxWidth: '90%',
            lineHeight: 1.3,
            opacity,
            transform: `scale(${scale})`,
            textShadow: '0 2px 10px rgba(0,0,0,0.6)',
          }}
        >
          {parts.map((part, i) =>
            part.toLowerCase() === highlightWord?.toLowerCase() ? (
              <span key={i} style={{ color: highlightColor, fontWeight: 900, textShadow: `0 0 20px ${highlightColor}80` }}>
                {part}
              </span>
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
  type: 'meteor' | 'earth' | 'wave';
}> = ({ startFrame, duration, type }) => {
  const frame = useCurrentFrame();
  const relFrame = frame - startFrame;
  const progress = Math.min(relFrame / duration, 1);

  if (type === 'meteor') {
    const x = interpolate(progress, [0, 1], [1000, 100], { extrapolateRight: 'clamp' });
    const y = interpolate(progress, [0, 1], [-200, 600], { extrapolateRight: 'clamp' });
    const rotation = progress * 720;
    const scale = interpolate(progress, [0, 0.8, 1], [0.5, 1, 0.9]);
    const opacity = interpolate(progress, [0.9, 1], [1, 0], { extrapolateLeft: 'clamp' });

    return (
      <Sequence from={startFrame} durationInFrames={duration}>
        <div
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, ${COLORS.coral}, ${COLORS.gold})`,
            boxShadow: `0 0 40px ${COLORS.coral}, 0 0 80px ${COLORS.coral}80`,
            transform: `rotate(${rotation}deg) scale(${scale})`,
            opacity,
          }}
        />
      </Sequence>
    );
  }

  if (type === 'earth') {
    const scale = interpolate(progress, [0, 0.5, 1], [0.3, 1.1, 1]);
    const opacity = interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0.7]);

    return (
      <Sequence from={startFrame} durationInFrames={duration}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${scale})`,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 35%, ${COLORS.cyan}, #1E40AF)`,
            boxShadow: `0 0 60px ${COLORS.cyan}60, inset -20px -20px 60px rgba(0,0,0,0.4)`,
            opacity,
          }}
        />
      </Sequence>
    );
  }

  if (type === 'wave') {
    const offsetX = (progress * 200) % 200;
    return (
      <Sequence from={startFrame} durationInFrames={duration}>
        <svg style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: 200, opacity: 0.6 }}>
          <defs>
            <linearGradient id="waveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.cyan} stopOpacity="0.8" />
              <stop offset="100%" stopColor={COLORS.cyan} stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d={`M 0 100 Q 50 ${50 + Math.sin(progress * Math.PI * 4) * 20} 100 100 T 200 100 T 300 100 T 400 100 T 500 100 T 600 100 T 700 100 T 800 100 T 900 100 T 1000 100 T 1100 100 L 1100 200 L 0 200 Z`}
            fill="url(#waveGrad)"
            transform={`translateX(${offsetX})`}
          />
        </svg>
      </Sequence>
    );
  }

  return null;
};

const Background: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(135deg, ${COLORS.bg} 0%, ${COLORS.bgGradient} 100%)`,
      overflow: 'hidden',
    }}
  >
    {[...Array(20)].map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          width: Math.random() * 4 + 1,
          height: Math.random() * 4 + 1,
          borderRadius: '50%',
          background: COLORS.cyan,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          opacity: Math.random() * 0.6 + 0.2,
          boxShadow: `0 0 ${Math.random() * 20 + 10}px ${COLORS.cyan}`,
        }}
      />
    ))}
  </AbsoluteFill>
);

export const MainVideo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ width: 1080, height: 1920, overflow: 'hidden' }}>
      <Background />

      {/* Block 1: Hook (0-112 frames) */}
      <TextBlock
        text="A meteor is heading for Earth."
        highlightWord="meteor"
        highlightColor={COLORS.coral}
        startFrame={0}
        duration={112}
      />
      <AnimatedShape startFrame={30} duration={82} type="meteor" />

      {/* Block 2: Lead (112-224 frames) */}
      <TextBlock
        text="NASA has 24 hours to stop it."
        highlightWord="24 hours"
        highlightColor={COLORS.gold}
        startFrame={112}
        duration={112}
      />
      <AnimatedShape startFrame={130} duration={94} type="earth" />

      {/* Block 3: Body 1 (224-336 frames) */}
      <TextBlock
        text="But their only weapon is broken."
        highlightWord="broken"
        highlightColor={COLORS.coral}
        startFrame={224}
        duration={112}
      />
      <AnimatedShape startFrame={250} duration={86} type="meteor" />

      {/* Block 4: Open Loop 1 (336-448 frames) */}
      <TextBlock
        text="Then a teenager finds the solution."
        highlightWord="teenager"
        highlightColor={COLORS.green}
        startFrame={336}
        duration={112}
      />
      <AnimatedShape startFrame={360} duration={88} type="earth" />

      {/* Block 5: Body 2 (448-560 frames) */}
      <TextBlock
        text="She rewrites the entire code in minutes."
        highlightWord="code"
        highlightColor={COLORS.cyan}
        startFrame={448}
        duration={112}
      />
      <AnimatedShape startFrame={470} duration={90} type="wave" />

      {/* Block 6: Open Loop 2 (560-672 frames) */}
      <TextBlock
        text="The missile launches... but something's wrong."
        highlightWord="wrong"
        highlightColor={COLORS.coral}
        startFrame={560}
        duration={112}
      />
      <AnimatedShape startFrame={590} duration={82} type="meteor" />

      {/* Block 7: Body 3 / Twist (672-784 frames) */}
      <TextBlock
        text="The meteor wasn't a threat. It was a message."
        highlightWord="message"
        highlightColor={COLORS.gold}
        startFrame={672}
        duration={112}
      />
      <AnimatedShape startFrame={700} duration={84} type="earth" />

      {/* Block 8: CTA (784-900 frames) */}
      <TextBlock
        text="What would you have done?"
        highlightWord="you"
        highlightColor={COLORS.cyan}
        startFrame={784}
        duration={116}
      />
      <AnimatedShape startFrame={800} duration={100} type="wave" />
    </AbsoluteFill>
  );
};