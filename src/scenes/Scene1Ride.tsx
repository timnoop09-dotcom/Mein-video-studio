import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, FONT_UI} from '../theme';
import {Palm, Sun} from '../components/Props';
import {AndreHeadSide, ik} from '../components/Andre';

const House: React.FC<{x: number; w: number; h: number; color: string; roof: string}> = ({x, w, h, color, roof}) => (
  <g>
    <rect x={x} y={1010 - h} width={w} height={h} fill={color} />
    <polygon points={`${x - 20},${1010 - h} ${x + w / 2},${1010 - h - 70} ${x + w + 20},${1010 - h}`} fill={roof} />
    <rect x={x + w * 0.18} y={1010 - h * 0.7} width={w * 0.22} height={h * 0.32} fill="#ffcf7a" opacity={0.55} />
    <rect x={x + w * 0.6} y={1010 - h * 0.75} width={w * 0.18} height={h * 0.75} fill={roof} />
  </g>
);

const wrap = (v: number, w: number) => ((v % w) + w) % w;

export const Scene1Ride: React.FC = () => {
  const f = useCurrentFrame();
  const crank = f * 0.32;
  const bob = Math.sin(crank * 2) * 3;
  const houseShift = f * 3;
  const palmShift = f * 7;
  const roadShift = f * 22;

  // bike geometry (side view, facing right)
  const rear = {x: 430, y: 1160}, front = {x: 655, y: 1160}, R = 70;
  const bb = {x: 530, y: 1175};
  const hip = {x: 500, y: 1040 + bob * 0.5};
  const shoulder = {x: 580, y: 905 + bob};
  const hand = {x: 622, y: 1008};
  const pedal = (o: number) => ({x: bb.x + 38 * Math.cos(crank + o), y: bb.y + 38 * Math.sin(crank + o)});
  const p1 = pedal(0), p2 = pedal(Math.PI);
  const k1 = ik(hip, p1, 98, 98, 1), k2 = ik(hip, p2, 98, 98, 1);
  const elbow = ik(shoulder, hand, 72, 72, -1);

  const wheel = (c: {x: number; y: number}) => (
    <g>
      <circle cx={c.x} cy={c.y} r={R} fill="none" stroke="#1b1214" strokeWidth={13} />
      <circle cx={c.x} cy={c.y} r={R - 8} fill="none" stroke="#c9c2b6" strokeWidth={2} opacity={0.6} />
      {Array.from({length: 9}, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + f * 0.35;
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

  const stamp = 'LOS ANGELES · 1983';
  const chars = Math.floor(interpolate(f, [92, 130], [0, stamp.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const stampOpacity = interpolate(f, [92, 96, 230, 250], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6c3a6b" />
            <stop offset="0.35" stopColor="#d9657a" />
            <stop offset="0.7" stopColor="#f6a15c" />
            <stop offset="1" stopColor="#ffd98a" />
          </linearGradient>
          <filter id="dofFar" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.5" /></filter>
          <filter id="dofMid" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6" /></filter>
          <linearGradient id="road1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a3a40" />
            <stop offset="1" stopColor="#1e1418" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1010" fill="url(#sky1)" />
        <Sun cx={560} cy={760} r={250} />
        <g filter="url(#dofFar)">
        {/* far hills */}
        <path d="M0 900 Q 200 820 420 880 T 820 860 T 1080 870 L 1080 1010 L 0 1010 Z" fill={C.dusk} opacity={0.8} />
        {/* houses (parallax) */}
        {[0, 1].map((tile) => (
          <g key={tile} transform={`translate(${tile * 1400 - wrap(houseShift, 1400)} 0)`}>
            <House x={20} w={260} h={150} color="#7a3f4f" roof="#4a2338" />
            <House x={360} w={220} h={130} color="#86495a" roof="#52283e" />
            <House x={660} w={300} h={160} color="#723a4c" roof="#45213a" />
            <House x={1060} w={240} h={140} color="#80455a" roof="#4c253b" />
          </g>
        ))}
        </g>
        <g filter="url(#dofMid)">
        {/* tall LA palms (faster parallax) */}
        {[0, 1].map((tile) => (
          <g key={tile} transform={`translate(${tile * 1300 - wrap(palmShift, 1300)} 0)`}>
            <Palm x={120} y={1010} h={760} lean={30} color="#2a1428" sway={8} />
            <Palm x={520} y={1010} h={640} lean={-20} color="#311833" sway={6} />
            <Palm x={900} y={1010} h={820} lean={45} color="#2a1428" sway={10} />
          </g>
        ))}
        </g>
        {/* sidewalk + road */}
        <rect y={1005} width="1080" height="60" fill="#c98f6c" />
        <rect y={1060} width="1080" height="10" fill="#7a4a48" />
        <rect y={1070} width="1080" height="850" fill="url(#road1)" />
        {Array.from({length: 8}, (_, i) => (
          <rect key={i} x={i * 300 - wrap(roadShift, 300)} y={1420} width={170} height={14} fill="#f2c14e" opacity={0.75} />
        ))}
        {/* bike shadow */}
        <ellipse cx={545} cy={1236} rx={210} ry={16} fill="#000" opacity={0.35} />
        {/* rider + bike */}
        <g transform={`translate(0 ${bob * 0.4})`}>
          {leg(k2, p2, true)}
          {wheel(rear)}
          {wheel(front)}
          <path d={`M ${rear.x} ${rear.y} L ${bb.x} ${bb.y} L 610 1060 L ${front.x} ${front.y} M ${bb.x} ${bb.y} L 495 1065 L ${rear.x} ${rear.y} M 495 1065 L 610 1060`} stroke="#c8363a" strokeWidth={11} fill="none" strokeLinejoin="round" />
          <rect x={470} y={1052} width={56} height={12} rx={6} fill="#1b1214" />
          <path d="M 610 1060 L 618 1000 L 640 996" stroke="#c9c2b6" strokeWidth={8} fill="none" strokeLinecap="round" />
          <circle cx={bb.x} cy={bb.y} r={18} fill="none" stroke="#ccc" strokeWidth={4} />
          {/* torso: windbreaker */}
          <path d={`M ${hip.x - 10} ${hip.y} L ${shoulder.x - 20} ${shoulder.y}`} stroke={C.tan} strokeWidth={78} strokeLinecap="round" />
          <path d={`M ${hip.x - 34} ${hip.y - 10} L ${shoulder.x - 50} ${shoulder.y + 6}`} stroke={C.tanDark} strokeWidth={18} strokeLinecap="round" opacity={0.7} />
          <path d={`M ${hip.x - 16} ${hip.y + 22} L ${hip.x + 40} ${hip.y + 18}`} stroke={C.tanDark} strokeWidth={14} strokeLinecap="round" />
          <AndreHeadSide cx={shoulder.x + 22} cy={shoulder.y - 72} r={48} look={Math.sin(f / 30) > 0.6 ? -1 : 0.4} />
          {/* collar */}
          <path d={`M ${shoulder.x - 40} ${shoulder.y - 16} Q ${shoulder.x} ${shoulder.y - 34} ${shoulder.x + 30} ${shoulder.y - 12}`} stroke={C.tanDark} strokeWidth={16} fill="none" strokeLinecap="round" />
          {leg(k1, p1, false)}
          {/* arm */}
          <path d={`M ${shoulder.x} ${shoulder.y} L ${elbow.x} ${elbow.y} L ${hand.x} ${hand.y}`} stroke={C.tan} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={hand.x + 4} cy={hand.y} r={14} fill={C.skin} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 330, left: 70, fontFamily: FONT_UI, fontWeight: 700, fontSize: 54,
        color: C.cream, letterSpacing: 6, opacity: stampOpacity, textShadow: '0 3px 12px rgba(0,0,0,0.7)'}}>
        {stamp.slice(0, chars)}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>▍</span>
      </div>
    </AbsoluteFill>
  );
};
