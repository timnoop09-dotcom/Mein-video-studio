import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Easing} from 'remotion';
import {T, FONT} from '../theme';
import {SceneProps} from '../lib';

const W = 640, D = 190, STEP_H = 120;
const LABELS = ['RANK 1 · THE RUNNER', 'RANK 2 · ???', 'RANK 3 · ???', 'RANK 4 · ???', 'RANK 5 · THE BOSS'];
const LABELS2 = ['RANK 1 · THE RUNNER', 'RANK 2 · THE CORNER BOY', 'RANK 3 · ???', 'RANK 4 · ???', 'RANK 5 · THE BOSS'];
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const face = (w: number, h: number, transform: string, style: React.CSSProperties, children?: React.ReactNode) => (
  <div style={{position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, transform, backfaceVisibility: 'hidden', ...style}}>{children}</div>
);

const Step: React.FC<{i: number; rise: number; glow: number; labels: string[]; reveal: number}> = ({i, rise, glow, labels, reveal}) => {
  const H = STEP_H * (i + 1) * rise + 0.01;
  const boss = i === 4;
  const base = boss ? [150, 36, 48] : [92, 52, 84];
  const shade = (k: number) => `rgb(${base.map((v) => Math.min(255, Math.round(v * k))).join(',')})`;
  const edge = `inset 0 0 0 3px rgba(255,210,63,${0.25 + 0.6 * glow})${boss ? `, 0 0 ${90 * glow}px rgba(255,210,63,${0.6 * glow})` : ''}`;
  return (
    <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `translate3d(0, ${-H / 2}px, ${-i * D}px)`}}>
      {face(W, H, `translateZ(${D / 2}px)`, {background: `linear-gradient(180deg, ${shade(1.25)}, ${shade(0.8)})`, boxShadow: edge,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflow: 'hidden'}, (
        <div style={{marginTop: 22, fontFamily: FONT, fontSize: 54, letterSpacing: 3, whiteSpace: 'nowrap',
          color: glow > 0.5 || boss ? T.yellow : T.cream, opacity: rise > 0.6 ? (i === 1 && labels === LABELS2 ? 1 : 1) : 0, transform: `scale(${i === 1 && labels === LABELS2 ? 0.8 + 0.2 * reveal : 1})`,
          textShadow: `0 0 ${24 * glow}px rgba(255,210,63,0.9), 0 3px 6px rgba(0,0,0,0.7)`}}>{i === 1 && labels === LABELS2 && reveal < 0.5 ? LABELS[i] : labels[i]}</div>
      ))}
      {face(W, D, `rotateX(90deg) translateZ(${H / 2}px)`, {background: `linear-gradient(0deg, ${shade(1.5)}, ${shade(1.15)})`, boxShadow: edge})}
      {face(D, H, `rotateY(90deg) translateZ(${W / 2}px)`, {background: shade(0.55), boxShadow: edge})}
      {face(D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, {background: shade(0.7), boxShadow: edge})}
    </div>
  );
};

const Stage: React.FC<{camY: number; rotY: number; zoom: number; rises: number[]; glows: number[]; labels?: string[]; reveal?: number}> = ({camY, rotY, zoom, rises, glows, labels = LABELS, reveal = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #4a2236 0%, #1a0a14 55%, #070306 100%)'}}>
      <AbsoluteFill style={{background: 'conic-gradient(from 170deg at 50% -5%, transparent 0deg, rgba(255,200,120,0.16) 12deg, transparent 24deg)'}} />
      <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 35%'}}>
        <div style={{position: 'absolute', left: 540, top: 1420, transformStyle: 'preserve-3d',
          transform: `translateY(${camY}px) scale(${zoom}) rotateX(-24deg) rotateY(${rotY}deg) translateZ(300px)`}}>
          <div style={{position: 'absolute', left: -900, top: -900, width: 1800, height: 1800, transform: 'rotateX(90deg)',
            background: 'radial-gradient(circle, rgba(255,160,90,0.22), rgba(0,0,0,0) 60%)'}} />
          {[0, 1, 2, 3, 4].map((i) => <Step key={i} i={i} rise={rises[i]} glow={glows[i]} labels={labels} reveal={reveal} />)}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(60px)', opacity: 0.35}}>
        <div style={{position: 'absolute', left: 100 + 40 * Math.sin(f / 40), top: 1350, width: 900, height: 260, borderRadius: '50%', background: '#c98a8a'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 0.1 "Every rank of a drug dealer." – the five steps rise one after another. */
export const IntroRise: React.FC<SceneProps> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rises = [0, 1, 2, 3, 4].map((i) => spring({frame: f - 2 - i * 7, fps, config: {damping: 14, stiffness: 110}}));
  return <Stage camY={0} rotY={interpolate(f, [0, len], [-42, -32])} zoom={interpolate(f, [0, len], [0.8, 0.86])} rises={rises} glows={[0, 0, 0, 0, 0]} />;
};

/** 0.2 "From the runner at the bottom... all the way up to the boss." – close on the runner step, crane up to the boss. */
export const IntroCrane: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [wf('all') - 6, wf('boss') + 4], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const runnerGlow = interpolate(f, [wf('runner') - 4, wf('runner') + 6], [0, 1], cl) * (1 - 0.7 * up);
  const bossGlow = interpolate(f, [wf('boss') - 4, wf('boss') + 8], [0, 1], cl);
  return (
    <Stage camY={interpolate(up, [0, 1], [-260, 420])} rotY={interpolate(f, [0, len], [-20, -12])}
      zoom={interpolate(up, [0, 1], [1.35, 1.05])} rises={[1, 1, 1, 1, 1]} glows={[runnerGlow, 0, 0, 0, bossGlow]} />
  );
};

/** Ep2 0.2 "Now he climbs one step higher... to rank two." – camera on step 1, climbs to step 2, its label is revealed. */
export const IntroClimb: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [wf('climbs') - 4, wf('two') + 2], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const reveal = interpolate(f, [wf('two') - 4, wf('two') + 8], [0, 1], cl);
  return (
    <Stage camY={interpolate(up, [0, 1], [-260, 40])} rotY={interpolate(f, [0, len], [-22, -14])}
      zoom={interpolate(up, [0, 1], [1.35, 1.12])} rises={[1, 1, 1, 1, 1]} glows={[1 - 0.6 * up, reveal, 0, 0, 0]}
      labels={LABELS2} reveal={reveal} />
  );
};
