import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import t from './timeline.json';
import {SceneArena, SceneBall, SceneBoard, SceneCourthouse, SceneDocs, SceneDribble, SceneDunk, SceneHallway, SceneLocker, SceneSkybox, SceneSwish} from './scenes';

const FPS = t.fps;
const TOTAL = t.duration * FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const cutFrames = t.cuts.map((c) => Math.round(c * FPS));
const bounds = [0, ...cutFrames, TOTAL];

const scenes = [
  {C: SceneArena, label: 'LOS ANGELES, CA — 02:47 AM'},
  {C: SceneDunk, label: ''},
  {C: SceneDocs, label: 'EXHIBIT 14-B'},
  {C: SceneDribble, label: ''},
  {C: SceneSkybox, label: 'VIP SUITE · LEVEL 5'},
  {C: SceneHallway, label: 'FIELD OFFICE · LOS ANGELES'},
  {C: SceneBoard, label: 'TASK FORCE · ROOM 3'},
  {C: SceneLocker, label: 'LOCKER ROOM · EVIDENCE'},
  {C: SceneCourthouse, label: 'FEDERAL COURTHOUSE'},
  {C: SceneSwish, label: ''},
  {C: SceneBall, label: ''},
];

const mono = 'DejaVu Sans Mono, monospace';

const SceneLabel: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const n = Math.floor(interpolate(f, [6, 6 + text.length * 1.2], [0, text.length], clamp));
  const op = interpolate(f, [4, 8, 120, 140], [0, 1, 1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 70, top: 250, fontFamily: mono, fontSize: 30, letterSpacing: 4, color: '#d8eef5', opacity: op, textShadow: '0 0 12px rgba(0,0,0,.9)'}}>
      <span style={{display: 'inline-block', width: 14, height: 14, background: '#e0142f', marginRight: 16, borderRadius: 7, opacity: f % 20 < 12 ? 1 : 0.2}} />
      {text.slice(0, n)}
      <span style={{opacity: f % 10 < 5 ? 1 : 0}}>▌</span>
    </div>
  );
};

const FinanceFigures: React.FC = () => {
  const f = useCurrentFrame();
  const items = ['$ 7,000,000', 'CAP  $140.6M', '+ $28.0M', 'WIRE · KY-2291', '$ 3,500,000', 'TAX  $187.9M', 'ACCT ****4471', '$ 21,000,000'];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {items.map((it, i) => {
        const r = (k: string) => random(`ff${i}${k}`);
        const x = r('x') * 900 - 100 + Math.sin(f / 50 + i) * 40;
        const y = ((r('y') * 1700 - f * (0.6 + r('v') * 0.8)) % 1700 + 1700) % 1700 + 100;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, fontFamily: mono, fontWeight: 700, fontSize: 40 + r('s') * 50, color: i % 3 ? '#7fd2e6' : '#ff3b52', opacity: 0.1 + r('o') * 0.08, filter: `blur(${2 + r('b') * 4}px)`, whiteSpace: 'nowrap'}}>
            {it}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const HL = ['Los Angeles Clippers', 'NBA’s', 'salary cap', 'FBI', 'federal law', 'Secret payments', 'Hidden deals', 'entire league'];
const highlight = (text: string) => {
  const re = new RegExp(`(${HL.join('|')})`, 'g');
  return text.split(re).map((p, i) => (HL.includes(p) ? <span key={i} style={{color: '#ff3b52'}}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>));
};

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const cur = t.vo.find((v) => sec >= v.start - 0.1 && sec <= v.start + v.dur + 0.35);
  if (!cur) return null;
  const a = interpolate(sec, [cur.start - 0.1, cur.start + 0.1, cur.start + cur.dur + 0.15, cur.start + cur.dur + 0.35], [0, 1, 1, 0], clamp);
  const y = interpolate(sec, [cur.start - 0.1, cur.start + 0.2], [14, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, bottom: 300, textAlign: 'center', opacity: a, transform: `translateY(${y}px)`}}>
      <span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 50, lineHeight: 1.3, color: '#f4f7f8', textShadow: '0 3px 14px rgba(0,0,0,.95), 0 0 2px #000', background: 'rgba(0,0,0,.35)', padding: '6px 18px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
        {highlight(cur.text)}
      </span>
    </div>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame(); // local to ball scene
  const op = interpolate(f, [12, 28, 100, 118], [0, 1, 1, 0], clamp);
  const sp = interpolate(f, [12, 118], [26, 40], clamp);
  const disc = interpolate(f, [120, 128, 145, 150], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', opacity: op}}>
        <div style={{fontFamily: mono, fontSize: 28, letterSpacing: 12, color: '#ff3b52'}}>AN INVESTIGATION</div>
        <div style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 132, letterSpacing: sp, color: '#f2f5f6', marginTop: 18, textShadow: '0 0 40px rgba(255,40,70,.35)'}}>CAP FILES</div>
        <div style={{width: 520, height: 4, margin: '24px auto', background: 'linear-gradient(90deg,transparent,#e0142f,transparent)'}} />
        <div style={{fontFamily: mono, fontSize: 26, letterSpacing: 8, color: '#9fd0dc'}}>LOS ANGELES · NBA · FBI</div>
      </div>
      <div style={{position: 'absolute', top: 900, left: 120, right: 120, textAlign: 'center', fontFamily: 'Inter', fontSize: 26, lineHeight: 1.45, color: '#8a98a0', opacity: disc}}>
        Dramatized trailer. Depicts allegations only —<br />all parties are presumed innocent.
      </div>
    </AbsoluteFill>
  );
};

const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  let flash = 0, shift = 0;
  for (const c of cutFrames) {
    const d = f - c;
    if (d >= 0 && d < 5) {
      flash = Math.max(flash, [0.55, 0.3, 0.12, 0.05, 0][d]);
      shift = Math.max(shift, [14, 9, 5, 2, 0][d]);
    }
  }
  return (
    <>
      {shift > 0 && <AbsoluteFill style={{background: '#ff1a3d', opacity: 0.12, transform: `translateX(${shift}px)`, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: '#fff', opacity: flash, mixBlendMode: 'overlay'}} />
    </>
  );
};

const Grade: React.FC = () => {
  const f = useCurrentFrame();
  const g = f % 6;
  const fadeIn = interpolate(f, [0, 18], [1, 0], clamp);
  return (
    <>
      {/* teal / crimson split tone */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,90,110,.35) 0%, rgba(0,40,60,.15) 55%, rgba(150,0,30,.28) 100%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 40%, rgba(0,0,0,.75) 100%)'}} />
      {/* anamorphic streak */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 49.6%, rgba(120,200,255,.06) 50%, transparent 50.4%)', mixBlendMode: 'screen'}} />
      <Img src={staticFile(`grain${g}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.16, mixBlendMode: 'overlay', transform: `translate(${(g * 37) % 13}px, ${(g * 17) % 11}px) scale(1.02)`}} />
      {/* letterbox */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 150, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 150, background: '#000'}} />
      <AbsoluteFill style={{background: '#000', opacity: fadeIn}} />
    </>
  );
};

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  const tc = `${String(Math.floor(s)).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`;
  const op = interpolate(f, [10, 30, cutFrames[cutFrames.length - 1] - 20, cutFrames[cutFrames.length - 1]], [0, 0.75, 0.75, 0], clamp);
  return (
    <div style={{position: 'absolute', top: 175, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 24, letterSpacing: 3, color: '#9fd0dc', opacity: op}}>
      <span>CASE FILE // 26-LA-0417</span>
      <span>CLASSIFIED · {tc}</span>
    </div>
  );
};

export const Trailer: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {scenes.map(({C, label}, i) => (
      <Sequence key={i} from={bounds[i]} durationInFrames={bounds[i + 1] - bounds[i]}>
        <C />
        <SceneLabel text={label} />
        {i === scenes.length - 1 && <Title />}
      </Sequence>
    ))}
    <Sequence from={0} durationInFrames={cutFrames[cutFrames.length - 1]}><FinanceFigures /></Sequence>
    <CutFlash />
    <Grade />
    <Hud />
    <Subtitles />
    <Audio src={staticFile('soundtrack.wav')} />
  </AbsoluteFill>
);
