import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random, spring, useVideoConfig} from 'remotion';
import {C, T, FONT, textStroke, OUTLINE} from '../theme';
import {SceneProps} from '../lib';
import {Bag, Blur} from '../components/Props';
import {AndreHeadSide} from '../components/Andre';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};

/** Rank title (ep1: "Rank one is the runner.") – five rank bars rise, bar 1 slams on with a runner icon. */
export const makeRankTitle = (rank: number, keyWord: string, pose: 'run' | 'stand' | 'cross'): React.FC<SceneProps> => ({wf}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lit = f >= wf(keyWord) - 3;
  const slam = spring({frame: f - (wf(keyWord) - 3), fps, config: {damping: 9, stiffness: 180}});
  const shake = lit && f < wf(keyWord) + 8 ? Math.sin(f * 4) * 10 : 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #4a2236 0%, #1a0a14 60%, #070306 100%)'}}>
      <AbsoluteFill style={{background: 'conic-gradient(from 170deg at 30% -5%, transparent 0deg, rgba(255,200,120,0.14) 10deg, transparent 22deg)'}} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{transform: `translateX(${shake}px)`}}>
        {[0, 1, 2, 3, 4].map((i) => {
          const rise = spring({frame: f - i * 3, fps, config: {damping: 14}});
          const h = (180 + i * 140) * rise;
          const x = 130 + i * 170;
          const on = i < rank - 1 || (i === rank - 1 && lit);
          return (
            <g key={i}>
              <rect x={x} y={1500 - h} width={140} height={h} rx={10}
                fill={on ? C.yellow : i === 4 ? '#6a1c28' : '#3c2034'} stroke={on ? '#fff3b0' : '#6b4060'} strokeWidth={4} />
              {on && i === rank - 1 && <rect x={x - 20} y={1500 - h - 20} width={180} height={h + 40} rx={20} fill={C.yellow} opacity={0.25 * slam} />}
            </g>
          );
        })}
        {/* runner icon on bar 1 */}
        <g transform={`translate(${200 + (rank - 1) * 170} ${1300 - (rank - 1) * 140 - 30 * slam}) scale(${lit ? slam : 0})`}>
          <circle cx={0} cy={-110} r={26} fill={OUTLINE} />
          {pose === 'run'
            ? <path d="M 0 -80 L -8 -20 M -8 -20 L -40 20 L -30 60 M -8 -20 L 30 10 L 50 55 M -2 -70 L -40 -40 L -60 -60 M -2 -70 L 35 -55 L 55 -80" stroke={OUTLINE} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            : pose === 'cross'
            ? <path d="M 0 -80 L 0 -15 M 0 -15 L -26 60 M 0 -15 L 26 60 M -30 -60 L 30 -40 M 30 -60 L -30 -40" stroke={OUTLINE} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            : <path d="M 0 -80 L 0 -15 M 0 -15 L -18 60 M 0 -15 L 18 60 M 0 -68 L -30 -30 L -8 -10 M 0 -68 L 30 -30 L 8 -10" stroke={OUTLINE} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
        </g>
        <rect x={60} y={1500} width={960} height={10} fill="#6b4060" />
      </svg>
      <div style={{position: 'absolute', top: 1560, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 64,
        color: T.cream, letterSpacing: 6, ...textStroke(6), opacity: interpolate(f, [4, 12], [0, 1], cl)}}>
        RANK <span style={{color: T.yellow}}>{rank}</span> OF 5
      </div>
    </AbsoluteFill>
  );
};

/** 2.2 "You take a package from point A to point B." – hand-off at the payphone, A→B route. */
export const SceneHandoff: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const sx = (random(`s2x${Math.floor(f / 3)}`) - 0.5) * 7;
  const sy = (random(`s2y${Math.floor(f / 3)}`) - 0.5) * 7;
  const push = interpolate(f, [0, len], [1.0, 1.08]);
  const armX = interpolate(f, [0, 16], [1180, 790], io);
  const handReach = interpolate(f, [8, 26], [0, 1], io);
  const handX = interpolate(handReach, [0, 1], [430, 720]);
  const handY = interpolate(handReach, [0, 1], [1500, 1150]);
  const withAndre = f >= wf('package');
  const takeBack = interpolate(f, [wf('package'), wf('package') + 16], [0, 1], io);
  const bagX = withAndre ? interpolate(takeBack, [0, 1], [720, 520]) : armX - 70;
  const bagY = withAndre ? interpolate(takeBack, [0, 1], [1080, 1180]) : 1080;
  const aHandX = withAndre ? bagX + 10 : handX;
  const aHandY = withAndre ? bagY + 70 : handY;
  const retract = withAndre ? interpolate(takeBack, [0, 1], [0, 400]) : 0;
  const prog = interpolate(f, [wf('from'), wf('b') + 6], [0, 1], io);
  const gOp = interpolate(f, [wf('from') - 4, wf('from') + 2], [0, 1], cl);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <Blur id="h2a" v={2.6} /><Blur id="h2b" v={1.2} />
          <linearGradient id="wall2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2b671" /><stop offset="1" stopColor="#b8644f" /></linearGradient>
          <linearGradient id="car2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a2c3a" /><stop offset="1" stopColor="#4a1520" /></linearGradient>
        </defs>
        <g transform={`translate(${sx} ${sy}) translate(540 960) scale(${push}) translate(-540 -960)`}>
          <g filter="url(#h2a)">
            <rect width="1080" height="1920" fill="url(#wall2)" />
            {[0, 1, 2].map((i) => <polygon key={i} points={`${-200 + i * 260},0 ${-60 + i * 260},0 ${260 + i * 260},1920 ${120 + i * 260},1920`} fill="#fff1c9" opacity={0.12} />)}
            <rect x={60} y={600} width={300} height={70} fill="#2e5a8c" />
            <rect x={80} y={670} width={260} height={480} rx={18} fill="#8e9097" />
            <rect x={96} y={686} width={228} height={448} rx={12} fill="#a9abb1" />
            <rect x={130} y={720} width={70} height={230} rx={30} fill="#2a2a2e" />
            {Array.from({length: 12}, (_, i) => <rect key={i} x={228 + (i % 3) * 28} y={760 + Math.floor(i / 3) * 34} width={20} height={22} rx={4} fill="#3c3c42" />)}
          </g>
          <g filter="url(#h2b)">
            <path d="M 600 760 L 760 700 L 1080 700 L 1080 1640 L 600 1640 Z" fill="url(#car2)" />
            <path d="M 640 790 L 770 735 L 1080 735 L 1080 1020 L 640 1020 Z" fill="#170b10" />
            <path d="M 600 760 L 760 700 L 1080 700" stroke="#d9d2c4" strokeWidth={10} fill="none" />
            <rect x={600} y={1030} width={480} height={12} fill="#d9d2c4" />
            <path d="M 900 1020 Q 930 880 1020 860 L 1080 860 L 1080 1020 Z" fill="#2b1c18" />
            <ellipse cx={985} cy={820} rx={60} ry={70} fill="#3a2418" />
            <path d={`M 1100 960 L ${armX + retract} 1010`} stroke="#3b2a22" strokeWidth={56} strokeLinecap="round" />
            <circle cx={armX + retract - 20} cy={1018} r={30} fill="#6a4632" />
            {!withAndre && <Bag x={bagX} y={bagY} rot={-6} />}
          </g>
          <path d="M 80 1920 L 120 1330 Q 160 1200 330 1180 Q 520 1190 560 1330 L 620 1920 Z" fill={C.tan} />
          <path d="M 230 1200 L 300 1290 L 360 1195" stroke={C.tanDark} strokeWidth={22} fill="none" strokeLinejoin="round" />
          <AndreHeadSide cx={330} cy={930} r={150} look={withAndre ? -1 : 0.3} tilt={-3} />
          <path d={`M 470 1330 Q ${(470 + aHandX) / 2} ${Math.max(aHandY, 1300) + 60} ${aHandX - 30} ${aHandY + 20}`} stroke={C.tan} strokeWidth={70} fill="none" strokeLinecap="round" />
          {withAndre && <Bag x={bagX} y={bagY} rot={4} />}
          <ellipse cx={aHandX} cy={aHandY} rx={44} ry={36} fill={C.skin} />
        </g>
        {/* A → B route, lower third */}
        <g opacity={gOp} transform="translate(0 1560)">
          <rect x={60} y={-10} width={960} height={220} rx={30} fill="#140a10" opacity={0.7} />
          <line x1={210} y1={100} x2={210 + 660 * prog} y2={100} stroke={T.yellow} strokeWidth={10} strokeDasharray="24 16" />
          {([['A', 160], ['B', 920]] as const).map(([l, x], i) => (
            <g key={l} opacity={i === 0 || prog > 0.95 ? 1 : 0.4}>
              <circle cx={x} cy={100} r={64} fill="#1a0f14" stroke={T.yellow} strokeWidth={8} />
              <text x={x} y={128} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={T.cream}>{l}</text>
            </g>
          ))}
          <rect x={184 + 660 * prog} y={70} width={52} height={52} rx={4} fill="#b2865a" stroke="#1a0f14" strokeWidth={4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** 2.3 "You don't open it, and you definitely don't ask what's inside." – bag close-up: flap lifts, snaps shut, ominous glow. */
export const SceneBag: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const flap = interpolate(f, [wf('open') - 6, wf('open') + 8, wf('definitely') - 2, wf('definitely') + 3], [0, 0.9, 0.9, 0], cl);
  const snapShake = f > wf('definitely') && f < wf('definitely') + 10 ? Math.sin(f * 5) * 8 : 0;
  const glow = interpolate(f, [wf('inside') - 4, wf('inside') + 14], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.12]) + glow * 0.06;
  const tremble = Math.sin(f / 2.3) * 1.5;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #5a3326 0%, #24120f 60%, #0d0606 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(${540 + snapShake} 1150) scale(${push}) translate(-540 -1150)`}>
          {/* red glow leaking out of the bag */}
          <ellipse cx={540} cy={820} rx={260} ry={120} fill={T.red} opacity={0.35 * glow} />
          <ellipse cx={540} cy={860} rx={150} ry={60} fill="#ffb0a0" opacity={0.4 * glow} />
          <g transform={`translate(0 ${tremble})`}>
            <Bag x={540} y={1100} s={3.2} flap={flap} />
            {/* fingers gripping the sides */}
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={290} y={1020 + i * 75} width={110} height={62} rx={31} fill={C.skin} />
                <rect x={680} y={1020 + i * 75} width={110} height={62} rx={31} fill={C.skin} />
              </g>
            ))}
            {/* thumb reaching for the flap on "open" */}
            {flap > 0.05 && <ellipse cx={400} cy={interpolate(flap, [0, 0.9], [880, 800])} rx={34} ry={46} fill={C.skin} opacity={Math.min(1, flap * 3)} />}
          </g>
          <path d="M 0 1920 L 160 1500 Q 540 1400 920 1500 L 1080 1920 Z" fill={C.tan} />
        </g>
      </svg>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, rgba(255,77,77,${0.25 * glow}), rgba(0,0,0,0) 60%)`}} />
    </AbsoluteFill>
  );
};

export const SceneRankTitle = makeRankTitle(1, 'runner', 'run');
