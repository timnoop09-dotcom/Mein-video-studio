import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, spring, useVideoConfig} from 'remotion';
import {C, T} from '../theme';
import {SceneProps} from '../lib';
import {Bill} from '../components/Props';
import {AndreFront, AndreHeadSide} from '../components/Andre';
import {M} from '../components/Marcus';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};
export const RAY = {cap: '#c8363a', jacket: '#34507e', jacketDark: '#243a60'};

/** Small standing figure, side view (Andre by default, Ray with cap). */
export const Figure: React.FC<{x: number; y: number; s?: number; look?: number; cap?: string; jacket?: string; chain?: boolean; flip?: boolean}> = ({x, y, s = 1, look = 0.4, cap, jacket = C.tan, chain, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={0} rx={110} ry={16} fill="#000" opacity={0.4} />
    <path d="M -20 0 L -10 -230 M 25 0 L 15 -230" stroke={C.denim} strokeWidth={44} strokeLinecap="round" />
    <path d="M 0 -230 L 10 -440" stroke={jacket} strokeWidth={120} strokeLinecap="round" />
    <AndreHeadSide cx={30} cy={-540} r={60} look={look} cap={cap} />
    {chain && <path d="M 0 -470 Q 30 -430 60 -470" stroke={T.yellow} strokeWidth={8} fill="none" strokeDasharray="8 4" />}
  </g>
);

const Polaroid: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-210} y={-230} width={420} height={480} fill="#efe6d2" />
    <rect x={-185} y={-205} width={370} height={340} fill="#c99a6a" />
    <rect x={-185} y={-205} width={370} height={340} fill="#7aa0c8" opacity={0.5} />
    <g transform="translate(-85 -40) scale(0.42)"><AndreFront cx={0} cy={0} r={100} smile={1} /></g>
    <g transform="translate(85 -30) scale(0.4)"><AndreFront cx={0} cy={0} r={100} smile={1} cap={RAY.cap} jacket={RAY.jacket} jacketDark={RAY.jacketDark} /></g>
    <rect x={-185} y={-205} width={370} height={340} fill="#d9a066" opacity={0.25} />
  </g>
);
export {Polaroid};

/** E3 0.1 "Last time... Marcus handed Andre the keys." – key ring swinging from Andre's finger, glint on "keys". */
export const SceneRecapKeys: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const swing = Math.sin(f / 8) * 18 * interpolate(f, [0, len], [1, 0.4]);
  const glint = interpolate(f, [wf('keys') - 2, wf('keys') + 5, wf('keys') + 16], [0, 1, 0], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #4a3020 0%, #140a08 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <path d="M -100 720 Q 250 760 470 800" stroke={C.tan} strokeWidth={150} fill="none" strokeLinecap="round" />
        <ellipse cx={520} cy={810} rx={80} ry={60} fill={C.skin} />
        <rect x={540} y={790} width={90} height={34} rx={17} fill={C.skin} />
        <g transform={`translate(610 830) rotate(${swing})`}>
          <line x1={0} y1={0} x2={0} y2={60} stroke="#c9c2b6" strokeWidth={8} />
          <circle cx={0} cy={110} r={50} fill="none" stroke="#c9c2b6" strokeWidth={10} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 160) rotate(${-25 + i * 25})`}>
              <rect x={-11} y={0} width={22} height={150} rx={5} fill={i === 1 ? M.gold : '#c9c2b6'} />
              <rect x={-11} y={110} width={40} height={12} fill={i === 1 ? M.gold : '#c9c2b6'} />
              <rect x={-11} y={135} width={30} height={10} fill={i === 1 ? M.gold : '#c9c2b6'} />
            </g>
          ))}
          <g transform={`translate(10 330) scale(${glint})`} opacity={glint}><path d="M 0 -50 L 10 -10 L 50 0 L 10 10 L 0 50 L -10 10 L -50 0 L -10 -10 Z" fill="#fff6c0" /></g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 1.2 "Andre doesn't stand on the corner anymore... he runs it." – overhead: his dot links up the whole block. */
export const SceneRunsIt: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const corners = [[300, 900], [800, 880], [280, 1480], [800, 1500], [540, 700]];
  const zoom = interpolate(f, [0, wf('anymore'), len], [1.5, 1.2, 1], io);
  return (
    <AbsoluteFill style={{background: '#120c14'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1200) scale(${zoom}) translate(-540 -1200)`}>
          {Array.from({length: 4}, (_, r) => Array.from({length: 4}, (_, c) => (
            <rect key={`${r}-${c}`} x={40 + c * 260} y={640 + r * 290} width={210} height={240} rx={8} fill="#241a28" />
          )))}
          {corners.map(([x, y], i) => {
            const dot = interpolate(f, [wf('corner') + i * 4, wf('corner') + i * 4 + 8], [0, 1], cl);
            const t = interpolate(f, [wf('anymore') + i * 3, wf('anymore') + i * 3 + 10], [0, 1], cl);
            const pulse = f > wf('runs') ? 1 + 0.25 * Math.max(0, Math.sin((f - wf('runs')) / 3)) : 1;
            return (
              <g key={i}>
                <line x1={540} y1={1200} x2={540 + (x - 540) * t} y2={1200 + (y - 1200) * t} stroke={T.yellow} strokeWidth={8} strokeDasharray="20 12" />
                <circle cx={x} cy={y} r={30 * dot * pulse} fill={t > 0.95 ? T.yellow : T.cream} opacity={0.9} />
              </g>
            );
          })}
          <circle cx={540} cy={1200} r={46} fill={T.yellow} />
          <circle cx={540} cy={1200} r={70 + 10 * Math.sin(f / 5)} fill="none" stroke={T.yellow} strokeWidth={6} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 1.3 "Five corner boys answer to him now." – five boys appear one by one under the lights, all turn to Andre. */
export const SceneFiveBoys: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const turn = f > wf('answer');
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0d0a1e, #2a1838 60%, #1a1220 60%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {Array.from({length: 5}, (_, i) => {
          const pop = spring({frame: f - (wf('five') - 2) - i * 4, fps, config: {damping: 12}});
          const x = 130 + i * 205;
          return (
            <g key={i} opacity={pop}>
              <ellipse cx={x} cy={1300} rx={140} ry={30} fill="#ffcf7a" opacity={0.15} />
              <g transform={`translate(0 ${(1 - pop) * 40})`}>
                <Figure x={x} y={1300} s={0.62} look={turn ? -1 : 0.4} flip={!turn ? i % 2 === 0 : false} jacket={['#4a4a58', '#3a2a40', '#5a3a2a', RAY.jacket, '#2a3a2a'][i]} cap={i === 3 ? RAY.cap : undefined} />
              </g>
            </g>
          );
        })}
        <Figure x={540} y={1800} s={1.15} look={0.4} flip={false} />
      </svg>
    </AbsoluteFill>
  );
};

/** E3 2.1 "One of them is Ray... his best friend since second grade." – Ray close-up, then the old polaroid of the two kids drops in. */
export const SceneRay: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const cut = wf('best') - 3;
  if (f < cut) {
    const push = interpolate(f, [0, cut], [1, 1.08]);
    return (
      <AbsoluteFill style={{background: 'linear-gradient(#2a1838, #4a2a3a)'}}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <g transform={`translate(540 1100) scale(${push}) translate(-540 -1100)`}>
            <AndreFront cx={540} cy={1000} r={150} smile={0.8} cap={RAY.cap} jacket={RAY.jacket} jacketDark={RAY.jacketDark} />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const drop = interpolate(g, [0, 14], [0, 1], {...cl, easing: Easing.out(Easing.back(1.4))});
  const settle = interpolate(f, [wf('second'), len], [1, 1.1], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #5a3a26 0%, #1a0e08 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${settle}) translate(-540 -1150)`}>
          <Polaroid x={540} y={interpolate(drop, [0, 1], [700, 1150])} rot={interpolate(drop, [0, 1], [-30, -5])} s={1.3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Envelope: React.FC<{x: number; y: number; rot?: number; s?: number; thin?: boolean}> = ({x, y, rot = 0, s = 1, thin}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-90} y={-55} width={180} height={thin ? 70 : 110} rx={6} fill="#d8c8a0" stroke="#8a7a5a" strokeWidth={3} />
    <path d="M -90 -55 L 0 5 L 90 -55" stroke="#8a7a5a" strokeWidth={3} fill="none" />
  </g>
);
export {Envelope};

/** E3 2.2 "Every night, Andre collects the money from every corner." – corners slide past, envelopes fly into the bag. */
export const SceneCollect: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const pan = interpolate(f, [0, len], [0, 1600]);
  const t0 = wf('collects') - 6;
  const every = (len - t0) / 5.5;
  const n = Math.max(0, Math.min(5, Math.floor((f - t0) / every) + 1));
  const inFlight = ((f - t0) % every) / every;
  const burst = interpolate(f, [wf('money') - 2, wf('money') + 10], [0, 1], cl);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0d0a1e, #2a1838 55%, #1a1220 55%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(${-pan} 0)`}>
          {Array.from({length: 8}, (_, i) => (
            <g key={i}>
              <rect x={i * 420} y={720} width={300} height={340} fill="#1c1426" />
              <rect x={i * 420 + 330} y={760} width={14} height={300} fill="#100a12" />
              <ellipse cx={i * 420 + 337} cy={1070} rx={150} ry={30} fill="#ffcf7a" opacity={0.18} />
            </g>
          ))}
        </g>
        {/* duffel bag */}
        <g transform="translate(540 1520)">
          <ellipse cx={0} cy={90} rx={300} ry={30} fill="#000" opacity={0.4} />
          <path d="M -260 -80 Q -270 90 -200 90 L 200 90 Q 270 90 260 -80 Q 0 -140 -260 -80 Z" fill="#2a2a32" />
          <path d="M -150 -110 Q 0 -260 150 -110" stroke="#2a2a32" strokeWidth={26} fill="none" />
          {Array.from({length: Math.max(0, n - (inFlight < 1 && n < 5 ? 1 : 0))}, (_, i) => (
            <Envelope key={i} x={-120 + i * 60} y={-100 - (i % 2) * 18} rot={-12 + i * 6} s={0.8} />
          ))}
          {burst > 0 && burst < 1 && <circle cx={0} cy={-100} r={200 * burst} fill="none" stroke={T.yellow} strokeWidth={8} opacity={1 - burst} />}
        </g>
        {f >= t0 && n <= 5 && inFlight < 1 && (() => {
          const t = Easing.out(Easing.quad)(inFlight);
          return <Envelope x={interpolate(t, [0, 1], [900, 440 + (n - 1) * 60])} y={interpolate(t, [0, 1], [1060, 1420]) - Math.sin(t * Math.PI) * 220} rot={t * 300} s={0.8} />;
        })()}
      </svg>
    </AbsoluteFill>
  );
};

/** E3 2.3 "And every dollar has to be there... because Marcus counts too." – Marcus' ringed hand ticks off the stacks; one stack flagged. */
export const SceneCounts: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const idx = interpolate(f, [4, len - 8], [0, 4.99], cl);
  const k = Math.floor(idx);
  const flag = interpolate(f, [wf('counts') - 2, wf('counts') + 8], [0, 1], cl);
  const pos = (i: number) => ({x: 180 + i * 180, y: 1250});
  const hand = pos(k);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #3a2418 0%, #120806 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <rect x={40} y={900} width={1000} height={700} rx={20} fill="#24402f" />
        <rect x={40} y={900} width={1000} height={700} rx={20} fill="none" stroke="#4a2e1e" strokeWidth={24} />
        {Array.from({length: 5}, (_, i) => {
          const p = pos(i);
          return (
            <g key={i}>
              {Array.from({length: i === 4 ? 4 : 8}, (_, j) => <Bill key={j} x={p.x} y={p.y + 60 - j * 14} rot={90} s={0.85} />)}
              {i < k && <path d={`M ${p.x - 30} ${p.y - 140} l 22 24 l 44 -50`} stroke={T.yellow} strokeWidth={12} fill="none" strokeLinecap="round" />}
              {i === 4 && flag > 0 && <circle cx={p.x} cy={p.y} r={120 + 10 * Math.sin(f / 3)} fill="none" stroke={T.red} strokeWidth={10} opacity={flag} />}
            </g>
          );
        })}
        <g transform={`translate(${hand.x + 40} ${hand.y - 220})`}>
          <path d="M 300 -500 Q 160 -200 40 -40" stroke={M.jacket} strokeWidth={130} fill="none" strokeLinecap="round" />
          <ellipse cx={20} cy={0} rx={70} ry={56} fill={M.skin} />
          <rect x={-30} y={20} width={30} height={70} rx={15} fill={M.skin} />
          <circle cx={-14} cy={40} r={12} fill="none" stroke={M.gold} strokeWidth={7} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 3.1 "The lieutenant makes real money... a car, new clothes, respect." – Andre by his new car: shine, chain, nods. */
export const SceneLifestyle: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const shine = interpolate(f, [wf('car') - 4, wf('car') + 16], [-0.2, 1.2], cl);
  const chain = f > wf('clothes') - 2;
  const nod = interpolate(f, [wf('respect') - 2, wf('respect') + 8], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.08]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#f0a060, #c25a74 50%, #2a1c22 50%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          {/* onlookers raising a hand */}
          {[150, 930].map((x, i) => (
            <g key={x} transform={`translate(${x} 1080) scale(0.5)`} opacity={0.85}>
              <path d="M 0 0 L 0 -400" stroke="#2a1c22" strokeWidth={110} strokeLinecap="round" />
              <circle cx={0} cy={-480} r={60} fill="#2a1c22" />
              <path d={`M ${i ? -40 : 40} -350 L ${i ? -100 : 100} ${-350 - 200 * nod}`} stroke="#2a1c22" strokeWidth={36} strokeLinecap="round" />
            </g>
          ))}
          {/* red 80s sports car */}
          <g transform="translate(560 1420)">
            <defs><clipPath id="carBody"><path d="M -430 0 L -400 -90 L -150 -120 L -40 -190 L 220 -190 L 320 -110 L 430 -90 L 440 0 Z" /></clipPath></defs>
            <path d="M -430 0 L -400 -90 L -150 -120 L -40 -190 L 220 -190 L 320 -110 L 430 -90 L 440 0 Z" fill="#c8202e" />
            <path d="M -20 -175 L 200 -175 L 290 -112 L -110 -112 Z" fill="#1a1016" />
            <g clipPath="url(#carBody)"><polygon points={`${-500 + shine * 1000},-200 ${-440 + shine * 1000},-200 ${-540 + shine * 1000},10 ${-600 + shine * 1000},10`} fill="#fff" opacity={0.45} /></g>
            <rect x={-440} y={-30} width={880} height={30} fill="#1a0a0e" />
            {[-270, 280].map((x) => <g key={x}><circle cx={x} cy={10} r={62} fill="#0b0a0c" /><circle cx={x} cy={10} r={34} fill="#c9c2b6" /></g>)}
          </g>
          <Figure x={180} y={1440} s={0.95} look={0.6} chain={chain} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 3.2 "But now every mistake on his block is his mistake." – five dominoes fall into Andre's big yellow one. */
export const SceneDominoes: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const start = wf('mistake') - 2, hit = wf('is');
  const fallAt = (i: number) => start + ((hit - start) * i) / 5;
  const shake = f > hit && f < hit + 12 ? Math.sin(f * 3) * 6 : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #3a1f3f 0%, #120a14 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <rect x={0} y={1400} width={1080} height={520} fill="#1a1020" />
        {Array.from({length: 5}, (_, i) => {
          const a = interpolate(f, [fallAt(i), fallAt(i) + 8], [0, 62], {...cl, easing: Easing.in(Easing.quad)});
          const x = 110 + i * 130;
          return (
            <g key={i} transform={`rotate(${a} ${x + 50} 1400)`}>
              <rect x={x} y={1150} width={50} height={250} rx={8} fill="#4a2a48" stroke="#6b4060" strokeWidth={4} />
              {[0, 1, 2].map((d) => <circle key={d} cx={x + 25} cy={1190 + d * 70} r={8} fill="#d8c8e0" />)}
            </g>
          );
        })}
        <g transform={`translate(${shake} 0)`}>
          <rect x={790} y={900} width={150} height={500} rx={14} fill={T.yellow} stroke="#fff3b0" strokeWidth={5} />
          {[0, 1, 2, 3].map((d) => <circle key={d} cx={865} cy={980 + d * 110} r={18} fill="#2a1a10" />)}
          {f > hit && <rect x={770} y={880} width={190} height={540} rx={20} fill={T.yellow} opacity={0.25 * Math.max(0, 1 - (f - hit) / 20)} />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 3.3 "If a corner boy gets caught... the police start asking about Andre." – interrogation room; Andre's photo slides onto the table. */
export const SceneInterrogation: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const swing = Math.sin(f / 14) * (f > wf('police') ? 10 : 4);
  const slide = interpolate(f, [wf('asking') - 2, wf('andre') + 4], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const flash = interpolate(f, [wf('andre') - 2, wf('andre') + 12], [0.6, 0], cl);
  return (
    <AbsoluteFill style={{background: '#0c0a0e'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`rotate(${swing} 540 560)`}>
          <line x1={540} y1={560} x2={540} y2={780} stroke="#222" strokeWidth={6} />
          <path d="M 460 780 L 620 780 L 580 740 L 500 740 Z" fill="#3a3a40" />
          <polygon points="470,780 610,780 900,1500 180,1500" fill="#fff3d0" opacity={0.12} />
        </g>
        <rect x={140} y={1380} width={800} height={60} fill="#3a2a22" />
        <rect x={160} y={1440} width={30} height={400} fill="#2a1e18" /><rect x={890} y={1440} width={30} height={400} fill="#2a1e18" />
        {/* corner boy from behind, detective silhouette standing */}
        <g transform="translate(330 1400)">
          <path d="M -120 0 Q -130 -260 0 -280 Q 130 -260 120 0 Z" fill="#3a2a40" />
          <circle cx={0} cy={-340} r={70} fill="#1a1012" />
        </g>
        <g transform="translate(800 1380)">
          <path d="M -110 0 L -90 -420 Q 0 -470 90 -420 L 110 0 Z" fill="#0a080c" />
          <circle cx={0} cy={-500} r={70} fill="#0a080c" />
          <path d="M -100 -540 L 100 -540 L 80 -570 L -80 -570 Z" fill="#0a080c" />
        </g>
        {/* Andre's photo sliding in */}
        <g transform={`translate(${interpolate(slide, [0, 1], [1300, 560])} 1340) rotate(${interpolate(slide, [0, 1], [30, -6])}) scale(0.42)`}>
          <rect x={-170} y={-200} width={340} height={400} fill="#efe6d2" />
          <rect x={-150} y={-180} width={300} height={290} fill="#6a5a7a" />
          <g transform="translate(0 -40) scale(0.55)"><AndreFront cx={0} cy={0} r={100} /></g>
        </g>
      </svg>
      <AbsoluteFill style={{background: T.red, opacity: flash * (f > wf('andre') - 2 ? 1 : 0), mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
