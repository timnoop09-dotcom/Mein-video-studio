import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const COLORS = {
  bg: '#0B1021',
  bgLight: '#162040',
  text: '#FFFFFF',
  cyan: '#38BDF8',
  gold: '#FBBF24',
  coral: '#FB7185',
  green: '#34D399',
};

interface TextProps {
  children: string;
  size?: number;
  color?: string;
  y?: number;
  opacity?: number;
}

const TextBlock: React.FC<TextProps> = ({ children, size = 48, color = COLORS.text, y = 200, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      top: y,
      left: 60,
      right: 60,
      fontSize: size,
      fontFamily: 'Inter, sans-serif',
      fontWeight: 'bold',
      color,
      textAlign: 'center',
      opacity,
      lineHeight: '1.3',
      textShadow: '0 2px 8px rgba(0,0,0,0.5)',
    }}
  >
    {children}
  </div>
);

const GradientBg: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      width: '100%',
      height: '100%',
      background: `linear-gradient(135deg, ${COLORS.bg} 0%, ${COLORS.bgLight} 100%)`,
      zIndex: -1,
    }}
  />
);

const ParticleField: React.FC<{ frame: number }> = ({ frame }) => {
  const particles = Array.from({ length: 12 }).map((_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const radius = 150 + Math.sin(frame / 30 + i) * 50;
    const x = 540 + Math.cos(angle) * radius;
    const y = 960 + Math.sin(angle) * radius;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: COLORS.cyan,
          opacity: 0.3 + Math.sin(frame / 20 + i) * 0.3,
          boxShadow: `0 0 8px ${COLORS.cyan}`,
        }}
      />
    );
  });
  return <>{particles}</>;
};

const Block1_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scale = interpolate(frame, [0, 20], [0.8, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity,
        }}
      >
        <TextBlock size={56} color={COLORS.cyan}>
          What if Earth
        </TextBlock>
        <TextBlock size={56} color={COLORS.text} y={280}>
          stopped rotating?
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 100,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: `radial-gradient(circle at 30% 30%, ${COLORS.gold}, ${COLORS.coral})`,
          opacity: 0.4,
          filter: 'blur(40px)',
        }}
      />
    </AbsoluteFill>
  );
};

const Block2_Lead: React.FC = () => {
  const frame = useCurrentFrame();
  const slideIn = interpolate(frame, [0, 20], [-100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ transform: `translateX(${slideIn}px)`, opacity }}>
        <TextBlock size={44} color={COLORS.text} y={300}>
          In 24 hours, every continent
        </TextBlock>
        <TextBlock size={44} color={COLORS.coral} y={420}>
          would freeze solid
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 150,
          right: 60,
          width: 120,
          height: 120,
          borderRadius: '50%',
          border: `3px solid ${COLORS.cyan}`,
          opacity: 0.5,
        }}
      />
    </AbsoluteFill>
  );
};

const Block3_Body1: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = spring({ fps: 30, frame, from: 0.9, to: 1, config: { damping: 0.8 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ transform: `scale(${scale})`, opacity }}>
        <TextBlock size={42} color={COLORS.text} y={250}>
          One side always faces
        </TextBlock>
        <TextBlock size={42} color={COLORS.green} y={360}>
          the Sun
        </TextBlock>
        <TextBlock size={36} color={COLORS.text} y={480}>
          Temperature: 250°C
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 200,
          left: 60,
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: COLORS.gold,
          opacity: 0.3,
          filter: 'blur(30px)',
        }}
      />
    </AbsoluteFill>
  );
};

const Block4_Loop1: React.FC = () => {
  const frame = useCurrentFrame();
  const bounce = spring({ fps: 30, frame, from: 0, to: 1, config: { damping: 0.6 } });
  const y = interpolate(bounce, [0, 1], [600, 400]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ position: 'absolute', top: y, left: 60, right: 60 }}>
        <TextBlock size={40} color={COLORS.coral}>
          But the other side?
        </TextBlock>
        <TextBlock size={40} color={COLORS.text} y={120}>
          Absolute darkness.
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          right: 100,
          width: 150,
          height: 150,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,0,0,0.8) 0%, transparent 70%)',
          opacity: 0.6,
        }}
      />
    </AbsoluteFill>
  );
};

const Block5_Body2: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rotate = interpolate(frame, [0, 100], [0, 360]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ opacity }}>
        <TextBlock size={42} color={COLORS.text} y={280}>
          Minus 150°C. Frozen
        </TextBlock>
        <TextBlock size={42} color={COLORS.cyan} y={390}>
          methane oceans
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: '50%',
          transform: `translateX(-50%) rotate(${rotate}deg)`,
          width: 100,
          height: 100,
          borderRadius: '50%',
          border: `2px solid ${COLORS.cyan}`,
          opacity: 0.3,
        }}
      />
    </AbsoluteFill>
  );
};

const Block6_Loop2: React.FC = () => {
  const frame = useCurrentFrame();
  const slideUp = interpolate(frame, [0, 25], [200, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ transform: `translateY(${slideUp}px)`, opacity }}>
        <TextBlock size={40} color={COLORS.gold}>
          Humanity has 72 hours
        </TextBlock>
        <TextBlock size={40} color={COLORS.text} y={120}>
          before the last breath
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 200,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${COLORS.coral}, transparent)`,
          opacity: 0.6,
        }}
      />
    </AbsoluteFill>
  );
};

const Block7_Body3: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = spring({ fps: 30, frame, from: 0.5, to: 1, config: { damping: 0.7 } });
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ transform: `scale(${scale})`, opacity }}>
        <TextBlock size={44} color={COLORS.coral} y={250}>
          Underground cities
        </TextBlock>
        <TextBlock size={44} color={COLORS.text} y={360}>
          become the only refuge
        </TextBlock>
        <TextBlock size={32} color={COLORS.green} y={480}>
          But can we survive in the dark?
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 60,
          width: 120,
          height: 120,
          borderRadius: '8px',
          background: `linear-gradient(45deg, ${COLORS.cyan}, ${COLORS.gold})`,
          opacity: 0.2,
          filter: 'blur(25px)',
        }}
      />
    </AbsoluteFill>
  );
};

const Block8_CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scale = spring({ fps: 30, frame, from: 0.9, to: 1, config: { damping: 0.8 } });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgLight})` }}>
      <ParticleField frame={frame} />
      <div style={{ transform: `scale(${scale})`, opacity }}>
        <TextBlock size={48} color={COLORS.cyan} y={350}>
          Would you survive?
        </TextBlock>
        <TextBlock size={36} color={COLORS.text} y={500}>
          Comment your answer below
        </TextBlock>
        <TextBlock size={32} color={COLORS.coral} y={620}>
          Follow for more What-ifs
        </TextBlock>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '30%',
          background: `linear-gradient(to top, ${COLORS.cyan}, transparent)`,
          opacity: 0.1,
        }}
      />
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  const blockDuration = 112; // ~3.7 seconds per block

  return (
    <AbsoluteFill style={{ background: COLORS.bg, overflow: 'hidden' }}>
      <Sequence from={0} durationInFrames={blockDuration}>
        <Block1_Hook />
      </Sequence>
      <Sequence from={blockDuration} durationInFrames={blockDuration}>
        <Block2_Lead />
      </Sequence>
      <Sequence from={blockDuration * 2} durationInFrames={blockDuration}>
        <Block3_Body1 />
      </Sequence>
      <Sequence from={blockDuration * 3} durationInFrames={blockDuration}>
        <Block4_Loop1 />
      </Sequence>
      <Sequence from={blockDuration * 4} durationInFrames={blockDuration}>
        <Block5_Body2 />
      </Sequence>
      <Sequence from={blockDuration * 5} durationInFrames={blockDuration}>
        <Block6_Loop2 />
      </Sequence>
      <Sequence from={blockDuration * 6} durationInFrames={blockDuration}>
        <Block7_Body3 />
      </Sequence>
      <Sequence from={blockDuration * 7} durationInFrames={blockDuration}>
        <Block8_CTA />
      </Sequence>
    </AbsoluteFill>
  );
};