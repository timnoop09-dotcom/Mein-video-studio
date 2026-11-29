import React from 'react';
import {AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';
import {BULLS, BLUES, Character, CharacterDefs} from './Character';
import {ArenaBack, BallBasket, BallSoccer, Goal, HoopBack, HoopFront, SceneDefs, StadiumBack} from './Scenes';
import {Analysis, BballOverlay, OverlayDefs, SoccerOverlay} from './Overlays';
import {BB_R, FLOOR, SB_R, bballAt, soccerAt} from './poses';
import {smooth} from './rig';

// Anton display font is bundled locally (public/fonts) so rendering works offline
const anton = new FontFace('Anton', `url(${staticFile('fonts/Anton.woff2')}) format('woff2')`);
const fontHandle = delayRender('Loading Anton', {timeoutInMilliseconds: 120000, retries: 2});
anton.load().then(() => {
  document.fonts.add(anton);
  continueRender(fontHandle);
}).catch((e) => cancelRender(e));

const C = TL.contact;
const ORANGE = '#ff9a2e';

const zoomAt = (t: number) => {
  let z = 1 + 0.12 * smooth(6.0, 11.5, t) + 0.04 * smooth(11.5, C - 0.2, t);
  if (t >= C) {
    const td = t - C;
    const punch = 0.07 * Math.exp(-td * 7);
    z = 1 + (z - 1) * (1 - smooth(C + 0.3, C + 2.0, t)) + punch;
  }
  return z;
};

const Panel: React.FC<{t: number; side: 'L' | 'R'}> = ({t, side}) => {
  const isL = side === 'L';
  const s = isL ? bballAt(t) : soccerAt(t);
  const z = zoomAt(t);
  const fx = isL ? 235 : 300;
  const fy = 1060;
  const td = t - C;
  const shake = td > 0 ? 14 * Math.exp(-td * 5) : 0;
  const sx = shake * Math.sin(t * 97 + (isL ? 0 : 1.7));
  const sy = shake * Math.cos(t * 83);
  const lowest = Math.max(s.j.nAnkle[1], s.j.fAnkle[1], s.j.hip[1] + 40);
  const height = Math.max(0, FLOOR - lowest);
  const shadowW = 95 * Math.max(0.35, 1 - height / 600);
  const slow = smooth(6.0, 6.6, t) * (1 - smooth(C, C + 0.4, t));
  const flash = td > 0 ? Math.exp(-td * 9) : 0;

  return (
    <svg width={540} height={1920} viewBox="0 0 540 1920" style={{position: 'absolute', left: isL ? 0 : 540, top: 0}}>
      <defs>
        <SceneDefs />
        <OverlayDefs />
        <CharacterDefs look={isL ? BULLS : BLUES} />
        <clipPath id={`clip${side}`}>
          <rect width={540} height={1920} />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip${side})`}>
        <g transform={`translate(${fx + sx},${fy + sy}) scale(${z}) translate(${-fx},${-fy})`}>
          {isL ? <ArenaBack t={t} /> : <StadiumBack t={t} />}
          {isL ? <HoopBack t={t} /> : <Goal t={t} front={false} />}
          {/* contact shadows */}
          <ellipse cx={s.j.hip[0]} cy={FLOOR + 6} rx={shadowW} ry={shadowW * 0.16} fill="#000" opacity={0.35 * Math.max(0.3, 1 - height / 700)} />
          <ellipse cx={s.ball[0]} cy={FLOOR + 4} rx={30 * Math.max(0.3, 1 - (FLOOR - s.ball[1]) / 700)} ry={6} fill="#000" opacity={0.3} />
          {isL && <BallBasket p={s.ball} r={BB_R} spin={s.ballSpin} />}
          <Character j={s.j} look={isL ? BULLS : BLUES} mood={s.mood} gaze={s.gaze} />
          {!isL && <BallSoccer p={s.ball} r={SB_R} spin={s.ballSpin} />}
          {isL ? <HoopFront t={t} /> : <Goal t={t} front />}
          {/* contact burst */}
          {td > 0 && td < 0.6 && (
            <g transform={`translate(${isL ? 118 : bballOrKick(t)[0]},${isL ? 760 : bballOrKick(t)[1]})`} opacity={1 - td / 0.6}>
              <circle r={30 + td * 400} fill="none" stroke={ORANGE} strokeWidth={10 * (1 - td / 0.6)} filter="url(#glow)" />
              {Array.from({length: 10}).map((_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r0 = 20 + td * 250, r1 = 50 + td * 420;
                return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke="#ffe0b0" strokeWidth={5} strokeLinecap="round" />;
              })}
            </g>
          )}
          {isL ? <BballOverlay t={t} s={s} /> : <SoccerOverlay t={t} s={s} />}
        </g>
        <Analysis t={t} which={isL ? 'bb' : 'sc'} />
        {/* slow-mo grade + vignette */}
        <rect width={540} height={1920} fill="#0a1830" opacity={0.18 * slow} style={{mixBlendMode: 'multiply'}} />
        <rect width={540} height={1920} fill="url(#vignette)" opacity={0.55 + 0.35 * slow} />
        <rect width={540} height={1920} fill="#fff4e0" opacity={0.55 * flash} />
      </g>
    </svg>
  );
};

// contact point of the soccer kick (for the burst)
const bballOrKick = (t: number) => soccerAt(C).ball;

const Header: React.FC<{t: number; fps: number; frame: number}> = ({t, fps, frame}) => {
  const pop = (start: number) => spring({frame: frame - start * fps, fps, config: {damping: 12, stiffness: 160}});
  const out = 1 - smooth(TL.endCardStart - 0.3, TL.endCardStart + 0.3, t);
  const pill = (label: string, x: number, p: number, color: string) => (
    <div style={{position: 'absolute', left: x - 240, width: 480, top: 120, display: 'flex', justifyContent: 'center', transform: `scale(${p})`, opacity: Math.min(1, p) * out}}>
      <div style={{fontFamily: 'Anton', fontSize: 64, color: '#fff', letterSpacing: 3, padding: '6px 30px', borderRadius: 18, background: `linear-gradient(180deg, ${color}, rgba(0,0,0,0.55))`, border: `3px solid ${ORANGE}`, boxShadow: `0 0 28px ${ORANGE}88`, textShadow: '0 4px 10px rgba(0,0,0,.6)'}}>
        {label}
      </div>
    </div>
  );
  const vs = pop(1.45);
  const slow = smooth(6.1, 6.5, t) * (1 - smooth(C - 0.1, C + 0.2, t));
  return (
    <>
      {pill('SLAM DUNK', 270, pop(0.55), 'rgba(210,31,43,0.95)')}
      {pill('BICYCLE KICK', 810, pop(2.0), 'rgba(31,79,196,0.95)')}
      <div style={{position: 'absolute', left: 540 - 62, top: 112, width: 124, height: 124, borderRadius: 62, background: 'radial-gradient(circle at 35% 30%, #ffb35c, #e2620a)', border: '5px solid #fff', boxShadow: `0 0 40px ${ORANGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 58, color: '#fff', transform: `scale(${vs}) rotate(${(1 - vs) * -90}deg)`, opacity: Math.min(1, vs) * out}}>
        VS
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center', opacity: slow}}>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 24, letterSpacing: 6, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '8px 22px', borderRadius: 30, border: `2px solid ${ORANGE}`}}>
          <span style={{color: '#ff3b30', opacity: Math.floor(t * 2) % 2 ? 1 : 0.3}}>●</span> SLOW MOTION ×16
        </div>
      </div>
    </>
  );
};

const Captions: React.FC<{t: number}> = ({t}) => {
  const lines = TL.vo.map((v, i) => ({...v, text: VO_TEXT[i], dur: VO_DUR[i]}));
  const cur = lines.find((l) => t >= l.start - 0.1 && t <= l.start + l.dur + 0.35);
  if (!cur || t > TL.endCardStart - 0.1) return null;
  const p = Math.max(0, Math.min(1, (t - cur.start) / cur.dur));
  const words = cur.text.split(' ');
  const total = cur.text.length;
  let acc = 0;
  const o = smooth(cur.start - 0.1, cur.start + 0.1, t) * (1 - smooth(cur.start + cur.dur + 0.15, cur.start + cur.dur + 0.35, t));
  return (
    <div style={{position: 'absolute', left: 60, width: 960, top: 1640, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 46, lineHeight: 1.25, color: '#fff', textAlign: 'center', background: 'rgba(8,6,14,0.62)', padding: '18px 30px', borderRadius: 26, textShadow: '0 3px 8px rgba(0,0,0,.7)'}}>
        {words.map((w, i) => {
          const start = acc / total;
          acc += w.length + 1;
          const active = p >= start;
          return (
            <span key={i} style={{color: active ? '#fff' : 'rgba(255,255,255,0.45)', textShadow: active && p - start < 0.08 ? `0 0 18px ${ORANGE}` : undefined}}>
              {w}{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const VO_TEXT = [
  'Slam Dunk versus Bicycle Kick.',
  'Both iconic. Both incredibly difficult.',
  'The Dunk requires raw vertical power and precise downward force at the apex of the jump.',
  'The Bicycle Kick demands complex backward rotation, perfect eye-foot coordination while inverted, and flawless mid-air balance.',
  'While the Dunk is a test of controlled power above the rim, the Fallrückzieher is arguably a harder feat of gymnastics and coordination mid-flight.',
  'Which one is truly tougher?',
  'That… remains open for debate.',
];
import VO_TIMING from '../public/vo/timing.json';
const VO_DUR = (VO_TIMING as {dur: number}[]).map((d) => d.dur);

const EndCard: React.FC<{t: number; fps: number; frame: number}> = ({t, fps, frame}) => {
  const a = smooth(TL.endCardStart, TL.endCardStart + 0.6, t);
  if (a <= 0) return null;
  const q = spring({frame: frame - (TL.vo[5].start - 0.1) * fps, fps, config: {damping: 13}});
  const c = spring({frame: frame - 33.6 * fps, fps, config: {damping: 14}});
  const d = spring({frame: frame - (TL.vo[6].start + 0.9) * fps, fps, config: {damping: 15}});
  const card = (label: string, sub: string, bg: string, ball: React.ReactNode, from: number) => (
    <div style={{width: 430, padding: '30px 20px', borderRadius: 30, background: bg, border: `4px solid ${ORANGE}`, boxShadow: `0 0 40px ${ORANGE}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `translateX(${(1 - c) * from}px)`, opacity: c}}>
      {ball}
      <div style={{fontFamily: 'Anton', fontSize: 64, color: '#fff', letterSpacing: 2}}>{label}</div>
      <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 26, color: '#ffe2c2'}}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: `rgba(6,4,12,${0.72 * a})`}}>
      <div style={{position: 'absolute', top: 360, width: 1080, textAlign: 'center', fontFamily: 'Anton', fontSize: 132, lineHeight: 1.02, color: '#fff', transform: `scale(${q})`, opacity: Math.min(1, q), textShadow: `0 0 40px ${ORANGE}aa`}}>
        WHICH ONE IS<br />TRULY <span style={{color: ORANGE}}>TOUGHER?</span>
      </div>
      <div style={{position: 'absolute', top: 760, width: 1080, display: 'flex', justifyContent: 'center', gap: 40}}>
        {card('SLAM DUNK', 'Power above the rim', 'linear-gradient(180deg,#d21f2b,#5c0a10)', <div style={{width: 110, height: 110, borderRadius: 55, background: 'radial-gradient(circle at 35% 30%, #f8a060, #d4580f)', border: '4px solid #3a1606'}} />, -300)}
        {card('BICYCLE KICK', 'Gymnastics mid-flight', 'linear-gradient(180deg,#1f4fc4,#0b1f55)', <div style={{width: 110, height: 110, borderRadius: 55, background: 'radial-gradient(circle at 35% 30%, #fff, #c9ccd6)', border: '4px solid #1c1f2a'}} />, 300)}
      </div>
      <div style={{position: 'absolute', top: 1260, width: 1080, textAlign: 'center', opacity: Math.min(1, d), transform: `translateY(${(1 - d) * 40}px)`}}>
        <div style={{fontFamily: 'Anton', fontSize: 88, color: ORANGE, letterSpacing: 4, textShadow: `0 0 30px ${ORANGE}`}}>OPEN FOR DEBATE</div>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 36, color: '#fff', marginTop: 18, letterSpacing: 2}}>COMMENT YOUR PICK</div>
      </div>
    </AbsoluteFill>
  );
};

export const DunkVsKick: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dividerGlow = 0.6 + 0.4 * Math.sin(t * 3);
  const intro = interpolate(t, [0, 0.6], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Panel t={t} side="L" />
      <Panel t={t} side="R" />
      {/* centre divider */}
      <div style={{position: 'absolute', left: 537, top: 0, width: 6, height: 1920 * intro, background: `linear-gradient(180deg, ${ORANGE}, #fff3e0, ${ORANGE})`, boxShadow: `0 0 ${18 + 14 * dividerGlow}px ${ORANGE}`}} />
      <Header t={t} fps={fps} frame={frame} />
      <Captions t={t} />
      <EndCard t={t} fps={fps} frame={frame} />
      <AbsoluteFill style={{background: '#000', opacity: 1 - interpolate(t, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'})}} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};

export const DUR_FRAMES = Math.round(TL.duration * TL.fps);
export {Sequence};
