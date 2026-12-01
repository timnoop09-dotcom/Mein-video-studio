import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Player, Ball, POSES, mixPose } from '../Player';
import { Rain, Bokeh, Glow, LightCone, Breath, W, H } from '../fx';
import { beats, kf, prog, easeOut, easeInOut, shake, dribbleHeight, rnd } from '../lib';

const Cracks: React.FC<{ seed: string; y0: number; n: number; color?: string }> = ({ seed, y0, n, color = '#0a0c0f' }) => (
  <g stroke={color} strokeWidth={3} fill="none" opacity={0.8}>
    {Array.from({ length: n }).map((_, i) => {
      let x = rnd(`${seed}a${i}`) * W, y = y0 + rnd(`${seed}b${i}`) * (H - y0);
      let d = `M${x},${y}`;
      for (let k = 0; k < 6; k++) { x += (rnd(`${seed}c${i}${k}`) - 0.5) * 120; y += (rnd(`${seed}d${i}${k}`) - 0.3) * 50; d += ` L${x},${y}`; }
      return <path key={i} d={d} />;
    })}
  </g>
);

const FencePattern: React.FC<{ id: string; size: number; color: string; w?: number }> = ({ id, size, color, w = 2.2 }) => (
  <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width={size} height={size} fill="none" stroke={color} strokeWidth={w} />
  </pattern>
);

/** 0:00-0:02.2 extreme low angle: worn ball slams onto wet cracked asphalt */
export const S1Hook: React.FC<{ t: number }> = ({ t }) => {
  const hit = beats.hookSlam;
  const fallY = t < hit ? kf(t, [[0, -420], [hit, 1180]], (k) => k * k) : 1180 - Math.sin(Math.PI * Math.min(1, (t - hit) / 1.5)) * 620 * Math.exp(-(t - hit) * 0.2);
  const squash = t >= hit && t < hit + 0.12 ? 1 - 0.16 * Math.sin((Math.PI * (t - hit)) / 0.12) : 1;
  const sh = shake(t, hit, 26, 7);
  const zoom = kf(t, [[0, 1.08], [2.2, 1.0]]);
  const spl = t - hit;
  return (
    <AbsoluteFill style={{ background: '#0b1118', transform: `translate(${sh.x}px,${sh.y}px) scale(${zoom})` }}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d1622" /><stop offset="0.5" stopColor="#25344a" /><stop offset="0.68" stopColor="#5c4a48" /><stop offset="0.72" stopColor="#141a22" />
          </linearGradient>
          <linearGradient id="hground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1f26" /><stop offset="1" stopColor="#07090c" />
          </linearGradient>
          <FencePattern id="hfence" size={70} color="#6e5b4a" w={5} />
          <radialGradient id="hpud" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#d9954a" stopOpacity="0.55" /><stop offset="0.6" stopColor="#3a4a5c" stopOpacity="0.4" /><stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hsky)" />
        <g style={{ filter: 'blur(7px)' }}>
          <rect x={0} y={560} width={W} height={820} fill="url(#hfence)" opacity={0.9} />
          <rect x={120} y={520} width={22} height={880} fill="#3d342d" />
          <rect x={760} y={520} width={22} height={880} fill="#3d342d" />
          <rect x={0} y={540} width={W} height={18} fill="#4a3f36" />
        </g>
        <rect x={0} y={1380} width={W} height={H - 1380} fill="url(#hground)" />
        <ellipse cx={540} cy={1560} rx={620} ry={150} fill="url(#hpud)" />
        {/* reflection of the ball in the puddle */}
        <g opacity={0.35} transform={`translate(0,${2 * 1480}) scale(1,-1)`} style={{ filter: 'blur(5px)' }}>
          <Ball x={540} y={fallY} r={300} rot={t * 120} />
        </g>
        <Cracks seed="hk" y0={1400} n={14} />
        {/* ripples */}
        {spl > 0 && [0, 0.15, 0.3].map((d, i) => {
          const k = (spl - d) / 1.4;
          if (k < 0 || k > 1) return null;
          return <ellipse key={i} cx={540} cy={1490} rx={300 + k * 520} ry={40 + k * 80} fill="none" stroke="#c9d8e4" strokeWidth={4 * (1 - k)} opacity={0.6 * (1 - k)} />;
        })}
      </svg>
      <Bokeh n={9} seed="hb" colors={['#ffb04a', '#ffcc7a', '#6fa4c8']} y0={300} y1={1100} rMin={40} rMax={110} opacity={0.55} t={t} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <g transform={`translate(540,${fallY}) scale(${1 / squash ** 0.5},${squash}) translate(-540,${-fallY})`}>
          <Ball x={540} y={fallY} r={300} rot={t * 120} light="#ffbd6e" />
        </g>
        {/* rim light on the ball from the streetlamp */}
        <circle cx={540} cy={fallY} r={300} fill="none" stroke="#ffc27a" strokeWidth={6} opacity={0.35} strokeDasharray="420 2000" transform={`rotate(-140 540 ${fallY})`} style={{ filter: 'blur(3px)' }} />
        {/* splash droplets */}
        {spl > 0 && spl < 1.2 && Array.from({ length: 46 }).map((_, i) => {
          const a = (-170 + rnd(`sa${i}`) * 160) * (Math.PI / 180);
          const v = 700 + rnd(`sv${i}`) * 1300;
          const x = 540 + Math.cos(a) * v * spl * (rnd(`sw${i}`) > 0.5 ? 1 : 1) + (rnd(`sx${i}`) - 0.5) * 300;
          const y = 1470 + Math.sin(a) * v * spl + 1800 * spl * spl;
          const r = 3 + rnd(`sr${i}`) * 9;
          return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.6} fill="#d5e4ee" opacity={0.75 * (1 - spl / 1.2)} />;
        })}
      </svg>
      <Rain t={t} density={70} seed="hr" opacity={0.3} len={90} />
    </AbsoluteFill>
  );
};

/** 0:02.2-0:10 pull back into a tracking shot of the lonely court */
export const S1Court: React.FC<{ t: number }> = ({ t }) => {
  const zoom = kf(t, [[2.2, 2.4], [4.6, 1.0], [10, 0.94]], easeInOut);
  const camX = kf(t, [[2.2, 0], [4.6, 0], [10, -60]]);
  const px = 540, feet = 1640, s = 1.5;
  const h = dribbleHeight(t, beats.dribbles);
  const bob = h * 10;
  const pose = mixPose(POSES.dribble, { ...POSES.dribble, fs: 20, fe: -4, lean: 18 }, 1 - h);
  const handX = px + 92 * s, handY = feet - 182 * s - (1 - h) * 0;
  const ballY = (feet - 18) - h * ((feet - 18) - handY - 40);
  return (
    <AbsoluteFill style={{ background: '#0b1118', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${camX}px,0)`, transformOrigin: `50% 83%` }}>
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0a121c" /><stop offset="0.35" stopColor="#1c2a3e" /><stop offset="0.55" stopColor="#4a4252" /><stop offset="0.62" stopColor="#6a4e44" />
            </linearGradient>
            <linearGradient id="cground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#20262e" /><stop offset="1" stopColor="#090b0e" />
            </linearGradient>
            <FencePattern id="cfence" size={34} color="#7a6450" w={2} />
            <linearGradient id="refl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb257" stopOpacity="0.7" /><stop offset="1" stopColor="#ffb257" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#csky)" />
          {/* distant blocks */}
          <g style={{ filter: 'blur(3px)' }}>
            {Array.from({ length: 9 }).map((_, i) => {
              const bx = i * 140 - 60, bh = 320 + rnd(`bh${i}`) * 380;
              return (
                <g key={i}>
                  <rect x={bx} y={1180 - bh} width={150} height={bh} fill="#0d1218" />
                  {Array.from({ length: 10 }).map((__, j) => rnd(`w${i}${j}`) > 0.72 ? (
                    <rect key={j} x={bx + 20 + (j % 3) * 42} y={1180 - bh + 30 + Math.floor(j / 3) * 70} width={22} height={30} fill="#e6a85a" opacity={0.55} />
                  ) : null)}
                </g>
              );
            })}
          </g>
          {/* peeling wall on the left */}
          <rect x={-40} y={620} width={360} height={720} fill="#3a3a3c" />
          {Array.from({ length: 16 }).map((_, i) => (
            <path key={i} d={`M${rnd(`pw${i}`) * 300},${660 + rnd(`ph${i}`) * 640} q${20 + rnd(`pq${i}`) * 40},${-10} ${40 + rnd(`pr${i}`) * 60},${rnd(`pt${i}`) * 30} q-20,30 -50,20 z`} fill={i % 2 ? '#5b5a57' : '#2a2b2d'} opacity={0.9} />
          ))}
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={-40} y1={660 + i * 56} x2={320} y2={660 + i * 56} stroke="#2a2a2b" strokeWidth={3} />)}
          <rect x={-200} y={1150} width={W + 400} height={200} fill="#1d232b" />
          {/* chain-link fence */}
          <rect x={300} y={900} width={W} height={420} fill="url(#cfence)" opacity={0.85} />
          <rect x={300} y={892} width={W} height={10} fill="#5e4d3f" />
          {[300, 560, 830, 1080].map((x) => <rect key={x} x={x - 6} y={880} width={12} height={460} fill="#4b3f35" />)}
          {/* ground */}
          <rect x={-200} y={1320} width={W + 400} height={H} fill="url(#cground)" />
          {/* wet reflections */}
          <rect x={150} y={1320} width={150} height={520} fill="url(#refl)" style={{ filter: 'blur(14px)' }} opacity={0.8} />
          <rect x={800} y={1330} width={70} height={380} fill="url(#refl)" style={{ filter: 'blur(12px)' }} opacity={0.35} />
          {[[300, 1700, 260, 40], [820, 1520, 180, 26], [600, 1840, 320, 50]].map(([x, y, rx, ry], i) => (
            <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#2c3a4a" opacity={0.55} />
          ))}
          <Cracks seed="ck" y0={1360} n={18} />
          {/* streetlamp */}
          <rect x={170} y={360} width={14} height={980} fill="#1b1c1f" />
          <path d="M177,370 Q190,330 250,340 L262,352 Q200,350 184,380 Z" fill="#1b1c1f" />
          <rect x={232} y={348} width={46} height={12} rx={5} fill="#ffd28a" />
          {/* hoop with dented rim — clean, unmarked backboard */}
          <rect x={846} y={640} width={18} height={720} fill="#2b2c30" />
          <rect x={706} y={552} width={250} height={160} fill="#c9ccd0" opacity={0.85} stroke="#26282c" strokeWidth={8} />
          <rect x={790} y={612} width={84} height={66} fill="none" stroke="#3a3c40" strokeWidth={5} opacity={0.7} />
          <path d="M776,718 Q830,708 884,716 Q878,736 832,738 Q790,738 776,718 Z" fill="none" stroke="#9b4a22" strokeWidth={7} />
          <g stroke="#bfc4c8" strokeWidth={2} opacity={0.6}>
            {[786, 806, 830, 852, 872].map((x, i) => <line key={x} x1={x} y1={728} x2={x + (i % 2 ? 6 : -4)} y2={i === 3 ? 760 : 800} />)}
          </g>
          {/* player shadow */}
          <ellipse cx={px + 20} cy={feet + 6} rx={140} ry={20} fill="#000" opacity={0.5} />
          {/* reflection of player in wet asphalt */}
          <g opacity={0.22} transform={`translate(0,${2 * feet}) scale(1,-1)`} style={{ filter: 'blur(4px)' }}>
            <Player x={px} y={feet + bob} pose={pose} outfit="hoodie" hood scale={s} rim="#ffb04a" />
          </g>
          <Player x={px} y={feet} pose={{ ...pose, hipY: (pose.hipY ?? 0) + bob }} outfit="hoodie" hood scale={s} rim="#ffb04a" rimDx={-5} rimDy={-3} shade={0.5} />
          <Ball x={handX} y={ballY} r={30} rot={t * 300} shade={0.85} />
        </svg>
        <LightCone x={255} y={352} w={820} h={1080} color="rgba(255,178,90,0.9)" opacity={0.32} tilt={-6} />
        <Glow x={255} y={354} r={150} color="rgba(255,200,120,0.95)" />
        <Bokeh n={14} seed="cb" colors={['#ffb04a', '#9fc4dc']} y0={200} y1={900} rMin={10} rMax={34} opacity={0.4} t={t} drift={-8} />
        {beats.breaths.filter((b) => b < 10).map((b) => <Breath key={b} t={t} at={b} x={px + 60 * s} y={feet - 330 * s} />)}
        <Rain t={t} density={160} seed="cr" opacity={0.38} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
