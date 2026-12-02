import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {C} from '../theme';
import {SceneProps} from '../lib';
import {Palm, Sun, House, Blur} from '../components/Props';
import {AndreHeadSide, ik} from '../components/Andre';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};
const wrap = (v: number, w: number) => ((v % w) + w) % w;

const SunsetSky: React.FC<{id: string}> = ({id}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a2650" /><stop offset="0.35" stopColor="#c25a74" />
        <stop offset="0.7" stopColor="#f6a15c" /><stop offset="1" stopColor="#ffd98a" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1010" fill={`url(#${id})`} />
  </>
);

/** 1.1 "Los Angeles, 1983." – establishing shot, camera tilts down from the sky onto the city. */
export const SceneLA: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const tilt = interpolate(f, [0, 60], [-260, 0], io);
  const sunUp = interpolate(f, [0, 80], [40, 0], io);
  const lights = f > wf('1983');
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs><Blur id="laFar" v={3} /></defs>
        <g transform={`translate(0 ${-tilt * 0.4})`}><SunsetSky id="skyLA" /></g>
        <g transform={`translate(0 ${-tilt * 0.6 + sunUp})`}><Sun cx={540} cy={820} r={270} /></g>
        <g transform={`translate(0 ${-tilt * 0.8})`} filter="url(#laFar)">
          {/* downtown skyline */}
          {[[180, 300, 90], [290, 420, 110], [420, 360, 80], [520, 520, 120], [660, 380, 100], [780, 460, 90], [880, 300, 120]].map(([x, h, w], i) => (
            <g key={i}>
              <rect x={x} y={1000 - h} width={w} height={h} fill="#5a2d4f" />
              {lights && Array.from({length: Math.floor(h / 40)}, (_, j) => (
                <rect key={j} x={x + 15 + ((i + j) % 3) * 22} y={1000 - h + 20 + j * 38} width={12} height={16} fill={T_WIN} opacity={(i * 7 + j * 3) % 5 === 0 ? 0.2 : 0.75} />
              ))}
            </g>
          ))}
        </g>
        <g transform={`translate(0 ${-tilt})`}>
          <House x={-20} w={260} h={170} color="#7a3f4f" roof="#4a2338" base={1110} />
          <House x={300} w={230} h={150} color="#86495a" roof="#52283e" base={1110} />
          <House x={600} w={280} h={180} color="#723a4c" roof="#45213a" base={1110} />
          <House x={940} w={220} h={160} color="#80455a" roof="#4c253b" base={1110} />
          <Palm x={110} y={1110} h={780} lean={30} color="#2a1428" sway={Math.sin(f / 20) * 6} />
          <Palm x={560} y={1110} h={640} lean={-25} color="#311833" sway={Math.sin(f / 18) * 5} />
          <Palm x={960} y={1110} h={860} lean={40} color="#2a1428" sway={Math.sin(f / 22) * 7} />
          <rect y={1105} width="1080" height="70" fill="#c98f6c" />
          <rect y={1175} width="1080" height="900" fill="#2a1c22" />
          {Array.from({length: 5}, (_, i) => <rect key={i} x={i * 300 - 60} y={1480} width={170} height={14} fill="#f2c14e" opacity={0.7} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
const T_WIN = '#ffd98a';

/** 1.2 "This is Andre." – character close-up with a light sweep. */
export const SceneAndre: React.FC<SceneProps> = ({len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, len], [1, 1.1]);
  const sweep = interpolate(f, [0, len], [-400, 1400]);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <SunsetSky id="skyA" />
        <rect y={1000} width="1080" height="920" fill="#2a1c22" />
        <Sun cx={760} cy={900} r={330} />
        <g transform={`translate(540 1100) scale(${push}) translate(-540 -1100)`}>
          <path d="M 120 1920 L 170 1480 Q 230 1330 470 1310 Q 760 1320 820 1480 L 900 1920 Z" fill={C.tan} />
          <path d="M 340 1330 L 450 1450 L 560 1325" stroke={C.tanDark} strokeWidth={28} fill="none" strokeLinejoin="round" />
          <AndreHeadSide cx={470} cy={1010} r={200} look={0.4} />
        </g>
        <polygon points={`${sweep},0 ${sweep + 140},0 ${sweep - 360},1920 ${sweep - 500},1920`} fill="#fff1c9" opacity={0.18} />
      </svg>
    </AbsoluteFill>
  );
};

/** 1.3 "He's seventeen, he's broke, ... looking for a way out." – BMX tracking shot with beats. */
export const SceneRide: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const crank = f * 0.32;
  const bob = Math.sin(crank * 2) * 3;
  // beats: punch-in on "broke", wider on "block", crane up to the sun on "way out"
  const punch = interpolate(f, [wf('broke') - 2, wf('broke') + 6, wf('block')], [1, 1.18, 1.18], cl);
  const wide = interpolate(f, [wf('block'), wf('block') + 14], [0, 1], io);
  const crane = interpolate(f, [wf('way') - 4, len], [0, 1], io);
  const scale = punch * (1 - 0.2 * wide) - 0.05 * crane;
  const camY = -crane * 120;
  const speed = 1 + crane * 0.8;
  const houseShift = f * 3 * speed, palmShift = f * 7 * speed, roadShift = f * 22 * speed;

  const rear = {x: 430, y: 1160}, front = {x: 655, y: 1160}, R = 70;
  const bb = {x: 530, y: 1175};
  const hip = {x: 500, y: 1040 + bob * 0.5};
  const shoulder = {x: 580, y: 905 + bob};
  const hand = {x: 622, y: 1008};
  const pedal = (o: number) => ({x: bb.x + 38 * Math.cos(crank * speed + o), y: bb.y + 38 * Math.sin(crank * speed + o)});
  const p1 = pedal(0), p2 = pedal(Math.PI);
  const k1 = ik(hip, p1, 98, 98, 1), k2 = ik(hip, p2, 98, 98, 1);
  const elbow = ik(shoulder, hand, 72, 72, -1);
  const wheel = (c: {x: number; y: number}) => (
    <g>
      <circle cx={c.x} cy={c.y} r={R} fill="none" stroke="#1b1214" strokeWidth={13} />
      {Array.from({length: 9}, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + f * 0.35 * speed;
        return <line key={i} x1={c.x} y1={c.y} x2={c.x + Math.cos(a) * (R - 6)} y2={c.y + Math.sin(a) * (R - 6)} stroke="#d8d0c2" strokeWidth={2} />;
      })}
      <circle cx={c.x} cy={c.y} r={8} fill="#222" />
    </g>
  );
  const leg = (k: {x: number; y: number}, p: {x: number; y: number}, back: boolean) => (
    <g opacity={back ? 0.8 : 1}>
      <path d={`M ${hip.x} ${hip.y} L ${k.x} ${k.y} L ${p.x} ${p.y}`} stroke={back ? '#222c48' : C.denim} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={p.x + 10} cy={p.y + 4} rx={24} ry={12} fill={back ? '#cfc8bb' : '#f4efe4'} />
    </g>
  );
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs><Blur id="rFar" v={3.5} /><Blur id="rMid" v={1.6} /></defs>
        <g transform={`translate(540 1150) scale(${scale}) translate(-540 ${-1150 - camY})`}>
          <rect x={-600} y={-600} width="2280" height="1610" fill="#4a2650" />
          <SunsetSky id="skyR" />
          <Sun cx={560} cy={760} r={250 + crane * 40} />
          <g filter="url(#rFar)">
            <path d="M-600 900 Q 200 820 420 880 T 820 860 T 1680 870 L 1680 1010 L -600 1010 Z" fill={C.dusk} opacity={0.8} />
            {[-1, 0, 1].map((tile) => (
              <g key={tile} transform={`translate(${tile * 1400 - wrap(houseShift, 1400)} 0)`}>
                <House x={20} w={260} h={150} color="#7a3f4f" roof="#4a2338" />
                <House x={360} w={220} h={130} color="#86495a" roof="#52283e" />
                <House x={660} w={300} h={160} color="#723a4c" roof="#45213a" />
                <House x={1060} w={240} h={140} color="#80455a" roof="#4c253b" />
              </g>
            ))}
          </g>
          <g filter="url(#rMid)">
            {[-1, 0, 1].map((tile) => (
              <g key={tile} transform={`translate(${tile * 1300 - wrap(palmShift, 1300)} 0)`}>
                <Palm x={120} y={1010} h={760} lean={30} color="#2a1428" sway={8} />
                <Palm x={520} y={1010} h={640} lean={-20} color="#311833" sway={6} />
                <Palm x={900} y={1010} h={820} lean={45} color="#2a1428" sway={10} />
              </g>
            ))}
          </g>
          <rect x={-600} y={1005} width="2280" height="60" fill="#c98f6c" />
          <rect x={-600} y={1065} width="2280" height="1200" fill="#2a1c22" />
          {Array.from({length: 12}, (_, i) => (
            <rect key={i} x={-600 + i * 300 - wrap(roadShift, 300)} y={1420} width={170} height={14} fill="#f2c14e" opacity={0.75} />
          ))}
          <ellipse cx={545} cy={1236} rx={210} ry={16} fill="#000" opacity={0.35} />
          <g transform={`translate(0 ${bob * 0.4})`}>
            {leg(k2, p2, true)}
            {wheel(rear)}{wheel(front)}
            <path d={`M ${rear.x} ${rear.y} L ${bb.x} ${bb.y} L 610 1060 L ${front.x} ${front.y} M ${bb.x} ${bb.y} L 495 1065 L ${rear.x} ${rear.y} M 495 1065 L 610 1060`} stroke="#c8363a" strokeWidth={11} fill="none" strokeLinejoin="round" />
            <rect x={470} y={1052} width={56} height={12} rx={6} fill="#1b1214" />
            <path d="M 610 1060 L 618 1000 L 640 996" stroke="#c9c2b6" strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M ${hip.x - 10} ${hip.y} L ${shoulder.x - 20} ${shoulder.y}`} stroke={C.tan} strokeWidth={78} strokeLinecap="round" />
            <AndreHeadSide cx={shoulder.x + 22} cy={shoulder.y - 72} r={48} look={crane > 0.3 ? 0.8 : -0.4} tilt={-crane * 8} />
            <path d={`M ${shoulder.x - 40} ${shoulder.y - 16} Q ${shoulder.x} ${shoulder.y - 34} ${shoulder.x + 30} ${shoulder.y - 12}`} stroke={C.tanDark} strokeWidth={16} fill="none" strokeLinecap="round" />
            {leg(k1, p1, false)}
            <path d={`M ${shoulder.x} ${shoulder.y} L ${elbow.x} ${elbow.y} L ${hand.x} ${hand.y}`} stroke={C.tan} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={hand.x + 4} cy={hand.y} r={14} fill={C.skin} />
          </g>
          {/* sun flare on "way out" */}
          <circle cx={560} cy={760} r={500} fill="#ffe3a0" opacity={crane * 0.25} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
