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

const Text: React.FC<{ text: string; highlightWord?: string; highlightColor?: string; size?: number; opacity?: number; y?: number }> = ({
  text,
  highlightWord,
  highlightColor = COLORS.cyan,
  size = 56,
  opacity = 1,
  y = 200,
}) => {
  const frame = useCurrentFrame();
  const scale = spring({ fps: 30, frame, from: 0.8, to: 1, durationInFrames: 20 });
  const alpha = interpolate(frame, [0, 15], [0, opacity], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const parts = highlightWord ? text.split(new RegExp(`(${highlightWord})`, 'gi')) : [text];

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontSize: size,
        fontWeight: 'bold',
        fontFamily: 'Inter, sans-serif',
        color: COLORS.textMain,
        opacity: alpha,
        transform: `scale(${scale})`,
        textShadow: `0 4px 12px rgba(0,0,0,0.6)`,
        lineHeight: '1.2',
        paddingX: 60,
      }}
    >
      {parts.map((part, idx) => (
        <span
          key={idx}
          style={{
            color: highlightWord && part.toLowerCase() === highlightWord.toLowerCase() ? highlightColor : COLORS.textMain,
            textShadow:
              highlightWord && part.toLowerCase() === highlightWord.toLowerCase()
                ? `0 0 20px ${highlightColor}, 0 4px 12px rgba(0,0,0,0.6)`
                : `0 4px 12px rgba(0,0,0,0.6)`,
          }}
        >
          {part}
        </span>
      ))}
    </div>
  );
};

const CartoonCharacter: React.FC<{ x: number; y: number; emotion: 'neutral' | 'shocked' | 'happy' | 'thinking'; scale?: number; color?: string }> = ({
  x,
  y,
  emotion,
  scale = 1,
  color = '#FF6B9D',
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.05) * 3;
  const blink = Math.abs(Math.sin(frame * 0.08)) > 0.7 ? 0.1 : 1;

  const eyeOffsets = {
    neutral: { x: 0, y: 0 },
    shocked: { x: 0, y: -8 },
    happy: { x: 0, y: 2 },
    thinking: { x: -5, y: -3 },
  };

  const eyeOffset = eyeOffsets[emotion];
  const browRotation = emotion === 'shocked' ? -15 : emotion === 'thinking' ? 20 : 0;
  const mouthHeight = emotion === 'happy' ? 12 : emotion === 'shocked' ? 20 : 6;

  return (
    <svg
      width={120 * scale}
      height={140 * scale}
      viewBox="0 0 120 140"
      style={{
        position: 'absolute',
        left: x,
        top: y + breathe,
        filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.3))',
      }}
    >
      {/* Head */}
      <circle cx="60" cy="50" r="45" fill={color} stroke="#1a1a1a" strokeWidth="6" />

      {/* Left Eye */}
      <circle cx={45 + eyeOffset.x} cy={40 + eyeOffset.y} r="12" fill="#FFFFFF" stroke="#1a1a1a" strokeWidth="3" />
      <circle cx={45 + eyeOffset.x} cy={40 + eyeOffset.y} r="7" fill="#1a1a1a" opacity={blink} />

      {/* Right Eye */}
      <circle cx={75 + eyeOffset.x} cy={40 + eyeOffset.y} r="12" fill="#FFFFFF" stroke="#1a1a1a" strokeWidth="3" />
      <circle cx={75 + eyeOffset.x} cy={40 + eyeOffset.y} r="7" fill="#1a1a1a" opacity={blink} />

      {/* Left Brow */}
      <line x1="35" y1="28" x2="50" y2="20" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${browRotation}deg)`, transformOrigin: '42px 24px' }} />

      {/* Right Brow */}
      <line x1="70" y1="20" x2="85" y2="28" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${-browRotation}deg)`, transformOrigin: '78px 24px' }} />

      {/* Mouth */}
      <path d={`M 50 65 Q 60 ${65 + mouthHeight} 70 65`} stroke="#1a1a1a" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Cheek Blush */}
      <circle cx="25" cy="55" r="8" fill="#FF9DBE" opacity="0.6" />
      <circle cx="95" cy="55" r="8" fill="#FF9DBE" opacity="0.6" />

      {/* Body */}
      <rect x="30" y="95" width="60" height="40" rx="8" fill={color} stroke="#1a1a1a" strokeWidth="5" />

      {/* Left Arm */}
      <line x1="35" y1="100" x2="15" y2="115" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <circle cx="15" cy="115" r="8" fill={color} stroke="#1a1a1a" strokeWidth="3" />

      {/* Right Arm */}
      <line x1="85" y1="100" x2="105" y2="115" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <circle cx="105" cy="115" r="8" fill={color} stroke="#1a1a1a" strokeWidth="3" />

      {/* Shadow */}
      <ellipse cx="60" cy="135" rx="50" ry="6" fill="#000000" opacity="0.2" />
    </svg>
  );
};

const Particle: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => {
  const frame = useCurrentFrame();
  const f = Math.max(0, frame - delay);
  const opacity = interpolate(f, [0, 10, 20], [1, 1, 0], { extrapolateRight: 'clamp' });
  const offsetY = interpolate(f, [0, 20], [0, -40], { extrapolateRight: 'clamp' });
  const offsetX = Math.sin(f * 0.1) * 15;

  return (
    <div
      style={{
        position: 'absolute',
        left: x + offsetX,
        top: y + offsetY,
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: COLORS.gold,
        opacity,
        boxShadow: `0 0 12px ${COLORS.gold}`,
      }}
    />
  );
};

const Block1_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const bgScale = interpolate(frame, [0, 60], [1, 1.05], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.1 }}>
        {[...Array(20)].map((_, i) => (
          <div key={i} style={{ position: 'absolute', width: 2, height: 2, background: COLORS.cyan, borderRadius: '50%', left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }} />
        ))}
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${bgScale})`, transformOrigin: 'center' }}>
        <CartoonCharacter x={420} y={800} emotion="shocked" color="#FF6B9D" />
      </div>
      <Text text="What if you woke up" highlightWord="woke" highlightColor={COLORS.coral} size={52} y={150} />
      <Text text="as a DIFFERENT PERSON?" highlightWord="DIFFERENT" highlightColor={COLORS.gold} size={52} y={240} />
    </AbsoluteFill>
  );
};

const Block2_Lead: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})` }}>
      <CartoonCharacter x={420} y={600} emotion="thinking" color="#4A90E2" />
      <CartoonCharacter x={300} y={900} emotion="neutral" color="#FF6B9D" />
      <Text text="Same room. Same bed." highlightWord="Same" highlightColor={COLORS.cyan} size={48} y={200} />
      <Text text="But your body..." highlightWord="body" highlightColor={COLORS.coral} size={48} y={300} />
      <Text text="belongs to a STRANGER." highlightWord="STRANGER" highlightColor={COLORS.gold} size={48} y={400} />
    </AbsoluteFill>
  );
};

const Block3_Body1: React.FC = () => {
  const frame = useCurrentFrame();
  const shakeX = Math.sin(frame * 0.3) * 4;
  const shakeY = Math.cos(frame * 0.25) * 4;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})` }}>
      <CartoonCharacter x={420 + shakeX} y={700 + shakeY} emotion="shocked" color="#FF6B9D" />
      <div style={{ position: 'absolute', left: 100, top: 500, fontSize: 40, fontWeight: 'bold', color: COLORS.textMain, textShadow: `0 4px 12px rgba(0,0,0,0.6)` }}>Phone buzzes.</div>
      <div style={{ position: 'absolute', left: 100, top: 580, fontSize: 40, fontWeight: 'bold', color: COLORS.textMain, textShadow: `0 4px 12px rgba(0,0,0,0.6)` }}>"Where are you?"</div>
      <Text text="It's YOUR best friend." highlightWord="YOUR" highlightColor={COLORS.cyan} size={48} y={300} />
      {[...Array(5)].map((_, i) => (
        <Particle key={i} x={540} y={800} delay={i * 4} />
      ))}
    </AbsoluteFill>
  );
};

const Block4_OpenLoop1: React.FC = () => {
  const frame = useCurrentFrame();
  const pulseScale = spring({ fps: 30, frame, from: 1, to: 1.1, durationInFrames: 25 });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})` }}>
      <CartoonCharacter x={300} y={700} emotion="thinking" color="#4A90E2" />
      <CartoonCharacter x={550} y={650} emotion="neutral" color="#FF6B9D" />
      <div style={{ position: 'absolute', left: 100, top: 400, fontSize: 44, fontWeight: 'bold', color: COLORS.coral, textShadow: `0 0 20px ${COLORS.coral}` }}>They don't recognize you.</div>
      <div style={{ position: 'absolute', left: 100, top: 500, fontSize: 44, fontWeight: 'bold', color: COLORS.textMain, textShadow: `0 4px 12px rgba(0,0,0,0.6)` }}>But you recognize THEM.</div>
      <div style={{ position: 'absolute', left: 100, top: 200, fontSize: 48, fontWeight: 'bold', color: COLORS.gold, textShadow: `0 0 20px ${COLORS.gold}`, transform: `scale(${pulseScale})`, transformOrigin: 'left center' }}>But here's the twist...</div>
    </AbsoluteFill>
  );
};

const Block5_Body2: React.FC = () => {
  const frame = useCurrentFrame();
  const revealOpacity = interpolate(frame, [0, 20, 60], [0, 0.5, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})` }}>
      <CartoonCharacter x={420} y={800} emotion="shocked" color="#FF6B9D" />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(56,189,248,0.2), transparent)', opacity: revealOpacity }} />
      <Text text="This person DIED" highlightWord="DIED" highlightColor={COLORS.coral} size={52} y={150} />
      <Text text="three days ago." highlightWord="three" highlightColor={COLORS.gold} size={52} y={250} />
      <Text text="Their body was NEVER found." highlightWord="NEVER" highlightColor={COLORS.cyan} size={48} y={350} />
      {[...Array(8)].map((_, i) => (
        <Particle key={i} x={540} y={400 + i * 30} delay={i * 3} />
      ))}
    </AbsoluteFill>
  );
};

const Block6_OpenLoop2: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1, 1.08], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})`, transform: `scale(${zoom})`, transformOrigin: 'center' }}>
      <CartoonCharacter x={300} y={700} emotion="thinking" color="#4A90E2" />
      <CartoonCharacter x={550} y={650} emotion="shocked" color="#FF6B9D" />
      <div style={{ position: 'absolute', left: 100, top: 300, fontSize: 48, fontWeight: 'bold', color: COLORS.textMain, textShadow: `0 4px 12px rgba(0,0,0,0.6)` }}>You check the NEWS.</div>
      <div style={{ position: 'absolute', left: 100, top: 400, fontSize: 48, fontWeight: 'bold', color: COLORS.coral, textShadow: `0 0 20px ${COLORS.coral}` }}>"Missing Person Found."</div>
      <div style={{ position: 'absolute', left: 100, top: 500, fontSize: 42, fontWeight: 'bold', color: COLORS.gold, textShadow: `0 0 20px ${COLORS.gold}` }}>The photo is YOUR face.</div>
    </AbsoluteFill>
  );
};

const Block7_Body3: React.FC = () => {
  const frame = useCurrentFrame();
  const flashOpacity = Math.abs(Math.sin(frame * 0.2)) * 0.6;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})` }}>
      <div style={{ position: 'absolute', inset: 0, background: COLORS.coral, opacity: flashOpacity * 0.3 }} />
      <CartoonCharacter x={420} y={750} emotion="thinking" color="#FF6B9D" />
      <div style={{ position: 'absolute', left: 100, top: 200, fontSize: 48, fontWeight: 'bold', color: COLORS.textMain, textShadow: `0 4px 12px rgba(0,0,0,0.6)` }}>The REAL twist?</div>
      <div style={{ position: 'absolute', left: 100, top: 320, fontSize: 44, fontWeight: 'bold', color: COLORS.gold, textShadow: `0 0 20px ${COLORS.gold}` }}>You're not in their body.</div>
      <div style={{ position: 'absolute', left: 100, top: 420, fontSize: 44, fontWeight: 'bold', color: COLORS.cyan, textShadow: `0 0 20px ${COLORS.cyan}` }}>They're in YOURS.</div>
      <div style={{ position: 'absolute', left: 100, top: 520, fontSize: 44, fontWeight: 'bold', color: COLORS.coral, textShadow: `0 0 20px ${COLORS.coral}` }}>And they're using it to frame you.</div>
      {[...Array(12)].map((_, i) => (
        <Particle key={i} x={540 + Math.sin(i) * 60} y={400 + Math.cos(i) * 60} delay={i * 2} />
      ))}
    </AbsoluteFill>
  );
};

const Block8_CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = spring({ fps: 30, frame, from: 0.9, to: 1, durationInFrames: 20 });
  const opacity = interpolate(frame, [0, 15, 55], [0, 1, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})` }}>
      <CartoonCharacter x={300} y={700} emotion="thinking" color="#4A90E2" />
      <CartoonCharacter x={550} y={650} emotion="shocked" color="#FF6B9D" />
      <div style={{ position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', fontSize: 48, fontWeight: 'bold', color: COLORS.textMain, textShadow: `0 4px 12px rgba(0,0,0,0.6)`, opacity, transform: `scale(${scale})` }}>What would YOU do?</div>
      <div style={{ position: 'absolute', top: 320, left: 0, right: 0, textAlign: 'center', fontSize: 44, fontWeight: 'bold', color: COLORS.cyan, textShadow: `0 0 20px ${COLORS.cyan}`, opacity }}>FOLLOW for Part 2.</div>
      <div style={{ position: 'absolute', bottom: 100, left: 0, right: 0, textAlign: 'center', fontSize: 40, fontWeight: 'bold', color: COLORS.gold, textShadow: `0 0 20px ${COLORS.gold}`, opacity }}>💬 Comment your theory</div>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.bgGradient})`, width: 1080, height: 1920 }}>
      <Sequence from={0} durationInFrames={112}>
        <Block1_Hook />
      </Sequence>
      <Sequence from={112} durationInFrames={112}>
        <Block2_Lead />
      </Sequence>
      <Sequence from={224} durationInFrames={112}>
        <Block3_Body1 />
      </Sequence>
      <Sequence from={336} durationInFrames={112}>
        <Block4_OpenLoop1 />
      </Sequence>
      <Sequence from={448} durationInFrames={112}>
        <Block5_Body2 />
      </Sequence>
      <Sequence from={560} durationInFrames={112}>
        <Block6_OpenLoop2 />
      </Sequence>
      <Sequence from={672} durationInFrames={112}>
        <Block7_Body3 />
      </Sequence>
      <Sequence from={784} durationInFrames={116}>
        <Block8_CTA />
      </Sequence>
    </AbsoluteFill>
  );
};