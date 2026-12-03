import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {HoodedFigureProfile} from '../../components/HoodedFigure';
import {Bolt, flashAt} from '../../components/Lightning';
import {GroundSplashes, Rain} from '../../components/Rain';
import {TimelineHeader} from '../../components/TimelineHeader';
import {Pistol} from '../../components/Weapons';
import {easeInOut, gentle, tween, wobble} from '../../lib/anim';
import {C} from '../../lib/palette';
import {SHOTS} from '../scenes';

const S = SHOTS.rooftop;
const B = S.beats;

const skyline = (seed: string, base: number, minH: number, maxH: number, fill: string, winFill: string, winChance: number) => {
  const out: React.ReactNode[] = [];
  let x = -160;
  let i = 0;
  while (x < 1240) {
    const w = 50 + random(`${seed}w${i}`) * 110;
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    out.push(<rect key={`b${i}`} x={x} y={base - h} width={w + 1} height={h + 400} fill={fill} />);
    if (random(`${seed}t${i}`) > 0.75) {
      out.push(<rect key={`a${i}`} x={x + w / 2 - 2} y={base - h - 40} width={4} height={40} fill={fill} />);
    }
    for (let wy = base - h + 14; wy < base - 10; wy += 22) {
      for (let wx = x + 8; wx < x + w - 10; wx += 16) {
        if (random(`${seed}${i}-${wx}-${wy}`) < winChance) {
          out.push(<rect key={`${i}-${wx}-${wy}`} x={wx} y={wy} width={6} height={9} fill={winFill} />);
        }
      }
    }
    x += w + 4;
    i++;
  }
  return out;
};

export const Shot3Rooftop: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const flash = Math.max(flashAt(frame, B.lightning1, 1), flashAt(frame, B.lightning2, 0.75));
  const outFlash = tween(frame, [B.outFlash, S.duration], [0, 1], easeInOut);

  // aiming figure placement (hand position for the camera)
  const AX = 520;
  const AY = 1660;
  const AS = 3.9;
  const aimAng = ((10 + 52) * Math.PI) / 180;
  const handX = AX + (6 + Math.sin(aimAng) * 66) * AS;
  const handY = AY + (-152 + Math.cos(aimAng) * 66) * AS;

  const drift = tween(frame, [0, S.duration], [-36, 30], gentle);
  const push = tween(frame, B.pushToGun as unknown as number[], [0, 1], easeInOut);
  const scale = 1.04 + push * 0.42;
  const camX = drift * (1 - push) + (540 - handX) * push * 0.6 + wobble(t, 3) * 3;
  const camY = (1000 - handY) * push * 0.5 + wobble(t * 1.1, 6) * 3;
  const tremble = frame > 120 ? Math.sin(frame * 1.9) * 0.9 + Math.sin(frame * 3.3) * 0.5 : Math.sin(frame * 1.3) * 0.25;
  const glint = 0.55 + 0.45 * Math.sin(t * 3) + flash * 1.2;

  const mist = (layer: number, count: number, y: number, h: number, speed: number, op: number) =>
    Array.from({length: count}).map((_, i) => {
      const w = 500 + random(`mw${layer}${i}`) * 500;
      const x = ((random(`mx${layer}${i}`) * 2000 + frame * speed * (0.7 + random(`ms${layer}${i}`) * 0.6)) % 2200) - 600;
      const yy = y + random(`my${layer}${i}`) * h + Math.sin(t * 0.8 + i) * 20;
      return <ellipse key={i} cx={x} cy={yy} rx={w / 2} ry={60 + random(`mh${layer}${i}`) * 70} fill="#8fa3bd" opacity={op * (1 + flash * 1.5)} />;
    });

  const bystander = (x: number, y: number, s: number, flip: boolean, lean: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <HoodedFigureProfile fill="#040507" rim="#b4c8e0" rimOpacity={0.35 + flash * 0.65} aim={0} lean={lean} />
    </g>
  );

  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <CameraRig scale={scale} x={camX} y={camY} rotate={-1.6} originX={handX} originY={handY} filter="saturate(0.55)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
          <defs>
            <filter id="s3-b60" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
            <filter id="s3-b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
            <filter id="s3-b10" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
            <filter id="s3-b3"><feGaussianBlur stdDeviation="3" /></filter>
            <linearGradient id="s3-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#030508" />
              <stop offset="0.6" stopColor="#0e1726" />
              <stop offset="1" stopColor="#1f2d44" />
            </linearGradient>
            <radialGradient id="s3-moon" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#e9f1fb" stopOpacity="0.8" />
              <stop offset="0.25" stopColor="#9fb6d4" stopOpacity="0.3" />
              <stop offset="1" stopColor="#9fb6d4" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="s3-roof" x1="0" y1="1160" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#1e283a" />
              <stop offset="0.35" stopColor="#0c1119" />
              <stop offset="1" stopColor="#040507" />
            </linearGradient>
          </defs>

          {/* sky, moon, clouds */}
          <rect x={-300} y={-300} width={1680} height={1500} fill="url(#s3-sky)" />
          <circle cx={800} cy={360} r={300} fill="url(#s3-moon)" />
          <circle cx={800} cy={360} r={46} fill="#e4edf8" />
          <circle cx={786} cy={350} r={9} fill="#c8d4e2" opacity={0.6} />
          <circle cx={812} cy={376} r={6} fill="#c8d4e2" opacity={0.5} />
          <g filter="url(#s3-b30)">
            {Array.from({length: 10}).map((_, i) => {
              const x = ((random(`c${i}`) * 1600 + frame * (0.6 + random(`cs${i}`) * 0.8)) % 1800) - 400;
              const y = 120 + random(`cy${i}`) * 560;
              return (
                <ellipse key={i} cx={x} cy={y} rx={260 + random(`cr${i}`) * 220} ry={50 + random(`ch${i}`) * 50} fill={flash > 0.2 ? '#7d93b5' : '#141e2d'} opacity={0.85} />
              );
            })}
          </g>
          <circle cx={800} cy={360} r={46} fill="#e4edf8" opacity={0.55} />
          <circle cx={800} cy={360} r={140} fill="url(#s3-moon)" opacity={0.6} />
          {flash > 0.35 ? <Bolt seed={frame < B.lightning2 - 2 ? 'b1' : 'b2'} x={frame < B.lightning2 - 2 ? 250 : 900} y0={-40} y1={860} opacity={flash} /> : null}

          {/* skyline */}
          <g opacity={0.9}>{skyline('far', 1000, 120, 420, flash > 0.3 ? '#2d3c55' : '#162133', '#6f84a3', 0.08)}</g>
          <rect x={-300} y={700} width={1680} height={420} fill="#2a3a55" opacity={0.25} filter="url(#s3-b60)" />
          <g>{skyline('mid', 1100, 60, 260, '#0b111b', '#8ea2bf', 0.06)}</g>

          {/* rooftop */}
          <rect x={-300} y={1130} width={1680} height={46} fill="#090c12" />
          <rect x={-300} y={1128} width={1680} height={4} fill="#6a7f9c" opacity={0.4 + flash * 0.5} />
          <rect x={-300} y={1174} width={1680} height={1000} fill="url(#s3-roof)" />
          {Array.from({length: 8}).map((_, i) => (
            <line key={i} x1={-300} y1={1220 + i * i * 14} x2={1380} y2={1210 + i * i * 15} stroke="#05070a" strokeWidth={2 + i * 0.5} opacity={0.6} />
          ))}
          {/* moon streak on the wet roof */}
          <polygon points="770,1180 830,1180 980,1920 640,1920" fill="#a9bfdc" opacity={0.12 + flash * 0.2} filter="url(#s3-b30)" />
          <GroundSplashes frame={frame} seed="s3sp" count={90} area={{x: -100, y: 1200, w: 1280, h: 720}} size={24} period={11} />

          {/* water tower */}
          <g fill="#05070a">
            <rect x={70} y={980} width={12} height={200} />
            <rect x={290} y={980} width={12} height={200} />
            <rect x={180} y={990} width={10} height={190} />
            <line x1={76} y1={1000} x2={296} y2={1160} stroke="#05070a" strokeWidth={6} />
            <line x1={296} y1={1000} x2={76} y2={1160} stroke="#05070a" strokeWidth={6} />
            <path d="M 50 760 L 320 760 L 312 990 L 58 990 Z" />
            <path d="M 40 765 L 185 640 L 330 765 Z" />
            <rect x={44} y={862} width={282} height={6} fill="#141b26" />
          </g>
          <path d="M 320 760 L 312 990" stroke="#9fb6d4" strokeWidth={3} opacity={0.35 + flash * 0.6} />
          <path d="M 185 640 L 330 765" stroke="#9fb6d4" strokeWidth={3} opacity={0.3 + flash * 0.6} />
          {/* vents / antenna */}
          <rect x={900} y={1040} width={110} height={130} fill="#06080b" />
          <rect x={890} y={1030} width={130} height={16} fill="#0b0f15" />
          <line x1={980} y1={1030} x2={980} y2={760} stroke="#06080b" strokeWidth={6} />
          <line x1={950} y1={820} x2={1010} y2={820} stroke="#06080b" strokeWidth={4} />
          <line x1={940} y1={860} x2={1020} y2={860} stroke="#06080b" strokeWidth={4} />
          <circle cx={980} cy={758} r={5} fill={C.accent} opacity={Math.floor(t * 1.2) % 2 ? 0.9 : 0.2} />

          {/* back mist */}
          <g filter="url(#s3-b60)">{mist(1, 6, 1000, 260, 1.4, 0.12)}</g>
          <Rain frame={frame} seed="s3far" count={260} speed={38} length={60} width={1.2} opacity={0.3} angle={14} flash={flash} />

          {/* the crew */}
          {bystander(400, 1380, 2.3, true, 0, 'f4')}
          {bystander(860, 1470, 2.8, true, -2, 'f3')}
          {bystander(210, 1520, 3.0, false, 2, 'f2')}

          {/* reflection of the shooter in the wet roof */}
          <g transform={`translate(${AX} ${AY}) scale(${AS} ${-AS * 0.55})`} opacity={0.16 + flash * 0.2} filter="url(#s3-b3)">
            <HoodedFigureProfile fill="#5a6f8c" rim="#5a6f8c" rimOpacity={0} aim={1} />
          </g>
          {/* the shooter: arm out, handgun aimed down */}
          <g transform={`translate(${AX} ${AY}) scale(${AS})`}>
            <HoodedFigureProfile fill="#030405" rim="#c9dbef" rimOpacity={0.55 + flash * 0.45} aim={1} tremble={tremble} lean={3}>
              <g transform="scale(0.065) translate(90 -50)">
                <Pistol id="s3gun" rim={0.5 + flash * 0.5} rimColor="#dce8f6" />
              </g>
              {/* moonlight glint on the barrel */}
              <g transform="translate(21 -7.5)" opacity={Math.min(1, glint)}>
                <circle r={2.2} fill="#ffffff" />
                <path d="M -11 0 L 0 -0.7 L 11 0 L 0 0.7 Z" fill="#fff" />
                <path d="M 0 -7 L 0.6 0 L 0 7 L -0.6 0 Z" fill="#fff" />
                <circle r={7} fill="#cfe0f7" opacity={0.25} />
              </g>
            </HoodedFigureProfile>
          </g>

          {/* front mist + heavy near rain */}
          <g filter="url(#s3-b60)">{mist(2, 5, 1350, 400, 2.2, 0.1)}</g>
          <Rain frame={frame} seed="s3near" count={90} speed={70} length={150} width={2.8} opacity={0.32} angle={16} color="#cfdcec" blur={1.6} flash={flash} />
        </svg>
      </CameraRig>
      {/* lightning wash */}
      <AbsoluteFill style={{backgroundColor: '#c9dbff', opacity: flash * 0.32, mixBlendMode: 'screen'}} />
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={8} end={B.outFlash} />
      <AbsoluteFill style={{backgroundColor: '#eef4ff', opacity: outFlash}} />
    </AbsoluteFill>
  );
};
