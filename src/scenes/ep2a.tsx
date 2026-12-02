import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {C, T} from '../theme';
import {SceneProps} from '../lib';
import {Blur, Palm} from '../components/Props';
import {AndreHeadSide} from '../components/Andre';
import {MarcusSide, M} from '../components/Marcus';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};

const NightSky: React.FC<{id: string; h?: number}> = ({id, h = 1100}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d0a1e" /><stop offset="0.6" stopColor="#2a1838" /><stop offset="1" stopColor="#5a2a44" />
      </linearGradient>
    </defs>
    <rect width="1080" height={h} fill={`url(#${id})`} />
  </>
);

/** Long 80s luxury sedan, side view facing left. Origin = centre of the body at wheel height. */
export const LuxCar: React.FC<{win?: number; color?: string; tint?: boolean; children?: React.ReactNode}> = ({win = 0, color = '#5a1420', tint, children}) => (
  <g>
    <path d="M -520 0 L -500 -90 L -330 -110 L -230 -200 L 200 -200 L 300 -110 L 500 -95 L 520 0 Z" fill={color} />
    <path d="M -520 -10 L 520 -10 L 520 40 L -520 40 Z" fill="#1a0a0e" />
    <rect x={-520} y={-60} width={1040} height={10} fill="#d9d2c4" />
    {/* windows */}
    <path d="M -215 -188 L -10 -188 L -10 -112 L -310 -112 Z" fill="#0c0a10" />
    <path d="M 10 -188 L 190 -188 L 280 -112 L 10 -112 Z" fill="#0c0a10" />
    <defs><clipPath id="carWin"><path d="M -215 -188 L -10 -188 L -10 -112 L -310 -112 Z" /></clipPath></defs>
    <g clipPath="url(#carWin)">{children}</g>
    {/* driver glass rolling down */}
    <path d={`M -215 ${-188 + 76 * win} L -10 ${-188 + 76 * win} L -10 -112 L ${-310 + 95 * win} -112 Z`} fill={tint ? '#0a0810' : '#2e3a4a'} opacity={tint ? 0.95 : 0.85} />
    <path d="M 10 -188 L 190 -188 L 280 -112 L 10 -112 Z" fill={tint ? '#0a0810' : '#2e3a4a'} opacity={tint ? 0.95 : 0.6} />
    {[-330, 330].map((x) => (
      <g key={x}>
        <circle cx={x} cy={30} r={70} fill="#0b0a0c" />
        <circle cx={x} cy={30} r={42} fill="#c9c2b6" />
        {Array.from({length: 8}, (_, i) => <line key={i} x1={x} y1={30} x2={x + Math.cos(i * 0.785) * 40} y2={30 + Math.sin(i * 0.785) * 40} stroke="#8d8880" strokeWidth={4} />)}
      </g>
    ))}
    <rect x={-530} y={-40} width={40} height={20} rx={6} fill="#ffe7a0" />
    <rect x={500} y={-40} width={26} height={22} rx={4} fill="#c8202e" />
  </g>
);

/** E2 1.1 "The man who paged him is called Marcus." – sedan at the kerb, window rolls down, Marcus revealed. */
export const SceneMarcusCar: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const win = interpolate(f, [6, wf('called')], [0, 1], io);
  const glint = interpolate(f, [wf('marcus'), wf('marcus') + 6, wf('marcus') + 16], [0, 1, 0], cl);
  const push = interpolate(f, [0, len], [1, 1.12]);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs><Blur id="mc1" v={2.5} /></defs>
        <g transform={`translate(540 1200) scale(${push}) translate(-540 -1200)`}>
          <g filter="url(#mc1)">
            <NightSky id="skyMC" h={1050} />
            <path d="M 0 900 L 200 900 L 200 820 L 420 820 L 420 880 L 700 880 L 700 800 L 900 800 L 900 870 L 1080 870 L 1080 1060 L 0 1060 Z" fill="#1c1426" />
            <Palm x={120} y={1050} h={650} lean={20} color="#140e1e" sway={3} />
            <rect x={860} y={700} width={14} height={360} fill="#100a12" />
            <ellipse cx={900} cy={1080} rx={260} ry={50} fill="#ffcf7a" opacity={0.15} />
          </g>
          <rect y={1050} width="1080" height="80" fill="#3a2c36" />
          <rect y={1130} width="1080" height="900" fill="#17121a" />
          <ellipse cx={560} cy={1420} rx={560} ry={30} fill="#000" opacity={0.5} />
          <g transform="translate(560 1360) scale(1.05)">
            <LuxCar win={win}>
              <g transform="translate(-120 -50) scale(0.62)">
                <MarcusSide cx={0} cy={-120} r={100} glint={glint} />
              </g>
            </LuxCar>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 1.2 "Nice car, gold chain, and a voice that never gets loud." – Marcus close-up: lens shine, chain sparkle, slow push. */
export const SceneMarcusClose: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const shine = interpolate(f, [wf('car') - 4, wf('car') + 14], [0, 1], cl);
  const glint = interpolate(f, [wf('chain') - 2, wf('chain') + 6, wf('chain') + 20], [0, 1.4, 0], cl);
  const push = interpolate(f, [wf('voice') - 4, len], [1, 1.14], io);
  const chrome = interpolate(f, [0, len], [-300, 1300]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#1a1020, #3a1a2a)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* blurred car interior / streetlight bokeh */}
        <g style={{filter: 'blur(14px)'}}>
          {Array.from({length: 10}, (_, i) => (
            <circle key={i} cx={random(`mb${i}`) * 1080} cy={650 + random(`mby${i}`) * 900} r={50 + random(`mbr${i}`) * 70} fill={['#ffcf7a', '#e9677a', '#7f6bff'][i % 3]} opacity={0.25} />
          ))}
        </g>
        <polygon points={`${chrome},600 ${chrome + 60},600 ${chrome - 260},1920 ${chrome - 320},1920`} fill="#fff1c9" opacity={0.08} />
        <g transform={`translate(540 1150) scale(${push}) translate(-540 -1150)`}>
          <MarcusSide cx={600} cy={980} r={200} glint={glint} shine={shine > 0 && shine < 1 ? shine : -1} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 1.3 "Marcus doesn't need a runner anymore." – Andre's BMX in the alley, the light on it dies. */
export const SceneBikeDown: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [wf('runner') - 2, len], [1, 0.25], io);
  const spin = interpolate(f, [0, len], [0, 140]);
  const off = f >= wf('anymore') ? 1 : 0; // light snaps off
  return (
    <AbsoluteFill style={{background: '#0d0809'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* brick wall */}
        <rect y={500} width="1080" height="1000" fill="#3a1e1c" />
        {Array.from({length: 18}, (_, r) => Array.from({length: 7}, (_, c) => (
          <rect key={`${r}-${c}`} x={(r % 2) * 80 - 80 + c * 170} y={500 + r * 56} width={160} height={48} fill="#4a2622" />
        )))}
        <rect y={1480} width="1080" height="440" fill="#1a1214" />
        {/* spotlight on the bike */}
        <ellipse cx={540} cy={1250} rx={420} ry={520} fill="#ffcf7a" opacity={0.22 * fade * (1 - 0.8 * off)} />
        <ellipse cx={540} cy={1500} rx={380} ry={50} fill="#ffcf7a" opacity={0.18 * fade * (1 - 0.8 * off)} />
        {/* BMX leaning, then sliding down onto its side */}
        <g transform="translate(540 1490) rotate(-4) translate(-540 -1490)">
          {[[400, 1400], [680, 1400]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={90} fill="none" stroke="#1b1214" strokeWidth={16} />
              {Array.from({length: 9}, (_, k) => {
                const a = (k / 9) * Math.PI * 2 + (i ? (spin * Math.PI) / 180 : 0);
                return <line key={k} x1={x} y1={y} x2={x + Math.cos(a) * 82} y2={y + Math.sin(a) * 82} stroke="#d8d0c2" strokeWidth={3} />;
              })}
            </g>
          ))}
          <path d="M 400 1400 L 530 1420 L 660 1270 L 680 1400 M 530 1420 L 480 1280 L 400 1400 M 480 1280 L 660 1270" stroke="#c8363a" strokeWidth={14} fill="none" strokeLinejoin="round" />
          <rect x={450} y={1262} width={70} height={16} rx={8} fill="#1b1214" />
          <path d="M 660 1270 L 670 1200 L 700 1194" stroke="#c9c2b6" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      </svg>
      <AbsoluteFill style={{background: `rgba(5,2,4,${0.5 * (1 - fade) + 0.3 * off})`}} />
    </AbsoluteFill>
  );
};

/** Night street corner, slightly elevated view. light 0..1 = streetlight on. */
export const Corner: React.FC<{light: number; t?: number}> = ({light}) => (
  <>
    <NightSky id="skyCo" h={1000} />
    {/* corner store with neon (shapes only) */}
    <rect x={0} y={640} width={640} height={420} fill="#2a1a2a" />
    <rect x={40} y={760} width={250} height={220} fill="#ffcf7a" opacity={0.25} />
    <rect x={340} y={760} width={250} height={220} fill="#ffcf7a" opacity={0.18} />
    <rect x={60} y={680} width={520} height={50} rx={10} fill="none" stroke={C.pink} strokeWidth={8} opacity={0.8} />
    <rect x={640} y={720} width={440} height={340} fill="#1e1424" />
    {/* streets */}
    <polygon points="0,1060 1080,1060 1080,1920 0,1920" fill="#1f1820" />
    <polygon points="560,1060 760,1060 1080,1500 1080,1920 760,1920" fill="#2a2228" />
    <polygon points="0,1060 560,1060 760,1920 0,1920" fill="#3a2e36" />
    {/* lamppost on the corner */}
    <rect x={600} y={700} width={18} height={720} fill="#100a12" />
    <path d="M 609 710 Q 609 670 680 676" stroke="#100a12" strokeWidth={12} fill="none" />
    <rect x={660} y={676} width={56} height={20} rx={8} fill={light > 0.5 ? '#ffe2a0' : '#3a3030'} />
    <polygon points="672,696 704,696 900,1500 380,1500" fill="#ffcf7a" opacity={0.2 * light} />
    <ellipse cx={640} cy={1450} rx={300} ry={70} fill="#ffcf7a" opacity={0.22 * light} />
  </>
);

/** E2 1.4 "He needs somebody on the corner." – empty corner, the streetlight clicks on, Andre steps into the light. */
export const SceneCorner: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const light = f >= wf('corner') - 2 ? 1 : f > wf('somebody') && Math.floor(f / 3) % 2 ? 0.6 : 0;
  const step = interpolate(f, [wf('corner') + 2, len], [0, 1], io);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <Corner light={light} />
        <g transform={`translate(${interpolate(step, [0, 1], [-200, 560])} 1450) scale(0.8)`}>
          <ellipse cx={0} cy={0} rx={110} ry={16} fill="#000" opacity={0.4} />
          <path d={`M -20 0 L -10 -230 M 25 0 L 15 -230`} stroke={C.denim} strokeWidth={44} strokeLinecap="round" />
          <path d="M 0 -230 L 10 -440" stroke={C.tan} strokeWidth={120} strokeLinecap="round" />
          <AndreHeadSide cx={30} cy={-540} r={60} look={0.5} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 2.2 "Same street, every day, selling hand to hand." – day/night timelapse at the corner, then the hand-to-hand close-up. */
export const SceneHandToHand: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const cut = wf('selling');
  if (f < cut) {
    const cyc = interpolate(f, [0, cut], [0, 2]); // two days fly by
    const day = (Math.cos(cyc * Math.PI * 2) + 1) / 2; // 1 = noon, 0 = night
    const sunA = cyc * Math.PI * 2;
    return (
      <AbsoluteFill>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <rect width="1080" height="1920" fill={`rgb(${Math.round(20 + 200 * day)},${Math.round(14 + 140 * day)},${Math.round(40 + 120 * day)})`} />
          <circle cx={540 + Math.sin(sunA) * 420} cy={900 - Math.cos(sunA) * 280} r={90} fill={day > 0.4 ? '#ffd98a' : '#e8e4ff'} />
          <g opacity={1 - 0.3 * day}><Corner light={day < 0.4 ? 1 : 0} /></g>
          <rect width="1080" height="1920" fill="#ffd98a" opacity={0.12 * day} />
          <g transform="translate(560 1450) scale(0.8)">
            <path d="M -20 0 L -10 -230 M 25 0 L 15 -230" stroke={C.denim} strokeWidth={44} strokeLinecap="round" />
            <path d="M 0 -230 L 10 -440" stroke={C.tan} strokeWidth={120} strokeLinecap="round" />
            <AndreHeadSide cx={30} cy={-540} r={60} look={Math.sin(f / 5)} />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const meet = interpolate(g, [0, 14], [0, 1], io);
  const pass = interpolate(f, [wf('to'), wf('to') + 12], [0, 1], io);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a2a30 0%, #120a0e 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* stranger's hand from the right */}
        <path d={`M 1200 1160 L ${interpolate(meet, [0, 1], [1100, 700])} 1130`} stroke="#3a3440" strokeWidth={130} strokeLinecap="round" />
        <ellipse cx={interpolate(meet, [0, 1], [1050, 640])} cy={1120} rx={80} ry={60} fill="#8a5a40" />
        {/* Andre's hand from the left */}
        <path d={`M -120 1220 L ${interpolate(meet, [0, 1], [-20, 380])} 1170`} stroke={C.tan} strokeWidth={130} strokeLinecap="round" />
        <ellipse cx={interpolate(meet, [0, 1], [30, 450])} cy={1160} rx={80} ry={60} fill={C.skin} />
        {/* folded bill travels right → left */}
        <g transform={`translate(${interpolate(pass, [0, 1], [600, 470])} ${1110 - Math.sin(pass * Math.PI) * 30}) rotate(${-10 + 20 * pass})`}>
          <rect x={-55} y={-22} width={110} height={44} rx={4} fill="#86a873" stroke="#4f6b45" strokeWidth={3} />
          <line x1={0} y1={-22} x2={0} y2={22} stroke="#4f6b45" strokeWidth={3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 2.3 "He's the face of the business... and the easiest one to see." – pull back: watchers in windows, a van with a lens, target ring. */
export const SceneWatched: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const back = interpolate(f, [0, wf('easiest')], [1.5, 1], io);
  const eyes = (i: number) => f > wf('business') - 6 + i * 3;
  const ring = interpolate(f, [wf('see') - 4, wf('see') + 10], [3, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const ringOn = f > wf('see') - 4;
  return (
    <AbsoluteFill style={{background: '#0d0a14'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(560 1300) scale(${back}) translate(-560 -1300)`}>
          {/* buildings with windows */}
          {[[0, 600, 300], [300, 520, 260], [560, 640, 240], [800, 560, 280]].map(([x, y, w], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={1100 - y} fill={['#1c1424', '#22182c', '#1a1220', '#20162a'][i]} />
              {Array.from({length: 3}, (_, r) => Array.from({length: 2}, (_, c) => {
                const k = i * 6 + r * 2 + c;
                const on = eyes(k % 9);
                return (
                  <g key={`${r}-${c}`}>
                    <rect x={x + 40 + c * (w / 2 - 20)} y={y + 50 + r * 130} width={70} height={90} fill={on ? '#ffcf7a' : '#2a2034'} opacity={on ? 0.7 : 1} />
                    {on && <path d={`M ${x + 75 + c * (w / 2 - 20)} ${y + 140 + r * 130} q -24 -50 0 -60 q 24 10 0 60`} fill="#120a14" />}
                  </g>
                );
              }))}
            </g>
          ))}
          <rect y={1100} width="1080" height="820" fill="#1f1820" />
          {/* unmarked van with a lens */}
          <g transform="translate(140 1330)">
            <rect x={-120} y={-170} width={300} height={170} rx={16} fill="#3a3a40" />
            <rect x={-120} y={-120} width={300} height={8} fill="#2a2a30" />
            <circle cx={150} cy={-110} r={20} fill="#0a0a0c" stroke="#8d8880" strokeWidth={4} />
            <circle cx={150} cy={-110} r={7} fill={f % 20 < 10 ? T.red : '#400'} />
            <circle cx={-60} cy={0} r={32} fill="#0b0a0c" /><circle cx={110} cy={0} r={32} fill="#0b0a0c" />
          </g>
          {/* lamppost + Andre */}
          <rect x={620} y={900} width={16} height={560} fill="#100a12" />
          <ellipse cx={600} cy={1440} rx={220} ry={50} fill="#ffcf7a" opacity={0.25} />
          <g transform="translate(580 1450) scale(0.75)">
            <path d="M -20 0 L -10 -230 M 25 0 L 15 -230" stroke={C.denim} strokeWidth={44} strokeLinecap="round" />
            <path d="M 0 -230 L 10 -440" stroke={C.tan} strokeWidth={120} strokeLinecap="round" />
            <AndreHeadSide cx={30} cy={-540} r={60} look={-1} />
          </g>
        </g>
        {ringOn && (
          <g transform={`translate(580 1260) scale(${ring})`} opacity={Math.min(1, 4 - ring)}>
            <circle r={230} fill="none" stroke={T.red} strokeWidth={10} />
            <circle r={250} fill="none" stroke={T.red} strokeWidth={3} opacity={0.6} />
            {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-270} x2={0} y2={-210} stroke={T.red} strokeWidth={10} transform={`rotate(${a})`} />)}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
