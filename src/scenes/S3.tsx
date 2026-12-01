import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Player, Ball, POSES, mixPose } from '../Player';
import { Bokeh, Glow, LightCone, W, H } from '../fx';
import { beats, kf, prog, easeOut, easeInOut, shake, rnd, clamp } from '../lib';

/** 22.0-25.2 quiet, dim locker room after a hard loss — head down */
export const S3Locker: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 22, 25.2);
  const zoom = 1 + k * 0.1;
  const lift = prog(t, 24.4, 25.2);
  const pose = { ...POSES.sitHeadDown, head: 38 - lift * 20 };
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#07090b' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 60%' }}>
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="lock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b3138" /><stop offset="1" stopColor="#14181c" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="#0b0e11" />
          {/* lockers — plain doors with vents only, no lettering */}
          {Array.from({ length: 6 }).map((_, i) => (
            <g key={i} transform={`translate(${i * 180},420)`}>
              <rect x={6} y={0} width={168} height={900} fill="url(#lock)" stroke="#0a0c0e" strokeWidth={6} />
              {Array.from({ length: 5 }).map((__, j) => <rect key={j} x={46} y={60 + j * 22} width={88} height={8} rx={3} fill="#0c0f12" />)}
              <rect x={140} y={430} width={10} height={60} rx={4} fill="#4a5058" />
            </g>
          ))}
          <rect x={0} y={1320} width={W} height={H} fill="#121417" />
          {/* bench */}
          <rect x={80} y={1440} width={920} height={40} rx={6} fill="#4a3424" />
          <rect x={140} y={1480} width={26} height={160} fill="#1c1d20" />
          <rect x={914} y={1480} width={26} height={160} fill="#1c1d20" />
          <ellipse cx={540} cy={1650} rx={340} ry={30} fill="#000" opacity={0.5} />
          <Player x={500} y={1660} pose={pose} outfit="hoodie" scale={1.6} rim="#e7c08a" rimDx={0} rimDy={-5} shade={0.42} rimBlur={3} />
          <Ball x={240} y={1406} r={34} shade={0.45} />
          {/* towel on bench */}
          <path d="M700,1440 q60,-30 140,-6 l10,40 l-160,6 z" fill="#5a5f66" opacity={0.8} />
        </svg>
        <LightCone x={540} y={0} w={1100} h={1700} color="rgba(255,214,160,0.9)" opacity={0.28} />
        <Glow x={540} y={20} r={160} color="rgba(255,226,180,0.9)" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 25.2-28.0 tightening the laces with steady resolve */
export const S3Laces: React.FC<{ t: number }> = ({ t }) => {
  const pull = beats.laceTighten;
  const tight = clamp((t - pull) / 0.35);
  const tug = Math.sin(Math.PI * clamp((t - pull) / 0.5));
  const zoom = 1.04 + prog(t, 25.2, 28) * 0.06;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0a0c0f' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, #3a3328 0%, #0b0c0e 70%)' }} />
        <svg width={W} height={H} style={{ position: 'absolute' }}>
          <rect x={0} y={1350} width={W} height={H} fill="#16181b" />
          {/* scuffed budget sneaker */}
          <g transform="translate(110,820)">
            <path d="M40,560 Q20,380 120,330 L420,250 Q520,230 560,300 Q660,430 820,470 Q900,500 880,600 L860,640 L60,650 Q30,620 40,560 Z" fill="#8c8780" />
            <path d="M40,600 L880,600 L860,650 L60,660 Z" fill="#d6d1c6" />
            <path d="M60,640 L860,632" stroke="#5b5752" strokeWidth={6} />
            {/* scuffs */}
            {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={120 + rnd(`sc${i}`) * 700} cy={420 + rnd(`sd${i}`) * 160} rx={20 + rnd(`se${i}`) * 30} ry={6} fill="#5d5a55" opacity={0.6} transform={`rotate(${rnd(`sf${i}`) * 40 - 20})`} />)}
            {/* tongue + eyelets + laces */}
            <path d="M330,280 Q380,140 470,150 Q520,170 520,260 Z" fill="#77736d" />
            {Array.from({ length: 5 }).map((_, i) => {
              const ex = 340 + i * 56, ey = 300 + i * 26;
              const gap = 70 - tight * 28;
              return (
                <g key={i}>
                  <circle cx={ex} cy={ey - gap / 2} r={7} fill="#2a2827" />
                  <circle cx={ex + 20} cy={ey + gap / 2} r={7} fill="#2a2827" />
                  <line x1={ex} y1={ey - gap / 2} x2={ex + 20 + 56} y2={ey + 26 + gap / 2} stroke="#e4e0d6" strokeWidth={7} />
                  <line x1={ex + 20} y1={ey + gap / 2} x2={ex + 56} y2={ey + 26 - gap / 2} stroke="#e4e0d6" strokeWidth={7} />
                </g>
              );
            })}
          </g>
          {/* hands pulling the laces upward */}
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${470 + d * 170},${820 - tug * 90}) rotate(${d * 18})`}>
              <path d={`M${-d * 10},40 L${d * 10},-600`} stroke="#33363c" strokeWidth={110} strokeLinecap="round" />
              <ellipse cx={0} cy={40} rx={62} ry={74} fill="#4a2b1e" />
              <ellipse cx={d * 20} cy={70} rx={30} ry={26} fill="#3b2218" />
              <path d={`M${d * 30},20 Q${d * 50},70 ${d * 20},92`} stroke="#ffc58a" strokeWidth={4} fill="none" opacity={0.5} />
              <line x1={0} y1={90} x2={-d * 140} y2={300 + tug * 40} stroke="#e4e0d6" strokeWidth={7} />
            </g>
          ))}
        </svg>
        <Glow x={540} y={320} r={420} color="rgba(255,210,150,0.6)" opacity={0.5} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Arena: React.FC<{ t: number; camX: number }> = ({ t, camX }) => (
  <>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#07080b 0%,#141824 40%,#2a2620 62%,#3b2a1a 100%)' }} />
    {/* crowd bokeh in the stands */}
    <Bokeh n={70} seed="crowd" colors={['#ffe0a8', '#ffffff', '#ffb35c', '#8fb8ff']} y0={300} y1={1050} rMin={6} rMax={22} opacity={0.55} t={t} drift={-camX * 0.0} />
    <svg width={W} height={H} style={{ position: 'absolute', filter: 'blur(5px)' }}>
      {Array.from({ length: 120 }).map((_, i) => (
        <ellipse key={i} cx={((rnd(`hx${i}`) * 1500 - camX * 0.4) % 1500 + 1500) % 1500 - 200} cy={700 + rnd(`hy${i}`) * 420} rx={18} ry={24} fill="#0d0e12" opacity={0.85} />
      ))}
    </svg>
    <svg width={W} height={H} style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8723e" /><stop offset="1" stopColor="#5c3818" />
        </linearGradient>
      </defs>
      <rect x={0} y={1140} width={W} height={H} fill="url(#wood)" />
      {Array.from({ length: 30 }).map((_, i) => {
        const x = ((i * 80 - camX * 1.2) % 2400 + 2400) % 2400 - 600;
        return <line key={i} x1={x} y1={1140} x2={540 + (x - 540) * 2.6} y2={H} stroke="#4e2f14" strokeWidth={2} opacity={0.5} />;
      })}
      <path d={`M${-200 - camX * 1.2},1500 Q${540 - camX * 1.2},1380 ${1300 - camX * 1.2},1500`} stroke="#f2ede4" strokeWidth={8} fill="none" opacity={0.75} />
      {/* floor reflection of lights */}
      <rect x={200} y={1140} width={680} height={600} fill="#ffe6b8" opacity={0.18} style={{ filter: 'blur(30px)' }} />
    </svg>
    <LightCone x={260} y={-40} w={700} h={1700} color="rgba(255,240,210,0.95)" opacity={0.28} tilt={14} />
    <LightCone x={820} y={-40} w={700} h={1700} color="rgba(255,240,210,0.95)" opacity={0.28} tilt={-14} />
    <Glow x={260} y={0} r={200} color="rgba(255,250,235,1)" />
    <Glow x={820} y={0} r={200} color="rgba(255,250,235,1)" />
  </>
);

/** 28.0-31.9 explodes past two defenders, stops on a dime, pull-up jumper */
export const S3Drive: React.FC<{ t: number }> = ({ t }) => {
  const stop = 30.25, rel = beats.release, swish = beats.swish;
  const camX = kf(t, [[28, 0], [stop, 380], [swish, 470]], easeOut);
  const pxW = kf(t, [[28, 980], [stop, 380], [swish, 380]], (k) => easeOut(k)); // world x
  const px = pxW - camX + 380 - 0; // screen
  const stride = Math.sin(t * 18);
  const drivePose = { ...POSES.drive, bh: -45 + stride * 30, fh: 60 - stride * 40, bs: -40 - stride * 20, fs: 40 + stride * 15 };
  let pose = drivePose, lift = 0;
  if (t >= stop) {
    const k1 = prog(t, stop, stop + 0.3);
    pose = mixPose(drivePose, POSES.shootLoad, k1);
    if (t >= stop + 0.3) pose = mixPose(POSES.shootLoad, POSES.shootRelease, prog(t, stop + 0.3, rel));
    lift = Math.sin(Math.PI * prog(t, stop + 0.32, rel + 0.55)) * 110;
  }
  const feet = 1560, s = 1.3;
  // hoop on the left
  const hoopX = 130 - (camX - 470) * 0.6, hoopY = 520;
  const handX = px + 70 * s, handY = feet - lift - 210 * s;
  let bx = handX, by = handY + (t < stop ? (Math.abs(Math.sin(t * 9)) * 170) : 0);
  if (t >= stop + 0.3 && t < rel) { bx = px + 20; by = feet - lift - 480 * s; }
  if (t >= rel) {
    const k = prog(t, rel, swish);
    const x0 = px + 20, y0 = feet - lift - 480 * s;
    bx = x0 + (hoopX - x0) * k;
    by = y0 + (hoopY - 30 - y0) * k - Math.sin(Math.PI * k) * 420;
    if (t > swish) { bx = hoopX; by = hoopY + (t - swish) * 900; }
  }
  const defs = [
    { wx: 760, ph: 0 },
    { wx: 540, ph: 1.4 },
  ];
  const sh = shake(t, stop, 8, 9);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `translate(${sh.x}px,${sh.y}px)` }}>
      <Arena t={t} camX={camX} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        {/* hoop: clean glass backboard, no markings besides the shooter square */}
        <rect x={hoopX - 160} y={300} width={260} height={180} fill="#dfe8f0" opacity={0.35} stroke="#f4f6f8" strokeWidth={6} />
        <rect x={hoopX - 80} y={380} width={100} height={80} fill="none" stroke="#f4f6f8" strokeWidth={5} opacity={0.8} />
        <ellipse cx={hoopX} cy={hoopY} rx={70} ry={16} fill="none" stroke="#e2541c" strokeWidth={8} />
        <path d={`M${hoopX - 66},${hoopY} L${hoopX - 40},${hoopY + 100} L${hoopX + 40},${hoopY + 100} L${hoopX + 66},${hoopY}`} fill="none" stroke="#f3f3f3" strokeWidth={3} opacity={0.8}
          transform={t > swish && t < swish + 0.4 ? `translate(0,${Math.sin((t - swish) * 20) * 6})` : undefined} />
        {defs.map((d, i) => {
          const dx = d.wx - camX + 380;
          const beaten = pxW < d.wx;
          const turn = beaten ? prog(pxW, d.wx, d.wx - 160) : 0;
          const dpose = { ...POSES.drive, lean: 14 + turn * 10, bs: 60, be: 80, fs: 70 - turn * 30, fe: 100, bh: -30, fh: 30, hipY: 40 };
          return (
            <g key={i} opacity={0.95}>
              <ellipse cx={dx} cy={feet + 8} rx={120} ry={16} fill="#000" opacity={0.35} />
              <Player x={dx} y={feet + 10} pose={dpose} outfit="defender" scale={s * 1.04} flip={!beaten || turn < 0.5} rim="#fff4dc" rimDx={0} rimDy={-5} shade={0.75} />
            </g>
          );
        })}
        <ellipse cx={px} cy={feet + 8} rx={130} ry={16} fill="#000" opacity={0.4} />
        <Player x={px} y={feet - lift} pose={pose} outfit="training" scale={s} flip rim="#fff4dc" rimDx={0} rimDy={-6} shade={0.85} />
        <Ball x={bx} y={by} r={30} rot={t * 500} shade={1.05} />
      </svg>
    </AbsoluteFill>
  );
};

/** 31.9-34.2 scouts in the front row take notice */
export const S3Scouts: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 31.9, 34.2);
  const look = easeOut(prog(t, 32.1, 32.8));
  const lean = easeOut(prog(t, 32.7, 33.6));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `scale(${1.02 + k * 0.05})` }}>
      <Arena t={t} camX={200} />
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)' }} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        {/* courtside table */}
        <rect x={-20} y={1250} width={W + 40} height={140} fill="#16181d" />
        <rect x={-20} y={1250} width={W + 40} height={8} fill="#c9a24a" opacity={0.7} />
        {[{ x: 230, d: 0 }, { x: 540, d: 1 }, { x: 850, d: 2 }].map(({ x, d }) => {
          const pose = { ...POSES.scoutSit, head: d === 1 ? -look * 14 : -look * 8, lean: 6 + (d === 0 ? lean * 14 : 0), fs: d === 2 ? 60 : 40, fe: d === 2 ? 150 : 95 };
          return (
            <g key={d}>
              <Player x={x} y={1330} pose={pose} outfit="coach" scale={1.25} flip={d === 2} rim="#ffe9c2" rimDx={0} rimDy={-5} shade={0.5} />
              {/* clipboard — blank paper, clean lines only */}
              <g transform={`translate(${x + (d === 2 ? -60 : 40)},${1110}) rotate(${d === 2 ? 10 : -12})`}>
                <rect x={-36} y={-48} width={72} height={96} rx={4} fill="#3b2c1f" />
                <rect x={-30} y={-40} width={60} height={84} fill="#ece8de" />
                {Array.from({ length: 5 }).map((_, j) => <line key={j} x1={-22} y1={-26 + j * 14} x2={22 - (j % 2) * 10} y2={-26 + j * 14} stroke="#9a968c" strokeWidth={3} />)}
              </g>
            </g>
          );
        })}
        {/* pen tick on the clipboard */}
        {t > 33.4 && <path d="M590,1092 l8,10 l16,-20" stroke="#1f3a7a" strokeWidth={4} fill="none" opacity={prog(t, 33.4, 33.7)} />}
      </svg>
    </AbsoluteFill>
  );
};

/** 34.2-36.0 hero shot under the spotlights */
export const S3Hero: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 34.2, 36);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', transform: `scale(${1.12 - k * 0.08})`, transformOrigin: '50% 70%' }}>
      <Arena t={t} camX={300} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <ellipse cx={540} cy={1610} rx={160} ry={18} fill="#000" opacity={0.45} />
        <Player x={540} y={1600} pose={{ ...POSES.stand, head: -10, fs: 20, fe: 40 }} outfit="training" scale={1.9} rim="#fff6e0" rimDx={0} rimDy={-8} rimBlur={4} shade={0.6} />
      </svg>
      <LightCone x={540} y={-60} w={900} h={1900} color="rgba(255,236,200,1)" opacity={0.35} />
    </AbsoluteFill>
  );
};
