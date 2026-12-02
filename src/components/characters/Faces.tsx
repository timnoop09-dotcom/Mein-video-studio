import React from "react";
import { C, bg, fg, red } from "../../theme";

/** Close-up of the wanderer's face inside the hood. Units ≈ px at scale 1, centred on the face. */
export const WandererFace: React.FC<{
  x: number;
  y: number;
  scale?: number;
  wide?: number; // 0 calm .. 1 terrified
  closed?: number; // 0 open .. 1 squeezed shut
  gaze?: number; // -1 left .. 1 right
  handOverMouth?: number; // 0..1 slides hand up
  sweat?: number; // 0..1 drop progress
  turn?: number; // -1..1 slight head yaw (shifts features)
  breath?: number;
}> = ({ x, y, scale = 1, wide = 0.3, closed = 0, gaze = 0, handOverMouth = 0, sweat = 0, turn = 0, breath = 0 }) => {
  const fx = turn * 26;
  const eyeH = (10 + wide * 12) * (1 - closed);
  const eye = (cx: number) => (
    <g>
      <path d={`M ${cx - 34} 0 Q ${cx} ${-eyeH * 1.6} ${cx + 34} 0 Q ${cx} ${eyeH * 1.2} ${cx - 34} 0 Z`} fill={fg(0.88)} />
      {eyeH > 3 && (
        <g>
          <circle cx={cx + gaze * 12} cy={-1} r={Math.min(15, eyeH * 1.1)} fill={C.bg} />
          <circle cx={cx + gaze * 12 - 5} cy={-6} r={3.5} fill={fg(0.95)} />
        </g>
      )}
      <path d={`M ${cx - 36} 0 Q ${cx} ${-eyeH * 1.6 - 4} ${cx + 36} 0`} stroke={C.bg} strokeWidth={5} fill="none" />
      {closed > 0.3 && <path d={`M ${cx - 32} 2 Q ${cx} ${10 * closed} ${cx + 32} 2`} stroke={C.bg} strokeWidth={5} fill="none" />}
    </g>
  );
  const handY = 260 - handOverMouth * 200;
  return (
    <g transform={`translate(${x} ${y + breath}) scale(${scale})`}>
      {/* hood back + shoulders */}
      <path d="M -330 520 C -330 360 -250 300 -170 280 L 170 280 C 250 300 330 360 330 520 Z" fill={C.bg} filter="url(#rim)" />
      <path d="M -235 300 C -280 40 -210 -270 0 -292 C 210 -270 280 40 235 300 C 150 330 -150 330 -235 300 Z" fill={C.bg} filter="url(#rim)" />
      {/* face */}
      <g transform={`translate(${fx} 0)`}>
        <ellipse cx={0} cy={20} rx={142} ry={182} fill={fg(0.16)} />
        {/* side shadow (light from upper-left) */}
        <path d="M 40 -150 C 140 -110 160 60 110 160 C 80 200 40 210 10 205 C 90 120 100 -40 40 -150 Z" fill={bg(0.55)} />
        {/* fringe of hair */}
        <path d="M -150 -40 C -150 -170 -40 -200 40 -190 C 120 -180 160 -110 150 -40 C 120 -110 60 -120 10 -100 C -40 -130 -110 -110 -150 -40 Z" fill={C.bg} />
        {/* brows: raised in fear */}
        <path d={`M -100 ${-62 - wide * 14} Q -66 ${-80 - wide * 18} -30 ${-58 - wide * 4}`} stroke={C.bg} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M 30 ${-58 - wide * 4} Q 66 ${-80 - wide * 18} 100 ${-62 - wide * 14}`} stroke={C.bg} strokeWidth={10} fill="none" strokeLinecap="round" />
        <g transform="translate(0 -20)">
          {eye(-64)}
          {eye(64)}
        </g>
        {/* nose */}
        <path d="M -4 -10 C -10 30 -20 56 -14 66 C -4 72 10 70 18 64" stroke={bg(0.8)} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* mouth */}
        {wide > 0.55 ? (
          <ellipse cx={4} cy={118} rx={20 + wide * 6} ry={10 + wide * 12} fill={C.bg} />
        ) : (
          <path d="M -34 116 Q 2 108 38 116" stroke={C.bg} strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
        {/* sweat drop */}
        {sweat > 0 && (
          <path
            transform={`translate(${-128} ${-70 + sweat * 120})`}
            d="M0 0 C -8 14 -10 22 0 26 C 10 22 8 14 0 0 Z"
            fill={fg(0.85)}
            opacity={Math.min(1, sweat * 4) * (1 - Math.max(0, sweat - 0.85) * 6)}
          />
        )}
      </g>
      {/* hand clamped over mouth */}
      {handOverMouth > 0 && (
        <g transform={`translate(${fx - 10} ${handY})`} filter="url(#rim)">
          <path d="M -120 160 C -130 60 -110 -10 -70 -20 L 110 -30 C 130 -30 140 -14 126 -2 L 40 6 L 120 4 C 140 4 144 24 124 28 L 40 32 L 116 36 C 134 38 136 58 116 60 L 40 62 L 100 70 C 120 74 116 94 96 92 L -20 90 C -30 130 -20 160 -10 180 Z" fill={C.bg} />
          <path d="M 40 6 L 120 4 M 40 32 L 116 36 M 40 62 L 100 70" stroke={fg(0.3)} strokeWidth={3} fill="none" />
        </g>
      )}
    </g>
  );
};

/** Close-up of the ferryman (3/4 view, facing left). smile 0..1 grows into an unnatural grin. */
export const FerrymanFace: React.FC<{
  x: number;
  y: number;
  scale?: number;
  smile?: number;
  lit?: number;
  mouthOpen?: number;
  breath?: number;
}> = ({ x, y, scale = 1, smile = 0, lit = 0.6, mouthOpen = 0, breath = 0 }) => {
  const sm = smile;
  return (
    <g transform={`translate(${x} ${y + breath}) scale(${scale})`}>
      {/* coat collar / shoulders */}
      <path d="M -360 560 C -340 380 -240 320 -140 300 L 160 300 C 260 320 350 380 360 560 Z" fill={C.bg} filter="url(#rimR)" />
      <path d="M -120 300 L -40 420 L 0 300 L 40 420 L 120 300" stroke={fg(0.25)} strokeWidth={4} fill="none" />
      {/* head */}
      <path d="M -170 -60 C -180 -200 -90 -250 10 -250 C 120 -250 190 -180 180 -40 C 176 80 140 200 20 230 C -100 220 -160 120 -170 -60 Z" fill={fg(0.1 + lit * 0.12)} />
      <path d="M 60 -230 C 170 -190 196 -60 170 60 C 150 150 100 210 30 228 C 120 140 140 -60 60 -230 Z" fill={bg(0.6)} />
      {/* ear */}
      <path d="M 168 -40 C 200 -50 210 10 176 30" fill={fg(0.12)} stroke={bg(0.8)} strokeWidth={4} />
      {/* deep eye sockets under brim */}
      <ellipse cx={-80} cy={-60} rx={44} ry={26} fill={bg(0.85)} />
      <ellipse cx={50} cy={-60} rx={40} ry={24} fill={bg(0.85)} />
      <circle cx={-86} cy={-58} r={6} fill={sm > 0.5 ? C.red : fg(0.9)} />
      <circle cx={44} cy={-58} r={5.5} fill={sm > 0.5 ? C.red : fg(0.9)} />
      {/* brows */}
      <path d={`M -136 ${-96 + sm * 8} Q -86 ${-120 + sm * 4} -36 ${-98 + sm * 14}`} stroke={fg(0.7)} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M 6 ${-98 + sm * 14} Q 50 ${-118 + sm * 4} 96 ${-94 + sm * 8}`} stroke={fg(0.7)} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* nose */}
      <path d="M -22 -50 C -40 10 -60 40 -40 56 C -24 66 -4 60 6 52" stroke={bg(0.85)} strokeWidth={6} fill={fg(0.08)} strokeLinecap="round" />
      {/* beard mass */}
      <path d="M -170 0 C -180 120 -120 260 -20 290 C 80 300 160 220 172 60 C 140 120 90 140 -10 140 C -100 140 -150 90 -170 0 Z" fill={fg(0.32)} />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${-150 + i * 36} ${110 + Math.abs(i - 4) * -6} q ${6 - i} 70 ${-8 + i * 2} 140`} stroke={fg(0.45)} strokeWidth={3} fill="none" />
      ))}
      {/* mustache */}
      <path d="M -110 82 C -70 60 -30 66 -10 80 C 10 66 50 60 90 80 C 60 96 20 94 -10 88 C -40 96 -80 98 -110 82 Z" fill={fg(0.5)} />
      {/* the smile: widens unnaturally */}
      <g transform="translate(-10 104)">
        <path
          d={`M ${-60 - sm * 70} ${-sm * 22} Q 0 ${20 + sm * 46 + mouthOpen * 20} ${60 + sm * 70} ${-sm * 22} Q 0 ${8 + sm * 14} ${-60 - sm * 70} ${-sm * 22} Z`}
          fill={C.bg}
        />
        {sm > 0.3 &&
          Array.from({ length: 9 }).map((_, i) => {
            const t = (i + 0.5) / 9;
            const xx = (-60 - sm * 70) + t * (120 + sm * 140);
            return <line key={i} x1={xx} y1={-sm * 10 + 6} x2={xx} y2={4 + sm * 18 - Math.abs(t - 0.5) * 30 * sm} stroke={fg(0.85)} strokeWidth={4} />;
          })}
      </g>
      {/* flat cap */}
      <path d="M -190 -110 C -190 -250 170 -270 200 -130 C 200 -110 170 -100 120 -104 C 40 -110 -100 -110 -190 -110 Z" fill={C.bg} filter="url(#rimR)" />
      <path d="M -200 -112 C -150 -84 -40 -78 60 -86 C 20 -110 -100 -118 -200 -112 Z" fill={C.bg} stroke={fg(0.35)} strokeWidth={3} />
      <circle cx={-260} cy={60} r={6} fill={red(0)} />
    </g>
  );
};
