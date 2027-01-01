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

interface TextProps {
  children: string;
  highlightWord?: string;
  highlightColor?: string;
  fontSize?: number;
  y?: number;
  opacity?: number;
}

const HighlightText: React.FC<TextProps> = ({
  children,
  highlightWord,
  highlightColor = COLORS.cyan,
  fontSize = 48,
  y = 200,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const words = children.split(' ');

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 60,
        right: 60,
        textAlign: 'center',
        fontSize,
        fontWeight: 'bold',
        fontFamily: 'Inter, sans-serif',
        color: COLORS.lightText,
        opacity,
        textShadow: '0 2px 8px rgba(0,0,0,0.6)',
        lineHeight: '1.2',
        zIndex: 10,
      }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          style={{
            color: highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase()) ? highlightColor : COLORS.lightText,
            fontWeight: highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase()) ? '900' : '700',
            marginRight: '0.3em',
            textShadow: highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase())
              ? `0 0 12px ${highlightColor}80`
              : '0 2px 8px rgba(0,0,0,0.6)',
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

const AnimatedCircle: React.FC<{ x: number; y: number; radius: number; color: string; delay: number }> = ({
  x,
  y,
  radius,
  color,
  delay,
}) => {
  const frame = useCurrentFrame();
  const scale = spring({ fps: 30, frame: frame - delay, config: { damping: 0.6, mass: 1, tension: 200 } });
  const opacity = interpolate(frame - delay, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        left: x - radius / 2,
        top: y - radius / 2,
        width: radius,
        height: radius,
        borderRadius: '50%',
        backgroundColor: color,
        opacity: opacity * (0.6 + scale * 0.4),
        boxShadow: `0 0 ${20 * scale}px ${color}80`,
        transform: `scale(${scale})`,
      }}
    />
  );
};

const CartoonCharacter: React.FC<{ x: number; y: number; emotion: 'shocked' | 'thinking' | 'happy' }> = ({
  x,
  y,
  emotion,
}) => {
  const frame = useCurrentFrame();
  const bobbing = Math.sin(frame * 0.05) * 8;
  const blink = (Math.floor(frame / 20) % 5) === 4 ? 0.2 : 1;

  const eyeY = emotion === 'shocked' ? -12 : emotion === 'thinking' ? -8 : -10;
  const mouthY = emotion === 'shocked' ? 15 : emotion === 'thinking' ? 12 : 14;
  const mouthWidth = emotion === 'shocked' ? 20 : emotion === 'thinking' ? 8 : 16;

  return (
    <svg
      width={80}
      height={100}
      style={{
        position: 'absolute',
        left: x,
        top: y + bobbing,
        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
      }}
      viewBox="0 0 80 100"
    >
      {/* Head */}
      <circle cx="40" cy="35" r="28" fill="#FFFFFF" stroke="#1a1a2e" strokeWidth="3" />
      {/* Eyes */}
      <circle cx="30" cy={eyeY + 35} r="6" fill="#1a1a2e" opacity={blink} />
      <circle cx="50" cy={eyeY + 35} r="6" fill="#1a1a2e" opacity={blink} />
      {/* Eye shine */}
      <circle cx="31" cy={eyeY + 34} r="2" fill="#FFFFFF" />
      <circle cx="51" cy={eyeY + 34} r="2" fill="#FFFFFF" />
      {/* Mouth */}
      <ellipse cx="40" cy={mouthY + 35} rx={mouthWidth / 2} ry="4" fill="#1a1a2e" />
      {/* Blush */}
      {emotion === 'happy' && (
        <>
          <circle cx="18" cy="40" r="6" fill="#FB7185" opacity="0.5" />
          <circle cx="62" cy="40" r="6" fill="#FB7185" opacity="0.5" />
        </>
      )}
      {/* Body */}
      <rect x="28" y="65" width="24" height="30" rx="4" fill="#38BDF8" stroke="#1a1a2e" strokeWidth="2" />
      {/* Arms */}
      <line x1="28" y1="75" x2="10" y2="65" stroke="#1a1a2e" strokeWidth="3" strokeLinecap="round" />
      <line x1="52" y1="75" x2="70" y2="65" stroke="#1a1a2e" strokeWidth="3" strokeLinecap="round" />
      {/* Legs */}
      <line x1="32" y1="95" x2="28" y2="110" stroke="#1a1a2e" strokeWidth="3" strokeLinecap="round" />
      <line x1="48" y1="95" x2="52" y2="110" stroke="#1a1a2e" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

const GradientBackground: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.darkBg} 0%, #162040 50%, #0d1929 100%)`,
      }}
    >
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            opacity: 0.05,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `radial-gradient(circle, ${COLORS.cyan} 0%, transparent 70%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.darkBg, overflow: 'hidden' }}>
      <GradientBackground />

      {/* Block 1: Hook (0-112 frames) */}
      <Sequence from={0} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="disappeared"
            highlightColor={COLORS.coral}
            fontSize={56}
            y={300}
            opacity={interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' })}
          >
            What if the Sun disappeared?
          </HighlightText>
          <div
            style={{
              position: 'absolute',
              width: 140,
              height: 140,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${COLORS.gold} 0%, ${COLORS.coral} 100%)`,
              left: '50%',
              top: '150px',
              transform: `translateX(-50%) scale(${interpolate(frame, [0, 40], [0, 1], { extrapolateRight: 'clamp' })})`,
              boxShadow: `0 0 80px ${COLORS.gold}`,
              opacity: interpolate(frame, [80, 112], [1, 0.3], { extrapolateLeft: 'clamp' }),
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Block 2: Lead (112-224 frames) */}
      <Sequence from={112} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="8 minutes"
            highlightColor={COLORS.green}
            fontSize={48}
            y={280}
            opacity={1}
          >
            In 8 minutes, Earth goes dark.
          </HighlightText>
          <div
            style={{
              position: 'absolute',
              width: 300,
              height: 300,
              borderRadius: '50%',
              background: `radial-gradient(circle, #4a5568 0%, #1a202c 100%)`,
              left: '50%',
              top: '100px',
              transform: `translateX(-50%) scale(${interpolate(frame - 112, [0, 112], [1, 1.1], { extrapolateRight: 'clamp' })})`,
              boxShadow: `0 0 60px rgba(0,0,0,0.8)`,
            }}
          />
          <CartoonCharacter x={150} y={500} emotion="shocked" />
        </AbsoluteFill>
      </Sequence>

      {/* Block 3: Body 1 (224-336 frames) */}
      <Sequence from={224} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="temperature"
            highlightColor={COLORS.cyan}
            fontSize={46}
            y={280}
            opacity={1}
          >
            Temperature drops 200°C instantly.
          </HighlightText>
          <div
            style={{
              position: 'absolute',
              left: 100,
              top: 150,
              fontSize: 32,
              fontWeight: 'bold',
              color: COLORS.cyan,
              fontFamily: 'Inter, sans-serif',
              textShadow: '0 0 10px #38BDF8',
            }}
          >
            -200°C
          </div>
          {[...Array(12)].map((_, i) => (
            <AnimatedCircle
              key={i}
              x={200 + Math.random() * 600}
              y={300 + Math.random() * 400}
              radius={Math.random() * 40 + 20}
              color={COLORS.cyan}
              delay={i * 8}
            />
          ))}
        </AbsoluteFill>
      </Sequence>

      {/* Block 4: Open Loop 1 (336-448 frames) */}
      <Sequence from={336} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="But"
            highlightColor={COLORS.coral}
            fontSize={50}
            y={300}
            opacity={1}
          >
            But that's not the worst part.
          </HighlightText>
          <CartoonCharacter x={400} y={550} emotion="thinking" />
        </AbsoluteFill>
      </Sequence>

      {/* Block 5: Body 2 (448-560 frames) */}
      <Sequence from={448} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="oxygen"
            highlightColor={COLORS.green}
            fontSize={48}
            y={280}
            opacity={1}
          >
            Oxygen freezes. Oceans turn to ice.
          </HighlightText>
          <div
            style={{
              position: 'absolute',
              width: 280,
              height: 180,
              left: '50%',
              top: '150px',
              transform: `translateX(-50%)`,
              background: `linear-gradient(to bottom, #e0f2fe 0%, #7dd3fc 50%, #0284c7 100%)`,
              borderRadius: '20px',
              boxShadow: `0 0 40px ${COLORS.cyan}`,
              opacity: interpolate(frame - 448, [0, 112], [0.5, 1], { extrapolateRight: 'clamp' }),
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Block 6: Open Loop 2 (560-672 frames) */}
      <Sequence from={560} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="survive"
            highlightColor={COLORS.gold}
            fontSize={52}
            y={300}
            opacity={1}
          >
            Could anything survive?
          </HighlightText>
          <CartoonCharacter x={300} y={550} emotion="thinking" />
        </AbsoluteFill>
      </Sequence>

      {/* Block 7: Body 3 (672-784 frames) */}
      <Sequence from={672} durationInFrames={112}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="deep-sea"
            highlightColor={COLORS.green}
            fontSize={48}
            y={260}
            opacity={1}
          >
            Deep-sea vents would keep some life alive.
          </HighlightText>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '450px',
              transform: `translateX(-50%)`,
              fontSize: 14,
              color: COLORS.green,
              fontFamily: 'Inter, sans-serif',
              textAlign: 'center',
              maxWidth: 400,
              opacity: interpolate(frame - 672, [0, 80], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            Extremophile bacteria thrive on geothermal energy 5km below the ocean floor.
          </div>
          <CartoonCharacter x={200} y={550} emotion="happy" />
        </AbsoluteFill>
      </Sequence>

      {/* Block 8: CTA (784-900 frames) */}
      <Sequence from={784} durationInFrames={116}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <HighlightText
            highlightWord="Save"
            highlightColor={COLORS.coral}
            fontSize={54}
            y={350}
            opacity={interpolate(frame - 784, [0, 30], [0, 1], { extrapolateRight: 'clamp' })}
          >
            Save this. Share your theory.
          </HighlightText>
          <div
            style={{
              position: 'absolute',
              bottom: 80,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: 16,
              color: COLORS.cyan,
              fontFamily: 'Inter, sans-serif',
              fontWeight: '600',
              opacity: interpolate(frame - 784, [40, 116], [0, 1], { extrapolateLeft: 'clamp' }),
            }}
          >
            Follow for more What-ifs
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};