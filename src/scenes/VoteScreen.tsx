import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {PLAYERS, Look} from '../three/cast';
import {Character} from '../three/Character';
import {Cam, Env, Spot} from '../three/common';
import {nervous} from './Shots3D';
import {ANTON, OSWALD} from './Overlays';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SIZE = 132;

const Portrait: React.FC<{look: Look; f: number}> = ({look, f}) => {
  const headY = 2.02 * look.height;
  return (
    <div style={{width: SIZE, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden', background: `radial-gradient(circle at 50% 40%, ${look.jersey} 0%, #050505 85%)`, border: `5px solid ${look.id === 'anthony' ? look.trim : look.jersey === '#f4f4f2' ? '#ffffff' : look.jersey}`, boxShadow: `0 0 26px ${look.id === 'anthony' ? look.trim : look.jersey}88`, flexShrink: 0}}>
      <ThreeCanvas width={SIZE} height={SIZE} linear={false} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}>
        <Env intensity={0.5} exposure={1.1} />
        <Cam pos={[0.05, headY - 0.03, 1.05]} target={[0, headY - 0.04, 0]} fov={27} />
        <hemisphereLight args={['#c8d4ff', '#2a1a12', 0.6]} />
        <Spot pos={[1.2, headY + 1, 1.8]} target={[0, headY, 0]} intensity={12} angle={0.5} penumbra={1} shadow={false} />
        <Spot pos={[-1.2, headY + 0.3, -1]} target={[0, headY, 0]} intensity={16} angle={0.5} penumbra={1} color="#ff3a4a" shadow={false} />
        <Character look={look} t={f / 30} expr={nervous(look, f + 40, 1)} />
      </ThreeCanvas>
    </div>
  );
};

export const VoteScreen: React.FC = () => {
  const f = useCurrentFrame();
  const titleIn = interpolate(f, [0, 8], [2.2, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const titleOp = interpolate(f, [0, 4], [0, 1], clamp);
  const jitter = f < 20 || (f % 47 < 3) ? (random(`j${f}`) - 0.5) * 14 : 0;
  const ctaIn = interpolate(f, [52, 62], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const pulse = 1 + Math.sin(f / 5) * 0.035 * (f > 62 ? 1 : 0);
  const ep2 = 'YOUR DECISION CHANGES EPISODE 2...';
  const ep2Chars = Math.floor(Math.max(0, f - 70) * 1.3);
  // a scanning spotlight cycles through the suspects once all are in
  const scan = f > 110 ? Math.floor((f - 110) / 10) % 5 : -1;
  const smokeX = Math.sin(f / 40) * 80;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #3a0710 0%, #120205 45%, #000 85%)', overflow: 'hidden'}}>
      {/* drifting smoke + light sweep */}
      <AbsoluteFill style={{opacity: 0.5}}>
        <div style={{position: 'absolute', width: 1300, height: 900, left: -110 + smokeX, top: 300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,60,80,0.18), rgba(0,0,0,0) 65%)', filter: 'blur(40px)'}} />
        <div style={{position: 'absolute', width: 1000, height: 700, left: 200 - smokeX, top: 1000, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(120,140,255,0.10), rgba(0,0,0,0) 65%)', filter: 'blur(40px)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 6px)'}} />

      {/* header */}
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', opacity: titleOp, transform: `scale(${titleIn}) translateX(${jitter}px)`}}>
        <div style={{fontFamily: OSWALD, fontWeight: 700, fontSize: 64, color: '#fff', letterSpacing: 16, textShadow: '0 4px 20px #000'}}>WHO IS THE</div>
        <div style={{fontFamily: ANTON, fontSize: 196, lineHeight: 0.98, color: '#ff1f35', letterSpacing: 6, textShadow: '0 0 40px rgba(255,20,50,0.85), 0 0 90px rgba(255,20,50,0.4), 0 8px 0 #3a0008'}}>TRAITOR?</div>
      </div>

      {/* suspects */}
      <div style={{position: 'absolute', top: 520, left: 70, width: 860, display: 'flex', flexDirection: 'column', gap: 18}}>
        {PLAYERS.map((p, i) => {
          const inT = interpolate(f, [10 + i * 6, 20 + i * 6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const lit = scan === i;
          const accent = p.id === 'chris' ? '#ffffff' : p.id === 'anthony' ? p.trim : p.jersey;
          return (
            <div
              key={p.id}
              style={{
                height: 150,
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                padding: '0 26px 0 0',
                background: lit ? 'linear-gradient(90deg, rgba(255,40,60,0.38), rgba(20,4,8,0.85))' : 'linear-gradient(90deg, rgba(255,255,255,0.10), rgba(10,10,14,0.82))',
                borderLeft: `14px solid ${accent}`,
                borderRadius: 14,
                boxShadow: lit ? '0 0 40px rgba(255,30,60,0.55)' : '0 10px 30px rgba(0,0,0,0.6)',
                transform: `translateX(${(1 - inT) * -1000}px) scale(${lit ? 1.03 : 1})`,
                opacity: inT,
              }}
            >
              <div style={{fontFamily: ANTON, fontSize: 104, color: '#ffcf5a', width: 96, textAlign: 'center', marginLeft: 8, textShadow: '0 4px 0 #000'}}>{p.letter}</div>
              <Portrait look={p} f={f + i * 13} />
              <div style={{fontFamily: ANTON, fontSize: 92, color: '#fff', letterSpacing: 3, flex: 1, textShadow: '0 4px 12px #000'}}>{p.name}</div>
              <div style={{fontFamily: ANTON, fontSize: 52, color: accent, opacity: 0.9}}>#{p.number}</div>
            </div>
          );
        })}
      </div>

      {/* call to action */}
      <div style={{position: 'absolute', top: 1385, width: '100%', display: 'flex', justifyContent: 'center', opacity: ctaIn, transform: `scale(${(0.6 + 0.4 * ctaIn) * pulse})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, background: '#e0112b', padding: '10px 40px', borderRadius: 18, boxShadow: '0 0 50px rgba(255,20,50,0.6)'}}>
          <svg width="70" height="64" viewBox="0 0 24 22">
            <path d="M3 2 H21 A2 2 0 0 1 23 4 V14 A2 2 0 0 1 21 16 H10 L5 21 V16 H3 A2 2 0 0 1 1 14 V4 A2 2 0 0 1 3 2 Z" fill="#fff" />
            <circle cx="7.5" cy="9" r="1.5" fill="#e0112b" />
            <circle cx="12" cy="9" r="1.5" fill="#e0112b" />
            <circle cx="16.5" cy="9" r="1.5" fill="#e0112b" />
          </svg>
          <div style={{fontFamily: ANTON, fontSize: 74, color: "#fff", letterSpacing: 3}}>COMMENT YOUR SUSPECT!</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1530, width: '100%', textAlign: 'center', fontFamily: OSWALD, fontWeight: 700, fontSize: 54, color: '#ffcf5a', letterSpacing: 3, textShadow: '0 3px 14px #000'}}>
        {ep2.slice(0, ep2Chars)}
        <span style={{opacity: ep2Chars < ep2.length || f % 16 < 8 ? 1 : 0}}>▌</span>
      </div>
    </AbsoluteFill>
  );
};
