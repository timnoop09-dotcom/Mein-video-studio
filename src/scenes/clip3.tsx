import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, spring, useVideoConfig} from 'remotion';
import {C, T} from '../theme';
import {SceneProps} from '../lib';
import {Palm, Blur, Bag} from '../components/Props';
import {AndreHeadSide} from '../components/Andre';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};
const wrap = (v: number, w: number) => ((v % w) + w) % w;

const DuskSky: React.FC<{id: string}> = ({id}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1e1840" /><stop offset="0.55" stopColor="#5e3463" /><stop offset="1" stopColor="#c8686a" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1100" fill={`url(#${id})`} />
  </>
);

/** 3.1 "Here's the thing nobody tells you." – Andre walks at dusk with the bag, streetlights flick on. */
export const SceneWalk: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const step = f * 0.22;
  const swing = Math.sin(step) * 28;
  const bob = Math.abs(Math.cos(step)) * -8;
  const shift = f * 5;
  const lampOn = (i: number) => f > (i === 0 ? 4 : i === 1 ? wf('thing') : wf('nobody'));
  const push = interpolate(f, [0, len], [1, 1.08]);
  const hip = {x: 540, y: 1330 + bob};
  const foot = (a: number) => ({x: hip.x + Math.sin((a * Math.PI) / 180) * 150, y: 1560});
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs><Blur id="w3" v={2.2} /></defs>
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <g filter="url(#w3)">
            <DuskSky id="skyW" />
            <g transform={`translate(${-wrap(shift * 0.4, 1080)} 0)`}>
              {[0, 1].map((t) => (
                <g key={t} transform={`translate(${t * 1080} 0)`}>
                  <Palm x={200} y={1100} h={700} lean={30} color="#1a1228" sway={4} />
                  <Palm x={800} y={1100} h={600} lean={-20} color="#1a1228" sway={3} />
                  <path d="M 0 980 L 160 980 L 160 930 L 380 930 L 380 990 L 620 990 L 620 940 L 860 940 L 860 985 L 1080 985 L 1080 1110 L 0 1110 Z" fill="#2a1a33" />
                </g>
              ))}
            </g>
          </g>
          <rect y={1100} width="1080" height="80" fill="#4a3440" />
          <rect y={1175} width="1080" height="800" fill="#231a22" />
          {/* streetlights */}
          {[0, 1, 2].map((i) => {
            const x = 140 + i * 420 - wrap(shift, 420) + 420;
            return (
              <g key={i}>
                <rect x={x} y={760} width={14} height={420} fill="#120c14" />
                <path d={`M ${x + 7} 770 Q ${x + 7} 740 ${x + 60} 745`} stroke="#120c14" strokeWidth={10} fill="none" />
                <rect x={x + 45} y={745} width={40} height={16} rx={6} fill={lampOn(i) ? '#ffe2a0' : '#3a3030'} />
                {lampOn(i) && <polygon points={`${x + 50},760 ${x + 80},760 ${x + 190},1180 ${x - 60},1180`} fill="#ffcf7a" opacity={0.18} />}
              </g>
            );
          })}
          <ellipse cx={540} cy={1570} rx={170} ry={16} fill="#000" opacity={0.45} />
          {/* Andre walking, side view, bag in hand */}
          {[[-swing, '#222c48'], [swing, C.denim]].map(([a, col], i) => {
            const p = foot(a as number);
            return (
              <g key={i}>
                <path d={`M ${hip.x} ${hip.y} L ${(hip.x + p.x) / 2 + 10} ${(hip.y + p.y) / 2} L ${p.x} ${p.y - 12}`} stroke={col as string} strokeWidth={42} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx={p.x + 16} cy={p.y - 6} rx={34} ry={15} fill={i ? '#f4efe4' : '#cfc8bb'} />
              </g>
            );
          })}
          <path d={`M ${hip.x} ${hip.y} L ${hip.x + 10} ${1120 + bob}`} stroke={C.tan} strokeWidth={110} strokeLinecap="round" />
          <AndreHeadSide cx={565} cy={1010 + bob} r={70} look={f > wf('nobody') ? -1 : 0.4} />
          <path d={`M ${hip.x + 10} ${1140 + bob} L ${hip.x + 10 + Math.sin(step) * -40} ${1290 + bob}`} stroke={C.tan} strokeWidth={36} strokeLinecap="round" />
          <Bag x={hip.x + 10 + Math.sin(step) * -46} y={1360 + bob} s={0.7} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** 3.2 "The runner is the smallest piece of the whole operation." – pyramid builds, runner block lights, zoom out. */
export const ScenePyramid: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rows = [1, 2, 4, 7, 11];
  const lit = f >= wf('smallest');
  const zoomOut = interpolate(f, [wf('whole') - 6, len], [1.9, 1], io);
  const zoom = f < wf('whole') - 6 ? 1.9 : zoomOut;
  // camera starts focused on the runner block (bottom row, 3rd block) and pulls back
  const focusX = interpolate(zoom, [1, 1.9], [540, 300]);
  const focusY = interpolate(zoom, [1, 1.9], [1150, 1500]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a1f3f 0%, #170a14 65%, #070306 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${zoom}) translate(${-focusX} ${-focusY})`}>
          {rows.map((n, r) => {
            const bw = 840 / 11 - 6;
            const y = 1600 - (rows.length - r) * 110 + 110;
            return Array.from({length: n}, (_, i) => {
              const x = 540 - (n * (bw + 6)) / 2 + i * (bw + 6);
              const d = (rows.length - 1 - r) * 4 + i * 0.6;
              const pop = spring({frame: f - d, fps, config: {damping: 13}});
              const runner = r === 4 && i === 2;
              const boss = r === 0;
              return (
                <g key={`${r}-${i}`} transform={`translate(0 ${(1 - pop) * 80})`} opacity={pop}>
                  <rect x={x} y={y} width={bw} height={100} rx={8}
                    fill={runner && lit ? C.yellow : boss ? '#7a1e2a' : '#4a2a48'}
                    stroke={runner && lit ? '#fff3b0' : boss ? T.yellow : '#6b4060'} strokeWidth={4} />
                  {runner && lit && <rect x={x - 12} y={y - 12} width={bw + 24} height={124} rx={14} fill={C.yellow} opacity={0.3} />}
                  {boss && <path d={`M ${x + bw / 2 - 30} ${y + 70} L ${x + bw / 2 - 30} ${y + 30} L ${x + bw / 2 - 15} ${y + 50} L ${x + bw / 2} ${y + 25} L ${x + bw / 2 + 15} ${y + 50} L ${x + bw / 2 + 30} ${y + 30} L ${x + bw / 2 + 30} ${y + 70} Z`} fill={T.yellow} />}
                </g>
              );
            });
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Cruiser: React.FC<{x: number; f: number}> = ({x, f}) => {
  const red = Math.floor(f / 4) % 2 === 0;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M -330 1010 L -320 940 L -200 930 L -130 860 L 120 860 L 200 930 L 320 945 L 340 1010 Z" fill="#f2efe8" />
      <path d="M -330 975 L 340 975 L 340 1040 L -330 1040 Z" fill="#141216" />
      <path d="M -120 870 L 110 870 L 175 932 L -185 932 Z" fill="#26323f" />
      <rect x={-90} y={838} width={180} height={24} rx={6} fill="#222" />
      <rect x={-86} y={840} width={84} height={20} rx={5} fill={red ? '#ff2b3a' : '#4a1016'} />
      <rect x={2} y={840} width={84} height={20} rx={5} fill={red ? '#10204a' : '#2f6bff'} />
      <circle cx={red ? -44 : 44} cy={850} r={90} fill={red ? '#ff2b3a' : '#2f6bff'} opacity={0.25} />
      {[-210, 210].map((wx) => <circle key={wx} cx={wx} cy={1040} r={48} fill="#0d0b0e" />)}
      <rect x={300} y={958} width={36} height={16} rx={4} fill="#ffe7a0" />
    </g>
  );
};

/** 3.3 "So when something goes wrong... he's the first one to go down." – cruiser rolls by, Andre ducks, searchlight. */
export const SceneFence: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const carX = interpolate(f, [0, len], [-350, 1500], cl);
  const duck = interpolate(f, [4, 16], [0, 1], {...cl, easing: Easing.out(Easing.back(1.3))});
  const proximity = Math.max(0, 1 - Math.abs(carX - 540) / 900);
  const red = Math.floor(f / 4) % 2 === 0;
  const beam = interpolate(f, [wf('first') - 4, wf('first') + 30], [-0.6, 1.4], cl);
  const beamOn = f > wf('first') - 4;
  const look = interpolate(carX, [-200, 1300], [1, -1], cl);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs><Blur id="f3" v={2.2} /></defs>
        <g filter="url(#f3)">
          <DuskSky id="skyF" />
          <Palm x={160} y={1000} h={700} lean={40} color="#1a1228" sway={4} />
          <Palm x={880} y={1000} h={600} lean={-30} color="#1a1228" sway={5} />
          <path d="M 0 900 L 140 900 L 140 860 L 330 860 L 330 905 L 620 905 L 620 850 L 840 850 L 840 900 L 1080 900 L 1080 1010 L 0 1010 Z" fill="#2a1a33" />
          <rect y={1000} width="1080" height="110" fill="#2d2530" />
          <Cruiser x={carX} f={f} />
        </g>
        {Array.from({length: 15}, (_, i) => {
          const x = i * 74 - 10;
          return <path key={i} d={`M ${x} 1940 L ${x} 1000 L ${x + 33} 972 L ${x + 66} 1000 L ${x + 66} 1940 Z`} fill={i % 2 ? '#6a4532' : '#634030'} />;
        })}
        <rect y={1120} width="1080" height="26" fill="#4f3324" />
        <rect y={1620} width="1080" height="26" fill="#4f3324" />
        <rect y={1680} width="1080" height="260" fill="#1d1418" />
        {/* searchlight sweeping across the fence */}
        {beamOn && <polygon points={`1180,700 1240,700 ${beam * 1080 + 200},1700 ${beam * 1080 - 200},1700`} fill="#fff6d8" opacity={0.2} />}
        {beamOn && <ellipse cx={beam * 1080} cy={1690} rx={210} ry={40} fill="#fff6d8" opacity={0.25} />}
        <g transform={`translate(0 ${(1 - duck) * -330 + Math.sin(f / 6) * 3})`}>
          <ellipse cx={470} cy={1700} rx={200} ry={20} fill="#000" opacity={0.45} />
          <path d="M 380 1560 L 560 1480 L 600 1690" stroke={C.denim} strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={620} cy={1695} rx={46} ry={20} fill="#f4efe4" />
          <path d="M 360 1560 Q 330 1420 400 1300" stroke={C.tan} strokeWidth={150} fill="none" strokeLinecap="round" />
          <path d="M 420 1330 Q 520 1380 560 1470" stroke={C.tanDark} strokeWidth={46} fill="none" strokeLinecap="round" />
          <circle cx={572} cy={1480} r={28} fill={C.skin} />
          <AndreHeadSide cx={440} cy={1180} r={80} look={look} tilt={-8} />
        </g>
      </svg>
      <AbsoluteFill style={{
        background: red ? 'radial-gradient(circle at 20% 45%, rgba(255,40,60,0.9), rgba(255,40,60,0) 70%)'
          : 'radial-gradient(circle at 80% 45%, rgba(50,110,255,0.9), rgba(50,110,255,0) 70%)',
        opacity: proximity * 0.55, mixBlendMode: 'screen',
      }} />
      <AbsoluteFill style={{background: 'rgba(20,10,40,0.22)'}} />
    </AbsoluteFill>
  );
};

/** 3.4 "That's why he carries a small pistol... just in case." – jacket lifts, grip in the waistband, jacket drops back. */
const Waistband: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [wf('small') - 8, wf('pistol') + 4], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const push = interpolate(f, [0, len], [1, 1.12]);
  const breathe = Math.sin(f / 9) * 4;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 55%, #3a2a3a 0%, #160c14 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1250) scale(${push}) translate(-540 ${-1250 + breathe})`}>
          {/* jeans + belt */}
          <path d="M 180 1250 L 900 1250 L 940 1920 L 140 1920 Z" fill={C.denim} />
          <path d="M 540 1300 L 540 1920" stroke="#24304e" strokeWidth={8} />
          <rect x={170} y={1235} width={740} height={50} fill="#2a1a14" />
          <rect x={500} y={1232} width={80} height={56} rx={6} fill="none" stroke="#b9a37a" strokeWidth={8} />
          {/* small pistol grip tucked in the waistband */}
          <g transform="translate(700 1130) rotate(8) scale(1.25)">
            <rect x={-38} y={0} width={76} height={170} rx={16} fill="#2b2b30" />
            {Array.from({length: 6}, (_, i) => <rect key={i} x={-26} y={22 + i * 22} width={52} height={8} rx={4} fill="#1a1a1e" />)}
            <rect x={-48} y={150} width={96} height={40} rx={8} fill="#3a3a40" />
          </g>
          {/* jacket body, hem lifting on "pistol" */}
          <path d={`M 200 560 Q 540 500 880 560 L 930 ${1330 - 300 * lift} Q 740 ${1360 - 330 * lift} 540 ${1340 - 120 * lift} Q 320 1350 150 1330 Z`} fill={C.tan} />
          <path d={`M 540 520 L 540 ${1340 - 120 * lift}`} stroke={C.tanDark} strokeWidth={10} />
          <path d={`M 150 1320 Q 320 1340 540 ${1330 - 120 * lift} Q 740 ${1350 - 330 * lift} 930 ${1320 - 300 * lift}`} stroke={C.tanDark} strokeWidth={26} fill="none" strokeLinecap="round" />
          {/* left arm hanging, right arm lifting the hem */}
          <path d="M 170 580 Q 90 900 110 1360" stroke={C.tan} strokeWidth={150} fill="none" strokeLinecap="round" />
          <path d="M 120 1000 Q 150 1200 150 1330" stroke={C.tanDark} strokeWidth={10} fill="none" opacity={0.6} />
          <ellipse cx={115} cy={1450} rx={55} ry={60} fill={C.skin} />
          <path d={`M 900 590 Q 1010 ${900 - 120 * lift} ${interpolate(lift, [0, 1], [930, 880]) + 40} ${1300 - 300 * lift}`} stroke={C.tan} strokeWidth={140} fill="none" strokeLinecap="round" />
          <ellipse cx={interpolate(lift, [0, 1], [930, 880])} cy={1345 - 300 * lift} rx={56} ry={46} fill={C.skin} />
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 65% 62%, rgba(0,0,0,0) 25%, rgba(10,4,8,0.55) 75%)'}} />
    </AbsoluteFill>
  );
};

/** Compact pistol, side profile, muzzle to the right. Origin = top of the grip. */
export const Pistol: React.FC<{shine: number}> = ({shine}) => (
  <g>
    <defs>
      <linearGradient id="slide" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a5a62" /><stop offset="0.35" stopColor="#34343a" /><stop offset="1" stopColor="#1e1e22" />
      </linearGradient>
      <clipPath id="gunClip">
        <path d="M -170 -70 L 175 -70 L 180 -8 L 60 -8 L 60 0 Q 60 70 0 72 Q -40 70 -40 20 L -60 20 L -85 170 L -185 170 L -150 -8 L -170 -10 Z" />
      </clipPath>
    </defs>
    {/* grip */}
    <path d="M -150 -8 L -50 -8 L -85 170 L -185 170 Z" fill="#232327" />
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-150 - i * 4.5} ${12 + i * 22} L ${-62 - i * 4.5} ${12 + i * 22}`} stroke="#141417" strokeWidth={9} strokeLinecap="round" />)}
    {/* frame + trigger guard */}
    <path d="M -60 -8 L 175 -8 L 175 18 L 40 18 Q 50 70 0 72 Q -45 70 -40 18 L -60 18 Z" fill="#2a2a2f" />
    <path d="M -22 18 Q -24 52 2 54 Q 26 52 24 18 Z" fill="#0e0e10" />
    <path d="M 0 22 Q -6 36 2 46" stroke="#4a4a52" strokeWidth={7} fill="none" strokeLinecap="round" />
    {/* slide */}
    <rect x={-170} y={-70} width={350} height={64} rx={10} fill="url(#slide)" />
    {Array.from({length: 6}, (_, i) => <rect key={i} x={-158 + i * 12} y={-62} width={5} height={48} rx={2} fill="#1a1a1e" />)}
    <rect x={10} y={-62} width={70} height={20} rx={4} fill="#151518" />
    <rect x={160} y={-82} width={10} height={14} rx={2} fill="#2a2a2f" />
    <rect x={-160} y={-82} width={18} height={14} rx={2} fill="#2a2a2f" />
    <circle cx={180} cy={-40} r={9} fill="#0b0b0d" />
    {/* moving light streak across the metal */}
    <g clipPath="url(#gunClip)">
      <polygon points={`${-260 + shine * 520},-90 ${-210 + shine * 520},-90 ${-290 + shine * 520},190 ${-340 + shine * 520},190`} fill="#ffffff" opacity={0.28} />
    </g>
  </g>
);

/** 3.4 "That's why he carries a small pistol... just in case." – waistband reveal, then the pistol in his open hand. */
export const ScenePistol: React.FC<SceneProps> = (props) => {
  const f = useCurrentFrame();
  const cut = props.wf('just') - 3;
  if (f < cut) return <Waistband {...props} />;
  const g = f - cut;
  const shine = interpolate(g, [4, 34], [0, 1], cl);
  const push = interpolate(g, [0, props.len - cut], [1.0, 1.1]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 58%, #4a3030 0%, #1a0c10 65%, #080406 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${push}) translate(-540 -1150)`}>
          {/* sleeve + open palm */}
          <path d="M -100 1700 Q 150 1500 330 1420" stroke={C.tan} strokeWidth={230} fill="none" strokeLinecap="round" />
          <ellipse cx={560} cy={1290} rx={330} ry={150} fill={C.skin} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={780 + i * 8} y={1150 + i * 62} width={190 - i * 22} height={58} rx={29} fill={C.skin} transform={`rotate(${-8 + i * 6} 780 ${1180 + i * 62})`} />
          ))}
          <ellipse cx={560} cy={1240} rx={240} ry={80} fill={C.skinLight} opacity={0.5} />
          {/* the pistol resting across the palm */}
          <g transform="translate(560 1120) rotate(-6) scale(1.6)">
            <ellipse cx={0} cy={110} rx={200} ry={20} fill="#000" opacity={0.35} />
            <Pistol shine={shine} />
          </g>
          {/* thumb over the grip */}
          <path d="M 300 1300 Q 300 1180 380 1160" stroke={C.skin} strokeWidth={70} fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
