import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  bg: '#0B1021',
  text: '#FFFFFF',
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
  const isActive = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / 15));

  const opacity = isActive ? interpolate(progress, [0, 1], [0, 1]) : 0;
  const scale = isActive ? interpolate(progress, [0, 1], [0.95, 1]) : 0.95;

  const parts = text.split(new RegExp(`(${highlight})`, 'gi'));

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 120,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <div
          style={{
            fontSize: 54,
            fontWeight: 'bold',
            color: COLORS.text,
            textAlign: 'center',
            lineHeight: 1.3,
            maxWidth: '90%',
            fontFamily: 'Inter, sans-serif',
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
          }}
        >
          {parts.map((part, i) =>
            part.toLowerCase() === highlight?.toLowerCase() ? (
              <span key={i} style={{ color: highlightColor }}>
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
}> = ({ startFrame, duration }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;
  const progress = (frame - startFrame) / duration;

  const scale = isActive ? spring({ frame: frame - startFrame, fps: 30, config: { damping: 0.8 } }) : 0;
  const rotation = isActive ? progress * 360 : 0;
  const y = isActive ? interpolate(progress, [0, 1], [-200, 0]) : -200;

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, ${COLORS.cyan}, ${COLORS.coral})`,
            opacity: 0.6,
            transform: `scale(${scale}) rotate(${rotation}deg) translateY(${y}px)`,
            filter: 'blur(2px)',
          }}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

const Particle: React.FC<{
  startFrame: number;
  duration: number;
  delay: number;
  color: string;
}> = ({ startFrame, duration, delay, color }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame + delay && frame < startFrame + duration;
  const progress = Math.max(0, (frame - startFrame - delay) / (duration - delay));

  const x = Math.sin(progress * Math.PI * 4) * 150;
  const y = progress * 400;
  const opacity = isActive ? interpolate(progress, [0, 0.8, 1], [1, 1, 0]) : 0;

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: color,
            opacity,
            transform: `translate(${x}px, ${y}px)`,
            boxShadow: `0 0 20px ${color}`,
          }}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: COLORS.bg, overflow: 'hidden' }}>
      {/* Block 1: Hook (0-112 frames) */}
      <TextBlock
        text="What if Earth stopped rotating?"
        highlight="stopped rotating"
        highlightColor={COLORS.coral}
        startFrame={0}
        duration={112}
      />
      <AnimatedShape startFrame={0} duration={112} />

      {/* Block 2: Lead (112-224 frames) */}
      <TextBlock
        text="In 24 hours, civilization collapses."
        highlight="24 hours"
        highlightColor={COLORS.gold}
        startFrame={112}
        duration={112}
      />
      <Particle startFrame={112} duration={112} delay={20} color={COLORS.cyan} />
      <Particle startFrame={112} duration={112} delay={40} color={COLORS.gold} />

      {/* Block 3: Body 1 (224-336 frames) */}
      <TextBlock
        text="One side bakes at 250°F, the other freezes at -250°F."
        highlight="bakes"
        highlightColor={COLORS.coral}
        startFrame={224}
        duration={112}
      />
      <Particle startFrame={224} duration={112} delay={0} color={COLORS.coral} />
      <Particle startFrame={224} duration={112} delay={30} color={COLORS.green} />

      {/* Block 4: Open Loop 1 (336-420 frames) */}
      <TextBlock
        text="But the worst part? The atmosphere rips apart."
        highlight="atmosphere"
        highlightColor={COLORS.green}
        startFrame={336}
        duration={84}
      />

      {/* Block 5: Body 2 (420-532 frames) */}
      <TextBlock
        text="Winds reach 1,000 mph. Oceans drain into space."
        highlight="1,000 mph"
        highlightColor={COLORS.cyan}
        startFrame={420}
        duration={112}
      />
      <Particle startFrame={420} duration={112} delay={15} color={COLORS.cyan} />
      <Particle startFrame={420} duration={112} delay={45} color={COLORS.coral} />

      {/* Block 6: Open Loop 2 (532-616 frames) */}
      <TextBlock
        text="Humanity has exactly one hour to escape."
        highlight="one hour"
        highlightColor={COLORS.gold}
        startFrame={532}
        duration={84}
      />

      {/* Block 7: Body 3 (616-728 frames) */}
      <TextBlock
        text="Only the wealthy reach the bunkers. The rest face oblivion."
        highlight="bunkers"
        highlightColor={COLORS.coral}
        startFrame={616}
        duration={112}
      />
      <Particle startFrame={616} duration={112} delay={10} color={COLORS.green} />
      <Particle startFrame={616} duration={112} delay={40} color={COLORS.gold} />
      <Particle startFrame={616} duration={112} delay={70} color={COLORS.cyan} />

      {/* Block 8: CTA (728-900 frames) */}
      <TextBlock
        text="Could you survive? Comment below."
        highlight="survive"
        highlightColor={COLORS.green}
        startFrame={728}
        duration={172}
      />
      <AnimatedShape startFrame={728} duration={172} />
    </AbsoluteFill>
  );
};