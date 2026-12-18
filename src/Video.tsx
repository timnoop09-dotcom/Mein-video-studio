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
  highlight?: string;
  highlightColor?: string;
  startFrame: number;
  duration: number;
}> = ({ text, highlight, highlightColor = COLORS.cyan, startFrame, duration }) => {
  const frame = useCurrentFrame();
  const isVisible = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / 10));

  if (!isVisible) return null;

  const parts = highlight ? text.split(highlight) : [text];

  return (
    <div
      style={{
        position: 'absolute',
        top: '120px',
        left: '60px',
        right: '60px',
        fontSize: '52px',
        fontWeight: 'bold',
        fontFamily: 'Inter, sans-serif',
        color: COLORS.lightText,
        textAlign: 'center',
        lineHeight: '1.2',
        opacity: progress,
        transform: `scale(${0.95 + progress * 0.05})`,
        textShadow: '0 2px 8px rgba(0,0,0,0.5)',
      }}
    >
      {highlight ? (
        <>
          {parts[0]}
          <span style={{ color: highlightColor, textShadow: `0 0 20px ${highlightColor}80` }}>
            {highlight}
          </span>
          {parts[1]}
        </>
      ) : (
        text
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
  const isActive = frame >= startFrame && frame < startFrame + duration;
  const localProgress = isActive ? (frame - startFrame) / duration : 0;

  if (type === 'circle') {
    const scale = spring({ fps: 30, frame: frame - startFrame, durationInFrames: 60, config: { damping: 0.8 } });
    return (
      <div
        style={{
          position: 'absolute',
          bottom: '200px',
          right: '100px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.cyan}40, ${COLORS.cyan}10)`,
          border: `3px solid ${COLORS.cyan}`,
          transform: `scale(${scale})`,
          opacity: isActive ? 0.7 : 0,
        }}
      />
    );
  }

  if (type === 'wave') {
    const yOffset = Math.sin(localProgress * Math.PI * 2) * 30;
    return (
      <div
        style={{
          position: 'absolute',
          bottom: '100px',
          left: `${60 + localProgress * 800}px`,
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.coral}60, ${COLORS.coral}20)`,
          transform: `translateY(${yOffset}px)`,
          opacity: isActive ? 0.6 : 0,
        }}
      />
    );
  }

  if (type === 'meteor') {
    const xPos = 1000 - localProgress * 1200;
    const yPos = 300 + localProgress * 600;
    return (
      <div
        style={{
          position: 'absolute',
          left: `${xPos}px`,
          top: `${yPos}px`,
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.gold}80, ${COLORS.gold}20)`,
          boxShadow: `0 0 40px ${COLORS.gold}`,
          opacity: isActive ? 0.8 : 0,
        }}
      />
    );
  }

  return null;
};

const Particle: React.FC<{ x: number; y: number; delay: number; color: string }> = ({ x, y, delay, color }) => {
  const frame = useCurrentFrame();
  const activeFrame = Math.max(0, frame - delay);
  const opacity = Math.max(0, 1 - activeFrame / 60);
  const yOffset = activeFrame * 3;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}px`,
        top: `${y - yOffset}px`,
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        background: color,
        opacity,
        boxShadow: `0 0 12px ${color}`,
      }}
    />
  );
};

const ImpactEffect: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => {
  const scale = interpolate(frame, [0, 20], [0.3, 1.5], { extrapolateRight: 'clamp' });
  const opacity = interpolate(frame, [0, 20], [1, 0], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
        width: '100px',
        height: '100px',
        borderRadius: '50%',
        border: `2px solid ${COLORS.coral}`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
      }}
    />
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.darkBg} 0%, #1a2850 100%)`,
        fontFamily: 'Inter, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Background stars/particles */}
      <div style={{ position: 'absolute', width: '100%', height: '100%' }}>
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: '2px',
              height: '2px',
              borderRadius: '50%',
              background: COLORS.cyan,
              opacity: 0.3 + Math.random() * 0.3,
            }}
          />
        ))}
      </div>

      {/* Block 1: HOOK (0-112 frames / 3.7 sec) */}
      <Sequence from={0} durationInFrames={112}>
        <TextBlock
          text="What if the"
          startFrame={0}
          duration={40}
        />
        <TextBlock
          text="Moon vanished"
          highlight="Moon"
          highlightColor={COLORS.gold}
          startFrame={40}
          duration={72}
        />
        <AnimatedShape startFrame={30} duration={82} type="circle" />
        {frame >= 50 && frame < 112 && (
          <Particle x={300} y={400} delay={50} color={COLORS.gold} />
        )}
      </Sequence>

      {/* Block 2: LEAD / STAKES (112-224 frames / 3.7 sec) */}
      <Sequence from={112} durationInFrames={112}>
        <TextBlock
          text="in the next"
          startFrame={112}
          duration={40}
        />
        <TextBlock
          text="24 hours"
          highlight="24"
          highlightColor={COLORS.coral}
          startFrame={152}
          duration={72}
        />
        <AnimatedShape startFrame={112} duration={112} type="wave" />
      </Sequence>

      {/* Block 3: BODY 1 (224-336 frames / 3.7 sec) */}
      <Sequence from={224} durationInFrames={112}>
        <TextBlock
          text="Tides would stop"
          highlight="Tides"
          highlightColor={COLORS.green}
          startFrame={224}
          duration={112}
        />
        {frame >= 240 && frame < 336 && (
          <>
            <Particle x={200} y={800} delay={240} color={COLORS.green} />
            <Particle x={400} y={900} delay={260} color={COLORS.green} />
            <Particle x={600} y={850} delay={280} color={COLORS.green} />
          </>
        )}
      </Sequence>

      {/* Block 4: OPEN LOOP 1 (336-448 frames / 3.7 sec) */}
      <Sequence from={336} durationInFrames={112}>
        <TextBlock
          text="But that's not"
          startFrame={336}
          duration={40}
        />
        <TextBlock
          text="the worst part"
          highlight="worst"
          highlightColor={COLORS.coral}
          startFrame={376}
          duration={72}
        />
        <AnimatedShape startFrame={336} duration={112} type="meteor" />
      </Sequence>

      {/* Block 5: BODY 2 (448-560 frames / 3.7 sec) */}
      <Sequence from={448} durationInFrames={112}>
        <TextBlock
          text="Earth would"
          startFrame={448}
          duration={40}
        />
        <TextBlock
          text="spin out of control"
          highlight="spin"
          highlightColor={COLORS.cyan}
          startFrame={488}
          duration={72}
        />
        {frame >= 460 && frame < 560 && (
          <>
            <Particle x={540} y={300} delay={460} color={COLORS.cyan} />
            <Particle x={600} y={400} delay={475} color={COLORS.cyan} />
            <Particle x={480} y={500} delay={490} color={COLORS.cyan} />
          </>
        )}
      </Sequence>

      {/* Block 6: OPEN LOOP 2 (560-672 frames / 3.7 sec) */}
      <Sequence from={560} durationInFrames={112}>
        <TextBlock
          text="Civilization would"
          startFrame={560}
          duration={40}
        />
        <TextBlock
          text="collapse in hours"
          highlight="collapse"
          highlightColor={COLORS.coral}
          startFrame={600}
          duration={72}
        />
      </Sequence>

      {/* Block 7: BODY 3 / TWIST (672-784 frames / 3.7 sec) */}
      <Sequence from={672} durationInFrames={112}>
        <TextBlock
          text="Yet life would"
          startFrame={672}
          duration={40}
        />
        <TextBlock
          text="still find a way"
          highlight="find"
          highlightColor={COLORS.green}
          startFrame={712}
          duration={72}
        />
        {frame >= 690 && frame < 784 && (
          <ImpactEffect frame={frame - 690} x={540} y={960} />
        )}
      </Sequence>

      {/* Block 8: CTA (784-900 frames / 3.9 sec) */}
      <Sequence from={784} durationInFrames={116}>
        <TextBlock
          text="Which scenario"
          startFrame={784}
          duration={40}
        />
        <TextBlock
          text="terrifies you most?"
          highlight="terrifies"
          highlightColor={COLORS.gold}
          startFrame={824}
          duration={76}
        />
      </Sequence>
    </AbsoluteFill>
  );
};