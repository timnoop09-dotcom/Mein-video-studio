import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {C, T, FONT, textStroke} from '../theme';
import {SceneProps} from '../lib';
import {Bill} from '../components/Props';
import {AndreFront, AndreHeadSide} from '../components/Andre';
import {MarcusFront, M} from '../components/Marcus';
import {RAY, Polaroid, Envelope} from './ep3a';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const io = {...cl, easing: Easing.inOut(Easing.cubic)};

/** E3 4.1 "Then one night... Ray comes up short." – five cash columns; Ray's stops short of the line, the gap glows red. */
export const SceneShort: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const grow = (i: number) => interpolate(f, [4 + i * 4, 24 + i * 4], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const gap = interpolate(f, [wf('short') - 2, wf('short') + 8], [0, 1], cl);
  const H = 420;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2a2a20 0%, #0e0c08 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <line x1={80} y1={1500 - H} x2={1000} y2={1500 - H} stroke={T.cream} strokeWidth={4} strokeDasharray="18 12" opacity={0.6} />
        <rect x={60} y={1500} width={960} height={10} fill="#4a4a38" />
        {Array.from({length: 5}, (_, i) => {
          const ray = i === 4;
          const h = H * (ray ? 0.55 : 1) * grow(i);
          const x = 150 + i * 190;
          const n = Math.floor(h / 22);
          return (
            <g key={i}>
              {Array.from({length: n}, (_, j) => <Bill key={j} x={x} y={1480 - j * 22} s={0.8} />)}
              {ray && <rect x={x - 80} y={1500 - H} width={160} height={H * 0.45} fill={T.red} opacity={0.35 * gap} stroke={T.red} strokeWidth={6} strokeDasharray="14 10" />}
              {ray && <g transform={`translate(${x} 1600) scale(1.4)`}><path d="M -60 0 Q -62 -60 0 -64 Q 62 -60 60 0 Z" fill={RAY.cap} /><rect x={-70} y={-6} width={140} height={14} rx={7} fill={RAY.cap} /></g>}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** E3 4.2 "Four hundred dollars... gone." – the number slams in, then blows apart on "gone". */
export const SceneGone: React.FC<SceneProps> = ({wf}) => {
  const f = useCurrentFrame();
  const slam = interpolate(f, [wf('four') - 2, wf('four') + 6], [2.2, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const g = interpolate(f, [wf('gone') - 2, wf('gone') + 24], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
  const chars = '$400'.split('');
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a1418 0%, #0c0406 70%)', justifyContent: 'center', alignItems: 'center'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <g transform="translate(540 1500)" opacity={0.6}><Envelope x={0} y={0} s={2.2} thin /></g>
        {g > 0 && Array.from({length: 30}, (_, i) => (
          <circle key={i} cx={540 + (random(`gx${i}`) - 0.5) * 900 * g} cy={1050 + (random(`gy${i}`) - 0.6) * 800 * g} r={6 + random(`gr${i}`) * 10} fill={T.red} opacity={1 - g} />
        ))}
      </svg>
      <div style={{display: 'flex', marginTop: 120, transform: `scale(${slam})`}}>
        {chars.map((ch, i) => (
          <span key={i} style={{fontFamily: FONT, fontSize: 300, color: T.red, ...textStroke(16), display: 'inline-block',
            transform: `translate(${(i - 1.5) * 260 * g}px, ${(random(`cy${i}`) - 0.7) * 500 * g}px) rotate(${(random(`cr${i}`) - 0.5) * 200 * g}deg)`,
            opacity: 1 - g}}>{ch}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** E3 4.3 "Marcus doesn't care about friendship." – Marcus' ringed hand slides the childhood photo off the table into the dark. */
export const SceneFriendship: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [wf('friendship') - 4, len], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const handX = interpolate(f, [0, wf('care')], [1300, 760], io) - push * 520;
  const photoX = 540 - push * 760;
  const fall = Math.max(0, push - 0.55) * 900;
  return (
    <AbsoluteFill style={{background: '#080506'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <ellipse cx={540} cy={1200} rx={560} ry={460} fill="#4a2e1e" />
        <ellipse cx={540} cy={1150} rx={360} ry={260} fill="#ffcf7a" opacity={0.12} />
        <g transform={`translate(0 ${fall})`}><Polaroid x={photoX} y={1150} rot={-5 - push * 40} s={1} /></g>
        <g transform={`translate(${handX} 1150)`}>
          <path d="M 600 -40 L 140 0" stroke={M.jacket} strokeWidth={150} strokeLinecap="round" />
          <ellipse cx={80} cy={0} rx={90} ry={70} fill={M.skin} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-40} y={-55 + i * 32} width={70} height={28} rx={14} fill={M.skin} />)}
          <circle cx={-10} cy={20} r={13} fill="none" stroke={M.gold} strokeWidth={7} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 4.4 "He only cares about the count." – Marcus head-on, cold; his lenses reflect the short red column. */
export const SceneCount: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, len], [1, 1.25], io);
  const red = interpolate(f, [wf('count') - 4, wf('count') + 6], [0, 1], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a1018 0%, #08040a 70%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1040) scale(${push}) translate(-540 -1040)`}>
          <MarcusFront cx={540} cy={1040} r={190} smile={-0.2} lens={(lx, ly, k) => (
            <g>
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={lx - 46 * k + i * 19 * k} y={ly + 22 * k - (i === 4 ? 14 : 28) * k} width={14 * k} height={(i === 4 ? 14 : 28) * k}
                  fill={i === 4 ? T.red : '#86a873'} opacity={i === 4 ? 0.3 + 0.7 * red : 0.7} />
              ))}
            </g>
          )} />
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(255,77,77,0.45) 100%)', opacity: red}} />
    </AbsoluteFill>
  );
};

/** E3 5.1 "Andre pays the four hundred... out of his own pocket." – bills come out of his jacket and fill Ray's column. */
export const SceneOwnPocket: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const pull = interpolate(f, [wf('pays') - 4, wf('own') + 6], [0, 1], io);
  const place = interpolate(f, [wf('pocket'), len - 6], [0, 1], io);
  const handX = interpolate(place, [0, 1], [640 - 40 * pull, 820]);
  const handY = interpolate(place, [0, 1], [1180 - 30 * pull, 1520]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#2a1a24, #140a10)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <rect x={112} y={1300} width={576} height={700} fill={C.tan} />
        <AndreFront cx={400} cy={760} r={120} eyesDown />
        {/* inner pocket opening */}
        <path d={`M 470 1040 Q ${560 + 60 * pull} 1100 ${600 + 30 * pull} 1260`} stroke={C.tanDark} strokeWidth={14} fill="none" />
        <rect x={680} y={1600} width={260} height={10} fill="#4a3a30" />
        {Array.from({length: Math.round(8 * (1 + place))}, (_, j) => <Bill key={j} x={810} y={1580 - j * 20} s={0.85} />)}
        {place >= 0.98 && <path d="M 760 1220 l 30 32 l 60 -66" stroke={T.yellow} strokeWidth={16} fill="none" strokeLinecap="round" />}
        <path d={`M 640 1500 Q 720 1300 ${handX} ${handY}`} stroke={C.tan} strokeWidth={90} fill="none" strokeLinecap="round" />
        <g transform={`translate(${handX} ${handY})`}>
          {pull > 0.3 && <g transform="rotate(-20)"><rect x={-70} y={-60} width={140} height={60} rx={6} fill="#86a873" stroke="#4f6b45" strokeWidth={3} /><line x1={0} y1={-60} x2={0} y2={0} stroke="#4f6b45" strokeWidth={3} /></g>}
          <ellipse cx={0} cy={0} rx={56} ry={46} fill={C.skin} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** E3 5.2 "And he tells Ray... it can never happen again." – face to face; on "never" the camera snaps to Ray looking down. */
export const SceneTalk: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const onRay = f >= wf('never') - 2;
  const push = interpolate(f, [0, len], [1, 1.15]);
  const shake = onRay && f < wf('never') + 8 ? Math.sin(f * 4) * 8 : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #4a2a1e 0%, #4a2a1e 50%, #1e2a44 50%, #1e2a44 100%)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(${540 + shake} 1150) scale(${onRay ? push * 1.25 : push}) translate(${onRay ? -700 : -540} -1150)`}>
          {/* Andre, facing right */}
          <path d="M 40 1920 L 80 1450 Q 140 1320 330 1300 Q 500 1320 540 1450 L 580 1920 Z" fill={C.tan} />
          <AndreHeadSide cx={330} cy={1080} r={170} look={0.6} />
          {/* Ray, facing left (mirrored), eyes down */}
          <g transform="translate(1080 0) scale(-1 1)">
            <path d="M 40 1920 L 80 1450 Q 140 1320 330 1300 Q 500 1320 540 1450 L 580 1920 Z" fill={RAY.jacket} />
            <g transform="rotate(8 330 1250)"><AndreHeadSide cx={330} cy={1100} r={165} look={onRay ? -0.6 : 0.6} cap={RAY.cap} /></g>
          </g>
        </g>
      </svg>
      {onRay && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(255,77,77,0.4) 100%)'}} />}
    </AbsoluteFill>
  );
};

/** E3 5.3 "The higher you climb... the less you can trust." – rooftop; crane up and away, city lights go out, red beacon. */
export const SceneRooftop: React.FC<SceneProps> = ({wf, len}) => {
  const f = useCurrentFrame();
  const crane = interpolate(f, [0, len], [1.25, 0.7], io);
  const dark = interpolate(f, [wf('less') - 4, wf('trust') + 6], [0, 0.75], cl);
  const beacon = f > wf('trust') - 4 && Math.floor(f / 6) % 2 === 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#06040c, #1a1030 60%, #2a1838)'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform={`translate(540 1300) scale(${crane}) translate(-540 -1300)`}>
          {/* city lights below */}
          {Array.from({length: 120}, (_, i) => {
            const x = random(`cx${i}`) * 1600 - 260, y = 980 + random(`cy${i}`) * 300;
            const off = random(`co${i}`) < dark;
            return <circle key={i} cx={x} cy={y} r={3 + random(`cr${i}`) * 5} fill={['#ffcf7a', '#ffe7a0', '#e9677a'][i % 3]} opacity={off ? 0.05 : 0.8} />;
          })}
          {[[-200, 900, 200], [60, 1000, 160], [300, 940, 180], [560, 1020, 140], [1000, 960, 220]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height={1300 - y} fill="#140e1e" />)}
          {/* tower with red beacon */}
          <rect x={860} y={700} width={60} height={700} fill="#0e0a14" />
          <circle cx={890} cy={690} r={14} fill={beacon ? T.red : '#3a1010'} />
          {beacon && <circle cx={890} cy={690} r={60} fill={T.red} opacity={0.3} />}
          {/* roof edge + Andre sitting, back to us */}
          <rect x={-300} y={1300} width={1700} height={900} fill="#0a0810" />
          <g transform="translate(420 1300)">
            <path d="M -110 0 Q -130 -240 0 -260 Q 130 -240 110 0 Z" fill={C.tan} />
            <rect x={-25} y={-300} width={50} height={50} fill={C.skin} />
            <ellipse cx={0} cy={-340} rx={62} ry={70} fill={C.skin} />
            <path d="M -64 -360 L -58 -470 Q 0 -486 58 -470 L 64 -360 Z" fill={C.hair} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
