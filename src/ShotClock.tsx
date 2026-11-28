import React from 'react';

export const ShotClock: React.FC<{time: number; top?: number; scale?: number; flash?: number}> = ({
  time,
  top = 120,
  scale = 1,
  flash = 0,
}) => {
  const t = Math.max(0, time);
  const urgent = t < 3;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: '50%',
        transform: `translateX(-50%) scale(${scale})`,
        transformOrigin: 'top center',
        background: 'linear-gradient(#1b0b08, #0a0403)',
        border: '6px solid #3a1a12',
        borderRadius: 26,
        padding: '18px 46px 14px',
        textAlign: 'center',
        boxShadow: `0 0 ${40 + flash * 120}px rgba(255,40,30,${0.35 + flash * 0.6}), inset 0 0 30px rgba(0,0,0,0.8)`,
      }}
    >
      <div
        style={{
          fontFamily: "'DejaVu Sans', Arial, sans-serif",
          fontSize: 26,
          letterSpacing: 8,
          color: '#ffb8a8',
          fontWeight: 700,
          opacity: 0.8,
        }}
      >
        SHOT CLOCK
      </div>
      <div
        style={{
          fontFamily: "'DejaVu Sans Mono', 'Courier New', monospace",
          fontSize: 150,
          lineHeight: 1,
          fontWeight: 900,
          color: urgent ? '#ff2a1f' : '#ff5a3a',
          textShadow: `0 0 18px rgba(255,40,20,0.95), 0 0 50px rgba(255,40,20,${0.6 + flash * 0.4})`,
        }}
      >
        {t.toFixed(1)}
      </div>
    </div>
  );
};
