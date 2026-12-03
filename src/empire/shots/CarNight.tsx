import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, flash, ramp} from '../../components/fx';
import {Palm, ProfileHead80} from '../parts';
import {E} from '../scenes';

const W = 1080;
const H = 1920;
const RACK = 95;

/** Headlight sweep: 0..1 progress of a light band crossing the frame left → right. */
const sweepAt = (f: number, start: number, dur = 34) => {
  const t = (f - start) / dur;
  return t < 0 || t > 1 ? null : t;
};

export const CarNight: React.FC = () => {
  const f = useCurrentFrame();
  // sodium lamp flicker: steady with stutters
  const stutter = (f > 58 && f < 70) || (f > 132 && f < 150) ? (random(`fl${f}`) > 0.45 ? 0.35 : 1) : 1;
  const sodium = (0.85 + 0.15 * Math.sin(f / 7)) * stutter;
  const s1 = sweepAt(f, 36);
  const s2 = sweepAt(f, 128, 40);
  const sweep = s1 ?? s2;
  const sweepX = sweep === null ? -9999 : -500 + sweep * 2100;
  const onFace = sweep === null ? 0 : Math.max(0, 1 - Math.abs(sweepX - 450) / 380);
  // slide rack: back fast, hold, snap forward
  const back = f < RACK ? 0 : f < RACK + 6 ? (f - RACK) / 6 : f < RACK + 12 ? 1 : f < RACK + 15 ? 1 - (f - RACK - 12) / 3 : 0;
  const slideX = -back * 46;
  const kick = f >= RACK + 12 && f < RACK + 20 ? Math.sin(((f - RACK - 12) / 8) * Math.PI) * 4 : 0;
  const steelGlint = flash(f, RACK + 14, 2, 12);
  const push = ramp(f, [0, 235], [1.04, 1.16]) + ramp(f, [180, 235], [0, 0.06]);
  const rimStrength = 0.35 + sodium * 0.45 + onFace * 0.4;

  // smoke wisps drifting through the cabin
  const smoke = [...Array(7)].map((_, i) => {
    const x0 = 200 + random(`sx${i}`) * 700;
    const y0 = 1300 - ((f * (0.8 + random(`sv${i}`) * 0.6) + random(`so${i}`) * 900) % 1100);
    const w = 160 + random(`sw${i}`) * 220;
    const d = `M${x0} ${y0} c${w * 0.3} ${-60 + Math.sin(f / 30 + i) * 30} ${w * 0.6} ${40 + Math.cos(f / 25 + i) * 30} ${w} ${-20} s${w * 0.4} ${-70} ${w * 0.7} ${-30}`;
    return <path key={i} d={d} stroke="#d9b48a" strokeWidth={60 + random(`st${i}`) * 70} strokeLinecap="round" fill="none" opacity={0.07 + 0.05 * sodium + onFace * 0.1} />;
  });

  return (
    <AbsoluteFill style={{background: E.night}}>
      <CameraRig scale={push} originX={470} originY={760}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <radialGradient id="cn-sodium" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffd2a0" />
              <stop offset="0.15" stopColor={E.sodium} stopOpacity="0.85" />
              <stop offset="1" stopColor={E.sodium} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cn-sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff4dd" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff4dd" stopOpacity="0.5" />
              <stop offset="1" stopColor="#fff4dd" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cn-jacket" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#2a1c14" />
              <stop offset="1" stopColor="#0a0604" />
            </linearGradient>
            <clipPath id="cn-window">
              <path d="M-20 180 L780 120 L860 1020 L-20 1060 Z" />
            </clipPath>
          </defs>

          {/* cabin darkness */}
          <rect width={W} height={H} fill="#07060a" />
          {/* the street outside the driver's window */}
          <g clipPath="url(#cn-window)">
            <rect x={-20} y={100} width={900} height={1000} fill="#100c12" />
            <circle cx={640} cy={230} r={420} fill="url(#cn-sodium)" opacity={sodium} />
            <g style={{filter: 'blur(3px)'}}>
              <g transform="translate(180 1020)">
                <Palm height={760} bend={60} sway={Math.sin(f / 50) * 6} seed="cn" color="#0c0806" />
              </g>
              {[...Array(7)].map((_, i) => (
                <rect key={i} x={-20 + i * 130} y={860 - random(`bh${i}`) * 120} width={120} height={300} fill="#120c0c" />
              ))}
              {[...Array(9)].map((_, i) => (
                <rect key={`w${i}`} x={random(`wx${i}`) * 820} y={800 + random(`wy${i}`) * 100} width={14} height={18} fill="#e6a050" opacity={0.5} />
              ))}
            </g>
            {/* the lamp head */}
            <ellipse cx={640} cy={230} rx={34} ry={12} fill="#fff0d0" opacity={0.5 + sodium * 0.5} />
            {/* raindrop-free dusty glass streaks */}
            <path d="M40 300 L760 220" stroke="#ffcf9a" strokeOpacity={0.06} strokeWidth={30} />
          </g>
          {/* door frame / pillars */}
          <path d="M-20 180 L780 120 L800 140 L-20 200 Z" fill="#050407" />
          <path d="M780 120 L900 120 L1100 1200 L1100 1920 L860 1920 L860 1020 Z" fill="#0b0909" />
          <path d="M780 120 L860 1020" stroke={E.sodium} strokeOpacity={0.25 * sodium} strokeWidth={3} />
          {/* steering wheel + dash at the right */}
          <ellipse cx={1050} cy={1180} rx={160} ry={330} fill="none" stroke="#120d0b" strokeWidth={46} />
          <ellipse cx={1050} cy={1180} rx={160} ry={330} fill="none" stroke={E.sodium} strokeOpacity={0.15 * sodium} strokeWidth={3} transform="translate(-20 0)" />
          <path d="M860 1300 L1100 1260 L1100 1920 L860 1920 Z" fill="#0d0a0a" />

          {/* ---------- the man ---------- */}
          {/* jacket / torso */}
          <path d="M120 1120 C170 1070 260 1050 330 1060 L520 1080 C600 1110 650 1200 660 1320 L680 1700 L60 1720 C40 1500 60 1250 120 1120 Z" fill="url(#cn-jacket)" />
          <path d="M120 1120 C170 1070 260 1050 330 1060" stroke={E.sodium} strokeOpacity={rimStrength * 0.8} strokeWidth={5} fill="none" />
          {/* collar of the shirt */}
          <path d="M330 1060 L420 1050 L470 1130 L400 1150 Z" fill="#cdb894" opacity={0.65 + onFace * 0.3} />
          <g transform="translate(150 430) scale(1.0)">
            <ProfileHead80 id="cn" rim={onFace > 0.1 ? '#fff4dd' : E.sodium} rimStrength={rimStrength} skinLight={onFace > 0.3 ? '#b07a52' : E.skin} eyeGlint={0.4 + onFace * 0.6} />
          </g>

          {/* arm down to the lap */}
          <path d="M470 1160 C520 1260 540 1380 560 1470" stroke="#140d09" strokeWidth={110} strokeLinecap="round" fill="none" />
          <path d="M530 1170 C580 1270 600 1380 616 1450" stroke={E.sodium} strokeOpacity={rimStrength * 0.5} strokeWidth={4} fill="none" />
          {/* lap */}
          <path d="M60 1640 C300 1600 600 1600 860 1660 L860 1920 L60 1920 Z" fill="#0c0807" />

          {/* matte black handgun on his lap, muzzle toward the door */}
          <g transform={`translate(${420 + kick} 1480)`}>
            {/* far hand on the grip */}
            <path d="M40 60 C30 40 60 30 90 40 L110 120 L60 130 Z" fill={E.skinDark} />
            {/* frame + grip */}
            <path d="M40 58 L250 58 L250 76 L150 78 Q140 116 110 116 L96 116 L102 80 L60 80 Z" fill="#0d0d10" />
            <path d="M44 56 L104 70 L120 82 L92 186 Q88 194 78 194 L28 194 Q18 194 20 184 L44 92 Z" fill="#0d0d10" />
            <path d="M110 80 Q130 80 132 96 Q130 108 116 108" fill="none" stroke="#000" strokeWidth={6} />
            {/* slide */}
            <g transform={`translate(${slideX} 0)`}>
              <path d="M14 16 L290 16 Q298 16 298 24 L298 58 L40 58 L14 54 Z" fill="#121216" />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <line key={i} x1={30 + i * 8} y1={22} x2={30 + i * 8} y2={50} stroke="#000" strokeWidth={3} opacity={0.7} />
              ))}
              <path d="M16 16 L290 16" stroke={onFace > 0.1 ? '#fff4dd' : E.sodium} strokeWidth={3} strokeOpacity={0.25 + sodium * 0.25 + onFace * 0.5 + steelGlint * 0.6} />
              {/* near hand pulling the slide */}
              <path d="M-10 4 C10 -12 60 -10 76 6 C84 24 76 56 56 62 L4 60 C-12 50 -18 20 -10 4 Z" fill={E.skin} />
              <path d="M-10 4 C10 -12 60 -10 76 6" stroke={onFace > 0.2 ? '#e2a873' : E.sodium} strokeOpacity={0.5 + onFace * 0.4} strokeWidth={3} fill="none" />
              <path d="M18 2 L20 24 M38 0 L40 22 M56 4 L56 24" stroke={E.skinDark} strokeWidth={2.5} />
            </g>
            {/* ejection port opening while racked */}
            {back > 0.2 && <rect x={170} y={24} width={40 * back} height={22} fill="#000" />}
            {back > 0.6 && <rect x={176} y={28} width={16} height={12} rx={3} fill="#c9a24a" opacity={0.9} />}
            <Glint x={260} y={18} size={50} intensity={steelGlint} />
          </g>

          <g style={{filter: 'blur(16px)'}}>{smoke}</g>
        </svg>
      </CameraRig>
      {/* passing headlights sweep the whole cabin */}
      {sweep !== null && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
          <polygon points={`${sweepX - 260},0 ${sweepX + 60},0 ${sweepX + 360},${H} ${sweepX + 40},${H}`} fill="url(#cn-sweep2)" style={{filter: 'blur(30px)'}} />
          <defs>
            <linearGradient id="cn-sweep2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff4dd" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff4dd" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fff4dd" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      )}
      {/* sodium cast over everything */}
      <AbsoluteFill style={{background: E.sodium, mixBlendMode: 'soft-light', opacity: 0.25 * sodium}} />
    </AbsoluteFill>
  );
};
