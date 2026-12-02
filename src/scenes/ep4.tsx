import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random, spring, useVideoConfig} from 'remotion';
import {C, T, FONT, textStroke} from '../theme';
import {SceneProps} from '../lib';
import {Bill} from '../components/Props';
import {AndreFront, AndreHeadSide} from '../components/Andre';
import {MarcusFront, M} from '../components/Marcus';
import {RAY, Polaroid, Figure} from './ep3a';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};
const MOM = {skin: '#6a4430', hair: '#1c1210', dress: '#7a4a6a', dressDark: '#5a3450'};

/** Andre's mom, side profile facing left. look < 0 = eyes down. */
const MomSide: React.FC<{cx: number; cy: number; r: number; look?: number; smile?: number}> = ({cx, cy, r, look = 0, smile = 0}) => {
  const k = r / 100;
  return (
    <g>
      <path d={`M ${cx - 230 * k} ${cy + 700 * k} Q ${cx - 220 * k} ${cy + 200 * k} ${cx} ${cy + 170 * k} Q ${cx + 220 * k} ${cy + 200 * k} ${cx + 230 * k} ${cy + 700 * k} Z`} fill={MOM.dress} />
      <rect x={cx - 35 * k} y={cy + 60 * k} width={70 * k} height={130 * k} fill={MOM.skin} />
      <circle cx={cx + 75 * k} cy={cy - 60 * k} r={55 * k} fill={MOM.hair} />
      <circle cx={cx} cy={cy} r={r} fill={MOM.skin} />
      <ellipse cx={cx - 25 * k} cy={cy + 28 * k} rx={80 * k} ry={70 * k} fill={MOM.skin} />
      <path d={`M ${cx + 100 * k} ${cy + 10 * k} Q ${cx + 100 * k} ${cy - 110 * k} ${cx - 20 * k} ${cy - 105 * k} Q ${cx - 95 * k} ${cy - 95 * k} ${cx - 98 * k} ${cy - 30 * k} Q ${cx - 30 * k} ${cy - 70 * k} ${cx + 50 * k} ${cy - 40 * k} L ${cx + 70 * k} ${cy + 20 * k} Z`} fill={MOM.hair} />
      <circle cx={cx + 22 * k} cy={cy + 38 * k} r={8 * k} fill={T.yellow} />
      <path d={`M ${cx - 95 * k} ${cy + 5 * k} Q ${cx - 120 * k} ${cy + 30 * k} ${cx - 98 * k} ${cy + 40 * k}`} fill={MOM.skin} stroke={MOM.skin} strokeWidth={6 * k} />
      <ellipse cx={cx - 62 * k} cy={cy - 5 * k} rx={13 * k} ry={(8 - 4 * Math.max(0, -look)) * k} fill="#f3e6d0" />
      <circle cx={cx - 66 * k} cy={cy - 3 * k + Math.max(0, -look) * 6 * k} r={6 * k} fill="#1a0e0a" />
      <path d={`M ${cx - 80 * k} ${cy - 22 * k} Q ${cx - 62 * k} ${cy - 30 * k - 4 * smile * k} ${cx - 44 * k} ${cy - 22 * k}`} stroke={MOM.hair} strokeWidth={5 * k} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 95 * k} ${cy + 62 * k} Q ${cx - 82 * k} ${cy + (64 + 8 * smile) * k} ${cx - 68 * k} ${cy + 60 * k}`} stroke="#2a150e" strokeWidth={5 * k} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** E4 0.1 "Last time... Andre paid for his friend's mistake." – Andre's hand slides the cash to Ray's hand; red pulse on "mistake". */
export const SceneRecapPay: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const slide = interpolate(f, [4, wf('friend\'s')], [0, 1], io);
  const red = interpolate(f, [wf('mistake') - 2, wf('mistake') + 14], [0.6, 0], cl) * (f > wf('mistake') - 2 ? 1 : 0);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #24402f 0%, #0c140e 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <path d={`M -100 1300 L ${interpolate(slide, [0, 1], [200, 420])} 1250`} stroke={C.tan} strokeWidth={130} strokeLinecap="round" />
        <g transform={`translate(${interpolate(slide, [0, 1], [320, 600])} 1220)`}>
          {Array.from({length: 8}, (_, i) => <Bill key={i} x={0} y={-i * 12} s={1.1} />)}
        </g>
        <ellipse cx={interpolate(slide, [0, 1], [240, 470])} cy={1250} rx={70} ry={56} fill={C.skin} />
        <path d="M 1200 1150 L 860 1180" stroke={RAY.jacket} strokeWidth={130} strokeLinecap="round" />
        <ellipse cx={820} cy={1185} rx={70} ry={56} fill="#7a4a32" />
      </svg>
      <AbsoluteFill style={{background: T.red, opacity: red, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** E4 1.1 "One night, the police raid Marcus's house." – cruisers light up the house, the door flies open on "raid". */
export const SceneRaid: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const red = Math.floor(f / 4) % 2 === 0;
  const lights = interpolate(f, [wf('police') - 6, wf('police') + 4], [0, 1], cl);
  const door = interpolate(f, [wf('raid') - 2, wf('raid') + 5], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const shake = f > wf('raid') - 2 && f < wf('raid') + 10 ? Math.sin(f * 4) * 12 : 0;
  return (
    <AbsoluteFill style={{background: '#08060e'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{transform: `translateX(${shake}px)`}}>
        <rect width="1080" height="1100" fill="#100a1c" />
        {/* Marcus's house */}
        <rect x={140} y={700} width={800} height={520} fill="#2a2230" />
        <polygon points="100,700 540,480 980,700" fill="#1c1622" />
        <rect x={220} y={820} width={160} height={140} fill="#ffcf7a" opacity={0.35} />
        <rect x={700} y={820} width={160} height={140} fill="#ffcf7a" opacity={0.35} />
        <rect x={470} y={900} width={140} height={320} fill="#ffe7b0" opacity={0.7 * door} />
        <g transform={`rotate(${-80 * door} 470 1220) translate(${door * -20} 0)`}><rect x={470} y={900} width={140} height={320} fill="#4a2a20" /></g>
        <rect y={1220} width="1080" height="700" fill="#16121a" />
        {/* cruisers */}
        {[[-60, 1450], [760, 1520]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={0} y={-90} width={420} height={90} rx={20} fill="#f2efe8" />
            <rect x={80} y={-150} width={240} height={70} rx={16} fill="#26323f" />
            <rect x={140} y={-170} width={120} height={22} rx={6} fill={(red ? i === 0 : i === 1) ? T.red : '#2f6bff'} opacity={lights} />
            <circle cx={90} cy={0} r={40} fill="#0b0a0c" /><circle cx={330} cy={0} r={40} fill="#0b0a0c" />
          </g>
        ))}
      </svg>
      <AbsoluteFill style={{background: red ? 'radial-gradient(circle at 20% 70%, rgba(255,40,60,0.7), rgba(0,0,0,0) 60%)' : 'radial-gradient(circle at 80% 70%, rgba(50,110,255,0.7), rgba(0,0,0,0) 60%)', opacity: lights * 0.7, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** E4 1.2 "Marcus goes away for ten years." – bars slide shut over Marcus, the year counter runs 1984 → 1994. */
export const SceneTenYears: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const bars = interpolate(f, [wf('goes') - 4, wf('away') + 4], [0, 1], {...cl, easing: Easing.out(Easing.bounce)});
  const year = Math.round(interpolate(f, [wf('ten') - 2, wf('years') + 14], [1984, 1994], cl));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a2a34 0%, #0a0a0e 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <MarcusFront cx={540} cy={1000} r={170} smile={-0.2} />
        {Array.from({length: 7}, (_, i) => {
          const fromLeft = i < 4;
          const target = 90 + i * 150;
          const x = fromLeft ? interpolate(bars, [0, 1], [-200 - i * 40, target]) : interpolate(bars, [0, 1], [1280 + i * 40, target]);
          return <rect key={i} x={x - 18} y={560} width={36} height={1200} rx={10} fill="#5a5a64" stroke="#2a2a30" strokeWidth={4} />;
        })}
        <rect x={0} y={620} width={1080} height={30} fill="#5a5a64" opacity={bars} />
        <rect x={0} y={1640} width={1080} height={30} fill="#5a5a64" opacity={bars} />
      </svg>
      <div style={{position: 'absolute', top: 1440, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 130, background: 'rgba(10,10,14,0.75)', color: year === 1994 ? T.red : T.cream, ...textStroke(10),
        opacity: interpolate(f, [wf('ten') - 4, wf('ten')], [0, 1], cl)}}>{year}</div>
    </AbsoluteFill>
  );
};

/** E4 1.3 "And somebody has to take his place." – Marcus's empty leather chair; Andre steps in and sits on "place". */
export const SceneEmptyChair: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const walk = interpolate(f, [wf('somebody'), wf('place')], [0, 1], io);
  const glow = interpolate(f, [wf('place') - 2, wf('place') + 10], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.08]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a2026 0%, #10080a 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <ellipse cx={540} cy={1000} rx={420} ry={520} fill={T.yellow} opacity={0.12 * glow} />
          {/* desk */}
          <rect x={60} y={1380} width={960} height={70} fill="#3a2418" />
          <rect x={90} y={1450} width={60} height={400} fill="#2a1a12" /><rect x={930} y={1450} width={60} height={400} fill="#2a1a12" />
          {/* leather chair */}
          <path d="M 330 1380 L 340 760 Q 540 680 740 760 L 750 1380 Z" fill={M.jacket} />
          {Array.from({length: 3}, (_, r) => Array.from({length: 3}, (_, c) => <circle key={`${r}-${c}`} cx={420 + c * 120} cy={860 + r * 150} r={10} fill={M.jacketDark} />))}
          {/* Andre walks in from the right and sits */}
          {walk > 0 && (
            <g transform={`translate(${interpolate(walk, [0, 1], [1250, 540])} ${interpolate(walk, [0.7, 1], [0, 60], cl)})`}>
              <path d="M -110 1380 Q -120 1060 0 1040 Q 120 1060 110 1380 Z" fill={C.tan} />
              <rect x={-25} y={990} width={50} height={60} fill={C.skin} />
              <ellipse cx={0} cy={940} rx={70} ry={78} fill={C.skin} />
              <path d="M -72 920 L -64 800 Q 0 784 64 800 L 72 920 Z" fill={C.hair} />
              <ellipse cx={-24} cy={945} rx={10} ry={6} fill="#f3e6d0" /><ellipse cx={24} cy={945} rx={10} ry={6} fill="#f3e6d0" />
              <circle cx={-24} cy={946} r={4.5} fill="#1a0e0a" /><circle cx={24} cy={946} r={4.5} fill="#1a0e0a" />
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 2.2 "He doesn't touch the street anymore... he deals with the people above it." – tilt up from the street crowd to shadow figures above. */
export const SceneAbove: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const tilt = interpolate(f, [wf('deals') - 6, wf('above') + 6], [0, 1], io);
  const camY = tilt * 900;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#06040a, #1a1028)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(0 ${camY})`}>
          {/* top floor: shadow figures around a table, lit from above */}
          <rect x={60} y={-260} width={960} height={620} fill="#140e1c" />
          <ellipse cx={540} cy={240} rx={360} ry={60} fill="#3a2418" />
          <polygon points="470,-200 610,-200 860,240 220,240" fill="#ffcf7a" opacity={0.1} />
          {[260, 420, 660, 820].map((x, i) => (
            <g key={i} opacity={tilt}><circle cx={x} cy={80} r={46} fill="#06040a" /><path d={`M ${x - 70} 240 Q ${x - 70} 130 ${x} 130 Q ${x + 70} 130 ${x + 70} 240 Z`} fill="#06040a" /></g>
          ))}
          <Figure x={540} y={330} s={0.45} look={-0.5} />
          {/* floor slab */}
          <rect x={0} y={360} width={1080} height={60} fill="#2a2234" />
          {/* street far below */}
          <rect x={0} y={1500} width={1080} height={500} fill="#1f1820" />
          {Array.from({length: 9}, (_, i) => (
            <g key={i} transform={`translate(${80 + i * 115} 1640) scale(0.28)`}>
              <circle cx={0} cy={-540} r={60} fill="#3a2a40" /><path d="M 0 -230 L 0 -440" stroke="#3a2a40" strokeWidth={120} strokeLinecap="round" />
              <path d="M -20 0 L -10 -230 M 25 0 L 15 -230" stroke="#2a2a3a" strokeWidth={44} />
            </g>
          ))}
          <ellipse cx={540} cy={1660} rx={500} ry={60} fill="#ffcf7a" opacity={0.08} />
        </g>
        {/* while still on the street: Andre's hands pulled back, "no touch" */}
        <g opacity={1 - tilt}>
          <rect x={300} y={1180} width={480} height={20} fill={T.red} opacity={interpolate(f, [wf('touch') - 2, wf('touch') + 6], [0, 0.6], cl)} rx={10} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 2.3 "Fewer people... and much bigger money." – crowd thins out to one, then the briefcase opens in a golden glow. */
export const SceneBigMoney: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const thin = interpolate(f, [wf('fewer') - 2, wf('much') - 4], [0, 1], cl);
  const open = spring({frame: f - (wf('much') - 2), fps, config: {damping: 14}});
  const push = interpolate(f, [wf('bigger'), len], [1, 1.12], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2a2030 0%, #0a060c 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* crowd thinning */}
        {Array.from({length: 9}, (_, i) => {
          const keep = i === 4;
          const op = keep ? 1 : 1 - interpolate(thin, [i / 10, i / 10 + 0.3], [0, 1], cl);
          return (
            <g key={i} transform={`translate(${100 + i * 110} 880) scale(0.32)`} opacity={op * (1 - 0.8 * (f > wf('much') - 2 ? 1 : 0)) + (keep ? 0 : 0)}>
              <circle cx={0} cy={-540} r={60} fill={keep ? C.tan : '#4a3a50'} /><path d="M 0 -230 L 0 -440" stroke={keep ? C.tan : '#4a3a50'} strokeWidth={120} strokeLinecap="round" />
            </g>
          );
        })}
        <g transform={`translate(540 1350) scale(${push})`}>
          <ellipse cx={0} cy={-60} rx={520 * open} ry={300 * open} fill={T.yellow} opacity={0.18} />
          {/* case body */}
          <rect x={-380} y={-40} width={760} height={300} rx={20} fill="#2a1c14" />
          <rect x={-360} y={-20} width={720} height={260} rx={12} fill="#1a120c" />
          {open > 0.2 && Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, c) => (
            <Bill key={`${r}-${c}`} x={-290 + c * 116} y={20 + r * 56} s={0.66} />
          )))}
          {/* lid */}
          <g transform={`translate(0 ${-300 * open}) scale(1 ${1 - 0.55 * open})`}>
            <rect x={-380} y={-40} width={760} height={300} rx={20} fill="#3a2618" />
            <rect x={-60} y={-40} width={120} height={30} rx={8} fill={M.gold} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 3.1 "Andre meets the supplier in a quiet warehouse by the harbor." – harbour at night, cranes, the warehouse door opens in light. */
export const SceneWarehouse: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const door = interpolate(f, [wf('warehouse') - 4, wf('warehouse') + 16], [0, 1], io);
  const drive = interpolate(f, [0, wf('supplier')], [0, 1], io);
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#05060e, #141a2a 55%, #0a0e18 55%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1200) scale(${push}) translate(-540 -1200)`}>
          {/* cranes */}
          {[120, 860].map((x, i) => (
            <g key={x} stroke="#1c2234" strokeWidth={16} fill="none">
              <path d={`M ${x} 1050 L ${x} 520 L ${x + (i ? -320 : 320)} 520 M ${x} 600 L ${x + (i ? -260 : 260)} 520 M ${x + (i ? -240 : 240)} 520 L ${x + (i ? -240 : 240)} 700`} />
            </g>
          ))}
          <circle cx={120} cy={510} r={8} fill={T.red} opacity={Math.floor(f / 10) % 2} />
          {/* water reflections */}
          {Array.from({length: 14}, (_, i) => <rect key={i} x={(random(`wx${i}`) * 1080 + f * 2) % 1180 - 100} y={1100 + random(`wy${i}`) * 800} width={80 + random(`ww${i}`) * 120} height={4} fill="#ffcf7a" opacity={0.18} />)}
          {/* warehouse */}
          <rect x={220} y={700} width={640} height={400} fill="#1a1e2a" />
          <polygon points="200,700 540,600 880,700" fill="#141824" />
          <rect x={420} y={860} width={240} height={240} fill="#fff3d0" opacity={door} />
          <rect x={420} y={860 - door * 200} width={240} height={240} fill="#2a2e3a" />
          <polygon points={`420,1100 660,1100 ${760 + 200 * door},1500 ${320 - 200 * door},1500`} fill="#fff3d0" opacity={0.18 * door} />
          {/* Andre's car pulling up, headlights */}
          <g transform={`translate(${interpolate(drive, [0, 1], [-300, 360])} 1380) scale(0.5)`}>
            <path d="M -320 0 L -300 -110 L -150 -130 L -60 -210 L 200 -210 L 300 -120 L 330 0 Z" fill="#c8202e" />
            <circle cx={-200} cy={10} r={56} fill="#0b0a0c" /><circle cx={200} cy={10} r={56} fill="#0b0a0c" />
            <polygon points="330,-60 900,-200 900,120" fill="#fff6d0" opacity={0.18} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 3.2 "The man barely speaks... he just watches Andre's hands." – the supplier's eyes in the dark, then Andre's hands frozen on the table. */
export const SceneWatchingHands: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const cut = wf('watches') - 2;
  if (f < cut) {
    const push = interpolate(f, [0, cut], [1, 1.15]);
    const blink = f % 70 > 66;
    return (
      <AbsoluteFill style={{background: '#050407'}}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <g transform={`translate(540 1050) scale(${push}) translate(-540 -1050)`}>
            <ellipse cx={540} cy={1060} rx={260} ry={320} fill="#1a1416" />
            <path d="M 220 900 Q 540 760 860 900 L 880 950 L 200 950 Z" fill="#0a0809" />
            <rect x={300} y={1000} width={480} height={60} fill="#fff3d0" opacity={0.08} />
            {[-110, 110].map((dx) => (
              <g key={dx}>
                <ellipse cx={540 + dx} cy={1030} rx={44} ry={blink ? 3 : 16} fill="#e8dcc8" />
                {!blink && <circle cx={540 + dx + 10} cy={1032} r={12} fill="#120a0a" />}
              </g>
            ))}
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const tremble = Math.sin(f * 2.4) * 2;
  const push = interpolate(g, [0, len - cut], [1, 1.12]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #3a2a1e 0%, #0c0806 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1250) scale(${push}) translate(-540 -1250)`}>
          <rect x={0} y={1100} width={1080} height={820} fill="#3a2418" />
          {[[-1, 330], [1, 750]].map(([side, x]) => (
            <g key={x} transform={`translate(${x + tremble} 1250)`}>
              <path d={`M ${side * 420} 600 L ${side * 60} 60`} stroke={C.tan} strokeWidth={150} strokeLinecap="round" />
              <ellipse cx={0} cy={0} rx={120} ry={80} fill={C.skin} />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={-100 + i * 52} y={-170 + Math.abs(i - 1.5) * 18} width={42} height={130} rx={21} fill={C.skin} />)}
              <rect x={side * 110 - 22} y={-60} width={44} height={100} rx={22} fill={C.skin} transform={`rotate(${side * -40} ${side * 110} 0)`} />
            </g>
          ))}
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** E4 3.3 "One wrong word in here... and you disappear." – Andre in the warehouse light; on "disappear" the light dies and he fades. */
export const SceneDisappear: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [wf('wrong') - 4, wf('disappear') - 2], [1, 1.15], io);
  const gone = interpolate(f, [wf('disappear') - 2, wf('disappear') + 4], [0, 1], cl);
  const fade = interpolate(f, [wf('disappear'), len], [1, 0], cl);
  return (
    <AbsoluteFill style={{background: '#040306'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`} opacity={1 - gone}>
          <line x1={540} y1={400} x2={540} y2={700} stroke="#222" strokeWidth={6} />
          <path d="M 460 700 L 620 700 L 580 660 L 500 660 Z" fill="#3a3a40" />
          <polygon points="470,700 610,700 860,1700 220,1700" fill="#fff3d0" opacity={0.14} />
          <ellipse cx={540} cy={1700} rx={300} ry={50} fill="#fff3d0" opacity={0.15} />
        </g>
        <g opacity={fade} transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <Figure x={540} y={1700} s={1.05} look={-0.8} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const House: React.FC = () => (
  <g>
    <rect x={160} y={860} width={760} height={460} fill="#f0d8b8" />
    <polygon points="120,860 540,620 960,860" fill="#b8644f" />
    <rect x={240} y={960} width={170} height={150} fill="#7aa0c8" /><rect x={670} y={960} width={170} height={150} fill="#7aa0c8" />
    <rect x={470} y={1080} width={140} height={240} fill="#8a4a3a" />
    <rect x={0} y={1320} width={1080} height={600} fill="#5a8a4a" />
    <polygon points="470,1320 610,1320 700,1920 380,1920" fill="#d8c8a8" />
    {[120, 960].map((x) => <g key={x}><rect x={x - 10} y={1060} width={20} height={260} fill="#4a3020" /><circle cx={x} cy={1040} r={90} fill="#3a7a3a" /></g>)}
  </g>
);

/** E4 4.1 "Andre buys a house for his mom." – sunny house; keys change hands, Mom smiles on "mom". */
export const SceneHouseMom: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const momIn = interpolate(f, [wf('house') - 4, wf('mom')], [0, 1], io);
  const push = interpolate(f, [0, len], [1, 1.08]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#8ac0e0, #f0d8b0)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <House />
          <g transform={`translate(${interpolate(momIn, [0, 1], [1300, 700])} 1250) scale(0.5)`}>
            <MomSide cx={0} cy={0} r={100} smile={momIn} />
          </g>
          <Figure x={360} y={1620} s={0.85} look={0.6} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 4.2 "She never asks where the money comes from." – kitchen table, envelope of cash; Mom glances at it, then turns away. */
export const SceneNoQuestions: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const glance = interpolate(f, [wf('asks') - 4, wf('asks') + 4, wf('money') + 2, wf('money') + 10], [0, 1, 1, 0], cl);
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#e8c890, #a87050)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${push}) translate(-540 -1300)`}>
          <rect x={700} y={600} width={300} height={360} fill="#cfe4f0" stroke="#fff" strokeWidth={14} />
          <rect x={0} y={1350} width={1080} height={600} fill="#7a4a30" />
          <g transform="translate(300 1340) rotate(-6)">
            <rect x={-130} y={-60} width={260} height={110} rx={8} fill="#d8c8a0" stroke="#8a7a5a" strokeWidth={4} />
            {[0, 1, 2].map((i) => <rect key={i} x={-110 + i * 18} y={-90 + i * 4} width={180} height={40} fill="#86a873" stroke="#4f6b45" strokeWidth={3} />)}
          </g>
          <g transform="translate(700 1000) scale(1.4)">
            <g transform={`rotate(${glance * 14} 0 100)`}><MomSide cx={0} cy={0} r={100} look={-glance} /></g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 4.3 "But she stops looking him in the eye." – face to face; on "stops" Mom's eyes drop, Andre's smile fades. */
export const SceneEyes: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [wf('stops') - 4, wf('stops') + 8], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.14], io);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #4a2a1e 0%, #4a2a1e 50%, #3a2236 50%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1150) scale(${push}) translate(-540 -1150)`}>
          <path d="M 20 1920 L 60 1450 Q 120 1320 310 1300 Q 480 1320 520 1450 L 560 1920 Z" fill={C.tan} />
          <AndreHeadSide cx={310} cy={1080} r={170} look={0.6} smile={drop < 0.5} />
          <g transform="translate(780 1060) scale(1.7) rotate(0)">
            <g transform={`rotate(${drop * 12} 0 100)`}><MomSide cx={0} cy={0} r={100} look={-drop} /></g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 5.1 "Then he hears a rumor... Ray has been talking to the police." – the phone rings; the polaroid, Ray's half washed red/blue on "police". */
export const SceneRumor: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const ring = f < wf('rumor') + 6 ? Math.sin(f * 2) * 8 : 0;
  const photo = interpolate(f, [wf('ray') - 4, wf('ray') + 8], [0, 1], {...cl, easing: Easing.out(Easing.back(1.4))});
  const cop = f > wf('police') - 2;
  const red = Math.floor(f / 4) % 2 === 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a1a24 0%, #0a0608 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* wall phone */}
        <g transform={`translate(200 ${780}) rotate(${ring})`} opacity={1 - 0.6 * photo}>
          <rect x={-80} y={-160} width={160} height={300} rx={20} fill="#c8a070" />
          <path d="M -60 -150 Q -100 0 -60 150" stroke="#2a1a14" strokeWidth={40} fill="none" strokeLinecap="round" />
          <path d="M 0 140 Q 40 300 -40 420 Q -100 500 0 560" stroke="#2a1a14" strokeWidth={6} fill="none" />
        </g>
        <g transform={`translate(0 ${(1 - photo) * 600})`} opacity={photo}>
          <Polaroid x={600} y={1180} rot={4} s={1.3} />
          {cop && <rect x={600} y={880} width={240} height={440} fill={red ? T.red : '#2f6bff'} opacity={0.45} transform="rotate(4 600 1180)" />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E4 5.2 "And Andre has to decide what kind of man he is." – split-lit close-up; the light shifts across his face on "man". */
export const SceneDecide: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const shift = interpolate(f, [wf('decide') - 4, wf('man') + 10], [0, 1], io);
  const push = interpolate(f, [0, len], [1, 1.2], io);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a3040 0%, #140a10 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="split" x1="0" y1="0" x2="1" y2="0">
            <stop offset={0.32 + 0.36 * shift} stopColor="#ffcf86" stopOpacity={0.22} />
            <stop offset={0.32 + 0.36 * shift + 0.03} stopColor="#000" stopOpacity={0.5} />
          </linearGradient>
        </defs>
        <g transform={`translate(540 1050) scale(${push}) translate(-540 -1050)`}>
          <AndreFront cx={540} cy={980} r={150} look={shift > 0.5 ? 0 : -0.5} />
          <rect x={0} y={600} width={1080} height={1400} fill="url(#split)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
