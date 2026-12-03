import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CameraRig, Glint, IcedChain, flash, ramp} from '../../components/fx';
import {Bill, Bundle, FrontHead, Revolver} from '../parts';
import {E} from '../scenes';

const W = 1080;
const H = 1920;
const COUNT_START = 20;
const COUNT_END = 215;
const FLICK = 16; // frames per bill

/** Diagonal stripes of sunlight thrown by the venetian blinds. */
const BlindStripes: React.FC<{intensity: number; f: number}> = ({intensity, f}) => (
  <g style={{mixBlendMode: 'screen', filter: 'blur(5px)'}} opacity={intensity}>
    {[...Array(16)].map((_, i) => (
      <polygon
        key={i}
        points={`${-200 + i * 110},${400 + i * 70} ${-140 + i * 110},${400 + i * 70} ${700 + i * 110},${1500 + i * 70 + Math.sin(f / 40) * 4} ${640 + i * 110},${1500 + i * 70 + Math.sin(f / 40) * 4}`}
        fill="#ffb760"
        opacity={0.28}
      />
    ))}
  </g>
);

export const StashHouse: React.FC = () => {
  const f = useCurrentFrame();
  const cloud = 1 - 0.55 * Math.sin(Math.PI * ramp(f, [75, 125], [0, 1], (t) => t));
  const sun = ramp(f, [0, 30], [0.4, 1]) * cloud;
  const push = ramp(f, [0, 252], [1.0, 1.18]);
  const eyesUp = ramp(f, [155, 180], [0, 1]);
  const gleam = flash(f, 138, 5, 20);
  const fadeUp = ramp(f, [0, 24], [0, 1]);

  // bill flicking: from the stack in his left hand (screen left) to the pile (screen right)
  const counting = f >= COUNT_START && f < COUNT_END;
  const n = counting ? Math.floor((f - COUNT_START) / FLICK) : f >= COUNT_END ? Math.floor((COUNT_END - COUNT_START) / FLICK) : 0;
  const t = counting ? ((f - COUNT_START) % FLICK) / FLICK : 1;
  const flickX = 455 + t * 150;
  const flickY = 1418 - Math.sin(t * Math.PI) * 60 + t * 30;
  const flickRot = -8 + t * 24;
  const rightHandY = counting ? -Math.sin(t * Math.PI) * 14 : 0;
  const stackDrop = ramp(f, [212, 226], [0, 1]);

  // dust in the light
  const dust = [...Array(80)].map((_, i) => {
    const swirl = ramp(f, [120, 200], [0, 1]);
    const x = (random(`dx${i}`) * W + f * (0.3 + random(`dv${i}`) * 0.4) + Math.sin(f / 30 + i) * (10 + swirl * 30)) % W;
    const y = random(`dy${i}`) * 1500 + 200 + Math.cos(f / 25 + i) * (8 + swirl * 20);
    // only visible inside the sun shafts
    const inShaft = Math.sin((x - y * 0.78) / 34) > 0.2 ? 1 : 0.15;
    return <circle key={i} cx={x} cy={y} r={1 + random(`dr${i}`) * 2.2} fill="#ffe2b0" opacity={(0.2 + random(`do${i}`) * 0.6) * inShaft * sun} />;
  });

  return (
    <AbsoluteFill style={{background: E.shadow, opacity: fadeUp}}>
      <CameraRig scale={push} originX={540} originY={900} y={ramp(f, [0, 252], [0, 20])}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="st-wall" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3a2414" />
              <stop offset="1" stopColor="#120a05" />
            </linearGradient>
            <linearGradient id="st-out" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd28a" />
              <stop offset="1" stopColor="#f08a3a" />
            </linearGradient>
            <linearGradient id="st-shirt" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#efd9b4" />
              <stop offset="0.45" stopColor="#a88f6c" />
              <stop offset="1" stopColor="#3b2d1f" />
            </linearGradient>
            <linearGradient id="st-table" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={E.wood} />
              <stop offset="1" stopColor="#24130a" />
            </linearGradient>
            <linearGradient id="st-arm" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#d9c09a" />
              <stop offset="1" stopColor="#6b5640" />
            </linearGradient>
          </defs>

          {/* back wall with faded wallpaper */}
          <rect width={W} height={H} fill="url(#st-wall)" />
          {[...Array(14)].map((_, i) => (
            <rect key={i} x={i * 80} y={0} width={36} height={H} fill="#000" opacity={0.08} />
          ))}
          {/* window with venetian blinds */}
          <rect x={60} y={150} width={640} height={720} fill="#1a0f08" />
          <rect x={76} y={166} width={608} height={688} fill="url(#st-out)" opacity={sun} />
          {/* sun-bleached palm outside, seen through the gaps */}
          <g opacity={0.5 * sun}>
            <path d="M520 860 Q500 600 470 360" stroke="#7a4a22" strokeWidth={18} fill="none" />
            {[...Array(9)].map((_, i) => {
              const a = -Math.PI + (i / 8) * Math.PI;
              return <path key={i} d={`M470 360 Q${470 + Math.cos(a) * 90} ${330 + Math.sin(a) * 60} ${470 + Math.cos(a) * 170} ${380 + Math.sin(a) * 30 + 60}`} stroke="#7a4a22" strokeWidth={8} fill="none" />;
            })}
          </g>
          {[...Array(26)].map((_, i) => (
            <g key={i}>
              <rect x={70} y={170 + i * 26.5} width={620} height={17} fill="#5c3a1e" />
              <rect x={70} y={170 + i * 26.5} width={620} height={3} fill="#ffcf8a" opacity={0.55 * sun} />
            </g>
          ))}
          <rect x={60} y={150} width={640} height={720} fill="none" stroke="#0e0804" strokeWidth={18} />
          {/* bloom around the window */}
          <rect x={20} y={110} width={720} height={800} fill="#ffb35c" opacity={0.18 * sun} style={{filter: 'blur(50px)'}} />

          {/* light shafts */}
          <g style={{mixBlendMode: 'screen', filter: 'blur(16px)'}} opacity={0.55 * sun}>
            <polygon points="90,180 700,180 1300,1500 600,1700" fill="#ffb35c" opacity={0.18} />
          </g>
          {dust}

          {/* ---------- the man ---------- */}
          <g transform={`translate(0 ${Math.sin(f / 24) * 3})`}>
            {/* shirt / torso */}
            <path d="M200 1460 C204 1240 236 1100 330 1060 C380 1040 430 1032 470 1028 L610 1028 C650 1032 700 1040 750 1060 C844 1100 876 1240 880 1460 Z" fill="url(#st-shirt)" />
            <path d="M330 1066 C296 1150 286 1260 296 1360" stroke="#5a4630" strokeOpacity={0.5} strokeWidth={5} fill="none" />
            <path d="M750 1066 C784 1150 794 1260 784 1360" stroke="#000" strokeOpacity={0.35} strokeWidth={6} fill="none" />
            <path d="M470 1018 L540 1124 L610 1018 L632 1046 L548 1166 L532 1166 L448 1046 Z" fill="#c9b08a" />
            {/* open collar V with skin + subtle gold chain */}
            <path d="M486 1018 L540 1116 L594 1018 Z" fill={E.skin} />
            <IcedChain p0={[494, 1022]} c={[540, 1118]} p1={[586, 1022]} links={26} r={3} light={0.6 + sun * 0.4} sparkleSeed="gc" frame={f} tint={E.gold} sparkleRate={0.08} />
            <path d="M540 1166 L540 1460" stroke="#7d6a50" strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={548} cy={1190 + i * 56} r={5} fill="#f4e3c3" stroke="#7d6a50" />
            ))}
            {/* fabric folds */}
            <path d="M330 1250 C380 1240 420 1280 430 1340" stroke="#5a4630" strokeOpacity={0.45} strokeWidth={6} fill="none" />
            <path d="M760 1230 C720 1250 700 1300 706 1360" stroke="#000" strokeOpacity={0.35} strokeWidth={8} fill="none" />
            <g transform="translate(0 44)">
              <FrontHead eyesUp={eyesUp} light={sun} />
            </g>
          </g>

          {/* ---------- table ---------- */}
          <path d="M-20 1400 L1100 1400 L1100 1920 L-20 1920 Z" fill="url(#st-table)" />
          {[...Array(9)].map((_, i) => (
            <path key={i} d={`M-20 ${1430 + i * 55} Q540 ${1420 + i * 58} 1100 ${1432 + i * 55}`} stroke="#2a160a" strokeOpacity={0.5} strokeWidth={2} fill="none" />
          ))}
          <rect x={-20} y={1400} width={1120} height={6} fill="#c48a4e" opacity={0.6} />

          {/* money bundles stacked at left */}
          {[0, 1, 2, 3].map((i) => (
            <Bundle key={`a${i}`} x={60} y={1600 - i * 46} light={sun} />
          ))}
          {[0, 1, 2].map((i) => (
            <Bundle key={`b${i}`} x={110} y={1730 - i * 46} w={210} light={sun} />
          ))}
          {/* pile of counted bills at right */}
          {[...Array(Math.min(n, 14))].map((_, i) => (
            <g key={`p${i}`} transform={`translate(${610 + random(`px${i}`) * 30} ${1440 - i * 1.5}) rotate(${(random(`pr${i}`) - 0.5) * 22} 75 32)`}>
              <Bill shade={0.8 + random(`ps${i}`) * 0.3} />
            </g>
          ))}

          {/* chrome snub-nose revolver */}
          <g transform="translate(690 1540) rotate(-8) scale(1.15 0.85)">
            <Revolver id="rv" light={sun * 0.7 + gleam} />
          </g>
          <ellipse cx={840} cy={1690} rx={150} ry={12} fill="#000" opacity={0.5} />
          <Glint x={780} y={1552} size={60} intensity={gleam} />

          {/* forearms on the table */}
          <path d="M260 1300 C250 1380 270 1440 330 1470 L470 1470 L470 1400 L340 1390 Z" fill="url(#st-arm)" />
          <path d="M820 1300 C830 1380 810 1440 750 1470 L640 1470 L640 1400 L740 1390 Z" fill="url(#st-arm)" />
          {/* left hand holding the stack (fanned) */}
          <g transform={`translate(0 ${stackDrop * 40})`}>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${380 + i * 3} ${1386 + i * 2}) rotate(${-10 + i * 3} 75 32)`}>
                <Bill shade={0.85 + i * 0.05} />
              </g>
            ))}
            <g transform="translate(460 1430) scale(1.4) translate(-460 -1430)">
              <path d="M420 1420 C440 1400 480 1398 500 1414 C512 1430 504 1452 484 1458 L436 1460 Z" fill={E.skin} />
              <path d="M424 1418 C444 1402 478 1400 496 1412" stroke={E.skinLight} strokeWidth={2.5} fill="none" strokeOpacity={0.7} />
              <path d="M440 1416 L448 1432 M460 1410 L464 1428 M478 1410 L480 1428" stroke={E.skinDark} strokeWidth={2} />
            </g>
          </g>
          {/* the bill in flight */}
          {counting && (
            <g transform={`translate(${flickX} ${flickY}) rotate(${flickRot} 75 32)`}>
              <Bill shade={1.05} />
            </g>
          )}
          {/* right hand peeling bills */}
          <g transform={`translate(${counting ? t * 40 : 0} ${rightHandY})`}>
            <g transform="translate(634 1428) scale(1.4) translate(-634 -1428)">
              <path d="M600 1430 C590 1404 616 1390 640 1394 C664 1398 676 1418 668 1440 L640 1462 L606 1456 Z" fill={E.skin} />
              <path d="M600 1430 C590 1404 616 1390 640 1394" stroke={E.skinLight} strokeWidth={3} fill="none" strokeOpacity={0.6 * sun} />
              <path d="M614 1404 L620 1420 M632 1398 L636 1416 M650 1400 L650 1418" stroke={E.skinDark} strokeWidth={2} />
            </g>
          </g>

          {/* blind stripes falling across him and the table */}
          <BlindStripes intensity={sun} f={f} />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
