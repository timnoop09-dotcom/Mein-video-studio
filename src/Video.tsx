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
  highlightWord?: string;
  highlightColor?: string;
  startFrame: number;
  duration: number;
  fontSize?: number;
}> = ({
  text,
  highlightWord,
  highlightColor = COLORS.cyan,
  startFrame,
  duration,
  fontSize = 48,
}) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / 20));

  const opacity = isActive ? interpolate(progress, [0, 1], [0, 1]) : 0;
  const scale = isActive ? interpolate(progress, [0, 1], [0.8, 1]) : 0.8;

  const parts = highlightWord
    ? text.split(new RegExp(`(${highlightWord})`, 'gi'))
    : [text];

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 120,
          paddingHorizontal: 60,
        }}
      >
        <div
          style={{
            fontSize,
            fontWeight: 'bold',
            color: COLORS.lightText,
            textAlign: 'center',
            opacity,
            transform: `scale(${scale})`,
            transition: 'all 0.3s ease-out',
            lineHeight: 1.3,
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {parts.map((part, idx) =>
            highlightWord && part.toLowerCase() === highlightWord.toLowerCase() ? (
              <span key={idx} style={{ color: highlightColor, textShadow: `0 0 20px ${highlightColor}80` }}>
                {part}
              </span>
            ) : (
              <span key={idx}>{part}</span>
            )
          )}
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

const SceneBackground: React.FC<{
  startFrame: number;
  duration: number;
  sceneType: 'space' | 'ocean' | 'city' | 'lab';
}> = ({ startFrame, duration, sceneType }) => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();

  let bgColor = COLORS.darkBg;
  let element: React.ReactNode = null;

  if (sceneType === 'space') {
    bgColor = '#0a0e27';
    element = (
      <>
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: Math.random() * 3 + 1,
              height: Math.random() * 3 + 1,
              borderRadius: '50%',
              background: COLORS.gold,
              opacity: Math.random() * 0.6 + 0.2,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              boxShadow: `0 0 ${Math.random() * 8 + 2}px ${COLORS.gold}`,
            }}
          />
        ))}
      </>
    );
  } else if (sceneType === 'ocean') {
    bgColor = '#001a4d';
    const waveOffset = interpolate(frame % 60, [0, 60], [0, 100]);
    element = (
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '40%',
          background: `linear-gradient(180deg, #0066cc 0%, #003d99 100%)`,
          clipPath: `polygon(0% ${50 + Math.sin(frame * 0.02) * 10}%, 100% ${45 + Math.sin(frame * 0.02 + 1) * 10}%, 100% 100%, 0% 100%)`,
        }}
      />
    );
  } else if (sceneType === 'city') {
    bgColor = '#1a1a2e';
    element = (
      <>
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            width: '100%',
            height: '50%',
            background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.6) 100%)',
          }}
        />
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              bottom: 0,
              left: `${i * 12.5}%`,
              width: '10%',
              height: `${40 + Math.random() * 40}%`,
              background: '#2a2a4e',
              borderTop: '2px solid #FFD700',
            }}
          />
        ))}
      </>
    );
  } else if (sceneType === 'lab') {
    bgColor = '#1a2332';
    element = (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, #2a3f5f 0%, #1a2332 100%)',
          border: '2px solid ' + COLORS.cyan,
          boxShadow: `inset 0 0 60px ${COLORS.cyan}40`,
        }}
      />
    );
  }

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ background: bgColor }}>{element}</AbsoluteFill>
    </Sequence>
  );
};

const Character: React.FC<{
  startFrame: number;
  duration: number;
  x: number;
  y: number;
  emotion: 'neutral' | 'shocked' | 'thinking' | 'happy';
}> = ({ startFrame, duration, x, y, emotion }) => {
  const frame = useCurrentFrame();
  const isActive = frame >= startFrame && frame < startFrame + duration;
  const localFrame = frame - startFrame;

  const breathe = Math.sin(localFrame * 0.05) * 3;
  const eyeScale = emotion === 'shocked' ? 1.3 : emotion === 'thinking' ? 0.9 : 1;

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            transform: `translateY(${breathe}px)`,
          }}
        >
          {/* Head */}
          <div
            style={{
              width: 80,
              height: 100,
              borderRadius: '50% 50% 45% 45%',
              background: '#f4a460',
              border: '4px solid #2c1810',
              position: 'relative',
              boxShadow: '0 8px 20px rgba(0,0,0,0.3), inset -5px -5px 10px rgba(0,0,0,0.2)',
            }}
          >
            {/* Left Eye */}
            <div
              style={{
                position: 'absolute',
                left: '25%',
                top: '35%',
                width: 18,
                height: 24,
                background: 'white',
                borderRadius: '50%',
                border: '2px solid #2c1810',
                overflow: 'hidden',
                transform: `scale(${eyeScale})`,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 14,
                  background: '#2c1810',
                  borderRadius: '50%',
                  position: 'absolute',
                  left: '50%',
                  top: emotion === 'shocked' ? '20%' : '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            </div>

            {/* Right Eye */}
            <div
              style={{
                position: 'absolute',
                right: '25%',
                top: '35%',
                width: 18,
                height: 24,
                background: 'white',
                borderRadius: '50%',
                border: '2px solid #2c1810',
                overflow: 'hidden',
                transform: `scale(${eyeScale})`,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 14,
                  background: '#2c1810',
                  borderRadius: '50%',
                  position: 'absolute',
                  left: '50%',
                  top: emotion === 'shocked' ? '20%' : '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            </div>

            {/* Mouth */}
            <div
              style={{
                position: 'absolute',
                bottom: '15%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 20,
                height: emotion === 'happy' ? 12 : emotion === 'shocked' ? 16 : 8,
                borderRadius: emotion === 'happy' ? '0 0 20px 20px' : '50%',
                background: emotion === 'shocked' ? '#d4756e' : '#d4756e',
                border: '2px solid #2c1810',
              }}
            />

            {/* Eyebrows */}
            <div
              style={{
                position: 'absolute',
                left: '15%',
                top: '25%',
                width: 20,
                height: 4,
                background: '#2c1810',
                borderRadius: '2px',
                transform: emotion === 'thinking' ? 'rotate(-15deg)' : emotion === 'shocked' ? 'rotate(30deg)' : 'rotate(0deg)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: '15%',
                top: '25%',
                width: 20,
                height: 4,
                background: '#2c1810',
                borderRadius: '2px',
                transform: emotion === 'thinking' ? 'rotate(15deg)' : emotion === 'shocked' ? 'rotate(-30deg)' : 'rotate(0deg)',
              }}
            />
          </div>

          {/* Body */}
          <div
            style={{
              width: 70,
              height: 90,
              background: '#3b82f6',
              borderRadius: '8px',
              marginTop: -10,
              marginLeft: 5,
              border: '3px solid #2c1810',
              boxShadow: 'inset -3px -3px 8px rgba(0,0,0,0.2)',
            }}
          />
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

const AnimatedCounter: React.FC<{
  startFrame: number;
  duration: number;
  startValue: number;
  endValue: number;
  label: string;
  x: number;
  y: number;
}> = ({ startFrame, duration, startValue, endValue, label, x, y }) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / duration));
  const currentValue = Math.floor(interpolate(progress, [0, 1], [startValue, endValue]));

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.5)',
            padding: '20px 30px',
            borderRadius: '12px',
            border: `2px solid ${COLORS.gold}`,
            boxShadow: `0 0 20px ${COLORS.gold}60`,
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 'bold',
              color: COLORS.gold,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {currentValue}
          </div>
          <div
            style={{
              fontSize: 18,
              color: COLORS.lightText,
              marginTop: 8,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {label}
          </div>
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

const ImpactFlash: React.FC<{
  startFrame: number;
  duration: number;
  x: number;
  y: number;
  color: string;
}> = ({ startFrame, duration, x, y, color }) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / Math.min(duration, 15)));
  const opacity = interpolate(progress, [0, 0.5, 1], [1, 0.5, 0]);
  const scale = interpolate(progress, [0, 1], [0.5, 2]);

  return (
    <Sequence from={startFrame} durationInFrames={duration}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            transform: `translate(-50%, -50%) scale(${scale})`,
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: color,
            opacity,
            boxShadow: `0 0 60px ${color}`,
            filter: 'blur(10px)',
          }}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

export const MainVideo: React.FC = () => {
  const { width, height, fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: COLORS.darkBg, fontFamily: 'Inter, sans-serif', overflow: 'hidden' }}>
      {/* BLOCK 1: HOOK (0-120 frames) */}
      <SceneBackground startFrame={0} duration={120} sceneType="space" />
      <TextBlock
        text="What if Earth"
        highlightWord="Earth"
        highlightColor={COLORS.cyan}
        startFrame={0}
        duration={60}
        fontSize={56}
      />
      <TextBlock
        text="stopped rotating?"
        highlightWord="stopped"
        highlightColor={COLORS.coral}
        startFrame={60}
        duration={60}
        fontSize={56}
      />
      <Character startFrame={30} duration={90} x={50} y={70} emotion="shocked" />
      <ImpactFlash startFrame={50} duration={30} x={50} y={30} color={COLORS.cyan} />

      {/* BLOCK 2: LEAD (120-240 frames) */}
      <SceneBackground startFrame={120} duration={120} sceneType="space" />
      <TextBlock
        text="In 24 hours, civilization collapses."
        highlightWord="collapses"
        highlightColor={COLORS.coral}
        startFrame={120}
        duration={120}
        fontSize={48}
      />
      <AnimatedCounter startFrame={140} duration={80} startValue={0} endValue={24} label="Hours Left" x={20} y={30} />
      <Character startFrame={130} duration={110} x={70} y={60} emotion="thinking" />

      {/* BLOCK 3: BODY 1 (240-360 frames) */}
      <SceneBackground startFrame={240} duration={120} sceneType="ocean" />
      <TextBlock
        text="The dark side freezes to -200°C."
        highlightWord="freezes"
        highlightColor={COLORS.green}
        startFrame={240}
        duration={60}
        fontSize={48}
      />
      <TextBlock
        text="The sunny side burns to 250°C."
        highlightWord="burns"
        highlightColor={COLORS.coral}
        startFrame={300}
        duration={60}
        fontSize={48}
      />
      <ImpactFlash startFrame={270} duration={25} x={25} y={50} color={COLORS.green} />
      <ImpactFlash startFrame={310} duration={25} x={75} y={50} color={COLORS.coral} />

      {/* BLOCK 4: OPEN LOOP 1 (360-480 frames) */}
      <SceneBackground startFrame={360} duration={120} sceneType="city" />
      <TextBlock
        text="But that's not the worst part."
        highlightWord="worst"
        highlightColor={COLORS.gold}
        startFrame={360}
        duration={120}
        fontSize={52}
      />
      <Character startFrame={380} duration={100} x={50} y={65} emotion="thinking" />

      {/* BLOCK 5: BODY 2 (480-600 frames) */}
      <SceneBackground startFrame={480} duration={120} sceneType="lab" />
      <TextBlock
        text="The atmosphere rips apart."
        highlightWord="rips"
        highlightColor={COLORS.coral}
        startFrame={480}
        duration={60}
        fontSize={48}
      />
      <TextBlock
        text="All oxygen escapes to space."
        highlightWord="oxygen"
        highlightColor={COLORS.cyan}
        startFrame={540}
        duration={60}
        fontSize={48}
      />
      <ImpactFlash startFrame={510} duration={30} x={50} y={40} color={COLORS.coral} />
      <Character startFrame={490} duration={110} x={30} y={70} emotion="shocked" />

      {/* BLOCK 6: OPEN LOOP 2 (600-720 frames) */}
      <SceneBackground startFrame={600} duration={120} sceneType="space" />
      <TextBlock
        text="One person finds a way out."
        highlightWord="way"
        highlightColor={COLORS.gold}
        startFrame={600}
        duration={120}
        fontSize={52}
      />
      <Character startFrame={620} duration={100} x={50} y={60} emotion="neutral" />

      {/* BLOCK 7: BODY 3 / TWIST (720-840 frames) */}
      <SceneBackground startFrame={720} duration={120} sceneType="lab" />
      <TextBlock
        text="They build a machine to restart Earth's spin."
        highlightWord="restart"
        highlightColor={COLORS.green}
        startFrame={720}
        duration={60}
        fontSize={48}
      />
      <TextBlock
        text="But it only works... for 12 hours."
        highlightWord="12 hours"
        highlightColor={COLORS.coral}
        startFrame={780}
        duration={60}
        fontSize={48}
      />
      <ImpactFlash startFrame={750} duration={25} x={50} y={50} color={COLORS.green} />
      <Character startFrame={740} duration={100} x={50} y={65} emotion="happy" />

      {/* BLOCK 8: CTA (840-900 frames) */}
      <SceneBackground startFrame={840} duration={60} sceneType="space" />
      <TextBlock
        text="What would you do?"
        highlightWord="you"
        highlightColor={COLORS.cyan}
        startFrame={840}
        duration={60}
        fontSize={56}
      />
      <Character startFrame={850} duration={50} x={50} y={70} emotion="thinking" />
    </AbsoluteFill>
  );
};