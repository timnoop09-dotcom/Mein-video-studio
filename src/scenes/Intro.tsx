import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Easing} from 'remotion';
import {C, FONT_TITLE, FONT_UI, FPS, VO_OFFSET} from '../theme';
import timings from '../vo-timings.json';

const W = 640, D = 190, STEP_H = 120;
const LABELS = ['RANK 1 · THE RUNNER', 'RANK 2 · ???', 'RANK 3 · ???', 'RANK 4 · ???', 'RANK 5 · THE BOSS'];

const face = (w: number, h: number, transform: string, style: React.CSSProperties, children?: React.ReactNode) => (
  <div style={{position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, transform, backfaceVisibility: 'hidden', ...style}}>
    {children}
  </div>
);

/** A solid 3D block (CSS 3D), bottom sitting on y = 0. */
const Step: React.FC<{i: number; rise: number; glow: number}> = ({i, rise, glow}) => {
  const H = STEP_H * (i + 1) * rise + 0.01;
  const gold = i === 4;
  const base = gold ? [196, 150, 60] : [92, 52, 84];
  const shade = (k: number) => `rgb(${base.map((v) => Math.round(v * k)).join(',')})`;
  const edge = `inset 0 0 0 3px rgba(255,210,63,${0.25 + 0.6 * glow})${gold ? `, 0 0 ${80 * glow}px rgba(255,200,90,${0.7 * glow})` : ''}`;
  return (
    <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `translate3d(0, ${-H / 2}px, ${-i * D}px)`}}>
      {face(W, H, `translateZ(${D / 2}px)`, {
        background: `linear-gradient(180deg, ${shade(1.25)}, ${shade(0.8)})`, boxShadow: edge,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflow: 'hidden',
      }, (
        <div style={{marginTop: 26, fontFamily: FONT_UI, fontWeight: 700, fontSize: 46, letterSpacing: 4,
          color: gold ? '#2a1020' : glow > 0.5 ? C.yellow : C.cream,
          textShadow: gold ? `0 0 ${30 * glow}px rgba(255,240,180,1)` : `0 0 ${24 * glow}px rgba(255,210,63,0.9), 0 3px 6px rgba(0,0,0,0.6)`,
          opacity: rise > 0.6 ? 1 : 0, whiteSpace: 'nowrap'}}>{LABELS[i]}</div>
      ))}
      {face(W, D, `rotateX(90deg) translateZ(${H / 2}px)`, {background: `linear-gradient(0deg, ${shade(1.5)}, ${shade(1.15)})`, boxShadow: edge})}
      {face(D, H, `rotateY(90deg) translateZ(${W / 2}px)`, {background: shade(0.55), boxShadow: edge})}
      {face(D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, {background: shade(0.7), boxShadow: edge})}
    </div>
  );
};

export const INTRO_FRAMES = 180;

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ch = timings.intro.chunks;
  const at = (k: number) => VO_OFFSET + ch[k].start * FPS;
  // camera: starts low on the runner, cranes up to the boss
  const camY = interpolate(f, [at(1), at(2) + 40], [170, 30], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const rotY = interpolate(f, [0, INTRO_FRAMES], [-38, -18]);
  const zoom = interpolate(f, [0, INTRO_FRAMES], [0.86, 0.96]);
  const runnerGlow = interpolate(f, [at(1), at(1) + 8, at(2), at(2) + 10], [0, 1, 1, 0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bossGlow = interpolate(f, [at(2), at(2) + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const title = spring({frame: f - 2, fps, config: {damping: 13}});
  const out = interpolate(f, [INTRO_FRAMES - 10, INTRO_FRAMES], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fog = (k: number) => 40 * Math.sin(f / 40 + k);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a2236 0%, #1a0a14 55%, #070306 100%)', opacity: out}}>
      {/* volumetric spotlight */}
      <AbsoluteFill style={{background: 'conic-gradient(from 170deg at 50% -5%, transparent 0deg, rgba(255,200,120,0.16) 12deg, transparent 24deg)'}} />
      <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 30%'}}>
        <div style={{position: 'absolute', left: 540, top: 1330, transformStyle: 'preserve-3d',
          transform: `translateY(${camY}px) scale(${zoom}) rotateX(-24deg) rotateY(${rotY}deg) translateZ(300px)`}}>
          {/* floor */}
          <div style={{position: 'absolute', left: -900, top: -900, width: 1800, height: 1800, transform: 'rotateX(90deg)',
            background: 'radial-gradient(circle, rgba(255,160,90,0.22), rgba(0,0,0,0) 60%)'}} />
          {[0, 1, 2, 3, 4].map((i) => {
            const rise = spring({frame: f - 6 - i * 9, fps, config: {damping: 14, stiffness: 90}});
            return <Step key={i} i={i} rise={rise} glow={i === 0 ? runnerGlow : i === 4 ? bossGlow : 0} />;
          })}
        </div>
      </AbsoluteFill>
      {/* drifting haze for depth */}
      <AbsoluteFill style={{filter: 'blur(60px)', opacity: 0.35}}>
        <div style={{position: 'absolute', left: 100 + fog(0), top: 1150, width: 900, height: 260, borderRadius: '50%', background: '#c98a8a'}} />
        <div style={{position: 'absolute', left: -200 + fog(2), top: 700, width: 700, height: 220, borderRadius: '50%', background: '#7a4a6a'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: title,
        transform: `translateY(${(1 - title) * -50}px)`}}>
        <div style={{fontFamily: FONT_TITLE, fontSize: 180, color: C.cream, lineHeight: 0.95,
          textShadow: `5px 5px 0 ${C.orange}, 10px 10px 0 ${C.pink}, 15px 15px 0 ${C.plum}`}}>EVERY RANK</div>
        <div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 50, color: C.yellow, letterSpacing: 10, marginTop: 24}}>
          FROM RUNNER TO BOSS
        </div>
      </div>
    </AbsoluteFill>
  );
};
