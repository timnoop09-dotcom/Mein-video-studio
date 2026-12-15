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

interface TextBlockProps {
  text: string;
  highlightWord?: string;
  highlightColor?: string;
  startFrame: number;
  duration: number;
  fontSize?: number;
}

const TextBlock: React.FC<TextBlockProps> = ({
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
  const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const scale = spring({ fps: 30, frame: frame - startFrame, config: { damping: 0.8, mass: 1 } });

  const parts = highlightWord ? text.split(new RegExp(`(${highlightWord})`, 'gi')) : [text];

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transform: `scale(${0.95 + scale * 0.05})`,
      }}
    >
      <div
        style={{
          textAlign: 'center',
          fontSize,
          fontWeight: 'bold',
          fontFamily: 'Inter, sans-serif',
          color: COLORS.lightText,
          textShadow: `0 4px 8px rgba(0,0,0,0.5)`,
          padding: '0 60px',
          lineHeight: 1.3,
          maxWidth: '90%',
        }}
      >
        {parts.map((part, i) =>
          part.toLowerCase() === highlightWord?.toLowerCase() ? (
            <span key={i} style={{ color: highlightColor, fontSize: fontSize * 1.1 }}>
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

interface SceneProps {
  startFrame: number;
  duration: number;
  bgColor?: string;
  children?: React.ReactNode;
}

const Scene: React.FC<SceneProps> = ({ startFrame, duration, bgColor = COLORS.darkBg, children }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;

  if (!isActive) return null;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {children}
    </AbsoluteFill>
  );
};

interface AnimatedCircleProps {
  startFrame: number;
  duration: number;
  x: number;
  y: number;
  radius: number;
  color: string;
}

const AnimatedCircle: React.FC<AnimatedCircleProps> = ({ startFrame, duration, x, y, radius, color }) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));
  const scale = spring({ fps: 30, frame: frame - startFrame, config: { damping: 0.7, mass: 0.8 } });
  const opacity = interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x - radius,
        top: y - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: '50%',
        backgroundColor: color,
        opacity,
        transform: `scale(${0.8 + scale * 0.2})`,
        boxShadow: `0 0 ${radius * 0.5}px ${color}`,
      }}
    />
  );
};

interface AnimatedLineProps {
  startFrame: number;
  duration: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  strokeWidth?: number;
}

const AnimatedLine: React.FC<AnimatedLineProps> = ({
  startFrame,
  duration,
  x1,
  y1,
  x2,
  y2,
  color,
  strokeWidth = 3,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));
  const pathLength = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity,
      }}
    >
      <line
        x1={x1}
        y1={y1}
        x2={x1 + (x2 - x1) * progress}
        y2={y1 + (y2 - y1) * progress}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.darkBg, overflow: 'hidden' }}>
      {/* BLOCK 1: HOOK (0-112 frames) */}
      <Sequence from={0} durationInFrames={112}>
        <Scene startFrame={0} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnimatedCircle startFrame={0} duration={112} x={540} y={400} radius={120} color={COLORS.cyan} />
            <AnimatedCircle startFrame={20} duration={92} x={540} y={400} radius={100} color={COLORS.coral} />
            <AnimatedCircle startFrame={40} duration={72} x={540} y={400} radius={80} color={COLORS.gold} />
          </AbsoluteFill>
          <TextBlock
            text="What if the Sun vanished?"
            highlightWord="vanished"
            highlightColor={COLORS.coral}
            startFrame={0}
            duration={112}
            fontSize={56}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 2: LEAD (112-224 frames) */}
      <Sequence from={112} durationInFrames={112}>
        <Scene startFrame={112} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '40px',
            }}
          >
            <AnimatedLine
              startFrame={112}
              duration={112}
              x1={270}
              y1={600}
              x2={810}
              y2={600}
              color={COLORS.gold}
              strokeWidth={4}
            />
          </AbsoluteFill>
          <TextBlock
            text="Earth would freeze in 8 minutes."
            highlightWord="8 minutes"
            highlightColor={COLORS.gold}
            startFrame={112}
            duration={112}
            fontSize={52}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 3: BODY 1 (224-336 frames) */}
      <Sequence from={224} durationInFrames={112}>
        <Scene startFrame={224} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnimatedCircle startFrame={224} duration={112} x={540} y={500} radius={140} color={COLORS.green} />
            <AnimatedCircle startFrame={240} duration={96} x={540} y={500} radius={110} color={COLORS.cyan} />
          </AbsoluteFill>
          <TextBlock
            text="All light and heat would stop instantly."
            highlightWord="instantly"
            highlightColor={COLORS.cyan}
            startFrame={224}
            duration={112}
            fontSize={50}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 4: OPEN LOOP 1 (336-448 frames) */}
      <Sequence from={336} durationInFrames={112}>
        <Scene startFrame={336} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnimatedLine
              startFrame={336}
              duration={112}
              x1={150}
              y1={400}
              x2={930}
              y2={400}
              color={COLORS.coral}
              strokeWidth={5}
            />
          </AbsoluteFill>
          <TextBlock
            text="But here's the twist..."
            highlightWord="twist"
            highlightColor={COLORS.coral}
            startFrame={336}
            duration={112}
            fontSize={54}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 5: BODY 2 (448-560 frames) */}
      <Sequence from={448} durationInFrames={112}>
        <Scene startFrame={448} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '30px',
            }}
          >
            <AnimatedCircle startFrame={448} duration={112} x={540} y={450} radius={130} color={COLORS.gold} />
            <AnimatedCircle startFrame={468} duration={92} x={540} y={450} radius={100} color={COLORS.green} />
          </AbsoluteFill>
          <TextBlock
            text="Earth's core would still radiate heat."
            highlightWord="core"
            highlightColor={COLORS.gold}
            startFrame={448}
            duration={112}
            fontSize={50}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 6: OPEN LOOP 2 (560-672 frames) */}
      <Sequence from={560} durationInFrames={112}>
        <Scene startFrame={560} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnimatedCircle startFrame={560} duration={112} x={540} y={500} radius={150} color={COLORS.cyan} />
            <AnimatedCircle startFrame={580} duration={92} x={540} y={500} radius={120} color={COLORS.coral} />
          </AbsoluteFill>
          <TextBlock
            text="Life would adapt in ways you'd never expect."
            highlightWord="adapt"
            highlightColor={COLORS.green}
            startFrame={560}
            duration={112}
            fontSize={48}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 7: BODY 3 / PAYOFF (672-784 frames) */}
      <Sequence from={672} durationInFrames={112}>
        <Scene startFrame={672} duration={112} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '40px',
            }}
          >
            <AnimatedLine
              startFrame={672}
              duration={112}
              x1={200}
              y1={350}
              x2={880}
              y2={350}
              color={COLORS.gold}
              strokeWidth={4}
            />
            <AnimatedLine
              startFrame={692}
              duration={92}
              x1={200}
              y1={650}
              x2={880}
              y2={650}
              color={COLORS.cyan}
              strokeWidth={4}
            />
          </AbsoluteFill>
          <TextBlock
            text="Deep-sea creatures would thrive without sunlight."
            highlightWord="thrive"
            highlightColor={COLORS.green}
            startFrame={672}
            duration={112}
            fontSize={48}
          />
        </Scene>
      </Sequence>

      {/* BLOCK 8: CTA (784-900 frames) */}
      <Sequence from={784} durationInFrames={116}>
        <Scene startFrame={784} duration={116} bgColor={COLORS.darkBg}>
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '50px',
            }}
          >
            <AnimatedCircle startFrame={784} duration={116} x={540} y={400} radius={160} color={COLORS.coral} />
            <AnimatedCircle startFrame={804} duration={96} x={540} y={400} radius={130} color={COLORS.gold} />
            <AnimatedCircle startFrame={824} duration={76} x={540} y={400} radius={100} color={COLORS.cyan} />
          </AbsoluteFill>
          <TextBlock
            text="What would YOU do? Comment below."
            highlightWord="YOU"
            highlightColor={COLORS.coral}
            startFrame={784}
            duration={116}
            fontSize={52}
          />
        </Scene>
      </Sequence>
    </AbsoluteFill>
  );
};