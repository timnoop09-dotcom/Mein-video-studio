import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {C, FONT_TITLE} from '../theme';

const Bill: React.FC<{x: number; y: number; rot: number; o?: number}> = ({x, y, rot, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-80} y={-36} width={160} height={72} rx={5} fill="#86a873" stroke="#4f6b45" strokeWidth={3} />
    <rect x={-68} y={-26} width={136} height={52} rx={3} fill="none" stroke="#5d7d52" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={20} ry={22} fill="#a9c495" stroke="#5d7d52" strokeWidth={2} />
    <text x={-58} y={-8} fontFamily={FONT_TITLE} fontSize={18} fill="#3f5838">20</text>
    <text x={42} y={26} fontFamily={FONT_TITLE} fontSize={18} fill="#3f5838">20</text>
  </g>
);

const FLICK_START = 30, FLICK_EVERY = 10, BILLS = 19; // 19 x $20 = $380

export const Scene4Money: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 270], [1, 1.16], {easing: Easing.inOut(Easing.quad)});
  const counted = Math.max(0, Math.min(BILLS, Math.floor((f - FLICK_START) / FLICK_EVERY) + 1));
  const inFlight = f >= FLICK_START && counted < BILLS + 1 ? ((f - FLICK_START) % FLICK_EVERY) / FLICK_EVERY : 1;
  const done = counted >= BILLS && (f - FLICK_START) / FLICK_EVERY >= BILLS;
  const smile = f > 120;
  const lampFlicker = 0.9 + Math.sin(f / 5) * 0.03;
  const amount = counted * 20;
  const pop = done ? 1 + 0.08 * Math.max(0, 1 - (f - (FLICK_START + BILLS * FLICK_EVERY)) / 10) : 1;

  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <filter id="dof4" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.4" /></filter>
          <radialGradient id="lamp4" cx="0.82" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#ffcf86" stopOpacity={0.85 * lampFlicker} />
            <stop offset="0.5" stopColor="#c2604a" stopOpacity={0.35} />
            <stop offset="1" stopColor="#1e0f18" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(540 1000) scale(${push}) translate(-540 -1000)`}>
          <g filter="url(#dof4)">
          <rect width="1080" height="1920" fill="#3a2230" />
          {/* wallpaper stripes */}
          {Array.from({length: 18}, (_, i) => <rect key={i} x={i * 64} y={0} width={30} height={1200} fill="#432838" />)}
          {/* posters */}
          <g transform="rotate(-4 230 520)">
            <rect x={90} y={330} width={290} height={400} fill="#f1c27d" />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={90} y={480 + i * 40} width={290} height={18} fill={['#e9677a', '#d6506a', '#b23c5f', '#7d2c55'][i]} />)}
            <circle cx={235} cy={470} r={80} fill="#ffdf8e" />
            <rect x={90} y={640} width={290} height={90} fill="#3b1f3f" />
            <rect x={120} y={662} width={230} height={18} fill="#f1c27d" />
            <rect x={150} y={694} width={170} height={10} fill="#f1c27d" opacity={0.6} />
          </g>
          <g transform="rotate(3 820 450)">
            <rect x={680} y={250} width={300} height={380} fill="#1f2b4a" />
            <circle cx={830} cy={410} r={105} fill="#e07a3a" />
            <path d="M 725 410 L 935 410 M 830 305 L 830 515 M 760 335 Q 830 410 760 485 M 900 335 Q 830 410 900 485" stroke="#2a1410" strokeWidth={5} fill="none" />
            <rect x={710} y={560} width={240} height={24} fill="#f4efe4" />
          </g>
          <g transform="rotate(-2 560 300)">
            <rect x={430} y={170} width={230} height={250} fill="#d9d2c4" />
            <rect x={450} y={250} width={190} height={110} rx={10} fill="#2b2b30" />
            <circle cx={495} cy={305} r={34} fill="#55555c" /><circle cx={595} cy={305} r={34} fill="#55555c" />
            <circle cx={495} cy={305} r={14} fill="#1a1a1e" /><circle cx={595} cy={305} r={14} fill="#1a1a1e" />
            <rect x={470} y={215} width={150} height={20} rx={4} fill="#2b2b30" />
          </g>
          </g>
          <rect width="1080" height="1920" fill="url(#lamp4)" />
          <g transform="translate(0 -230)">
          {/* bed */}
          <rect x={-40} y={1180} width={1160} height={1100} rx={40} fill="#5a6f9a" />
          {Array.from({length: 13}, (_, i) => <rect key={i} x={-40} y={1240 + i * 80} width={1160} height={26} fill="#4a5c85" />)}
          <rect x={-40} y={1170} width={1160} height={40} rx={20} fill="#e9dfcf" />
          {/* Andre sitting, front view */}
          <path d="M 300 1500 Q 290 1110 540 1090 Q 790 1110 780 1500 Z" fill={C.tan} />
          <path d="M 470 1100 L 540 1200 L 610 1100" stroke={C.tanDark} strokeWidth={20} fill="none" strokeLinejoin="round" />
          <line x1={540} y1={1200} x2={540} y2={1500} stroke={C.tanDark} strokeWidth={8} />
          <rect x={505} y={1000} width={70} height={110} fill={C.skin} />
          {/* head (front) with high-top fade */}
          <path d="M 455 880 L 462 735 Q 540 715 618 735 L 625 880 Z" fill={C.hair} />
          <ellipse cx={540} cy={920} rx={98} ry={108} fill={C.skin} />
          <path d="M 446 900 Q 450 800 540 795 Q 630 800 634 900 L 620 880 Q 540 830 460 880 Z" fill={C.hair} opacity={0.8} />
          <ellipse cx={440} cy={930} rx={16} ry={26} fill={C.skinLight} /><ellipse cx={640} cy={930} rx={16} ry={26} fill={C.skinLight} />
          {/* eyes look down at the money */}
          <ellipse cx={505} cy={925} rx={14} ry={7} fill="#f3e6d0" /><ellipse cx={575} cy={925} rx={14} ry={7} fill="#f3e6d0" />
          <circle cx={505} cy={929} r={6} fill="#1a0e0a" /><circle cx={575} cy={929} r={6} fill="#1a0e0a" />
          <path d="M 485 900 Q 505 893 523 900 M 557 900 Q 575 893 595 900" stroke={C.hair} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M 532 945 Q 540 965 548 945" stroke="#3e2216" strokeWidth={5} fill="none" />
          <path d={smile ? 'M 505 985 Q 540 1008 575 985' : 'M 512 990 Q 540 996 568 990'} stroke="#2a150e" strokeWidth={6} fill="none" strokeLinecap="round" />
          {/* pile of counted bills on the bed */}
          {Array.from({length: Math.max(0, counted - (inFlight < 1 ? 1 : 0))}, (_, i) => (
            <Bill key={i} x={800 + ((i * 37) % 23) - 10} y={1390 - i * 5} rot={((i * 53) % 30) - 15} />
          ))}
          {/* arms + hands holding the stack */}
          <path d="M 330 1260 Q 380 1400 470 1390" stroke={C.tan} strokeWidth={66} fill="none" strokeLinecap="round" />
          <path d="M 750 1260 Q 700 1400 620 1390" stroke={C.tan} strokeWidth={66} fill="none" strokeLinecap="round" />
          {counted < BILLS && <Bill x={545} y={1370} rot={-3} />}
          {counted < BILLS - 3 && <Bill x={540} y={1378} rot={2} />}
          {/* the bill being flicked */}
          {f >= FLICK_START && !done && (() => {
            const t = Easing.out(Easing.quad)(inFlight);
            const x = interpolate(t, [0, 1], [560, 800]);
            const y = interpolate(t, [0, 1], [1360, 1390 - (counted - 1) * 5]) - Math.sin(t * Math.PI) * 120;
            return <Bill x={x} y={y} rot={t * 40 - 10} />;
          })()}
          <ellipse cx={490} cy={1395} rx={38} ry={32} fill={C.skin} />
          <ellipse cx={600} cy={1395} rx={38} ry={32} fill={C.skin} />
          </g>
        </g>
      </svg>
      {/* running total */}
      <div style={{position: 'absolute', top: 1500, width: '100%', textAlign: 'center',
        opacity: interpolate(f, [FLICK_START - 6, FLICK_START], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        <div style={{display: 'inline-block', transform: `scale(${pop})`, fontFamily: FONT_TITLE, fontSize: 170, color: '#b6e08e',
          textShadow: '5px 5px 0 #2f4a2a, 0 0 40px rgba(150,220,120,0.45)'}}>${amount}</div>
      </div>
    </AbsoluteFill>
  );
};
