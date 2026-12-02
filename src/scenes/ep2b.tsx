import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random, spring, useVideoConfig} from 'remotion';
import {C, T, FONT, textStroke} from '../theme';
import {SceneProps} from '../lib';
import {Bill} from '../components/Props';
import {AndreFront, AndreHeadSide} from '../components/Andre';
import {MarcusFront, M} from '../components/Marcus';
import {LuxCar} from './ep2a';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};

/** E2 3.1 "The money is ten times what he made as a runner." – one stack vs. ten stacks popping in. */
export const SceneTenTimes: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t0 = wf('ten') - 4;
  const label: React.CSSProperties = {position: 'absolute', textAlign: 'center', fontFamily: FONT, lineHeight: 1.05, ...textStroke(7)};
  const n = Math.min(10, Math.max(0, Math.floor((f - t0) / 3) + 1));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2f3a2a 0%, #10140e 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <rect x={60} y={1340} width={960} height={10} fill="#4a5a40" />
        {/* runner: one small stack */}
        {Array.from({length: 8}, (_, i) => <Bill key={i} x={170} y={1300 - i * 16} s={1.1} />)}
        <line x1={300} y1={760} x2={300} y2={1340} stroke="#4a5a40" strokeWidth={4} strokeDasharray="12 10" />
        {/* corner boy: ten stacks */}
        {Array.from({length: 10}, (_, k) => {
          const pop = spring({frame: f - t0 - k * 3, fps, config: {damping: 12}});
          const x = 420 + (k % 5) * 130, y = k < 5 ? 1300 : 1040;
          return k < n ? (
            <g key={k} transform={`translate(${x} ${y + (1 - pop) * 60})`} opacity={pop}>
              {Array.from({length: 8}, (_, i) => <Bill key={i} x={0} y={-i * 16} s={0.75} />)}
            </g>
          ) : null;
        })}
      </svg>
      <div style={{...label, left: 40, width: 260, top: 1380}}>
        <div style={{fontSize: 56, color: T.cream}}>RUNNER</div>
        <div style={{fontSize: 84, color: T.cream}}>$380</div>
      </div>
      <div style={{...label, left: 340, width: 700, top: 1380, opacity: n > 0 ? 1 : 0}}>
        <div style={{fontSize: 56, color: T.cream}}>CORNER BOY</div>
        <div style={{fontSize: 84, color: T.yellow}}>${(n * 380).toLocaleString('en-US')}</div>
      </div>
    </AbsoluteFill>
  );
};

/** E2 3.2 "But the corner never sleeps." – clock spinning through day and night, Andre still standing. */
export const SceneNeverSleeps: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const speed = interpolate(f, [0, wf('never'), wf('sleeps') + 4, len], [6, 10, 30, 30], cl);
  let hours = 0;
  for (let i = 0; i < f; i++) hours += interpolate(i, [0, wf('never'), wf('sleeps') + 4, len], [6, 10, 30, 30], cl) / 30;
  const day = (Math.cos(((hours % 24) / 24) * Math.PI * 2) + 1) / 2;
  const minA = (hours % 1) * 360, hrA = ((hours % 12) / 12) * 360;
  return (
    <AbsoluteFill style={{background: `rgb(${Math.round(20 + 170 * day)},${Math.round(14 + 110 * day)},${Math.round(40 + 100 * day)})`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform="translate(540 870) scale(0.85)">
          <circle r={300} fill="#f4ecd8" stroke="#2a1a14" strokeWidth={22} />
          {Array.from({length: 12}, (_, i) => <rect key={i} x={-6} y={-280} width={12} height={i % 3 ? 26 : 50} fill="#2a1a14" transform={`rotate(${i * 30})`} />)}
          <rect x={-10} y={-170} width={20} height={190} rx={10} fill="#2a1a14" transform={`rotate(${hrA})`} />
          <rect x={-6} y={-250} width={12} height={270} rx={6} fill="#2a1a14" transform={`rotate(${minA})`} />
          <circle r={18} fill={C.red} />
          {speed > 20 && [0, 1, 2].map((i) => <path key={i} d={`M ${-330 - i * 30} ${-60 + i * 40} q -20 40 0 80`} stroke={T.cream} strokeWidth={8} fill="none" opacity={0.6} />)}
        </g>
        <rect y={1500} width="1080" height="420" fill="#1f1820" />
        <g transform="translate(540 1720) scale(0.7)">
          <path d="M -20 0 L -10 -230 M 25 0 L 15 -230" stroke={C.denim} strokeWidth={44} strokeLinecap="round" />
          <path d="M 0 -230 L 10 -440" stroke={C.tan} strokeWidth={120} strokeLinecap="round" />
          <AndreHeadSide cx={30} cy={-540} r={60} look={0} tilt={speed > 20 ? 10 : 0} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 3.3 "Every car that slows down could be a customer... or a cop." – headlights approach and brake; on "cop" the lightbar fires. */
export const SceneCarSlows: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const approach = interpolate(f, [0, wf('slows') + 6], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
  const s = interpolate(approach, [0, 1], [0.15, 1]);
  const cop = f >= wf('cop') - 2;
  const red = Math.floor(f / 4) % 2 === 0;
  const flash = cop ? interpolate(f, [wf('cop') - 2, len], [1, 0.6], cl) : 0;
  return (
    <AbsoluteFill style={{background: '#0a0710'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* street in perspective */}
        <polygon points="440,900 640,900 1180,1920 -100,1920" fill="#1c1620" />
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 920 + i * i * 45;
          return <rect key={i} x={535 - i * 6} y={y} width={10 + i * 12} height={20 + i * 14} fill="#f2c14e" opacity={0.5} />;
        })}
        <rect y={600} width={300} height={300} fill="#140e18" /><rect x={780} y={560} width={300} height={340} fill="#120c16" />
        {/* the car: front view */}
        <g transform={`translate(540 ${interpolate(approach, [0, 1], [930, 1380])}) scale(${s})`}>
          <path d="M -330 0 L -300 -150 L -200 -250 L 200 -250 L 300 -150 L 330 0 L 330 90 L -330 90 Z" fill={cop ? '#f2efe8' : '#2a2230'} />
          <path d="M -190 -235 L 190 -235 L 260 -150 L -260 -150 Z" fill="#0c0a10" />
          {cop && (
            <g>
              <rect x={-160} y={-290} width={320} height={40} rx={8} fill="#222" />
              <rect x={-155} y={-286} width={150} height={32} rx={6} fill={red ? T.red : '#4a1016'} />
              <rect x={5} y={-286} width={150} height={32} rx={6} fill={red ? '#10204a' : '#2f6bff'} />
              <path d="M -330 -10 L 330 -10 L 330 30 L -330 30 Z" fill="#141216" />
            </g>
          )}
          {[-220, 220].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-60} rx={70} ry={40} fill="#fff6d0" />
              <ellipse cx={x} cy={-60} rx={240} ry={140} fill="#fff6d0" opacity={cop ? 0.05 : 0.18} />
            </g>
          ))}
          <rect x={-120} y={-80} width={240} height={50} rx={8} fill="#0c0a10" />
        </g>
      </svg>
      {cop && <AbsoluteFill style={{background: red ? 'radial-gradient(circle at 30% 55%, rgba(255,40,60,0.8), rgba(0,0,0,0) 65%)' : 'radial-gradient(circle at 70% 55%, rgba(50,110,255,0.8), rgba(0,0,0,0) 65%)', opacity: 0.6 * flash, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

/** E2 4.1 "The corner belongs to whoever can hold it." – overhead map: rival red zones creep in, Andre's yellow zone pushes back. */
export const SceneTerritory: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const creep = interpolate(f, [0, wf('hold')], [0, 1], io);
  const hold = interpolate(f, [wf('hold') - 2, wf('hold') + 14], [0, 1], {...cl, easing: Easing.out(Easing.back(2))});
  const yellowR = 140 + 120 * hold;
  const reds = [[160, 760], [920, 720], [180, 1640], [930, 1600]];
  const tilt = interpolate(f, [0, len], [0, 6]);
  return (
    <AbsoluteFill style={{background: '#120c14'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`rotate(${tilt} 540 1200)`}>
          {/* blocks */}
          {Array.from({length: 4}, (_, r) => Array.from({length: 4}, (_, c) => (
            <rect key={`${r}-${c}`} x={40 + c * 260} y={640 + r * 290} width={210} height={240} rx={8} fill="#241a28" />
          )))}
          {/* streets */}
          {Array.from({length: 3}, (_, i) => <rect key={`v${i}`} x={250 + i * 260} y={620} width={50} height={1200} fill="#30263a" />)}
          {Array.from({length: 3}, (_, i) => <rect key={`h${i}`} x={20} y={880 + i * 290} width={1040} height={50} fill="#30263a" />)}
          {reds.map(([x, y], i) => {
            const tx = x + (540 - x) * 0.35 * creep * (1 - 0.6 * hold);
            const ty = y + (1200 - y) * 0.35 * creep * (1 - 0.6 * hold);
            return <circle key={i} cx={tx} cy={ty} r={120 + 90 * creep} fill={T.red} opacity={0.35} />;
          })}
          <circle cx={540} cy={1195} r={yellowR} fill={T.yellow} opacity={0.35} />
          <circle cx={540} cy={1195} r={yellowR} fill="none" stroke={T.yellow} strokeWidth={8} />
          <circle cx={540} cy={1195} r={26} fill={T.yellow} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 4.2 "One night, a crew from across town rolls by... slow." – dark tinted sedan crawls past, everything slows, heartbeat. */
export const SceneCrew: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  // position integrates a speed that drops to a crawl on "slow"
  let x = 1500;
  for (let i = 0; i < f; i++) x -= interpolate(i, [0, wf('rolls'), wf('slow'), len], [14, 10, 2, 1.5], cl);
  const beat = f > wf('slow') - 4 ? Math.max(0, Math.sin((f - wf('slow')) / 4.5)) ** 8 : 0;
  const push = interpolate(f, [wf('slow') - 4, len], [1, 1.12], io);
  return (
    <AbsoluteFill style={{background: '#08060c'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1250) scale(${push}) translate(-540 -1250)`}>
          <rect width="1080" height="1100" fill="#0e0a16" />
          <rect x={0} y={720} width={1080} height={380} fill="#160f1c" />
          {[120, 520, 900].map((lx) => <ellipse key={lx} cx={lx} cy={1180} rx={180} ry={40} fill="#ffcf7a" opacity={0.12} />)}
          <rect y={1100} width="1080" height="820" fill="#17121a" />
          <g transform={`translate(${x} 1300) scale(0.95)`}>
            <LuxCar color="#2c2434" tint />
            <rect x={-500} y={-96} width={1000} height={6} fill="#ffcf7a" opacity={0.35} />
            {/* streetlight reflection sliding over the roof */}
            <rect x={-300 + ((f * 4) % 600)} y={-200} width={80} height={10} fill="#ffcf7a" opacity={0.4} />
          </g>
          {/* Andre's shoulder in the foreground */}
          <path d="M -60 1920 L -40 1560 Q 60 1440 260 1460 Q 360 1480 380 1600 L 400 1920 Z" fill="#7d6442" />
          <ellipse cx={170} cy={1360} rx={110} ry={120} fill="#2e1d14" />
          <path d="M 70 1340 L 78 1200 Q 170 1180 262 1200 L 270 1340 Z" fill={C.hair} />
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(255,77,77,0.55) 100%)', opacity: beat}} />
    </AbsoluteFill>
  );
};

/** E2 4.3 "Andre feels the pistol in his waistband... and for the first time, he's scared." – close-up, hand creeps to the waistband, eyes go wide. */
export const SceneScared: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const reach = interpolate(f, [wf('feels'), wf('waistband')], [0, 1], io);
  const tremble = Math.sin(f * 2.1) * 6 * reach;
  const wide = interpolate(f, [wf('scared') - 4, wf('scared') + 6], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.18]) + 0.1 * wide;
  const sweat = interpolate(f, [wf('first'), len], [0.01, 1.2], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2c1a24 0%, #0c0608 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1050) scale(${push}) translate(-540 -1050)`}>
          <AndreFront cx={540} cy={950} r={130} wide={wide} look={Math.sin(f / 7) * (1 - wide)} sweat={sweat} />
          {/* hand creeping to the waistband, trembling */}
          <path d={`M 1180 1920 Q 1050 ${1780 - 60 * reach} ${960 - 120 * reach + tremble} ${1700 - 40 * reach}`} stroke={C.tan} strokeWidth={120} fill="none" strokeLinecap="round" />
          <ellipse cx={920 - 120 * reach + tremble} cy={1690 - 40 * reach} rx={62} ry={50} fill={C.skin} />
          {[0, 1, 2].map((i) => <rect key={i} x={860 - 120 * reach + tremble - 40} y={1650 - 40 * reach + i * 26} width={50} height={22} rx={11} fill={C.skin} />)}
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(255,77,77,0.5) 100%)', opacity: wide * (0.6 + 0.4 * Math.sin(f / 3))}} />
    </AbsoluteFill>
  );
};

/** E2 5.1 "The car keeps driving... this time." – tail lights shrink into the dark; on "this time" the brake lights flare. */
export const SceneTailLights: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const away = interpolate(f, [0, wf('this')], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
  const s = interpolate(away, [0, 1], [1, 0.3]);
  const brake = interpolate(f, [wf('this') - 2, wf('this') + 4, wf('time') + 10], [0, 1, 0.7], cl);
  return (
    <AbsoluteFill style={{background: '#07050a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <polygon points="470,900 610,900 1180,1920 -100,1920" fill="#16121a" />
        <g transform={`translate(540 ${interpolate(away, [0, 1], [1500, 1000])}) scale(${s})`}>
          <path d="M -320 0 L -300 -150 L -200 -240 L 200 -240 L 300 -150 L 320 0 L 320 80 L -320 80 Z" fill="#2e2636" />
          <path d="M -190 -225 L 190 -225 L 250 -150 L -250 -150 Z" fill="#0a0810" />
          {[-230, 230].map((x) => (
            <g key={x}>
              <rect x={x - 60} y={-70} width={120} height={36} rx={6} fill={T.red} opacity={0.6 + 0.4 * brake} />
              <ellipse cx={x} cy={-52} rx={180 + 120 * brake} ry={90 + 50 * brake} fill={T.red} opacity={0.12 + 0.25 * brake} />
            </g>
          ))}
        </g>
      </svg>
      <AbsoluteFill style={{background: 'rgba(255,77,77,1)', opacity: 0.12 * brake, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** E2 5.2 "The next morning, Marcus gives him a new job." – morning light, keys drop from Marcus' hand into Andre's palm. */
export const SceneKeys: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const sunrise = interpolate(f, [0, wf('marcus')], [0, 1], io);
  const drop = interpolate(f, [wf('new') - 8, wf('new') + 4], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const bounce = f > wf('new') + 4 ? Math.max(0, Math.sin((f - wf('new') - 4) / 2.5)) * 12 * Math.exp(-(f - wf('new') - 4) / 8) : 0;
  const push = interpolate(f, [0, len], [1, 1.1]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(rgb(${Math.round(60 + 190 * sunrise)},${Math.round(40 + 130 * sunrise)},${Math.round(70 + 40 * sunrise)}), #2a1a20)`}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <circle cx={800} cy={interpolate(sunrise, [0, 1], [1100, 760])} r={150} fill="#ffe3a0" opacity={0.8} />
        <g transform={`translate(540 1200) scale(${push}) translate(-540 -1200)`}>
          {/* Marcus' hand from above */}
          <path d="M 1150 520 Q 900 640 720 800" stroke={M.jacket} strokeWidth={190} fill="none" strokeLinecap="round" />
          <path d="M 760 740 L 690 870" stroke={M.jacketDark} strokeWidth={30} strokeLinecap="round" />
          <rect x={640} y={790} width={60} height={110} rx={10} fill={M.gold} transform="rotate(-35 670 845)" />
          <ellipse cx={600} cy={900} rx={95} ry={72} fill={M.skin} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={500 + i * 34} y={930} width={30} height={78 - Math.abs(i - 1.5) * 12} rx={15} fill={M.skin} />)}
          <circle cx={570} cy={985} r={14} fill="none" stroke={M.gold} strokeWidth={8} />
          {/* keys falling */}
          <g transform={`translate(${interpolate(drop, [0, 1], [580, 520])} ${interpolate(drop, [0, 1], [950, 1310]) - bounce}) rotate(${drop * 160})`}>
            <circle r={34} fill="none" stroke="#c9c2b6" strokeWidth={8} />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`rotate(${-30 + i * 35}) translate(0 34)`}>
                <rect x={-8} y={0} width={16} height={70} rx={4} fill={i === 1 ? M.gold : '#c9c2b6'} />
                <rect x={-8} y={50} width={26} height={8} fill={i === 1 ? M.gold : '#c9c2b6'} />
              </g>
            ))}
          </g>
          {/* Andre's open palm */}
          <path d="M 100 1920 Q 200 1600 380 1440" stroke={C.tan} strokeWidth={170} fill="none" strokeLinecap="round" />
          <ellipse cx={520} cy={1400} rx={200} ry={90} fill={C.skin} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={640 + i * 6} y={1310 + i * 38} width={130 - i * 14} height={40} rx={20} fill={C.skin} transform={`rotate(${-12 + i * 7} 640 ${1330 + i * 38})`} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E2 5.3 "He smiles and says... you're not a corner boy anymore." – Marcus front close-up; his lenses reflect the rank bars, bar 3 lights up. */
export const SceneMarcusSmile: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const smile = interpolate(f, [wf('smiles') - 4, wf('smiles') + 10], [0, 1], cl);
  const three = interpolate(f, [wf('anymore') - 4, wf('anymore') + 8], [0, 1], cl);
  const push = interpolate(f, [0, len], [1, 1.22], io);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a2030 0%, #12060c 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1020) scale(${push}) translate(-540 -1020)`}>
          <MarcusFront cx={540} cy={1020} r={190} smile={smile} lens={(lx, ly, k) => (
            <g>
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={lx - 46 * k + i * 19 * k} y={ly + 20 * k - (8 + i * 7) * k} width={14 * k} height={(8 + i * 7) * k}
                  fill={i < 2 ? T.yellow : i === 2 ? T.yellow : '#3a2a3a'} opacity={i < 2 ? 0.8 : i === 2 ? three : 0.8} />
              ))}
            </g>
          )} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
