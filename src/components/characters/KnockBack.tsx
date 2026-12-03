import React from "react";
import { useCurrentFrame } from "remotion";
import { C, bg, fg, red, violet } from "../../theme";

/**
 * The Knock-Back (M-04): a gaunt, too-tall thing that lives inside walls and answers knocks.
 * Hairless head crowned with knuckle-like bone bumps, deep sockets with red pinpoints,
 * a long lipless mouth, a ragged grey night robe, arms that hang past its knees
 * and huge bandaged knuckles stained red from knocking.
 * Origin = between the feet. Height ≈ 900 at scale 1. Faces the viewer, slightly hunched.
 *
 * knock 0..1: right fist (screen right) raised to knock. reach 0..1: that arm stretches toward the viewer.
 * mode "shadow": flat dark silhouette (for windows / under doors) with glowing eyes.
 */
export const KnockBack: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  knock?: number;
  reach?: number;
  eyes?: number;
  mode?: "full" | "shadow";
  opacity?: number;
  tilt?: number;
}> = ({ x, y, scale = 1, flip = false, knock = 0, reach = 0, eyes = 0.7, mode = "full", opacity = 1, tilt = 0 }) => {
  const f = useCurrentFrame();
  const sh = mode === "shadow";
  const breath = Math.sin(f * 0.07) * 4;
  const sway = Math.sin(f * 0.035) * 1.6 + tilt;
  const skin = sh ? C.bg : "#C9C2D8";
  const skinDark = sh ? C.bg : "#8F86A3";
  const robe = sh ? C.bg : "#2A2638";
  const robeDark = sh ? C.bg : "#1A1726";
  const wrap = sh ? C.bg : fg(0.82);
  // right arm (screen right): hanging → raised knock → reaching forward
  const sx = 92, sy = -700 + breath;
  const ex = 150 + 40 * knock + 40 * reach;
  const ey = -470 - 150 * knock - 60 * reach;
  const hx = 150 + 70 * knock + 190 * reach;
  const hy = -250 - 420 * knock - 30 * reach;
  // left arm hangs past the knee, fingers twitch
  const tw1 = Math.sin(f * 0.21) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {!sh && <ellipse cx={0} cy={6} rx={170} ry={22} fill={bg(0.7)} />}
      <g transform={`rotate(${sway} 0 -500)`} filter={sh ? undefined : "url(#rim)"}>
        {/* stilt legs under the robe */}
        <path d="M -44 -260 L -30 -260 L -36 0 L -70 4 L -62 -6 Z" fill={skinDark} />
        <path d="M 30 -260 L 44 -260 L 62 -6 L 70 4 L 36 0 Z" fill={skinDark} />
        {/* left arm (hanging) */}
        <path d={`M -92 ${-700 + breath} C -130 -600 -140 -470 -132 -380 C -128 -320 -126 -270 -120 -230`} stroke={robe} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M -122 -300 L -118 -220" stroke={skin} strokeWidth={22} strokeLinecap="round" />
        {/* long fingers */}
        {[-24, -10, 6, 20].map((dx, i) => (
          <path key={i} d={`M ${-120 + dx * 0.5} -214 q ${dx * 0.6} 50 ${dx + (i === 1 ? tw1 : 0)} ${100 + (i % 2) * 18}`} stroke={skin} strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
        {/* big bandaged knuckles of the hanging hand */}
        <rect x={-150} y={-236} width={62} height={40} rx={16} fill={wrap} />
        {!sh && <path d="M -148 -222 L -92 -218 M -146 -206 L -94 -204" stroke={red(0.75)} strokeWidth={5} />}
        {/* robe: narrow shoulders, long ragged hem */}
        <path
          d={`M -96 ${-712 + breath} C -120 -600 -126 -420 -150 -250 L -120 -230 L -96 -262 L -64 -224 L -34 -258 L 0 -220 L 34 -256 L 70 -226 L 100 -262 L 126 -232 L 150 -252 C 126 -420 120 -600 96 ${-712 + breath} Q 0 ${-748 + breath} -96 ${-712 + breath} Z`}
          fill={robe}
        />
        {!sh && <path d={`M -96 ${-712 + breath} C -120 -600 -126 -420 -150 -250 L -120 -230 C -104 -420 -96 -600 -70 ${-726 + breath} Z`} fill={violet(0.12)} />}
        {/* robe folds + stains */}
        {!sh && [-50, -10, 40].map((fx, i) => <path key={i} d={`M ${fx} -690 q ${8 - i * 6} 200 ${-4 + i * 4} 430`} stroke={robeDark} strokeWidth={8} fill="none" />)}
        {!sh && <path d="M 40 -380 q 14 30 4 60 q -8 20 6 40" stroke={red(0.4)} strokeWidth={10} fill="none" strokeLinecap="round" />}
        {/* ribs showing through the open collar */}
        {!sh && [0, 1, 2].map((i) => <path key={i} d={`M -34 ${-668 + i * 20 + breath} Q 0 ${-656 + i * 20 + breath} 34 ${-668 + i * 20 + breath}`} stroke={skinDark} strokeWidth={4} fill="none" />)}
        <path d={`M -40 ${-700 + breath} L 0 ${-630 + breath} L 40 ${-700 + breath}`} stroke={robeDark} strokeWidth={10} fill="none" />
        {/* right arm (knocking) */}
        <path d={`M ${sx} ${sy} Q ${ex + 10} ${(sy + ey) / 2} ${ex} ${ey} L ${hx} ${hy}`} stroke={robe} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${ex + (hx - ex) * 0.55} ${ey + (hy - ey) * 0.55} L ${hx} ${hy}`} stroke={skin} strokeWidth={22} strokeLinecap="round" />
        <g transform={`translate(${hx} ${hy}) rotate(${-20 - 40 * knock + 30 * reach})`}>
          <rect x={-40} y={-30} width={80} height={62} rx={22} fill={wrap} />
          {[-24, -8, 8, 24].map((kx) => (
            <circle key={kx} cx={kx} cy={-26} r={11} fill={sh ? C.bg : skin} stroke={sh ? undefined : skinDark} strokeWidth={3} />
          ))}
          {!sh && <path d="M -38 -6 L 38 -2 M -36 12 L 36 16" stroke={red(0.8)} strokeWidth={6} />}
          {!sh && <circle cx={-8} cy={-30} r={5} fill={red(0.85)} />}
        </g>
        {/* long neck + head, tilted */}
        <path d={`M -16 ${-736 + breath} L 16 ${-736 + breath} L 22 ${-700 + breath} L -22 ${-700 + breath} Z`} fill={skinDark} />
        <g transform={`translate(10 ${-830 + breath}) rotate(${Math.sin(f * 0.025) * 4 + 9})`}>
          <path d="M -58 -10 C -60 -90 -30 -122 0 -122 C 30 -122 60 -90 58 -10 C 56 50 30 96 0 100 C -30 96 -56 50 -58 -10 Z" fill={skin} />
          {!sh && <path d="M -58 -10 C -56 50 -30 96 0 100 C -34 70 -46 30 -44 -20 Z" fill={skinDark} opacity={0.7} />}
          {/* knuckle crown: bone bumps across the skull */}
          {[-40, -20, 0, 20, 40].map((kx, i) => (
            <ellipse key={kx} cx={kx} cy={-112 + Math.abs(kx) * 0.45} rx={11} ry={8 + (i % 2) * 2} fill={sh ? C.bg : fg(0.86)} stroke={sh ? undefined : skinDark} strokeWidth={3} />
          ))}
          {/* deep sockets with red pinpoints */}
          {[-22, 22].map((ex2) => (
            <g key={ex2}>
              {!sh && <ellipse cx={ex2} cy={-20} rx={18} ry={22} fill={skinDark} />}
              <ellipse cx={ex2} cy={-18} rx={12} ry={15} fill={C.bg} />
              <circle cx={ex2} cy={-16} r={9} fill={red(0.35 * eyes)} filter="url(#blur4)" />
              <circle cx={ex2} cy={-16} r={3.2} fill={red(0.6 + 0.4 * eyes)} />
            </g>
          ))}
          {/* slit nose, long lipless mouth */}
          <path d="M -4 6 L -8 24 M 4 6 L 8 24" stroke={sh ? C.bg : skinDark} strokeWidth={4} />
          <path d="M -42 44 Q 0 50 42 42 Q 20 74 0 76 Q -22 74 -42 44 Z" fill={sh ? red(0.4) : bg(0.95)} />
          {!sh && [-26, -13, 0, 13, 26].map((mx) => <path key={mx} d={`M ${mx} ${46 - Math.abs(mx) * 0.1} l ${mx * 0.05} 10`} stroke={fg(0.75)} strokeWidth={4} strokeLinecap="round" />)}
        </g>
      </g>
    </g>
  );
};
