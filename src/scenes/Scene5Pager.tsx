import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, random} from 'remotion';
import {FONT_LCD, C} from '../theme';

// beep bursts (local frames) – matched to the pager beeps in music.wav (36.6 s, 37.1 s ... => 18, 33, 48, 102, 117, 132)
const BEEPS = [18, 33, 48, 102, 117, 132];

export const Scene5Pager: React.FC = () => {
  const f = useCurrentFrame();
  const buzzing = BEEPS.some((b) => f >= b && f < b + 9);
  const sx = buzzing ? (random(`b${f}`) - 0.5) * 22 : 0;
  const sy = buzzing ? (random(`c${f}`) - 0.5) * 10 : 0;
  const lit = f >= 18;
  const zoom = interpolate(f, [0, 270], [1, 1.22]);
  const number = '555-0183';
  const typed = Math.floor(interpolate(f, [20, 60], [0, number.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const codeOn = f > 70 && Math.floor(f / 10) % 2 === 0;
  const led = buzzing || (f > 18 && Math.floor(f / 15) % 2 === 0);

  const bokeh = Array.from({length: 16}, (_, i) => ({
    x: random(`bx${i}`) * 1080 + Math.sin(f / 60 + i) * 20,
    y: random(`by${i}`) * 1100 + 100,
    r: 40 + random(`br${i}`) * 90,
    c: ['#ff9a4a', '#e9677a', '#ffcf6b', '#7f6bff'][i % 4],
  }));

  return (
    <AbsoluteFill style={{background: 'linear-gradient(#120914, #26101f 60%, #0c0610)'}}>
      <AbsoluteFill style={{filter: 'blur(18px)'}}>
        <svg width="1080" height="1920">
          {bokeh.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.c} opacity={0.22} />)}
        </svg>
      </AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="pager" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a3a42" />
            <stop offset="1" stopColor="#141418" />
          </linearGradient>
        </defs>
        <g transform={`translate(${540 + sx} ${900 + sy}) scale(${zoom}) translate(-540 -900)`}>
          {/* hand behind */}
          <path d="M 300 1900 L 330 1120 Q 360 1020 470 1040 L 700 1060 Q 800 1080 790 1180 L 760 1900 Z" fill={C.skin} />
          {/* pager */}
          <rect x={210} y={680} width={660} height={400} rx={60} fill="url(#pager)" />
          <rect x={222} y={692} width={636} height={60} rx={40} fill="#ffffff" opacity={0.06} />
          <rect x={270} y={745} width={540} height={210} rx={16} fill="#0c0c0e" />
          <rect x={290} y={765} width={500} height={170} rx={8} fill={lit ? '#a9c76e' : '#4f5a38'} />
          {lit && <rect x={290} y={765} width={500} height={170} rx={8} fill="#d8ff9a" opacity={0.18} />}
          <text x={312} y={850} fontFamily={FONT_LCD} fontSize={104} fill="#1d2a12" opacity={0.92}>{number.slice(0, typed)}</text>
          <text x={312} y={920} fontFamily={FONT_LCD} fontSize={64} fill="#1d2a12" opacity={codeOn ? 0.92 : 0.15}>911  *  MEET</text>
          {[0, 1, 2].map((i) => <rect key={i} x={340 + i * 150} y={990} width={110} height={44} rx={22} fill="#26262c" stroke="#4a4a52" strokeWidth={3} />)}
          <circle cx={810} cy={712} r={14} fill={led ? '#ff3b3b' : '#4a1414'} />
          {led && <circle cx={810} cy={712} r={40} fill="#ff3b3b" opacity={0.3} />}
          {/* buzz lines */}
          {buzzing && [0, 1, 2].map((i) => (
            <g key={i} stroke={C.cream} strokeWidth={8} strokeLinecap="round" opacity={0.8}>
              <line x1={170 - i * 30} y1={760 + i * 70} x2={130 - i * 30} y2={740 + i * 70} />
              <line x1={910 + i * 30} y1={760 + i * 70} x2={950 + i * 30} y2={740 + i * 70} />
            </g>
          ))}
          {/* fingers + thumb in front */}
          <path d="M 330 1120 Q 300 1060 340 1040 Q 380 1030 400 1090 L 410 1150 Z" fill={C.skinLight} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={820} y={820 + i * 85} width={95} height={70} rx={35} fill={C.skin} />
          ))}
          <path d="M 300 1900 L 320 1250 Q 540 1300 770 1250 L 760 1900 Z" fill={C.tan} />
          <rect x={300} y={1240} width={480} height={40} rx={20} fill={C.tanDark} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
