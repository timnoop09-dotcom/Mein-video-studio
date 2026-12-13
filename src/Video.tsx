import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from 'remotion';

interface SceneProps {
  duration: number;
}

const TextOverlay: React.FC<{
  text: string;
  highlightWord?: string;
  duration: number;
  delay: number;
}> = ({ text, highlightWord, duration, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneFrame = Math.max(0, frame - delay);
  const isActive = sceneFrame < duration;

  const opacity = isActive
    ? interpolate(sceneFrame, [0, 10, duration - 10, duration], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const scale = isActive
    ? spring({
        frame: sceneFrame,
        fps,
        config: { damping: 0.8, mass: 1, stiffness: 100 },
      })
    : 0.9;

  const renderText = () => {
    if (!highlightWord) return text;
    const parts = text.split(new RegExp(`(${highlightWord})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === highlightWord.toLowerCase() ? (
            <span key={i} style={{ color: '#38BDF8', textShadow: '0 0 20px #38BDF8' }}>
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 60,
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          fontSize: 56,
          fontWeight: 'bold',
          color: '#FFFFFF',
          textAlign: 'center',
          maxWidth: 900,
          lineHeight: 1.3,
          fontFamily: 'Inter, sans-serif',
          textShadow: '0 2px 10px rgba(0,0,0,0.5)',
          letterSpacing: -0.5,
        }}
      >
        {renderText()}
      </div>
    </AbsoluteFill>
  );
};

const Background: React.FC<{ color?: string }> = ({ color = '#0B1021' }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(135deg, ${color} 0%, #162040 100%)`,
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity: 0.15,
        backgroundImage:
          'radial-gradient(2px 2px at 20% 30%, #38BDF8, rgba(56,189,248,0)),radial-gradient(2px 2px at 60% 70%, #FBBF24, rgba(251,191,36,0)),radial-gradient(1px 1px at 50% 50%, #FB7185, rgba(251,113,133,0))',
        backgroundSize: '200% 200%',
        backgroundRepeat: 'repeat',
      }}
    />
  </AbsoluteFill>
);

const IllustratedElement: React.FC<{
  type: 'circle' | 'icon' | 'wave';
  delay: number;
  duration: number;
}> = ({ type, delay, duration }) => {
  const frame = useCurrentFrame();
  const sceneFrame = Math.max(0, frame - delay);
  const isActive = sceneFrame < duration;

  const opacity = isActive
    ? interpolate(sceneFrame, [0, 15, duration - 15, duration], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const scale = isActive
    ? spring({
        frame: sceneFrame,
        fps: 30,
        config: { damping: 0.7, mass: 1, stiffness: 120 },
      })
    : 0.8;

  const translateY = isActive
    ? interpolate(sceneFrame, [0, duration], [30, -20], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  if (type === 'circle') {
    return (
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
          transform: `scale(${scale}) translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, #38BDF8, #162040)',
            boxShadow: '0 0 60px rgba(56,189,248,0.4), inset -20px -20px 60px rgba(0,0,0,0.3)',
            position: 'absolute',
            bottom: 100,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (type === 'wave') {
    return (
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          opacity,
        }}
      >
        <svg width="1080" height="300" style={{ position: 'absolute', bottom: 0 }}>
          <defs>
            <linearGradient id="waveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#FBBF24', stopOpacity: 0.6 }} />
              <stop offset="100%" style={{ stopColor: '#FB7185', stopOpacity: 0.2 }} />
            </linearGradient>
          </defs>
          <path
            d={`M 0 150 Q 270 100 540 150 T 1080 150 L 1080 300 L 0 300 Z`}
            fill="url(#waveGrad)"
            style={{
              filter: 'drop-shadow(0 -4px 10px rgba(251,113,133,0.3))',
              transform: `translateY(${translateY * 0.5}px)`,
            }}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  return null;
};

const HookScene: React.FC = () => {
  const delay = 0;
  const duration = 150;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="circle" delay={delay} duration={duration} />
      <TextOverlay
        text="Testing Complete"
        highlightWord="Testing"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const LeadScene: React.FC = () => {
  const delay = 150;
  const duration = 150;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="wave" delay={delay} duration={duration} />
      <TextOverlay
        text="Video 5 is now live"
        highlightWord="live"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const Body1Scene: React.FC = () => {
  const delay = 300;
  const duration = 150;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="circle" delay={delay} duration={duration} />
      <TextOverlay
        text="All systems nominal"
        highlightWord="nominal"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const OpenLoop1Scene: React.FC = () => {
  const delay = 450;
  const duration = 120;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="wave" delay={delay} duration={duration} />
      <TextOverlay
        text="But what comes next?"
        highlightWord="next"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const Body2Scene: React.FC = () => {
  const delay = 570;
  const duration = 150;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="circle" delay={delay} duration={duration} />
      <TextOverlay
        text="Pushing boundaries forward"
        highlightWord="forward"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const OpenLoop2Scene: React.FC = () => {
  const delay = 720;
  const duration = 120;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="wave" delay={delay} duration={duration} />
      <TextOverlay
        text="The reveal awaits"
        highlightWord="reveal"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const Body3Scene: React.FC = () => {
  const delay = 840;
  const duration = 150;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="circle" delay={delay} duration={duration} />
      <TextOverlay
        text="Success unlocked"
        highlightWord="Success"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

const CTAScene: React.FC = () => {
  const delay = 990;
  const duration = 150;

  return (
    <Sequence from={delay} durationInFrames={duration}>
      <Background />
      <IllustratedElement type="wave" delay={delay} duration={duration} />
      <TextOverlay
        text="Follow for Test 6"
        highlightWord="Follow"
        duration={duration}
        delay={delay}
      />
    </Sequence>
  );
};

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#0B1021' }}>
      <HookScene />
      <LeadScene />
      <Body1Scene />
      <OpenLoop1Scene />
      <Body2Scene />
      <OpenLoop2Scene />
      <Body3Scene />
      <CTAScene />
    </AbsoluteFill>
  );
};