import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {C, T, FONT, textStroke} from '../theme';
import {SceneProps} from '../lib';
import {Bill, Blur} from '../components/Props';
import {AndreFront} from '../components/Andre';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const Bedroom: React.FC<{lamp?: number}> = ({lamp = 1}) => (
  <>
    <defs>
      <Blur id="bd4" v={2.4} />
      <radialGradient id="lamp4" cx="0.82" cy="0.4" r="0.8">
        <stop offset="0" stopColor="#ffcf86" stopOpacity={0.85 * lamp} />
        <stop offset="0.5" stopColor="#c2604a" stopOpacity={0.35} />
        <stop offset="1" stopColor="#1e0f18" stopOpacity={0} />
      </radialGradient>
    </defs>
    <g filter="url(#bd4)">
      <rect width="1080" height="1920" fill="#3a2230" />
      {Array.from({length: 18}, (_, i) => <rect key={i} x={i * 64} y={0} width={30} height={1300} fill="#432838" />)}
      <g transform="rotate(-4 230 820)">
        <rect x={90} y={630} width={290} height={400} fill="#f1c27d" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={90} y={780 + i * 40} width={290} height={18} fill={['#e9677a', '#d6506a', '#b23c5f', '#7d2c55'][i]} />)}
        <circle cx={235} cy={770} r={80} fill="#ffdf8e" />
      </g>
      <g transform="rotate(3 820 750)">
        <rect x={680} y={560} width={300} height={380} fill="#1f2b4a" />
        <circle cx={830} cy={720} r={105} fill="#e07a3a" />
        <path d="M 725 720 L 935 720 M 830 615 L 830 825 M 760 645 Q 830 720 760 795 M 900 645 Q 830 720 900 795" stroke="#2a1410" strokeWidth={5} fill="none" />
      </g>
    </g>
    <rect width="1080" height="1920" fill="url(#lamp4)" />
  </>
);

/** 4.1 "But that night, Andre counts his first real money." – bills flick onto the pile, counter runs. */
export const SceneMoney: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const BILLS = 19, start = wf('counts') - 4, every = Math.max(2, Math.floor((len - (wf('counts') - 4) - 8) / BILLS));
  const counted = Math.max(0, Math.min(BILLS, Math.floor((f - start) / every) + 1));
  const inFlight = f >= start ? ((f - start) % every) / every : 1;
  const done = (f - start) / every >= BILLS;
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1200) scale(${push}) translate(-540 -1200)`}>
          <Bedroom />
          <rect x={-40} y={1250} width={1160} height={800} rx={40} fill="#5a6f9a" />
          {Array.from({length: 9}, (_, i) => <rect key={i} x={-40} y={1310 + i * 80} width={1160} height={26} fill="#4a5c85" />)}
          <rect x={-40} y={1240} width={1160} height={40} rx={20} fill="#e9dfcf" />
          <AndreFront cx={540} cy={990} r={95} eyesDown smile={f > wf('money') ? 0.6 : 0} />
          {Array.from({length: Math.max(0, counted - (inFlight < 1 && !done ? 1 : 0))}, (_, i) => (
            <Bill key={i} x={800 + ((i * 37) % 23) - 10} y={1460 - i * 5} rot={((i * 53) % 30) - 15} />
          ))}
          <path d="M 330 1330 Q 380 1470 470 1460" stroke={C.tan} strokeWidth={66} fill="none" strokeLinecap="round" />
          <path d="M 750 1330 Q 700 1470 620 1460" stroke={C.tan} strokeWidth={66} fill="none" strokeLinecap="round" />
          {!done && <Bill x={545} y={1440} rot={-3} />}
          {f >= start && !done && (() => {
            const t = Easing.out(Easing.quad)(inFlight);
            return <Bill x={interpolate(t, [0, 1], [560, 800])} y={interpolate(t, [0, 1], [1430, 1460 - (counted - 1) * 5]) - Math.sin(t * Math.PI) * 120} rot={t * 40 - 10} />;
          })()}
          <ellipse cx={490} cy={1465} rx={38} ry={32} fill={C.skin} />
          <ellipse cx={600} cy={1465} rx={38} ry={32} fill={C.skin} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1600, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 150,
        color: T.yellow, ...textStroke(12), opacity: interpolate(f, [start - 4, start], [0, 1], cl)}}>${counted * 20}</div>
    </AbsoluteFill>
  );
};

/** 4.2 "More than his mom makes in a week." – two cash stacks: mom's week vs. Andre's night. */
export const SceneCompare: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const momN = Math.round(interpolate(f, [2, wf('mom') + 8], [0, 7], cl));
  const andreN = Math.round(interpolate(f, [wf('week') - 10, wf('week') + 12], [0, 19], cl));
  const stack = (x: number, n: number) => Array.from({length: n}, (_, i) => <Bill key={i} x={x} y={1240 - i * 22} rot={(i % 3) - 1} s={1.5} />);
  const label: React.CSSProperties = {position: 'absolute', top: 1340, width: 420, textAlign: 'center', fontFamily: FONT, lineHeight: 1.05, ...textStroke(7)};
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #3d2a3a 0%, #1a0d16 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <rect x={60} y={1300} width={960} height={10} fill="#6b4060" />
        {stack(300, momN)}
        {stack(780, andreN)}
        {andreN >= 19 && <ellipse cx={780} cy={1050} rx={220} ry={300} fill={T.yellow} opacity={0.12} />}
      </svg>
      <div style={{...label, left: 90}}>
        <div style={{fontSize: 64, color: T.cream}}>MOM · 1 WEEK</div>
        <div style={{fontSize: 96, color: T.cream}}>${momN * 20}</div>
      </div>
      <div style={{...label, left: 570, opacity: andreN > 0 ? 1 : 0}}>
        <div style={{fontSize: 64, color: T.cream}}>ANDRE · 1 NIGHT</div>
        <div style={{fontSize: 96, color: T.yellow}}>${andreN * 20}</div>
      </div>
    </AbsoluteFill>
  );
};

/** 4.3 "And for the first time... it feels easy." – bills drift down, slow push-in to his smile. */
export const SceneEasy: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, len], [1, 1.3], {easing: Easing.inOut(Easing.quad)});
  const smile = interpolate(f, [wf('easy') - 4, wf('easy') + 10], [0.3, 1], cl);
  const glow = interpolate(f, [wf('easy') - 4, wf('easy') + 14], [0.6, 1.2], cl);
  const rain = Array.from({length: 16}, (_, i) => {
    const sp = 4 + random(`v${i}`) * 4;
    const y = ((random(`y${i}`) * 2200 + f * sp) % 2200) - 200;
    return {x: random(`x${i}`) * 1080 + Math.sin(f / 15 + i) * 40, y, rot: f * (random(`r${i}`) - 0.5) * 6, s: 0.8 + random(`s${i}`) * 0.6};
  });
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1050) scale(${push}) translate(-540 -1050)`}>
          <Bedroom lamp={glow} />
          <rect x={-40} y={1250} width={1160} height={800} rx={40} fill="#5a6f9a" />
          <AndreFront cx={540} cy={990} r={95} smile={smile} />
        </g>
        <defs><clipPath id="rainClip"><rect y={640} width={1080} height={1300} /></clipPath></defs>
        <g clipPath="url(#rainClip)">{rain.map((b, i) => <Bill key={i} x={b.x} y={b.y} rot={b.rot} s={b.s} />)}</g>
      </svg>
    </AbsoluteFill>
  );
};
