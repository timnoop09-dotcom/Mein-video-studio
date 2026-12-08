import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {easeInOut, easeOut, prog} from '../anim';
import {Boy} from '../art/Boy';
import {ChargerIcon} from '../art/Props';
import {ACCENT, BG, FONT, INK, ink} from '../theme';

// Infographics for the doorway episode, drawn in a 1080x1920 SVG.

/** Cartoon brain outline (soft, behind the windows). */
export const BrainBack: React.FC<{g: number; x?: number; y?: number; s?: number}> = ({g, x = 540, y = 1060, s = 1}) => (
  <g transform={`translate(${x},${y + Math.sin(g / 12) * 8}) scale(${s})`} opacity={0.9}>
    <path
      d="M-330,40 C-380,-60 -320,-200 -210,-220 C-190,-320 -60,-350 10,-290 C80,-360 230,-320 250,-220 C360,-200 400,-60 350,30 C400,120 330,250 210,240 C170,330 30,340 -20,270 C-90,330 -230,300 -250,210 C-360,210 -400,100 -330,40 Z"
      fill="#E98AA0"
    />
    <path d="M-240,-120 C-170,-160 -120,-80 -60,-120 M40,-200 C70,-120 150,-170 190,-100 M-280,80 C-200,40 -150,120 -80,70 M60,40 C120,90 180,20 260,80 M-120,200 C-60,150 0,230 60,180" stroke="#C4637C" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M-10,-280 C-30,-120 30,0 -10,260" stroke="#C4637C" strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);

const Window: React.FC<{x: number; y: number; w: number; h: number; title: string; children: React.ReactNode; s?: number}> = ({x, y, w, h, title, children, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 16} width={w} height={h} rx={28} fill="rgba(0,0,0,0.45)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28} fill={BG} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28} fill="none" stroke={ink(0.25)} strokeWidth={4} />
    <rect x={-w / 2} y={-h / 2} width={w} height={74} rx={28} fill="#1A2140" />
    <rect x={-w / 2} y={-h / 2 + 46} width={w} height={28} fill="#1A2140" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-w / 2 + 44 + i * 36} cy={-h / 2 + 37} r={11} fill={i === 0 ? ACCENT : ink(0.35)} />
    ))}
    <text x={0} y={-h / 2 + 49} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={ink(0.8)} letterSpacing="0.08em">{title}</text>
    {children}
  </g>
);

const Trash: React.FC<{open: number; shake: number}> = ({open, shake}) => (
  <g transform={`rotate(${shake})`}>
    <path d="M-70,-60 L70,-60 L56,110 L-56,110 Z" fill={ink(0.15)} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-30,-30 L-24,90 M0,-30 L0,90 M30,-30 L24,90" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    <g transform={`translate(-82,-66) rotate(${-38 * open})`}>
      <rect x={0} y={-16} width={164} height={18} rx={6} fill={INK} />
      <rect x={62} y={-34} width={40} height={20} rx={6} fill="none" stroke={INK} strokeWidth={7} />
    </g>
  </g>
);

const FileIcon: React.FC<{label: string}> = ({label}) => (
  <g>
    <path d="M-80,-100 L40,-100 L80,-60 L80,100 L-80,100 Z" fill={INK} />
    <path d="M40,-100 L40,-60 L80,-60 Z" fill="#C9C4B8" />
    <g transform="translate(0,-10) scale(0.8)"><ChargerIcon /></g>
    <text x={0} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={INK}>{label}</text>
  </g>
);

/** "BRAIN.exe": the file WHY_I'M_HERE gets dragged into the trash and deleted. */
export const BrainDelete: React.FC<{g: number; from: number; drag: number; trash: number}> = ({g, from, drag, trash}) => {
  const {fps} = useVideoConfig();
  const win = spring({frame: g - from, fps, config: {damping: 14, stiffness: 160}});
  const p = prog(g, drag, trash, easeInOut);
  const gone = prog(g, trash, trash + 5);
  const fx = interpolate(p, [0, 1], [-200, 210]);
  const fy = interpolate(p, [0, 1], [-30, 40]) - Math.sin(p * Math.PI) * 120;
  const lid = prog(g, drag + 4, trash - 2) * (1 - prog(g, trash + 4, trash + 10));
  const shake = g > trash && g < trash + 12 ? Math.sin((g - trash) * 2.4) * 6 * (1 - (g - trash) / 12) : 0;
  const stamp = spring({frame: g - trash - 3, fps, config: {damping: 9, stiffness: 220}});
  return (
    <g>
      <BrainBack g={g} y={1080} s={1.6} />
      <Window x={540} y={1080} w={860} h={640} title="BRAIN.EXE" s={win}>
        <g transform="translate(210,90)">
          <Trash open={lid} shake={shake} />
        </g>
        <g transform={`translate(${fx},${fy}) scale(${1 - gone * 0.8})`} opacity={1 - gone}>
          <FileIcon label="WHY_IM_HERE" />
          {/* cursor */}
          <path d="M40,40 L40,120 L60,100 L76,134 L92,126 L76,94 L104,94 Z" fill={INK} stroke={BG} strokeWidth={5} opacity={p > 0 && p < 1 ? 1 : 0} />
        </g>
        {g >= trash + 3 && (
          <g transform={`translate(-120,40) rotate(-12) scale(${stamp})`}>
            <rect x={-170} y={-60} width={340} height={110} rx={14} fill="none" stroke={ACCENT} strokeWidth={10} />
            <text x={0} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={ACCENT}>DELETED</text>
          </g>
        )}
      </Window>
    </g>
  );
};

/** Memory filing cabinet: the charger thought gets filed into the "LIVING ROOM" drawer. */
export const BrainFile: React.FC<{g: number; from: number; file: number; drawer: number}> = ({g, from, file, drawer}) => {
  const {fps} = useVideoConfig();
  const win = spring({frame: g - from, fps, config: {damping: 14, stiffness: 160}});
  const open = prog(g, from + 2, file, easeOut) * (1 - prog(g, drawer, drawer + 5, easeInOut));
  const p = prog(g, file, drawer, easeInOut);
  const cx = interpolate(p, [0, 1], [-250, 0]);
  const cy = interpolate(p, [0, 1], [-200, -40]) - Math.sin(p * Math.PI) * 80;
  const slam = g > drawer + 4 && g < drawer + 12 ? Math.sin((g - drawer) * 2.6) * 4 : 0;
  return (
    <g>
      <BrainBack g={g} y={1080} s={1.6} />
      <Window x={540} y={1080} w={860} h={660} title="MEMORY" s={win}>
        <g transform={`translate(80,40) rotate(${slam})`}>
          {/* cabinet */}
          <rect x={-200} y={-200} width={400} height={440} rx={20} fill="#2A3358" stroke={ink(0.35)} strokeWidth={4} />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i === 0 ? open * -0 : 0},${-180 + i * 210}) translate(0,0)`}>
              <g transform={`translate(0,0) scale(${i === 0 ? 1 + open * 0.08 : 1})`}>
                <rect x={-180} y={0} width={360} height={190} rx={14} fill={i === 0 ? '#36406A' : '#313A62'} stroke={ink(0.4)} strokeWidth={4} />
                <rect x={-150} y={26} width={300} height={60} rx={10} fill={INK} />
                <text x={0} y={68} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={BG}>{i === 0 ? 'LIVING ROOM' : 'BEDROOM'}</text>
                <rect x={-50} y={110} width={100} height={22} rx={11} fill={ink(0.6)} />
              </g>
            </g>
          ))}
          {/* drawer pulled out (front lip lower) while open */}
          <rect x={-190} y={-196 + 190 + open * 30} width={380} height={open * 60} fill="#1E2546" opacity={open > 0.02 ? 1 : 0} />
        </g>
        <g transform={`translate(${80 + cx},${cy}) scale(${1 - p * 0.55})`} opacity={1 - prog(g, drawer - 2, drawer + 2)}>
          <path d="M-90,14 C-120,6 -112,-38 -82,-42 C-82,-74 -38,-84 -16,-62 C0,-88 52,-84 60,-52 C98,-60 120,-14 90,4 C112,30 82,62 52,50 C38,74 -16,74 -30,52 C-68,72 -112,50 -90,14 Z" fill={INK} />
          <g transform="translate(0,-6) scale(0.7)"><ChargerIcon /></g>
        </g>
      </Window>
    </g>
  );
};

/**
 * Cutaway diagram: the kid walks from ROOM A through the door into ROOM B,
 * his thought bubble stays stuck behind in ROOM A. walk: 0..1.
 */
export const FloorPlan: React.FC<{g: number; from: number; walk: number; tag: number}> = ({g, from, walk: p, tag}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: g - from, fps, config: {damping: 13, stiffness: 150}});
  const kx = interpolate(p, [0, 1], [-300, 290]);
  const stuck = kx > -10;
  const bx = stuck ? -150 : kx + 60;
  const moving = p > 0 && p < 1 ? 1 : 0;
  const step = Math.sin(g / 2.6) * moving;
  const bob = -Math.abs(Math.sin(g / 2.6)) * 10 * moving;
  const tagP = spring({frame: g - tag, fps, config: {damping: 12, stiffness: 180}});
  return (
    <g transform={`translate(540,1120) scale(${pop * 1.12})`}>
      <rect x={-470} y={-330} width={940} height={640} rx={30} fill={BG} opacity={0.94} />
      {/* rooms (front cutaway) */}
      <rect x={-430} y={-280} width={420} height={460} rx={10} fill="#4A3448" />
      <rect x={10} y={-280} width={420} height={460} rx={10} fill="#1E2A4E" />
      <circle cx={-220} cy={-150} r={140} fill="#FFB86B" opacity={0.18} />
      <rect x={-430} y={180} width={860} height={14} fill={INK} opacity={0.8} />
      {/* wall with the doorway */}
      <rect x={-14} y={-280} width={28} height={130} fill={INK} />
      <rect x={-30} y={-162} width={60} height={14} fill={ACCENT} />
      <rect x={-30} y={-162} width={10} height={342} fill={ACCENT} />
      <rect x={20} y={-162} width={10} height={342} fill={ACCENT} />
      <text x={-220} y={262} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={ink(0.8)}>ROOM A</text>
      <text x={220} y={262} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={ink(0.8)}>ROOM B</text>
      {/* thought bubble (stays behind in room A) */}
      <g transform={`translate(${bx},-200)`}>
        <path d="M-80,12 C-108,6 -100,-34 -72,-38 C-72,-66 -34,-74 -14,-54 C0,-78 46,-74 54,-46 C88,-52 106,-12 80,4 C100,26 72,56 46,44 C34,66 -14,66 -26,46 C-60,64 -100,44 -80,12 Z" fill={INK} />
        <g transform="translate(0,-6) scale(0.6)"><ChargerIcon /></g>
      </g>
      {/* the kid */}
      <Boy id="fp" x={kx} y={180 + bob} s={0.3} light={{key: 0.35, dir: 0, amb: 0.08}}
        pose={{turn: stuck ? 0.2 : 0.75, step, armL: [10 + step * 16, 8], armR: [10 - step * 16, 8]}}
        face={stuck ? {lid: 0.3, pupil: 0.62, mouth: 'flat'} : {lid: 0.15, browA: -14, mouth: 'smile', px: 1}} />
      {stuck && <text x={kx + 50} y={-120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={INK} opacity={Math.min(1, (kx + 10) / 60)}>?</text>}
      {/* study tag */}
      <g transform={`translate(0,-385) scale(${tagP})`} opacity={g < tag ? 0 : 1}>
        <rect x={-420} y={-42} width={840} height={84} rx={42} fill={ACCENT} />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={BG}>STUDY · UNIV. OF NOTRE DAME, 2011</text>
      </g>
    </g>
  );
};
