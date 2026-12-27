import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  // Color palette
  const colors = {
    bg: '#0B1021',
    textMain: '#FFFFFF',
    accent1: '#38BDF8', // Cyan
    accent2: '#FB7185', // Coral
    accent3: '#FBBF24', // Gold
  };

  // Block timing (900 frames total, ~112 frames per block)
  const blockDurations = [112, 112, 112, 112, 112, 112, 112, 112];
  let blockStarts = [0];
  for (let i = 1; i < blockDurations.length; i++) {
    blockStarts.push(blockStarts[i - 1] + blockDurations[i - 1]);
  }

  const getBlockProgress = (blockIndex: number) => {
    const start = blockStarts[blockIndex];
    const end = start + blockDurations[blockIndex];
    if (frame < start || frame >= end) return -1;
    return (frame - start) / blockDurations[blockIndex];
  };

  // Animated counter component
  const AnimatedCounter = ({ value, duration }: { value: number; duration: number }) => {
    const displayValue = Math.floor(interpolate(frame, [0, duration], [0, value]));
    return <span>{displayValue}</span>;
  };

  // Breathing idle animation for elements
  const breathe = (baseScale: number = 1) => {
    return baseScale + Math.sin(frame * 0.03) * 0.02;
  };

  // Spring pop for text emphasis
  const popScale = (blockIndex: number) => {
    const progress = getBlockProgress(blockIndex);
    if (progress < 0 || progress > 0.15) return 1;
    return 1 + spring({ frame: frame - blockStarts[blockIndex], fps, config: { damping: 8, mass: 0.5 } }) * 0.15;
  };

  // Glow effect for accent words
  const GlowText = ({ text, color, scale = 1 }: { text: string; color: string; scale?: number }) => (
    <span
      style={{
        color,
        textShadow: `0 0 20px ${color}, 0 0 40px ${color}`,
        transform: `scale(${scale})`,
        display: 'inline-block',
        fontWeight: 'bold',
      }}
    >
      {text}
    </span>
  );

  // Scene: Block 1 - Hook (What if gravity disappeared?)
  const Block1 = () => {
    const progress = getBlockProgress(0);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const scale = interpolate(progress, [0, 0.2], [0.8, 1]);

    return (
      <Sequence from={blockStarts[0]} durationInFrames={blockDurations[0]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          {/* Background gradient effect */}
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: `radial-gradient(circle at 50% 50%, ${colors.accent1}20 0%, transparent 70%)`,
            }}
          />
          {/* Main text */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${scale})`,
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 72,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
                lineHeight: 1.2,
                marginBottom: 20,
              }}
            >
              What if{' '}
              <GlowText text="gravity" color={colors.accent1} scale={popScale(0)} />
              {' '}disappeared?
            </div>
          </div>
          {/* Floating particles */}
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: colors.accent1,
                left: `${20 + i * 15}%`,
                top: `${30 + Math.sin(frame * 0.02 + i) * 20}%`,
                opacity: 0.6,
              }}
            />
          ))}
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 2 - Lead (Gravity holds everything together)
  const Block2 = () => {
    const progress = getBlockProgress(1);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const yPos = interpolate(progress, [0, 1], [100, 0]);

    return (
      <Sequence from={blockStarts[1]} durationInFrames={blockDurations[1]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, calc(-50% + ${yPos}px))`,
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
                lineHeight: 1.3,
              }}
            >
              Gravity holds us to Earth, keeps planets in orbit, and shapes the universe.
            </div>
            <div
              style={{
                fontSize: 48,
                color: colors.accent2,
                fontWeight: 'bold',
                marginTop: 20,
                textShadow: `0 0 20px ${colors.accent2}`,
              }}
            >
              Without it? Chaos.
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 3 - Body 1 (Earth flies away)
  const Block3 = () => {
    const progress = getBlockProgress(2);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const earthX = interpolate(progress, [0, 0.5, 1], [0, 100, 400]);
    const earthRotation = frame * 2;

    return (
      <Sequence from={blockStarts[2]} durationInFrames={blockDurations[2]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          {/* Earth planet */}
          <div
            style={{
              position: 'absolute',
              left: `calc(20% + ${earthX}px)`,
              top: '40%',
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: `radial-gradient(circle at 35% 35%, #4ade80, #22c55e)`,
              boxShadow: `0 0 60px ${colors.accent3}, inset -20px -20px 40px rgba(0,0,0,0.3)`,
              transform: `rotate(${earthRotation}deg)`,
            }}
          >
            {/* Ocean spots */}
            <div
              style={{
                position: 'absolute',
                width: 40,
                height: 50,
                background: '#38BDF8',
                borderRadius: '50%',
                top: '20%',
                left: '30%',
                opacity: 0.7,
              }}
            />
          </div>
          {/* Text */}
          <div
            style={{
              position: 'absolute',
              top: '20%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
              }}
            >
              In one second, Earth would{' '}
              <GlowText text="drift away" color={colors.accent2} /> from the Sun.
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 4 - Open Loop 1 (But that's not the worst part)
  const Block4 = () => {
    const progress = getBlockProgress(3);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const scale = breathe(1);

    return (
      <Sequence from={blockStarts[3]} durationInFrames={blockDurations[3]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${scale})`,
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 60,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
                lineHeight: 1.3,
              }}
            >
              But that's not even the
              <div style={{ color: colors.accent1, marginTop: 10 }}>craziest part.</div>
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 5 - Body 2 (Your body explodes)
  const Block5 = () => {
    const progress = getBlockProgress(4);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const particleCount = 12;
    const particles = [...Array(particleCount)].map((_, i) => {
      const angle = (i / particleCount) * Math.PI * 2;
      const distance = interpolate(progress, [0.3, 1], [0, 300]);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      return { x, y };
    });

    return (
      <Sequence from={blockStarts[4]} durationInFrames={blockDurations[4]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          {/* Explosion particles */}
          {particles.map((p, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: colors.accent2,
                left: `calc(50% + ${p.x}px)`,
                top: `calc(45% + ${p.y}px)`,
                boxShadow: `0 0 20px ${colors.accent2}`,
                opacity: 0.8,
              }}
            />
          ))}
          {/* Text */}
          <div
            style={{
              position: 'absolute',
              top: '20%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
                lineHeight: 1.3,
              }}
            >
              Your body would <GlowText text="explode." color={colors.accent2} />
            </div>
            <div
              style={{
                fontSize: 40,
                color: colors.accent3,
                marginTop: 15,
                fontFamily: 'Inter',
              }}
            >
              Instantly.
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 6 - Open Loop 2 (Why?)
  const Block6 = () => {
    const progress = getBlockProgress(5);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const questionScale = interpolate(progress, [0.2, 0.4], [0.5, 1]);

    return (
      <Sequence from={blockStarts[5]} durationInFrames={blockDurations[5]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${questionScale})`,
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 80,
                fontWeight: 'bold',
                color: colors.accent1,
                fontFamily: 'Inter',
                textShadow: `0 0 40px ${colors.accent1}`,
              }}
            >
              Why?
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 7 - Body 3 (The twist: pressure inside)
  const Block7 = () => {
    const progress = getBlockProgress(6);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const bodyScale = interpolate(progress, [0, 0.4], [1, 1.1]);

    return (
      <Sequence from={blockStarts[6]} durationInFrames={blockDurations[6]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          {/* Pressure waves */}
          {[1, 2, 3].map((ring) => (
            <div
              key={ring}
              style={{
                position: 'absolute',
                width: 200 + ring * 100,
                height: 200 + ring * 100,
                borderRadius: '50%',
                border: `2px solid ${colors.accent2}`,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                opacity: 0.3 - ring * 0.08,
              }}
            />
          ))}
          {/* Text */}
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
                lineHeight: 1.3,
              }}
            >
              Atmospheric pressure pushes <GlowText text="inward" color={colors.accent2} /> on us constantly.
            </div>
            <div
              style={{
                fontSize: 48,
                color: colors.accent3,
                marginTop: 20,
                fontFamily: 'Inter',
              }}
            >
              Without gravity, that pressure has nowhere to go.
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  // Scene: Block 8 - CTA & Conclusion
  const Block8 = () => {
    const progress = getBlockProgress(7);
    if (progress < 0) return null;

    const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const finalScale = interpolate(progress, [0, 0.3], [0.8, 1]);

    return (
      <Sequence from={blockStarts[7]} durationInFrames={blockDurations[7]}>
        <AbsoluteFill style={{ background: colors.bg, opacity }}>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${finalScale})`,
              textAlign: 'center',
              width: '90%',
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: 'bold',
                color: colors.textMain,
                fontFamily: 'Inter',
                lineHeight: 1.4,
                marginBottom: 20,
              }}
            >
              Gravity isn't just a force—it's what keeps us <GlowText text="alive." color={colors.accent1} />
            </div>
            <div
              style={{
                fontSize: 44,
                color: colors.accent3,
                fontFamily: 'Inter',
                fontWeight: 'bold',
                marginTop: 30,
                textShadow: `0 0 20px ${colors.accent3}`,
              }}
            >
              Follow for more impossible scenarios.
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  };

  return (
    <AbsoluteFill style={{ background: colors.bg }}>
      <Block1 />
      <Block2 />
      <Block3 />
      <Block4 />
      <Block5 />
      <Block6 />
      <Block7 />
      <Block8 />
    </AbsoluteFill>
  );
};

export { MainVideo };