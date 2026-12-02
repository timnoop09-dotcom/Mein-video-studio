import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random, spring, useVideoConfig} from 'remotion';
import {C, T} from '../theme';
import {SceneProps} from '../lib';
import {AndreFront, AndreHeadSide} from '../components/Andre';
import {RAY, Polaroid, Figure, Envelope} from './ep3a';
import {Pistol} from './clip3';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};

const Flash: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={90} fill="#ffe7a0" opacity={0.35} />
    <path d="M 0 -60 L 14 -14 L 60 0 L 14 14 L 0 60 L -14 14 L -60 0 L -14 -14 Z" fill="#fff6d0" />
  </g>
);

/** Night schoolyard: chain-link fence, hoop, swings, one sodium lamp. */
const Schoolyard: React.FC<{lamp: number; day?: boolean}> = ({lamp, day}) => (
  <g>
    <rect width="1080" height="1150" fill={day ? '#9cc8e8' : '#0a0814'} />
    {day && <circle cx={850} cy={500} r={110} fill="#ffe7a0" />}
    <rect x={0} y={760} width={1080} height={300} fill={day ? '#c89a70' : '#1a1420'} />
    {Array.from({length: 6}, (_, i) => <rect key={i} x={60 + i * 160} y={820} width={100} height={70} fill={day ? '#9ac0e0' : '#2a2034'} opacity={0.8} />)}
    <rect y={1150} width="1080" height="770" fill={day ? '#8a8a8a' : '#17121a'} />
    {/* chain-link fence */}
    <g stroke={day ? '#6a6a6a' : '#2a2430'} strokeWidth={3} opacity={0.8}>
      {Array.from({length: 40}, (_, i) => <line key={i} x1={i * 30} y1={1000} x2={i * 30 + 80} y2={1150} />)}
      {Array.from({length: 40}, (_, i) => <line key={`b${i}`} x1={i * 30 + 80} y1={1000} x2={i * 30} y2={1150} />)}
    </g>
    {/* hoop */}
    <rect x={820} y={900} width={18} height={500} fill={day ? '#3a3a3a' : '#0e0a12'} />
    <rect x={740} y={880} width={180} height={110} fill={day ? '#eee' : '#1e1824'} />
    <ellipse cx={800} cy={1000} rx={50} ry={12} fill="none" stroke={day ? '#e07a3a' : '#5a2a20'} strokeWidth={6} />
    {/* swings */}
    <path d="M 120 1400 L 200 1080 L 360 1080 L 440 1400" stroke={day ? '#3a3a3a' : '#0e0a12'} strokeWidth={14} fill="none" />
    <line x1={240} y1={1080} x2={240} y2={1300} stroke={day ? '#3a3a3a' : '#0e0a12'} strokeWidth={4} />
    <line x1={320} y1={1080} x2={320} y2={1300} stroke={day ? '#3a3a3a' : '#0e0a12'} strokeWidth={4} />
    <rect x={225} y={1300} width={110} height={14} fill={day ? '#c8363a' : '#1a1016'} />
    {/* sodium lamp */}
    {!day && <>
      <rect x={560} y={760} width={16} height={700} fill="#0e0a12" />
      <rect x={540} y={750} width={60} height={20} rx={8} fill={lamp > 0.5 ? '#ffb060' : '#3a2a20'} />
      <polygon points="550,770 590,770 820,1480 320,1480" fill="#ffb060" opacity={0.18 * lamp} />
      <ellipse cx={570} cy={1470} rx={280} ry={60} fill="#ffb060" opacity={0.18 * lamp} />
    </>}
  </g>
);

/** E5 0.1 "Last time... Andre heard that Ray was talking to the police." – the polaroid, Ray's half pulsing red/blue. */
export const SceneRecapRumor: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const on = interpolate(f, [wf('police') - 4, wf('police') + 4], [0, 1], cl);
  const red = Math.floor(f / 4) % 2 === 0;
  const push = interpolate(f, [0, len], [1, 1.12]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a1a24 0%, #0a0608 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${push}) translate(-540 -1150)`}>
          <Polaroid x={540} y={1150} rot={-3} s={1.5} />
          <rect x={540} y={800} width={280} height={520} fill={red ? T.red : '#2f6bff'} opacity={0.45 * on} transform="rotate(-3 540 1150)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 1.2 "Andre controls every corner, every runner... every dollar." – the whole city grid lights up, then pulses gold. */
export const SceneControl: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, len], [1.3, 0.9], io);
  const gold = interpolate(f, [wf('dollar') - 2, wf('dollar') + 10], [0, 1], cl);
  return (
    <AbsoluteFill style={{background: '#0c0810'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1200) scale(${zoom}) translate(-540 -1200)`}>
          {Array.from({length: 8}, (_, r) => Array.from({length: 6}, (_, c) => {
            const d = Math.hypot(c - 2.5, r - 3.5);
            const on = f > wf('controls') + d * 5;
            const x = 90 + c * 180, y = 620 + r * 160;
            return (
              <g key={`${r}-${c}`}>
                <rect x={x - 70} y={y - 55} width={140} height={110} rx={8} fill="#1e1624" />
                <circle cx={x + 80} cy={y + 70} r={on ? 14 + 8 * gold : 6} fill={on ? T.yellow : '#3a2a40'} opacity={on ? 0.9 : 0.6} />
              </g>
            );
          }))}
          <rect x={-100} y={500} width={1280} height={1400} fill={T.yellow} opacity={0.12 * gold} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 1.3 "And nobody climbs this high without making enemies." – Andre in his light; red eyes open in the dark all around. */
export const SceneEnemies: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill style={{background: '#050306'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <ellipse cx={540} cy={1500} rx={260} ry={60} fill={T.yellow} opacity={0.18} />
          <polygon points="500,600 580,600 800,1500 280,1500" fill={T.yellow} opacity={0.07} />
          <Figure x={540} y={1500} s={0.95} look={0} chain />
          {Array.from({length: 12}, (_, i) => {
            const open = interpolate(f, [wf('making') + i * 2, wf('enemies') + i * 2], [0, 1], cl);
            const a = (i / 12) * Math.PI * 2;
            const x = 540 + Math.cos(a) * (380 + (i % 3) * 60), y = 1150 + Math.sin(a) * (430 + (i % 2) * 80);
            return (
              <g key={i} opacity={open}>
                <ellipse cx={x - 18} cy={y} rx={12} ry={6 * open} fill={T.red} />
                <ellipse cx={x + 18} cy={y} rx={12} ry={6 * open} fill={T.red} />
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 2.1 "One night, Andre asks Ray to meet him at the old schoolyard." – night schoolyard, the sodium lamp buzzes on. */
export const SceneSchoolyard: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const lamp = f > wf('schoolyard') - 2 ? 1 : f > wf('meet') && Math.floor(f / 3) % 3 === 0 ? 0.7 : 0;
  const push = interpolate(f, [0, len], [1, 1.08]);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1200) scale(${push}) translate(-540 -1200)`}><Schoolyard lamp={lamp} /></g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 2.2 "The same place where they met in second grade." – flashback: sunny day, two kids with a basketball. */
export const SceneFlashback: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const bounce = Math.abs(Math.sin(f / 6)) * 120;
  const warm = interpolate(f, [0, 8], [0, 1], cl);
  const push = interpolate(f, [wf('second') - 4, len], [1, 1.1], cl);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <Schoolyard lamp={0} day />
          <Figure x={400} y={1560} s={0.6} look={0.6} />
          <Figure x={700} y={1560} s={0.58} look={0.6} cap={RAY.cap} jacket={RAY.jacket} flip />
          <circle cx={550} cy={1480 - bounce} r={34} fill="#e07a3a" stroke="#6a2a10" strokeWidth={4} />
        </g>
      </svg>
      <AbsoluteFill style={{background: '#f0b060', opacity: 0.25 * warm, mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(240,200,140,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** E5 2.3 "Ray shows up... but somebody followed him." – Ray walks into the lamplight; far behind, headlights switch on. */
export const SceneFollowed: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const walk = interpolate(f, [0, wf('followed')], [0, 1], io);
  const lights = interpolate(f, [wf('followed') - 2, wf('followed') + 4], [0, 1], cl);
  const step = Math.sin(f * 0.25) * 6;
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <Schoolyard lamp={1} />
        {/* car far behind */}
        <g transform="translate(160 1120)">
          <rect x={-120} y={-60} width={240} height={60} rx={12} fill="#0a080c" />
          {[-80, 80].map((x) => <g key={x}><circle cx={x} cy={-30} r={14} fill="#fff6d0" opacity={lights} /><circle cx={x} cy={-30} r={70} fill="#fff6d0" opacity={0.2 * lights} /></g>)}
        </g>
        <g transform={`translate(0 ${step * 0.2})`}>
          <Figure x={interpolate(walk, [0, 1], [-100, 470])} y={1480} s={0.8} look={0.6} cap={RAY.cap} jacket={RAY.jacket} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 3.1 "Headlights flood the yard... and somebody shouts." – blinding beams, doors open, silhouettes; shake on "shouts". */
export const SceneHeadlights: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const flood = interpolate(f, [0, wf('flood') + 6], [0.3, 1], cl);
  const doors = interpolate(f, [wf('yard') - 4, wf('yard') + 8], [0, 1], cl);
  const shout = f > wf('shouts') - 2;
  const shake = shout && f < wf('shouts') + 12 ? Math.sin(f * 4) * 14 : 0;
  return (
    <AbsoluteFill style={{background: '#06040a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{transform: `translate(${shake}px, 0)`}}>
        <rect x={150} y={960} width={780} height={130} rx={24} fill="#0a080c" />
        {[300, 780].map((x) => (
          <g key={x}>
            <polygon points={`${x - 30},1050 ${x + 30},1050 ${x + 600},1920 ${x - 600},1920`} fill="#fff6d0" opacity={0.25 * flood} />
            <ellipse cx={x} cy={1050} rx={60} ry={34} fill="#fff6d0" opacity={flood} />
            <circle cx={x} cy={1050} r={170} fill="#fff6d0" opacity={0.25 * flood} />
          </g>
        ))}
        {/* men stepping into the beams, backlit */}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={doors} transform={`translate(${250 + i * 290} ${1420 + (1 - doors) * 40})`}>
            <circle cx={0} cy={-300} r={52} fill="#020103" />
            <path d="M -80 0 L -66 -230 Q 0 -265 66 -230 L 80 0 Z" fill="#020103" />
          </g>
        ))}
      </svg>
      {shout && <AbsoluteFill style={{background: T.red, opacity: interpolate(f, [wf('shouts') - 2, wf('shouts') + 14], [0.35, 0], cl), mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

/** E5 3.2 "Then the shooting starts." – darkness torn by muzzle flashes (synced to the gunshots in the score). */
export const SceneShooting: React.FC<SceneProps> = ({speechStart}) => {
  const f = useCurrentFrame();
  const shots = [0.15, 0.35, 0.5, 0.75, 0.9, 1.15, 1.3].map((o) => speechStart + o * 30);
  const pos = [[260, 1100], [800, 1050], [420, 1300], [700, 1250], [200, 1380], [880, 1350], [540, 1150]];
  const extra = [0, 1, 2, 3, 4, 5].map((i) => speechStart + 48 + i * 9 + Math.floor(random(`ex${i}`) * 5));
  const lit = [...shots, ...extra].reduce((m, t) => Math.max(m, interpolate(f, [t, t + 1, t + 5], [0, 1, 0], cl)), 0);
  return (
    <AbsoluteFill style={{background: '#030204'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <ellipse cx={540} cy={1150} rx={700} ry={260} fill="#fff6d0" opacity={0.08} />
        {/* silhouettes, mostly revealed by the flashes */}
        <g opacity={0.35 + 0.6 * lit}>
          <rect y={1150} width="1080" height="800" fill="#17121a" />
          {[[200, 1450], [520, 1500], [860, 1430]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle cx={0} cy={-260} r={44} fill="#020103" />
              <path d="M -70 0 L -55 -200 Q 0 -230 55 -200 L 70 0 Z" fill="#020103" />
            </g>
          ))}
        </g>
        {shots.map((t, i) => {
          const o = interpolate(f, [t, t + 1, t + 4], [0, 1, 0], cl);
          return o > 0 ? <Flash key={i} x={pos[i][0]} y={pos[i][1]} s={1 + 0.3 * (i % 2)} o={o} /> : null;
        })}
        {extra.map((t, i) => {
          const o = interpolate(f, [t, t + 1, t + 4], [0, 0.7, 0], cl);
          return o > 0 ? <Flash key={`e${i}`} x={150 + random(`efx${i}`) * 780} y={1050 + random(`efy${i}`) * 200} s={0.6} o={o} /> : null;
        })}
      </svg>
      <AbsoluteFill style={{background: '#fff3d0', opacity: 0.25 * lit}} />
    </AbsoluteFill>
  );
};

/** E5 3.3 "In the chaos, Andre pulls the trigger... and Ray goes down." – Andre's silhouette fires; cut to Ray's silhouette falling. */
export const SceneTrigger: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const cut = wf('ray') - 2;
  if (f < cut) {
    const flash = interpolate(f, [wf('trigger'), wf('trigger') + 1, wf('trigger') + 6], [0, 1, 0], cl);
    const recoil = flash * 10;
    return (
      <AbsoluteFill style={{background: 'linear-gradient(90deg, #08060a, #1a1218)'}}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <g transform={`translate(${-recoil} 0)`}>
            {/* Andre side silhouette, arm extended */}
            <path d="M 120 1920 L 150 1350 Q 200 1200 340 1190 Q 460 1200 480 1350 L 500 1920 Z" fill="#0a0608" />
            <circle cx={330} cy={1060} r={120} fill="#0a0608" />
            <rect x={240} y={880} width={170} height={110} fill="#0a0608" />
            <path d="M 420 1250 L 760 1160" stroke="#0a0608" strokeWidth={80} strokeLinecap="round" />
            <g transform="translate(830 1120) scale(0.6)"><Pistol shine={0} /></g>
          </g>
          {flash > 0 && <Flash x={950} y={1095} s={1.6} o={flash} />}
        </svg>
        <AbsoluteFill style={{background: '#fff3d0', opacity: 0.35 * flash}} />
      </AbsoluteFill>
    );
  }
  const fall = interpolate(f, [wf('goes') - 2, wf('down') + 8], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill style={{background: '#06040a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <polygon points="500,600 580,600 900,1700 180,1700" fill="#ffb060" opacity={0.15} />
        <rect y={1650} width="1080" height="300" fill="#17121a" />
        <g transform={`rotate(${-80 * fall} 540 1650)`}>
          <path d="M 470 1650 L 480 1250 Q 540 1200 600 1250 L 610 1650 Z" fill="#0a0608" />
          <circle cx={540} cy={1130} r={70} fill="#0a0608" />
          <path d="M 470 1100 Q 470 1040 545 1035 Q 620 1040 615 1090 Z" fill={RAY.cap} opacity={1 - fall * 0.3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 4.1 "Andre kneels next to Ray... but it's too late." – under the lamp, Andre kneels by Ray's still silhouette; the lamp dies. */
export const SceneKneel: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const kneel = interpolate(f, [0, wf('kneels') + 10], [0, 1], io);
  const lamp = f > wf('late') ? (Math.floor(f / 4) % 3 === 0 ? 0.3 : 0.7) : 1;
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill style={{background: '#040306'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1500) scale(${push}) translate(-540 -1500)`}>
          <polygon points="510,500 570,500 860,1600 220,1600" fill="#ffb060" opacity={0.16 * lamp} />
          <ellipse cx={540} cy={1600} rx={360} ry={70} fill="#ffb060" opacity={0.18 * lamp} />
          <rect y={1600} width="1080" height="400" fill="#120e14" />
          {/* Ray lying still */}
          <path d="M 430 1600 Q 600 1560 820 1590 L 820 1610 L 430 1615 Z" fill="#0a0608" />
          <circle cx={400} cy={1585} r={50} fill="#0a0608" />
          <path d="M 860 1615 Q 880 1580 920 1590 L 930 1615 Z" fill={RAY.cap} />
          {/* Andre kneeling */}
          <g transform={`translate(560 ${interpolate(kneel, [0, 1], [1280, 1380])})`}>
            <path d="M -90 220 Q -110 -40 0 -60 Q 110 -40 90 220 Z" fill="#0a0608" />
            <circle cx={-10} cy={-120} r={62} fill="#0a0608" />
            <rect x={-62} y={-245} width={110} height={100} fill="#0a0608" />
            <path d="M -40 40 Q -130 120 -150 200" stroke="#0a0608" strokeWidth={40} fill="none" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 4.2 "The pistol he carried since he was seventeen... just took his best friend." – the pistol drops onto the asphalt beside Ray's cap. */
export const ScenePistolDrop: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [wf('carried'), wf('seventeen') + 6], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const bounce = f > wf('seventeen') + 6 ? Math.max(0, Math.sin((f - wf('seventeen') - 6) / 2)) * 16 * Math.exp(-(f - wf('seventeen') - 6) / 6) : 0;
  const push = interpolate(f, [wf('best') - 4, len], [1, 1.2], io);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2a2228 0%, #08060a 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          {Array.from({length: 60}, (_, i) => <circle key={i} cx={random(`a${i}`) * 1080} cy={900 + random(`b${i}`) * 1000} r={2 + random(`c${i}`) * 4} fill="#3a323a" />)}
          {/* Ray's cap on the ground */}
          <g transform="translate(720 1360) rotate(-15) scale(2.2)">
            <path d="M -60 0 Q -62 -60 0 -64 Q 62 -60 60 0 Z" fill={RAY.cap} />
            <rect x={-70} y={-6} width={140} height={14} rx={7} fill={RAY.cap} />
          </g>
          <g transform={`translate(400 ${interpolate(drop, [0, 1], [700, 1300]) - bounce}) rotate(${interpolate(drop, [0, 1], [-50, 10])}) scale(1.4)`}>
            <Pistol shine={0} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 4.3 "Sirens in the distance... and Andre runs." – red/blue grows on the horizon; Andre's silhouette sprints into the dark. */
export const SceneRunAway: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const siren = interpolate(f, [0, wf('distance') + 10], [0.2, 1], cl);
  const red = Math.floor(f / 5) % 2 === 0;
  const run = interpolate(f, [wf('runs') - 6, len], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const stride = Math.sin(f * 0.6) * 40;
  return (
    <AbsoluteFill style={{background: '#040306'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <ellipse cx={540} cy={1000} rx={700} ry={220} fill={red ? T.red : '#2f6bff'} opacity={0.25 * siren} />
        <polygon points="470,1000 610,1000 1180,1920 -100,1920" fill="#120e16" />
        <g transform={`translate(540 ${interpolate(run, [0, 1], [1750, 1060])}) scale(${interpolate(run, [0, 1], [1, 0.25])})`}>
          <path d={`M 0 -200 L ${stride} 0 M 0 -200 L ${-stride} 0`} stroke="#0a0608" strokeWidth={50} strokeLinecap="round" />
          <path d="M -80 -200 Q -90 -440 0 -460 Q 90 -440 80 -200 Z" fill="#0a0608" />
          <circle cx={0} cy={-520} r={60} fill="#0a0608" />
          <rect x={-55} y={-640} width={110} height={90} fill="#0a0608" />
        </g>
      </svg>
      <AbsoluteFill style={{background: red ? 'rgba(255,77,77,1)' : 'rgba(47,107,255,1)', opacity: 0.08 * siren, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** E5 5.1 "Weeks later he finds out... the rumor about Ray was a lie." – the red/blue stain on the photo cracks and falls away. */
export const SceneLie: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const crack = interpolate(f, [wf('lie') - 4, wf('lie') + 18], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a2024 0%, #08060a 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${push}) translate(-540 -1150)`}>
          <Polaroid x={540} y={1150} rot={-3} s={1.5} />
          {Array.from({length: 6}, (_, i) => {
            const fall = Math.max(0, crack - i * 0.08);
            return (
              <rect key={i} x={540} y={800 + i * 87} width={280} height={87} fill={T.red} opacity={0.45 * (1 - fall)}
                transform={`rotate(-3 540 1150) translate(${fall * (i % 2 ? 120 : -60)} ${fall * 600}) rotate(${fall * (i % 2 ? 40 : -30)} 680 ${840 + i * 87})`} />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Car: React.FC<{color: string; sport?: boolean}> = ({color, sport}) => (
  <g>
    <path d={sport ? 'M -230 0 L -215 -55 L -80 -70 L -20 -115 L 130 -115 L 180 -65 L 235 -55 L 240 0 Z' : 'M -240 0 L -230 -60 L -150 -70 L -100 -125 L 110 -125 L 160 -70 L 235 -62 L 245 0 Z'} fill={color} />
    <path d={sport ? 'M -10 -105 L 120 -105 L 165 -70 L -60 -70 Z' : 'M -90 -115 L 100 -115 L 145 -72 L -135 -72 Z'} fill="#141018" />
    <rect x={-245} y={-22} width={490} height={22} fill="#1a0a0e" />
    <rect x={-245} y={-40} width={490} height={6} fill="#e8e0d0" opacity={0.7} />
    {[-150, 150].map((x) => <g key={x}><circle cx={x} cy={8} r={38} fill="#0b0a0c" /><circle cx={x} cy={8} r={22} fill="#d8d0c2" /></g>)}
  </g>
);

const Sparkle: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M 0 -30 L 6 -6 L 30 0 L 6 6 L 0 30 L -6 6 L -30 0 L -6 -6 Z" fill="#fff6c0" /></g>
);

/** E5 5.2 "A mansion... gold chains... five cars in the driveway." – the mansion lights up, Andre dripping in gold, five cars roll in. */
export const SceneMansion: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lights = interpolate(f, [wf('mansion') - 6, wf('mansion') + 6], [0, 1], cl);
  const gold = interpolate(f, [wf('gold') - 4, wf('chains') + 4], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.06]);
  const cars = ['#c8202e', '#e8e0d0', '#141018', '#d8a83a', '#2a4a8a'];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#2a1838, #c25a74 55%, #1a1218 55%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          {/* mansion */}
          <rect x={80} y={700} width={920} height={360} fill="#efe6d6" />
          <polygon points="40,700 540,520 1040,700" fill="#d8c8b0" />
          <rect x={380} y={640} width={320} height={420} fill="#f6efe2" />
          <polygon points="360,640 540,560 720,640" fill="#e8dcc8" />
          {[400, 470, 540, 610, 680].map((x) => <rect key={x} x={x - 12} y={660} width={24} height={400} fill="#fffaf0" stroke="#d8c8b0" strokeWidth={3} />)}
          {[150, 260, 780, 890].map((x) => [760, 900].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width={70} height={100} fill="#ffcf7a" opacity={0.25 + 0.65 * lights} />))}
          <rect x={500} y={900} width={80} height={160} fill="#8a5a3a" />
          {[40, 1040].map((x) => <g key={x}><rect x={x - 10} y={500} width={20} height={560} fill="#2a1428" /><circle cx={x} cy={500} r={90} fill="#2a1428" /></g>)}
          {/* driveway + five cars rolling in */}
          <rect x={0} y={1060} width={1080} height={860} fill="#2a2228" />
          {cars.map((c, i) => {
            const pop = spring({frame: f - (wf('five') - 4) - i * 5, fps, config: {damping: 14}});
            const row = i < 3 ? 0 : 1;
            const x = row === 0 ? 430 + i * 300 : 560 + (i - 3) * 330;
            const y = row === 0 ? 1190 : 1360;
            return (
              <g key={i} transform={`translate(${x + (1 - pop) * 900} ${y}) scale(0.62)`} opacity={pop}>
                <Car color={c} sport={i % 2 === 0} />
              </g>
            );
          })}
          {/* Andre up front, gold chain + watch */}
          <g transform="translate(130 1840) scale(1.1)">
            <Figure x={0} y={0} s={1} look={0.5} />
            <path d="M -10 -470 Q 30 -400 75 -470" stroke={T.yellow} strokeWidth={14} fill="none" strokeDasharray="12 5" opacity={gold} />
            <path d="M -20 -480 Q 30 -380 85 -480" stroke={T.yellow} strokeWidth={10} fill="none" strokeDasharray="10 5" opacity={gold} />
            <rect x={45} y={-310} width={34} height={26} rx={6} fill={T.yellow} opacity={gold} />
            {gold > 0.5 && <Sparkle x={40} y={-420} s={0.8 + 0.4 * Math.abs(Math.sin(f / 4))} />}
            {gold > 0.5 && <Sparkle x={62} y={-300} s={0.5 + 0.3 * Math.abs(Math.sin(f / 3))} />}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E5 5.3 "Andre made it to the top... and he's completely alone." – endless dinner table full of cash and gold, every chair empty but his. */
export const SceneTopAlone: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const chandelier = interpolate(f, [wf('top') - 4, wf('top') + 8], [0.3, 1], cl);
  const back = interpolate(f, [wf('completely') - 6, len], [1.55, 0.95], io);
  return (
    <AbsoluteFill style={{background: '#0e0810'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${back}) translate(-540 -1150)`}>
          {/* room */}
          <rect x={-400} y={300} width={1880} height={900} fill="#2a1a22" />
          {Array.from({length: 9}, (_, i) => <rect key={i} x={-380 + i * 220} y={340} width={120} height={500} fill="#3a2430" stroke="#d8a83a" strokeWidth={4} opacity={0.8} />)}
          <rect x={-400} y={1200} width={1880} height={900} fill="#3a2418" />
          {/* chandelier */}
          <line x1={540} y1={300} x2={540} y2={520} stroke="#d8a83a" strokeWidth={6} />
          <path d="M 420 560 Q 540 470 660 560" stroke="#d8a83a" strokeWidth={10} fill="none" />
          {[420, 480, 540, 600, 660].map((x) => <circle key={x} cx={x} cy={575} r={12} fill="#fff6d0" opacity={chandelier} />)}
          <ellipse cx={540} cy={600} rx={420} ry={260} fill="#ffcf86" opacity={0.18 * chandelier} />
          {/* long table in perspective */}
          <polygon points="420,1000 660,1000 1060,1700 20,1700" fill="#5a2a1e" />
          <polygon points="430,1000 650,1000 1030,1680 50,1680" fill="#e8dcc8" opacity={0.9} />
          {/* cash stacks + gold on the table */}
          {Array.from({length: 7}, (_, i) => {
            const t = i / 6, y = 1040 + t * 560, sx = 0.35 + t * 0.75;
            return (
              <g key={i}>
                <g transform={`translate(${540 - (140 + t * 300)} ${y}) scale(${sx})`}>{[0, 1, 2, 3].map((j) => <rect key={j} x={-55} y={-j * 14} width={110} height={40} fill="#86a873" stroke="#4f6b45" strokeWidth={3} />)}</g>
                <g transform={`translate(${540 + (140 + t * 300)} ${y}) scale(${sx})`}><circle r={30} fill="#d8a83a" stroke="#a87a1a" strokeWidth={5} /><circle r={14} fill="none" stroke="#a87a1a" strokeWidth={4} /></g>
              </g>
            );
          })}
          {/* empty chairs along both sides */}
          {Array.from({length: 6}, (_, i) => {
            const t = (i + 0.5) / 6, y = 1030 + t * 600, sc = 0.4 + t * 0.8, dx = 170 + t * 380;
            return [-1, 1].map((side) => (
              <g key={`${i}${side}`} transform={`translate(${540 + side * dx} ${y}) scale(${sc})`}>
                <rect x={-50} y={-200} width={100} height={200} rx={14} fill="#4a1a24" stroke="#d8a83a" strokeWidth={4} />
              </g>
            ));
          })}
          {/* Andre alone at the far end */}
          <g transform="translate(540 1000) scale(0.42)">
            <rect x={-90} y={-420} width={180} height={300} rx={20} fill="#6a1a24" stroke="#d8a83a" strokeWidth={8} />
            <path d="M -80 0 Q -90 -260 0 -280 Q 90 -260 80 0 Z" fill={C.tan} />
            <path d="M -40 -250 Q 0 -200 40 -250" stroke={T.yellow} strokeWidth={10} fill="none" />
            <ellipse cx={0} cy={-330} rx={62} ry={70} fill={C.skin} />
            <path d="M -64 -350 L -58 -470 Q 0 -486 58 -470 L 64 -350 Z" fill={C.hair} />
            <ellipse cx={-22} cy={-328} rx={9} ry={4} fill="#f3e6d0" /><ellipse cx={22} cy={-328} rx={9} ry={4} fill="#f3e6d0" />
            <circle cx={-22} cy={-326} r={4} fill="#1a0e0a" /><circle cx={22} cy={-326} r={4} fill="#1a0e0a" />
          </g>
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** E5 5.3 "Every rank costs something." – the five ranks as objects, one after another: bike wheel, streetlight, envelope, house, cap. */
export const SceneCost: React.FC<SceneProps> = ({speechStart, speechEnd}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const step = (speechEnd - speechStart) / 5;
  const icons = [
    <g key="w"><circle r={70} fill="none" stroke="#d8d0c2" strokeWidth={12} />{Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.785) * 64} y2={Math.sin(i * 0.785) * 64} stroke="#d8d0c2" strokeWidth={4} />)}</g>,
    <g key="l"><rect x={-8} y={-80} width={16} height={160} fill="#8a8a8a" /><rect x={-30} y={-96} width={60} height={20} rx={8} fill="#ffcf7a" /><polygon points="-20,-76 20,-76 60,80 -60,80" fill="#ffcf7a" opacity={0.3} /></g>,
    <g key="e"><Envelope x={0} y={0} s={0.8} /></g>,
    <g key="h"><rect x={-60} y={-20} width={120} height={90} fill="#f0d8b8" /><polygon points="-75,-20 0,-80 75,-20" fill="#b8644f" /><rect x={-14} y={20} width={28} height={50} fill="#8a4a3a" /></g>,
    <g key="c"><path d="M -60 0 Q -62 -60 0 -64 Q 62 -60 60 0 Z" fill={RAY.cap} /><rect x={-70} y={-6} width={140} height={14} rx={7} fill={RAY.cap} /></g>,
  ];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a1420 0%, #08030a 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {icons.map((ic, i) => {
          const pop = spring({frame: f - (speechStart + i * step - 4), fps, config: {damping: 12}});
          const x = 140 + i * 200, y = 1250 - i * 70;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${pop})`} opacity={pop}>
              <circle r={95} fill="#1a0e16" stroke={i === 4 ? T.red : T.yellow} strokeWidth={6} />
              {ic}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** E5 5.4 "The last one cost him everything." – Andre alone, eyes down, holding Ray's cap; the light slowly goes out. */
export const SceneEverything: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, len], [1, 1.2], io);
  const dark = interpolate(f, [wf('everything'), len], [0, 0.85], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2a34 0%, #0a0608 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1050) scale(${push}) translate(-540 -1050)`}>
          <AndreFront cx={540} cy={950} r={140} eyesDown />
          <g transform="translate(540 1500) scale(2)">
            <path d="M -60 0 Q -62 -60 0 -64 Q 62 -60 60 0 Z" fill={RAY.cap} />
            <rect x={-70} y={-6} width={140} height={14} rx={7} fill={RAY.cap} />
          </g>
          {[-1, 1].map((s) => <ellipse key={s} cx={540 + s * 110} cy={1510} rx={60} ry={48} fill={C.skin} />)}
        </g>
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: dark}} />
    </AbsoluteFill>
  );
};
