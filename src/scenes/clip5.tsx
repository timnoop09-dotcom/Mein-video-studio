import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {C, T, FONT} from '../theme';
import {SceneProps} from '../lib';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};
const BEEPS = [18, 33, 48]; // match the beeps in music.wav (clip start + 0.6/1.1/1.6 s)

const Bokeh: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{filter: 'blur(18px)'}}>
      <svg width="1080" height="1920">
        {Array.from({length: 16}, (_, i) => (
          <circle key={i} cx={random(`bx${i}`) * 1080 + Math.sin(f / 60 + i) * 20} cy={random(`by${i}`) * 1300 + 500}
            r={40 + random(`br${i}`) * 90} fill={['#ff9a4a', '#e9677a', '#ffcf6b', '#7f6bff'][i % 4]} opacity={0.22} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** 5.1 "Then his pager goes off." – pager buzzes in his hand, LCD lights up. */
export const ScenePager: React.FC<SceneProps> = ({len}) => {
  const f = useCurrentFrame();
  const buzzing = BEEPS.some((b) => f >= b && f < b + 9);
  const sx = buzzing ? (random(`b${f}`) - 0.5) * 22 : 0;
  const sy = buzzing ? (random(`c${f}`) - 0.5) * 10 : 0;
  const lit = f >= 16;
  const zoom = interpolate(f, [0, len], [1, 1.15]);
  const number = '555-0183';
  const typed = Math.floor(interpolate(f, [18, 40], [0, number.length], cl));
  const led = buzzing || (lit && Math.floor(f / 8) % 2 === 0);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#120914, #26101f 60%, #0c0610)'}}>
      <Bokeh />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs><linearGradient id="pager" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3a42" /><stop offset="1" stopColor="#141418" /></linearGradient></defs>
        <g transform={`translate(${540 + sx} ${1100 + sy}) scale(${zoom}) translate(-540 -1100)`}>
          <path d="M 300 2000 L 330 1320 Q 360 1220 470 1240 L 700 1260 Q 800 1280 790 1380 L 760 2000 Z" fill={C.skin} />
          <rect x={210} y={880} width={660} height={400} rx={60} fill="url(#pager)" />
          <rect x={270} y={945} width={540} height={210} rx={16} fill="#0c0c0e" />
          <rect x={290} y={965} width={500} height={170} rx={8} fill={lit ? '#2a2410' : '#121210'} />
          {lit && <rect x={290} y={965} width={500} height={170} rx={8} fill={T.yellow} opacity={0.08} />}
          <text x={540} y={1090} textAnchor="middle" fontFamily={FONT} fontSize={120} fill={T.yellow} letterSpacing={6}>{number.slice(0, typed)}</text>
          {[0, 1, 2].map((i) => <rect key={i} x={340 + i * 150} y={1190} width={110} height={44} rx={22} fill="#26262c" stroke="#4a4a52" strokeWidth={3} />)}
          <circle cx={810} cy={912} r={14} fill={led ? T.red : '#4a1414'} />
          {led && <circle cx={810} cy={912} r={40} fill={T.red} opacity={0.3} />}
          {buzzing && [0, 1, 2].map((i) => (
            <g key={i} stroke={T.cream} strokeWidth={8} strokeLinecap="round" opacity={0.8}>
              <line x1={170 - i * 30} y1={960 + i * 70} x2={130 - i * 30} y2={940 + i * 70} />
              <line x1={910 + i * 30} y1={960 + i * 70} x2={950 + i * 30} y2={940 + i * 70} />
            </g>
          ))}
          {[0, 1, 2].map((i) => <rect key={i} x={820} y={1020 + i * 85} width={95} height={70} rx={35} fill={C.skin} />)}
          <path d="M 330 1320 Q 300 1260 340 1240 Q 380 1230 400 1290 L 410 1350 Z" fill={C.skinLight} />
          <path d="M 300 2000 L 320 1450 Q 540 1500 770 1450 L 760 2000 Z" fill={C.tan} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** 5.2 "Somebody higher up wants to meet him." – camera tilts up a tower to a lit top-floor window with a silhouette. */
export const SceneHigherUp: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const tilt = interpolate(f, [0, wf('up') + 6], [0, 1], io);
  const camY = tilt * 1500; // tower is 3400 tall, we start at the street
  const figure = interpolate(f, [wf('meet') - 6, wf('meet') + 8], [0, 1], cl);
  const flicker = f > wf('meet') && Math.floor(f / 3) % 4 === 0 ? 0.75 : 1;
  const push = interpolate(f, [wf('up'), len], [1, 1.12], cl);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0b0716, #1f1030 70%, #3a1838)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1000) scale(${push}) translate(-540 -1000) translate(0 ${camY})`}>
          {/* stars */}
          {Array.from({length: 30}, (_, i) => <circle key={i} cx={random(`sx${i}`) * 1080} cy={-1600 + random(`sy${i}`) * 2400} r={2 + random(`sr${i}`) * 2} fill={T.cream} opacity={0.5} />)}
          {/* tower */}
          <rect x={260} y={-1000} width={560} height={3400} fill="#1a1222" />
          <rect x={250} y={-1020} width={580} height={40} fill="#251a30" />
          {Array.from({length: 30}, (_, r) => Array.from({length: 5}, (_, c) => {
            const on = random(`w${r}-${c}`) > 0.75;
            return <rect key={`${r}-${c}`} x={300 + c * 100} y={-900 + r * 100} width={60} height={56} fill={on ? '#ffcf7a' : '#2a2034'} opacity={on ? 0.55 : 1} />;
          }))}
          {/* the one window that matters, near the top */}
          <rect x={390} y={-620} width={300} height={220} fill="#ffcf7a" opacity={flicker} />
          <rect x={380} y={-630} width={320} height={240} fill="none" stroke="#120a14" strokeWidth={14} />
          <g opacity={figure}>
            <circle cx={540} cy={-540} r={36} fill="#120a14" />
            <path d="M 470 -400 Q 475 -500 540 -500 Q 605 -500 610 -400 Z" fill="#120a14" />
          </g>
          <ellipse cx={540} cy={-510} rx={260} ry={200} fill="#ffcf7a" opacity={0.12} />
          {/* street */}
          <rect x={-100} y={2400} width={1280} height={600} fill="#120c14" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** 5.3 "And Andre knows... once he walks through that door, there's no going back." – walk to the door, it opens, light floods. */
export const SceneDoor: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const walk = interpolate(f, [0, wf('no')], [0, 1], cl);
  const open = interpolate(f, [wf('door') - 4, wf('no') + 6], [0, 1], io);
  const flood = interpolate(f, [wf('no'), len], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const andreS = interpolate(walk, [0, 1], [1.25, 0.62]);
  const andreY = interpolate(walk, [0, 1], [1950, 1560]);
  const step = Math.sin(f * 0.25) * 10;
  return (
    <AbsoluteFill style={{background: '#0b0608'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* corridor in one-point perspective */}
        <polygon points="0,560 380,880 380,1560 0,1920" fill="#24151c" />
        <polygon points="1080,560 700,880 700,1560 1080,1920" fill="#1d1117" />
        <polygon points="0,1920 380,1560 700,1560 1080,1920" fill="#160c11" />
        <polygon points="0,560 380,880 700,880 1080,560" fill="#120a0e" />
        <rect x={380} y={880} width={320} height={680} fill="#2c1a22" />
        {/* light behind the door */}
        <rect x={420} y={960} width={240} height={600} fill="#fff3d0" />
        {/* door leaf swinging open */}
        <polygon points={`420,960 ${420 + 240 * (1 - open)},${960 - 30 * open} ${420 + 240 * (1 - open)},${1560 + 30 * open} 420,1560`} fill="#4a2a20" />
        <circle cx={420 + 210 * (1 - open)} cy={1270} r={10} fill="#c9a26a" opacity={1 - open} />
        {/* light spill */}
        <polygon points={`420,1560 660,1560 ${700 + 300 * open},1920 ${380 - 300 * open},1920`} fill="#fff3d0" opacity={0.25 * open} />
        <polygon points="420,960 660,960 660,1560 420,1560" fill="#fff3d0" opacity={0} />
        {/* Andre seen from behind */}
        <g transform={`translate(540 ${andreY}) scale(${andreS})`}>
          <path d={`M -45 0 L -40 -260 M 45 0 L 40 -260`} stroke={C.denim} strokeWidth={60} strokeLinecap="round" transform={`translate(0 ${step * 0.3})`} />
          <path d="M -120 -250 Q -130 -560 0 -580 Q 130 -560 120 -250 Z" fill={C.tan} />
          <rect x={-30} y={-640} width={60} height={70} fill={C.skin} />
          <ellipse cx={0} cy={-700} rx={78} ry={88} fill={C.skin} />
          <path d="M -80 -720 L -72 -860 Q 0 -880 72 -860 L 80 -720 Z" fill={C.hair} />
          <path d="M -80 -720 Q 0 -690 80 -720 L 80 -680 Q 0 -660 -80 -680 Z" fill={C.hair} opacity={0.6} />
        </g>
      </svg>
      <AbsoluteFill style={{background: '#fff3d0', opacity: flood * 0.9}} />
    </AbsoluteFill>
  );
};
