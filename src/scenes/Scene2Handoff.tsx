import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {C, FONT_UI, FONT_TITLE, VO_OFFSET, FPS} from '../theme';
import {AndreHeadSide} from '../components/Andre';
import timings from '../vo-timings.json';

const ease = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: Easing.inOut(Easing.cubic)};

const Bag: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M -60 -70 L 60 -70 L 66 80 L -66 80 Z" fill="#b2865a" />
    <path d="M -60 -70 L -48 -92 L -30 -74 L -12 -94 L 6 -74 L 24 -95 L 42 -73 L 60 -70 Z" fill="#c69a6a" />
    <path d="M -40 -40 L -46 70 M 30 -50 L 40 72" stroke="#8d6440" strokeWidth={4} opacity={0.6} />
    <rect x={-66} y={60} width={132} height={20} fill="#8d6440" opacity={0.5} />
  </g>
);

export const Scene2Handoff: React.FC = () => {
  const f = useCurrentFrame();
  // nervous handheld shake
  const sx = (random(`s2x${Math.floor(f / 3)}`) - 0.5) * 7;
  const sy = (random(`s2y${Math.floor(f / 3)}`) - 0.5) * 7;
  const push = interpolate(f, [0, 270], [1.04, 1.12]);

  // stranger's arm comes out of the car window, Andre's hand meets it
  const armX = interpolate(f, [8, 48, 120, 160], [1180, 790, 790, 1180], ease);
  const handReach = interpolate(f, [40, 85], [0, 1], ease);
  const handX = interpolate(handReach, [0, 1], [430, 720]);
  const handY = interpolate(handReach, [0, 1], [1500, 1150]);
  const withAndre = f >= 100;
  const takeBack = interpolate(f, [105, 150], [0, 1], ease);
  const bagX = withAndre ? interpolate(takeBack, [0, 1], [720, 520]) : armX - 70;
  const bagY = withAndre ? interpolate(takeBack, [0, 1], [1080, 1180]) : 1080;
  const aHandX = withAndre ? bagX + 10 : handX;
  const aHandY = withAndre ? bagY + 70 : handY;
  const look = f > 150 && f < 200 ? -1 : f > 200 && f < 225 ? 1 : 0.3;

  // "point A to point B" graphic, synced to the narration chunk
  const ch = timings.clips[1].chunks[2];
  const gs = VO_OFFSET + ch.start * FPS;
  const prog = interpolate(f, [gs, gs + (ch.end - ch.start) * FPS], [0, 1], ease);
  const gOpacity = interpolate(f, [gs - 6, gs, gs + 85, gs + 100], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="wall2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f2b671" />
            <stop offset="1" stopColor="#b8644f" />
          </linearGradient>
          <filter id="dof2a" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.6" /></filter>
          <filter id="dof2b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2" /></filter>
          <linearGradient id="car2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a2c3a" />
            <stop offset="1" stopColor="#4a1520" />
          </linearGradient>
        </defs>
        <g transform={`translate(${sx} ${sy}) translate(540 960) scale(${push}) translate(-540 -960)`}>
          <g filter="url(#dof2a)">
          <rect width="1080" height="1920" fill="url(#wall2)" />
          {/* sunlight slats on the stucco */}
          {[0, 1, 2].map((i) => <polygon key={i} points={`${-200 + i * 260},0 ${-60 + i * 260},0 ${260 + i * 260},1920 ${120 + i * 260},1920`} fill="#fff1c9" opacity={0.12} />)}
          {/* payphone */}
          <g>
            <rect x={60} y={430} width={300} height={70} fill="#2e5a8c" />
            <text x={210} y={482} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={48} fill="#f4efe4" letterSpacing={8}>PHONE</text>
            <rect x={80} y={500} width={260} height={520} rx={18} fill="#8e9097" />
            <rect x={96} y={516} width={228} height={488} rx={12} fill="#a9abb1" />
            <rect x={130} y={560} width={70} height={250} rx={30} fill="#2a2a2e" />
            <path d="M 165 810 Q 150 900 190 930 Q 240 960 230 1030" stroke="#2a2a2e" strokeWidth={8} fill="none" />
            {Array.from({length: 12}, (_, i) => (
              <rect key={i} x={228 + (i % 3) * 28} y={600 + Math.floor(i / 3) * 34} width={20} height={22} rx={4} fill="#3c3c42" />
            ))}
            <rect x={220} y={760} width={90} height={14} rx={7} fill="#55565c" />
          </g>
          </g>
          <g filter="url(#dof2b)">
          {/* car: door + open window */}
          <g transform={`translate(0 ${Math.sin(f / 9) * 2})`}>
            <path d="M 600 760 L 760 700 L 1080 700 L 1080 1640 L 600 1640 Z" fill="url(#car2)" />
            <path d="M 640 790 L 770 735 L 1080 735 L 1080 1020 L 640 1020 Z" fill="#170b10" />
            <path d="M 600 760 L 760 700 L 1080 700" stroke="#d9d2c4" strokeWidth={10} fill="none" />
            <rect x={600} y={1030} width={480} height={12} fill="#d9d2c4" />
            <rect x={620} y={1240} width={120} height={22} rx={8} fill="#d9d2c4" />
            <rect x={600} y={1420} width={480} height={8} fill="#2a0a12" opacity={0.6} />
            {/* glimpse of the older man: shoulder + jaw in shadow */}
            <path d="M 900 1020 Q 930 880 1020 860 L 1080 860 L 1080 1020 Z" fill="#2b1c18" />
            <ellipse cx={985} cy={820} rx={60} ry={70} fill="#3a2418" />
            <path d="M 935 780 Q 980 730 1045 770" stroke="#8a8a8a" strokeWidth={10} fill="none" opacity={0.7} />
          </g>
          {/* stranger's arm + bag */}
          <path d={`M 1100 960 L ${armX} 1010`} stroke="#3b2a22" strokeWidth={56} strokeLinecap="round" />
          <circle cx={armX - 20} cy={1018} r={30} fill="#6a4632" />
          {!withAndre && <Bag x={bagX} y={bagY} rot={-6} />}
          </g>
          {/* Andre, chest-up close-up */}
          <path d="M 80 1920 L 120 1330 Q 160 1200 330 1180 Q 520 1190 560 1330 L 620 1920 Z" fill={C.tan} />
          <path d="M 230 1200 L 300 1290 L 360 1195" stroke={C.tanDark} strokeWidth={22} fill="none" strokeLinejoin="round" />
          <line x1={300} y1={1290} x2={300} y2={1920} stroke={C.tanDark} strokeWidth={8} />
          <AndreHeadSide cx={330} cy={930} r={150} look={look} tilt={-3} />
          {/* Andre's arm and hand */}
          <path d={`M 470 1330 Q ${(470 + aHandX) / 2} ${Math.max(aHandY, 1300) + 60} ${aHandX - 30} ${aHandY + 20}`} stroke={C.tan} strokeWidth={70} fill="none" strokeLinecap="round" />
          {withAndre && <Bag x={bagX} y={bagY} rot={4} />}
          <ellipse cx={aHandX} cy={aHandY} rx={44} ry={36} fill={C.skin} />
        </g>
      </svg>
      {/* POINT A -> POINT B */}
      <div style={{position: 'absolute', top: 290, left: 0, width: '100%', opacity: gOpacity}}>
        <svg width="1080" height="200" viewBox="0 0 1080 200">
          <line x1={210} y1={100} x2={210 + 660 * prog} y2={100} stroke={C.yellow} strokeWidth={8} strokeDasharray="22 16" />
          {[['A', 160], ['B', 920]].map(([l, x], i) => (
            <g key={l} opacity={i === 0 || prog > 0.95 ? 1 : 0.35}>
              <circle cx={x as number} cy={100} r={58} fill="#1a0f14" stroke={C.yellow} strokeWidth={8} />
              <text x={x as number} y={124} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={66} fill={C.cream}>{l}</text>
            </g>
          ))}
          <g transform={`translate(${210 + 660 * prog} 100)`}>
            <rect x={-26} y={-30} width={52} height={52} rx={4} fill="#b2865a" stroke="#1a0f14" strokeWidth={4} />
          </g>
        </svg>
        <div style={{textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, color: C.cream, fontSize: 40, letterSpacing: 8,
          textShadow: '0 3px 10px rgba(0,0,0,0.8)'}}>DON'T OPEN IT</div>
      </div>
    </AbsoluteFill>
  );
};
