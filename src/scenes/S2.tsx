import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Player, Ball, POSES, mixPose } from '../Player';
import { Rain, Bokeh, Glow, Breath, W, H } from '../fx';
import { beats, kf, prog, easeOut, easeInOut, shake, dribbleHeight, rnd, clamp } from '../lib';

const DawnSky: React.FC<{ sun: number }> = ({ sun }) => (
  <svg width={W} height={H} style={{ position: 'absolute' }}>
    <defs>
      <linearGradient id={`dawn${Math.round(sun * 10)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141d2a" />
        <stop offset="0.45" stopColor={sun > 0.5 ? '#4b5266' : '#2c3a4e'} />
        <stop offset="0.62" stopColor={sun > 0.5 ? '#d08a52' : '#6b5a5a'} />
        <stop offset="0.66" stopColor="#1a2028" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#dawn${Math.round(sun * 10)})`} />
  </svg>
);

/** 10.0-12.4 dragging a heavy tyre along wet pavement */
export const S2Tire: React.FC<{ t: number }> = ({ t }) => {
  const cyc = (t - 10) / 0.62;
  const k = (Math.sin(cyc * Math.PI * 2) + 1) / 2;
  const pose = mixPose(POSES.pull, POSES.pull2, k);
  const scroll = (t - 10) * 260;
  const px = 640, feet = 1500, s = 1.45;
  const hipX = px + 0, hipY = feet - (190 - 14) * s;
  const tireX = 170 + Math.sin(cyc * Math.PI * 2) * 8, tireY = feet - 40;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#10161e' }}>
      <DawnSky sun={0.2} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <g style={{ filter: 'blur(4px)' }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const x = ((i * 220 - scroll * 0.35) % 2200 + 2200) % 2200 - 200;
            const bh = 300 + rnd(`tb${i}`) * 300;
            return <rect key={i} x={x} y={1150 - bh} width={200} height={bh} fill="#0e141b" />;
          })}
        </g>
        <rect x={0} y={1150} width={W} height={H} fill="#1a2028" />
        {Array.from({ length: 8 }).map((_, i) => {
          const x = ((i * 180 - scroll) % 1440 + 1440) % 1440 - 180;
          return <rect key={i} x={x} y={1000} width={10} height={300} fill="#2a2826" />;
        })}
        <rect x={0} y={1000} width={W} height={8} fill="#2f2b28" />
        {Array.from({ length: 7 }).map((_, i) => {
          const x = ((i * 260 - scroll * 1.6) % 1820 + 1820) % 1820 - 260;
          return <ellipse key={i} cx={x} cy={1560 + (i % 3) * 110} rx={140} ry={20} fill="#3a4a5c" opacity={0.5} />;
        })}
        {/* rope */}
        <path d={`M${hipX},${hipY} Q${(hipX + tireX) / 2},${(hipY + tireY) / 2 + 60} ${tireX + 60},${tireY - 20}`} stroke="#8a7a5c" strokeWidth={6} fill="none" />
        {/* tyre */}
        <g transform={`translate(${tireX},${tireY})`}>
          <ellipse cx={0} cy={0} rx={130} ry={44} fill="#0b0b0c" />
          <ellipse cx={0} cy={-10} rx={130} ry={44} fill="#17181a" stroke="#2c2d30" strokeWidth={4} />
          <ellipse cx={0} cy={-12} rx={60} ry={18} fill="#0a0b0c" />
        </g>
        {/* spray behind the tyre */}
        {Array.from({ length: 24 }).map((_, i) => {
          const a = ((t * 3 + rnd(`ts${i}`)) % 1);
          return <circle key={i} cx={tireX - 120 - a * 160 + rnd(`tx${i}`) * 30} cy={tireY - a * 80 + a * a * 120} r={3 + rnd(`tr${i}`) * 4} fill="#c9d8e4" opacity={0.6 * (1 - a)} />;
        })}
        <ellipse cx={px} cy={feet + 4} rx={150} ry={18} fill="#000" opacity={0.45} />
        <Player x={px} y={feet} pose={pose} outfit="hoodie" hood scale={s} rim="#9fc0dc" rimDx={4} rimDy={-3} shade={0.55} />
      </svg>
      <Rain t={t} density={120} seed="tr" opacity={0.35} angle={14} />
    </AbsoluteFill>
  );
};

/** 12.4-14.8 jump shot in pouring rain, water splashing off the rim */
export const S2Shot: React.FC<{ t: number }> = ({ t }) => {
  const rel = 13.3, hit = beats.rimSplash[0];
  const pose = t < 12.9 ? POSES.shootLoad : mixPose(POSES.shootLoad, POSES.shootRelease, prog(t, 12.9, rel));
  const lift = Math.sin(Math.PI * prog(t, 12.95, 13.9)) * 90;
  const px = 470, feet = 1820, s = 1.6;
  const k = prog(t, rel, hit);
  const bx = t < rel ? px + 60 : 470 + 60 + (700 - 530) * k;
  const by = t < rel ? feet - lift - 470 * s + 30 : (1 - k) * (feet - lift - 520 * s) + k * 520 - Math.sin(Math.PI * k) * 380;
  const after = t - hit;
  const bx2 = after > 0 ? 700 + after * 240 : bx, by2 = after > 0 ? 520 - after * 300 + after * after * 1800 : by;
  const sh = shake(t, hit, 6, 8);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0e141b', transform: `translate(${sh.x}px,${sh.y}px)` }}>
      <DawnSky sun={0.25} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <rect x={580} y={140} width={420} height={300} fill="#c2c6ca" opacity={0.75} stroke="#202226" strokeWidth={12} />
        <rect x={690} y={300} width={180} height={130} fill="none" stroke="#33363a" strokeWidth={8} opacity={0.7} />
        <rect x={770} y={440} width={22} height={1400} fill="#25272b" />
        <ellipse cx={720} cy={530} rx={130} ry={30} fill="none" stroke="#a24b22" strokeWidth={12} />
        <g stroke="#c0c5ca" strokeWidth={3} opacity={0.55}>
          {[600, 640, 690, 740, 790, 836].map((x, i) => <line key={x} x1={x} y1={540} x2={x + (i < 3 ? 14 : -14)} y2={i === 2 ? 600 : 660} />)}
        </g>
        <Player x={px} y={feet - lift} pose={pose} outfit="hoodie" hood scale={s} rim="#a9c8e0" rimDx={-4} rimDy={-4} shade={0.5} />
        <Ball x={after > 0 ? bx2 : bx} y={after > 0 ? by2 : by} r={34} rot={t * -400} shade={0.8} />
        {after > 0 && after < 0.8 && Array.from({ length: 36 }).map((_, i) => {
          const a = rnd(`ra${i}`) * Math.PI * 2;
          const v = 300 + rnd(`rv${i}`) * 700;
          return <circle key={i} cx={710 + Math.cos(a) * v * after} cy={530 + Math.sin(a) * v * after * 0.6 + 900 * after * after} r={3 + rnd(`rr${i}`) * 5} fill="#dbe7ef" opacity={0.85 * (1 - after / 0.8)} />;
        })}
      </svg>
      <Rain t={t} density={260} seed="sr2" opacity={0.5} speed={3200} len={110} angle={6} />
    </AbsoluteFill>
  );
};

/** 14.8-17.2 rapid crossover footwork drills (low, tight) */
export const S2Cross: React.FC<{ t: number }> = ({ t }) => {
  const hits = beats.montageDribbles;
  const idx = hits.filter((h) => h <= t).length;
  const h = dribbleHeight(t, hits);
  const side = idx % 2 === 0 ? -1 : 1;
  const prev = -side;
  const kk = 1 - h; // 0 at hand, 1 at floor
  // ball travels from one hand, hits floor in middle, rises into other hand
  const lastHit = hits[idx - 1] ?? hits[0];
  const phase = clamp((t - lastHit) / 0.3);
  const bx = 540 + (phase < 0.5 ? 0 : 0) + side * 230 * Math.sin(Math.PI * 0.5 * phase) * 1;
  const by = 1720 - h * 520;
  const s = 3.1, feet = 1880;
  const pose = { ...POSES.dribble, lean: 10, bs: -30 + side * 18, fs: 30 + side * 18, bh: -26 + Math.sin(t * 20) * 8, fh: 26 - Math.sin(t * 20) * 8, hipY: 34 };
  const sh = shake(t, lastHit, 5, 12);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#11161d', transform: `translate(${sh.x}px,${sh.y}px)` }}>
      <DawnSky sun={0.35} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <rect x={0} y={1100} width={W} height={H} fill="#1b2129" />
        <Bokeh n={1} seed="z" colors={['#000']} y0={0} y1={1} />
        <g transform="translate(540,0)">
          <Player x={-40} y={feet} pose={pose} outfit="hoodie" hood scale={s} rim="#c7a27a" rimDx={6} rimDy={-3} shade={0.55} />
        </g>
        <g style={{ filter: `blur(${2 + Math.abs(Math.cos(Math.PI * phase)) * 4}px)` }}>
          <Ball x={bx} y={by} r={70} rot={t * 700} shade={0.85} />
        </g>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (t * 2 + rnd(`cs${i}`)) % 1;
          return <circle key={i} cx={540 + (rnd(`cx${i}`) - 0.5) * 500} cy={1800 - a * 120} r={4} fill="#cddbe6" opacity={0.6 * (1 - a)} />;
        })}
      </svg>
      <Rain t={t} density={90} seed="cr3" opacity={0.3} />
    </AbsoluteFill>
  );
};

/** 17.2-19.4 sweat glistening — tight profile close-up with first warm light */
export const S2Face: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 17.2, 19.4);
  const zoom = 1 + k * 0.08;
  const breathe = Math.sin(t * 5) * 6;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#141a22' }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,#1b2433 0%,#3f4253 40%,#b2774a 62%,#2a2730 100%)', filter: 'blur(4px)' }} />
      <Glow x={980} y={1080} r={520} color="rgba(255,170,90,0.9)" opacity={0.6 + k * 0.3} />
      <svg width={W} height={H} style={{ position: 'absolute', transform: `scale(${zoom})`, transformOrigin: '50% 50%' }}>
        <defs>
          <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1c110c" /><stop offset="0.7" stopColor="#3d2519" /><stop offset="1" stopColor="#7a4a2e" />
          </linearGradient>
        </defs>
        <g transform={`translate(0,${breathe})`}>
          {/* hood */}
          <path d="M150,520 Q170,260 470,240 Q700,240 760,420 L700,470 Q560,330 380,400 Q260,470 250,900 L260,1500 L60,1500 Q80,800 150,520 Z" fill="#2f3237" />
          {/* head profile facing right */}
          <path d="M300,560 Q330,380 520,370 Q700,372 742,520 Q752,600 748,640 L800,760 Q808,780 786,790 L756,796 Q764,830 756,850 Q770,870 756,890 Q740,900 742,930 Q736,990 680,1000 Q620,1004 590,1040 L580,1180 L330,1180 Q300,1000 300,860 Z" fill="url(#skin)" />
          {/* hair */}
          <path d="M300,600 Q310,380 520,366 Q690,368 735,500 Q640,430 470,460 Q360,490 330,640 Z" fill="#0d0907" />
          {/* ear */}
          <ellipse cx={440} cy={720} rx={40} ry={62} fill="#2a1912" />
          {/* eye + brow (determined) */}
          <path d="M660,640 Q700,628 730,640" stroke="#0d0907" strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M680,690 Q705,682 726,690" stroke="#0a0605" strokeWidth={7} fill="none" />
          <circle cx={712} cy={690} r={4} fill="#f2d2a8" opacity={0.9} />
          {/* rim light edge */}
          <path d="M520,370 Q700,372 742,520 Q752,600 748,640 L800,760 Q808,780 786,790 L756,796 Q764,830 756,850 Q770,870 756,890 Q740,900 742,930 Q736,990 680,1000" stroke="#ffbf7a" strokeWidth={7} fill="none" opacity={0.85} style={{ filter: 'blur(2px)' }} />
          {/* hoodie body */}
          <path d="M240,1100 Q420,1040 640,1080 Q860,1130 940,1400 L980,1920 L100,1920 Q120,1300 240,1100 Z" fill="#33363c" />
          <path d="M640,1080 Q860,1130 940,1400" stroke="#d99a5c" strokeWidth={5} fill="none" opacity={0.6} style={{ filter: 'blur(2px)' }} />
          {/* sweat drops */}
          {Array.from({ length: 14 }).map((_, i) => {
            const sx = 560 + rnd(`fx${i}`) * 190, sy0 = 470 + rnd(`fy${i}`) * 420;
            const slide = (rnd(`fs${i}`) > 0.6 ? ((t * 40 + rnd(`fo${i}`) * 80) % 120) : 0);
            const tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
            return (
              <g key={i}>
                <ellipse cx={sx} cy={sy0 + slide} rx={5} ry={8} fill="#ffe2bd" opacity={0.35 + tw * 0.5} />
                <circle cx={sx + 1} cy={sy0 + slide - 3} r={2} fill="#fff" opacity={tw} />
              </g>
            );
          })}
        </g>
      </svg>
      <Breath t={t} at={17.7} x={830} y={860} />
      <Breath t={t} at={18.6} x={830} y={860} />
      <Rain t={t} density={50} seed="fr" opacity={0.18} />
    </AbsoluteFill>
  );
};

/** 19.4-22.0 first rays of sunrise breaking through storm clouds */
export const S2Sunrise: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, 19.4, 22);
  const part = easeInOut(k);
  const zoom = 1.06 - k * 0.06;
  const px = 540, feet = 1450, s = 1.25;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#1a1d25', transform: `scale(${zoom})` }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg,#1d2534 0%,#4e4a58 35%,#e09a55 ${58 + (1 - part) * 4}%,#2a2522 66%,#141416 100%)` }} />
      <Glow x={560} y={1060} r={420 + part * 200} color="rgba(255,196,110,1)" opacity={0.55 + part * 0.4} />
      {/* god rays */}
      <div style={{ position: 'absolute', left: 560 - 900, top: 1060 - 900, width: 1800, height: 1800, opacity: 0.2 + part * 0.25, mixBlendMode: 'screen', filter: 'blur(18px)',
        background: 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,200,120,0.55) 0deg 4deg, rgba(0,0,0,0) 4deg 13deg)', transform: `rotate(${t * 2}deg)`,
        maskImage: 'radial-gradient(circle, black 10%, transparent 60%)', WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 60%)' }} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        {/* storm clouds parting */}
        <g style={{ filter: 'blur(22px)' }}>
          {Array.from({ length: 16 }).map((_, i) => {
            const left = i % 2 === 0;
            const y = 180 + rnd(`cy${i}`) * 820;
            const shift = (left ? -1 : 1) * part * (140 + rnd(`cs${i}`) * 220);
            const cx = (left ? 120 + rnd(`cl${i}`) * 300 : 660 + rnd(`cr${i}`) * 300) + shift;
            return <ellipse key={i} cx={cx} cy={y} rx={380 + rnd(`cw${i}`) * 260} ry={70 + rnd(`ch${i}`) * 70} fill={y < 600 ? '#20242f' : '#383640'} opacity={0.85} />;
          })}
        </g>
        <rect x={0} y={1180} width={W} height={H} fill="#16171a" />
        <rect x={420} y={1180} width={260} height={700} fill="#e7a35c" opacity={0.4} style={{ filter: 'blur(24px)' }} />
        {[[260, 1500, 220, 36], [760, 1620, 260, 44]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#d79458" opacity={0.35} />)}
        {/* fence silhouette */}
        <rect x={0} y={1060} width={W} height={6} fill="#0f0f10" />
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={i * 180 + 20} y={1060} width={8} height={130} fill="#0f0f10" />)}
        <ellipse cx={px} cy={feet + 5} rx={130} ry={14} fill="#000" opacity={0.5} />
        <g opacity={0.25} transform={`translate(0,${2 * feet}) scale(1,-1)`} style={{ filter: 'blur(4px)' }}>
          <Player x={px} y={feet} pose={{ ...POSES.stand, fs: 30, fe: 90 }} outfit="hoodie" scale={s} rim="#ffc27e" />
        </g>
        <Player x={px} y={feet} pose={{ ...POSES.stand, fs: 30, fe: 90, head: -6 }} outfit="hoodie" scale={s} rim="#ffc27e" rimDx={0} rimDy={-6} rimBlur={4} shade={0.35} />
        <Ball x={px + 70 * s} y={feet - 230 * s} r={30} shade={0.6} />
      </svg>
      <Rain t={t} density={Math.round(80 * (1 - part))} seed="sr5" opacity={0.25} />
    </AbsoluteFill>
  );
};
