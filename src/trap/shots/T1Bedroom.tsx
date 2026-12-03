import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {Expression, FaceLight, HoodedFace} from '../../components/Face';
import {TimelineHeader} from '../../components/TimelineHeader';
import {Pistol} from '../../components/Weapons';
import {easeInOut, easeOut, gentle, tween, wobble} from '../../lib/anim';
import {TRAP} from '../scenes';

const S = TRAP.bedroom;
const B = S.beats;

const RED_LIGHT: FaceLight = {
  skin: ['#c07a72', '#77393a', '#2a1112', '#0a0405'],
  rim: '#ff3048',
  hoodRim: '#ff4a5e',
  shoulderRim: '#ff4a5e',
};

export const T1Bedroom: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const led = 0.78 + 0.22 * Math.sin(t * 1.7);
  const phone = interpolate(frame, [B.phone[0], B.phone[0] + 3, B.phone[1] - 10, B.phone[1]], [0, 1, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const buzz = frame > B.phone[0] && frame < B.phone[0] + 22 ? Math.sin(frame * 3.1) * 3 : 0;
  const twitch = interpolate(frame, [B.twitch[0], B.twitch[0] + 8, B.twitch[0] + 16, B.twitch[1]], [0, 1, 0.3, 0.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeInOut,
  });
  const toGun = tween(frame, B.eyesToGun as unknown as number[], [0, 1], easeInOut);
  const blink = interpolate(frame, [B.blink[0], B.blink[0] + 4, B.blink[1]], [1, 0.08, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e: Expression = {
    browIn: 16 + toGun * 6,
    browOut: -6,
    eye: (24 - toGun * 4) * blink,
    irisY: 2 + toGun * 10,
    gazeX: toGun * 14,
    mouthOpen: 0.04,
    cornerDown: 6 + toGun * 4,
    tremble: 0.15 + toGun * 0.3,
    tear: 0,
  };

  const push = tween(frame, [0, S.duration], [1, 1.24], gentle);
  const originX = 560 + toGun * 120;
  const originY = 860 + toGun * 200;
  const breathe = Math.sin(t * 1.9) * 3;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <CameraRig scale={push} x={wobble(t, 1) * 5} y={wobble(t * 0.8, 4) * 4} originX={originX} originY={originY} filter="saturate(0.85)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
          <defs>
            <filter id="t1-b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
            <filter id="t1-b10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
            <filter id="t1-b4"><feGaussianBlur stdDeviation="4" /></filter>
            <linearGradient id="t1-wall" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#1c0709" />
              <stop offset="0.5" stopColor="#0b0405" />
              <stop offset="1" stopColor="#050203" />
            </linearGradient>
            <radialGradient id="t1-phone" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#d9e6ff" stopOpacity="0.9" />
              <stop offset="0.3" stopColor="#9fb8e8" stopOpacity="0.35" />
              <stop offset="1" stopColor="#9fb8e8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="t1-stand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1d0c0e" />
              <stop offset="1" stopColor="#050203" />
            </linearGradient>
          </defs>

          {/* wall */}
          <rect x={-200} y={-200} width={1480} height={2400} fill="url(#t1-wall)" />
          {/* LED strip glow behind the closed blinds */}
          <rect x={30} y={240} width={420} height={680} fill="#ff1a33" opacity={0.35 * led} filter="url(#t1-b30)" />
          <rect x={50} y={260} width={380} height={640} fill="#0a0304" />
          {Array.from({length: 21}).map((_, i) => (
            <g key={i}>
              <rect x={50} y={262 + i * 30.5} width={380} height={4} fill="#ff2a40" opacity={0.85 * led} />
              <rect x={50} y={262 + i * 30.5} width={380} height={4} fill="#ff2a40" opacity={0.6 * led} filter="url(#t1-b4)" />
              <rect x={50} y={267 + i * 30.5} width={380} height={24} fill="#140708" />
            </g>
          ))}
          <rect x={40} y={250} width={400} height={660} fill="none" stroke="#050203" strokeWidth={16} />
          {/* poster frame on the wall, catching a red edge */}
          <rect x={720} y={300} width={260} height={360} fill="#090304" stroke="#2a0d10" strokeWidth={6} />

          {/* red stripes thrown across the room by the blinds */}
          <g filter="url(#t1-b10)" style={{mixBlendMode: 'screen'}}>
            {Array.from({length: 10}).map((_, i) => (
              <polygon
                key={i}
                points={`${440},${300 + i * 62} ${1180},${420 + i * 92} ${1180},${448 + i * 92} ${440},${314 + i * 62}`}
                fill="#ff2038"
                opacity={0.12 * led}
              />
            ))}
          </g>

          {/* bed edge he sits on */}
          <path d="M -100 1600 L 820 1560 L 830 1700 L -100 1760 Z" fill="#170a0c" />
          <path d="M -100 1600 L 820 1560" stroke="#ff3a50" strokeWidth={4} opacity={0.35 * led} />
          <path d="M 40 1640 Q 200 1600 360 1660 M 500 1600 Q 600 1640 700 1600" stroke="#0a0405" strokeWidth={6} fill="none" />
          <rect x={-100} y={1700} width={940} height={260} fill="#080304" />

          {/* lap + knees */}
          <path d="M 260 1480 Q 560 1450 860 1500 L 900 1700 Q 560 1760 220 1700 Z" fill="#0c0d11" />
          <ellipse cx={400} cy={1790} rx={150} ry={110} fill="#0d0f14" />
          <ellipse cx={720} cy={1790} rx={150} ry={110} fill="#0d0f14" />
          <path d="M 260 1740 Q 400 1680 540 1740" stroke="#ff3a50" strokeWidth={3} fill="none" opacity={0.3 * led} />

          {/* left arm resting on the thigh */}
          <path d="M 200 1150 Q 150 1420 330 1640" stroke="#0e1015" strokeWidth={130} fill="none" strokeLinecap="round" />
          <path d="M 140 1180 Q 100 1420 270 1650" stroke="#ff3a50" strokeWidth={3} fill="none" opacity={0.45 * led} />
          <path d="M 300 1620 Q 360 1600 420 1640 Q 430 1690 380 1700 Q 320 1700 300 1660 Z" fill="#4a2223" />

          {/* the young man */}
          <g transform={`translate(560 ${760 + breathe}) scale(0.82)`}>
            <HoodedFace frame={frame} e={e} orbit={-0.35 + toGun * 0.25} light={RED_LIGHT} wet={0} />
          </g>

          {/* nightstand */}
          <path d="M 720 1380 L 1120 1360 L 1120 1440 L 730 1450 Z" fill="#2a1114" />
          <path d="M 720 1380 L 1120 1360" stroke="#ff4258" strokeWidth={3} opacity={0.6 * led} />
          <rect x={730} y={1446} width={400} height={500} fill="url(#t1-stand)" />
          <rect x={770} y={1500} width={320} height={110} fill="none" stroke="#0a0405" strokeWidth={5} />
          <circle cx={930} cy={1556} r={8} fill="#3a1a1d" />

          {/* phone lighting up */}
          <g transform={`translate(${1050 + buzz} 1388)`}>
            <path d="M -52 -14 L 46 -18 L 56 10 L -44 14 Z" fill="#07080b" />
            <path d="M -46 -11 L 42 -14 L 50 7 L -40 10 Z" fill="#cfdcf5" opacity={phone} />
            <rect x={-20} y={-6} width={40} height={4} fill="#53647d" opacity={phone} transform="skewX(-20)" />
          </g>
          <circle cx={1040} cy={1380} r={380} fill="url(#t1-phone)" opacity={phone * 0.75} style={{mixBlendMode: 'screen'}} />

          {/* pistol lying on the nightstand */}
          <ellipse cx={915} cy={1420} rx={120} ry={14} fill="#000" opacity={0.7} filter="url(#t1-b4)" />
          <g transform="translate(915 1404) scale(1 0.5) rotate(-4) scale(0.5)">
            <Pistol id="t1gun" rim={0.45 + phone * 0.55} rimColor={phone > 0.3 ? '#dce8ff' : '#ff5a6c'} />
          </g>

          {/* right arm reaching to the nightstand, hand next to the gun */}
          <path d="M 850 1120 Q 830 1300 742 1380" stroke="#0e1015" strokeWidth={118} fill="none" strokeLinecap="round" />
          <path d="M 905 1130 Q 890 1300 790 1360" stroke="#ff3a50" strokeWidth={3} fill="none" opacity={0.4 * led} />
          <g transform="translate(736 1398) scale(1.3)">
            <path d="M -40 -26 Q -60 0 -40 22 L 30 26 Q 44 0 34 -24 Z" fill="#5a2a2b" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${34 + twitch * (8 + i * 3)} ${-18 + i * 13}) rotate(${-twitch * 6})`}>
                <rect x={0} y={-5} width={46 - i * 4} height={11} rx={5.5} fill="#5e2c2d" stroke="#1a0909" strokeWidth={2} />
                <circle cx={44 - i * 4} cy={-1} r={2} fill="#ffb0b8" opacity={0.4 + phone * 0.4} />
              </g>
            ))}
            <path d="M -40 -26 L 34 -24" stroke="#ff6a7c" strokeWidth={2.5} opacity={0.6 * led} />
          </g>
        </svg>
      </CameraRig>
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={12} end={S.duration - 8} />
    </AbsoluteFill>
  );
};
