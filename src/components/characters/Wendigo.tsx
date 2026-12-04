import React from "react";
import { useCurrentFrame } from "remotion";

/** Wendigo episode palette */
export const WD = {
  // creature
  hide: "#7E786E",
  hideD: "#56514A",
  hideDD: "#34302A",
  bone: "#D6CDB8",
  boneD: "#9C9280",
  antler: "#9C9080",
  antlerD: "#6A6052",
  eye: "#DDEBFF",
  claw: "#2A2620",
  // people
  skin: "#E2B896",
  skinD: "#C0906C",
  beard: "#5A3A22",
  beardD: "#3E2614",
  plaid: "#A3262A",
  plaidD: "#6E1418",
  plaidLine: "#1A0E0E",
  cap: "#4A5058",
  capD: "#30363C",
  pants: "#3A3A30",
  pantsD: "#26261E",
  boot: "#2A1E16",
  parka: "#2F6E9E",
  parkaD: "#1E4A6C",
  fur: "#D8CDB8",
  beanie: "#E0A21E",
  beanieD: "#A8740E",
  hairK: "#3A2416",
  snow: "#EEF4FA",
  lantern: "#FFC46A",
};

/* ------------------------------------------------------------------ creature */

/**
 * Wendigo, front view. Origin = between the feet, ≈ 1000 tall at scale 1.
 * reach 0..1 lifts the right arm forward, lean tilts the upper body, eyes 0..1 glow, jaw 0..1 opens.
 */
export const Wendigo: React.FC<{ x: number; y: number; scale?: number; reach?: number; lean?: number; eyes?: number; jaw?: number; rim?: string; shade?: number }> = ({
  x,
  y,
  scale = 1,
  reach = 0,
  lean = 0,
  eyes = 0.8,
  jaw = 0,
  rim = "rimR",
  shade = 0,
}) => {
  const f = useCurrentFrame();
  const br = Math.sin(f * 0.06) * 4;
  const sway = Math.sin(f * 0.035) * 1.4;
  const ry = -620 + br;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={170} ry={22} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* legs: long, digitigrade, bony knees */}
        <path d="M -70 -470 C -90 -380 -96 -300 -80 -230 C -70 -170 -96 -90 -100 -20 L -60 -20 C -54 -90 -36 -170 -40 -240 C -44 -310 -30 -390 -24 -470 Z" fill={WD.hideD} />
        <path d="M 70 -470 C 90 -380 96 -300 80 -230 C 70 -170 96 -90 100 -20 L 60 -20 C 54 -90 36 -170 40 -240 C 44 -310 30 -390 24 -470 Z" fill={WD.hide} />
        <ellipse cx={-66} cy={-236} rx={22} ry={18} fill={WD.hideDD} opacity={0.5} />
        <ellipse cx={66} cy={-236} rx={22} ry={18} fill={WD.hideD} opacity={0.6} />
        {/* clawed feet */}
        <path d="M -120 0 L -100 -26 L -50 -26 L -40 0 Z M 40 0 L 50 -26 L 100 -26 L 120 0 Z" fill={WD.hideDD} />
        {[-116, -96, -76, 76, 96, 116].map((cx, i) => (
          <path key={i} d={`M ${cx - 6} 0 L ${cx} 14 L ${cx + 6} 0 Z`} fill={WD.claw} />
        ))}
        <g transform={`rotate(${lean * 14 + sway} 0 -470)`}>
          {/* torso: emaciated, ribs, sunken belly */}
          <path d={`M -96 ${ry} C -120 -560 -100 -520 -70 -470 L 70 -470 C 100 -520 120 -560 96 ${ry} Q 0 ${ry - 40} -96 ${ry} Z`} fill={WD.hide} />
          <path d={`M 40 ${ry - 8} C 110 -560 104 -520 70 -470 L 50 -470 C 70 -530 76 -580 40 ${ry - 8} Z`} fill={WD.hideD} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M -70 ${-590 + i * 22} Q -30 ${-576 + i * 22} -6 ${-588 + i * 22} M 6 ${-588 + i * 22} Q 30 ${-576 + i * 22} 70 ${-590 + i * 22}`} stroke={WD.hideDD} strokeWidth={5} fill="none" opacity={0.55} />
          ))}
          <path d="M 0 -610 L 0 -480" stroke={WD.hideDD} strokeWidth={4} opacity={0.4} />
          {/* shoulders hunched */}
          <path d={`M -110 ${ry + 10} Q -60 ${ry - 40} 0 ${ry - 34} Q 60 ${ry - 40} 110 ${ry + 10}`} stroke={WD.hide} strokeWidth={34} fill="none" strokeLinecap="round" />
          {/* left arm hangs past the knee */}
          <path d={`M -112 ${ry + 12} C -150 -500 -150 -380 -146 -250`} stroke={WD.hideD} strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d="M -146 -250 l -18 70 M -146 -250 l -4 78 M -146 -250 l 12 72 M -146 -250 l 24 62" stroke={WD.claw} strokeWidth={7} strokeLinecap="round" />
          {/* right arm reaches */}
          <path
            d={`M 112 ${ry + 12} C ${150 + reach * 60} ${-500 - reach * 80} ${150 + reach * 160} ${-380 - reach * 180} ${146 + reach * 190} ${-250 - reach * 240}`}
            stroke={WD.hide}
            strokeWidth={30}
            fill="none"
            strokeLinecap="round"
          />
          <g transform={`translate(${146 + reach * 190} ${-250 - reach * 240}) rotate(${-reach * 70})`}>
            <path d="M 0 0 l -24 64 M 0 0 l -6 76 M 0 0 l 12 72 M 0 0 l 26 60" stroke={WD.claw} strokeWidth={7} strokeLinecap="round" />
          </g>
          {/* neck + skull head */}
          <path d={`M -22 ${ry - 30} L 22 ${ry - 30} L 18 ${ry - 80} L -18 ${ry - 80} Z`} fill={WD.hideD} />
          <g transform={`translate(0 ${ry - 70}) scale(0.62)`}>
            <WendigoSkull eyes={eyes} jaw={jaw} />
          </g>
        </g>
      </g>
      {shade > 0 && (
        <g opacity={shade}>
          <rect x={-260} y={-1300} width={520} height={1310} fill="#05070C" style={{ mixBlendMode: "multiply" }} />
        </g>
      )}
    </g>
  );
};

/** the deer-skull head with antlers. Origin = jaw bottom. ≈ 260 tall skull + antlers above. */
export const WendigoSkull: React.FC<{ eyes?: number; jaw?: number }> = ({ eyes = 0.8, jaw = 0 }) => {
  const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f * 0.4) * Math.sin(f * 0.13);
  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={-170} rx={30} ry={36} fill="#0A0A10" />
      {eyes > 0 && (
        <g opacity={eyes * fl}>
          <circle cx={cx} cy={-168} r={34} fill={WD.eye} opacity={0.3} filter="url(#blur12)" />
          <circle cx={cx} cy={-168} r={9} fill={WD.eye} />
        </g>
      )}
    </g>
  );
  const antler = (s: 1 | -1) => (
    <g transform={`scale(${s} 1)`}>
      <path d="M 50 -230 C 90 -300 110 -380 100 -470 M 98 -330 C 150 -350 190 -380 210 -440 M 104 -410 C 140 -440 160 -480 160 -530 M 100 -470 C 90 -510 70 -540 50 -560 M 176 -400 C 220 -410 250 -400 280 -370 M 200 -430 C 230 -470 230 -500 222 -530" stroke={WD.antlerD} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M 50 -230 C 90 -300 110 -380 100 -470 M 98 -330 C 150 -350 190 -380 210 -440 M 104 -410 C 140 -440 160 -480 160 -530" stroke={WD.antler} strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      {antler(1)}
      {antler(-1)}
      {/* upper skull: long snout pointing down */}
      <path d="M -80 -230 C -100 -180 -86 -120 -60 -90 C -46 -60 -40 -30 -30 0 L 30 0 C 40 -30 46 -60 60 -90 C 86 -120 100 -180 80 -230 C 50 -270 -50 -270 -80 -230 Z" fill={WD.bone} />
      <path d="M 30 -260 C 80 -240 98 -180 86 -130 C 74 -100 58 -80 48 -50 C 44 -30 36 -10 30 0 C 40 -60 70 -130 30 -260 Z" fill={WD.boneD} />
      {/* cracks */}
      <path d="M -20 -258 L -10 -222 L -24 -200 M 40 -250 L 30 -226" stroke={WD.boneD} strokeWidth={4} fill="none" />
      {eye(-40)}
      {eye(40)}
      {/* nasal cavity */}
      <path d="M -14 -92 L 0 -120 L 14 -92 L 6 -80 L -6 -80 Z" fill="#14120E" />
      {/* teeth row + dropping jaw */}
      <g>
        {[-24, -12, 0, 12, 24].map((tx, i) => (
          <path key={i} d={`M ${tx - 5} -6 L ${tx} ${8} L ${tx + 5} -6 Z`} fill={WD.bone} />
        ))}
      </g>
      <g transform={`translate(0 ${jaw * 60}) rotate(${jaw * 4})`}>
        <path d="M -34 6 C -30 30 -20 46 0 50 C 20 46 30 30 34 6 Z" fill={WD.boneD} />
        {[-20, -8, 4, 16].map((tx, i) => (
          <path key={i} d={`M ${tx - 5} 10 L ${tx} -4 L ${tx + 5} 10 Z`} fill={WD.bone} />
        ))}
      </g>
      {jaw > 0.05 && <path d={`M -30 4 Q 0 ${4 + jaw * 70} 30 4 Z`} fill="#0A0606" opacity={0.9} />}
    </g>
  );
};

/* ------------------------------------------------------------------ people: heads */

type DadMood = "smile" | "serious" | "stern" | "shout" | "worried";

/** father's head, front. Origin = chin. snow 0..1 frost in beard/cap. shine 0..1 eerie pinpoint eye glint. */
export const DadHead: React.FC<{ mood?: DadMood; look?: number; snow?: number; shine?: number; cap?: boolean }> = ({ mood = "serious", look = 0, snow = 0, shine = 0, cap = true }) => {
  const f = useCurrentFrame();
  const blink = mood !== "shout" && f % 113 > 108;
  return (
    <g>
      <ellipse cx={-66} cy={-90} rx={11} ry={18} fill={WD.skinD} />
      <ellipse cx={66} cy={-90} rx={11} ry={18} fill={WD.skinD} />
      <path d="M -64 -100 C -66 -160 -34 -180 0 -180 C 34 -180 66 -160 64 -100 C 62 -40 38 0 0 4 C -38 0 -62 -40 -64 -100 Z" fill={WD.skin} />
      <path d="M 28 -170 C 60 -140 66 -90 50 -40 C 40 -14 22 0 6 4 C 34 -24 48 -80 28 -170 Z" fill={WD.skinD} opacity={0.55} />
      {/* brows */}
      <path
        d={
          mood === "smile"
            ? "M -46 -122 Q -30 -132 -14 -124 M 14 -124 Q 30 -132 46 -122"
            : mood === "worried"
              ? "M -46 -116 Q -30 -128 -12 -126 M 12 -126 Q 30 -128 46 -116"
              : "M -48 -128 Q -30 -122 -10 -114 M 10 -114 Q 30 -122 48 -128"
        }
        stroke={WD.beardD}
        strokeWidth={11}
        fill="none"
        strokeLinecap="round"
      />
      {/* eyes */}
      {blink ? (
        <path d="M -42 -100 Q -30 -96 -18 -100 M 18 -100 Q 30 -96 42 -100" stroke="#1A0F0A" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={-30} cy={-100} rx={13} ry={mood === "smile" ? 6 : mood === "shout" ? 12 : 10} fill="#F4EEE6" />
          <ellipse cx={30} cy={-100} rx={13} ry={mood === "smile" ? 6 : mood === "shout" ? 12 : 10} fill="#F4EEE6" />
          <circle cx={-30 + look * 6} cy={-100} r={6.5} fill="#1A0F0A" />
          <circle cx={30 + look * 6} cy={-100} r={6.5} fill="#1A0F0A" />
          {shine > 0 && (
            <g opacity={shine}>
              <circle cx={-30 + look * 6} cy={-100} r={3.2} fill={WD.eye} />
              <circle cx={30 + look * 6} cy={-100} r={3.2} fill={WD.eye} />
            </g>
          )}
        </g>
      )}
      <path d="M -2 -90 C -6 -74 -12 -64 -8 -58 C 0 -54 8 -54 12 -58" stroke={WD.skinD} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* full beard */}
      <path d="M -64 -86 C -66 -30 -40 24 0 30 C 40 24 66 -30 64 -86 L 52 -70 C 48 -50 30 -44 0 -48 C -30 -44 -48 -50 -52 -70 Z" fill={WD.beard} />
      <path d="M 20 -46 C 50 -50 60 -70 64 -86 C 66 -30 40 24 0 30 C 30 10 40 -20 20 -46 Z" fill={WD.beardD} />
      {/* mouth */}
      {mood === "smile" && <path d="M -20 -34 Q 0 -18 20 -34" stroke="#3A1A0E" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {(mood === "serious" || mood === "stern") && <path d="M -18 -30 L 18 -30" stroke="#2A140A" strokeWidth={6} strokeLinecap="round" />}
      {mood === "worried" && <path d="M -16 -26 Q 0 -34 16 -26" stroke="#2A140A" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {mood === "shout" && <ellipse cx={0} cy={-28} rx={18} ry={14} fill="#2A0A06" />}
      {snow > 0 && (
        <g opacity={snow} fill={WD.snow}>
          {[[-40, -20], [-20, 10], [10, 18], [36, -10], [-50, -50], [48, -48], [0, -8], [24, 4]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={5 + (i % 3) * 2} />
          ))}
          <path d="M -60 -176 Q 0 -196 60 -176" stroke={WD.snow} strokeWidth={10} fill="none" />
        </g>
      )}
      {/* knit cap */}
      {cap && (
        <g>
          <path d="M -72 -130 C -76 -200 -40 -236 0 -236 C 40 -236 76 -200 72 -130 Z" fill={WD.cap} />
          <path d="M 20 -232 C 60 -220 76 -180 72 -130 L 50 -130 C 56 -180 46 -214 20 -232 Z" fill={WD.capD} />
          <rect x={-76} y={-150} width={152} height={30} rx={10} fill={WD.capD} />
          {[-56, -36, -16, 4, 24, 44].map((cx, i) => (
            <path key={i} d={`M ${cx} -148 l 0 26`} stroke={WD.cap} strokeWidth={5} />
          ))}
          {snow > 0 && <path d="M -64 -200 Q 0 -250 64 -200" stroke={WD.snow} strokeWidth={14} fill="none" opacity={snow} strokeLinecap="round" />}
        </g>
      )}
    </g>
  );
};

type KidMood = "smile" | "laugh" | "neutral" | "tense" | "scared" | "shock";

/** the kid's head (front) with a yellow beanie. Origin = chin. */
export const KidHead: React.FC<{ mood?: KidMood; look?: number; lookY?: number }> = ({ mood = "neutral", look = 0, lookY = 0 }) => {
  const f = useCurrentFrame();
  const wide = mood === "scared" || mood === "tense" || mood === "shock";
  const blink = !wide && mood !== "laugh" && f % 89 > 85;
  const er = mood === "shock" ? 17 : wide ? 15 : 12;
  return (
    <g>
      <ellipse cx={-68} cy={-88} rx={10} ry={16} fill={WD.skinD} />
      <ellipse cx={68} cy={-88} rx={10} ry={16} fill={WD.skinD} />
      <path d="M -66 -92 C -70 -150 -36 -170 0 -170 C 36 -170 70 -150 66 -92 C 64 -36 40 0 0 2 C -40 0 -64 -36 -66 -92 Z" fill={WD.skin} />
      <path d="M 30 -160 C 64 -140 70 -80 52 -34 C 40 -10 24 0 6 2 C 38 -26 52 -80 30 -160 Z" fill={WD.skinD} opacity={0.5} />
      <ellipse cx={-42} cy={-62} rx={14} ry={8} fill="#E48A7A" opacity={0.45} />
      <ellipse cx={42} cy={-62} rx={14} ry={8} fill="#E48A7A" opacity={0.45} />
      {/* hair strands under beanie */}
      <path d="M -66 -128 C -74 -100 -70 -84 -62 -76 L -56 -120 Z M 66 -128 C 74 -100 70 -84 62 -76 L 56 -120 Z" fill={WD.hairK} />
      <path
        d={wide ? "M -46 -128 Q -32 -138 -16 -130 M 16 -130 Q 32 -138 46 -128" : "M -46 -122 Q -32 -128 -18 -122 M 18 -122 Q 32 -128 46 -122"}
        stroke={WD.hairK}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      {mood === "laugh" ? (
        <path d="M -44 -98 Q -32 -108 -20 -98 M 20 -98 Q 32 -108 44 -98" stroke="#1A0F0A" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : blink ? (
        <path d="M -44 -98 Q -32 -92 -20 -98 M 20 -98 Q 32 -92 44 -98" stroke="#1A0F0A" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={-32} cy={-98} rx={er + 2} ry={er} fill="#F6F1EA" />
          <ellipse cx={32} cy={-98} rx={er + 2} ry={er} fill="#F6F1EA" />
          <circle cx={-32 + look * 7} cy={-98 + lookY * 5} r={wide ? 6 : 8} fill="#1A0F0A" />
          <circle cx={32 + look * 7} cy={-98 + lookY * 5} r={wide ? 6 : 8} fill="#1A0F0A" />
          <circle cx={-29 + look * 7} cy={-101 + lookY * 5} r={2.4} fill="#FFFFFF" />
          <circle cx={35 + look * 7} cy={-101 + lookY * 5} r={2.4} fill="#FFFFFF" />
        </g>
      )}
      <path d="M -2 -84 C -4 -72 -8 -66 -6 -62 C 0 -58 6 -58 10 -62" stroke={WD.skinD} strokeWidth={4} fill="none" strokeLinecap="round" />
      {mood === "smile" && <path d="M -22 -40 Q 0 -24 22 -40" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "laugh" && <path d="M -26 -44 Q 0 -6 26 -44 Z" fill="#5A1A10" stroke="#5A2A1A" strokeWidth={4} strokeLinejoin="round" />}
      {mood === "neutral" && <path d="M -14 -36 Q 0 -34 14 -36" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {mood === "tense" && <path d="M -18 -34 Q -6 -40 0 -36 Q 8 -32 18 -38" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {(mood === "scared" || mood === "shock") && <ellipse cx={0} cy={-36} rx={mood === "shock" ? 13 : 10} ry={mood === "shock" ? 17 : 13} fill="#3A0E0A" />}
      {/* beanie */}
      <path d="M -74 -120 C -78 -196 -40 -218 0 -218 C 40 -218 78 -196 74 -120 Z" fill={WD.beanie} />
      <path d="M 24 -214 C 62 -200 78 -170 74 -120 L 54 -120 C 58 -166 48 -198 24 -214 Z" fill={WD.beanieD} />
      <rect x={-78} y={-140} width={156} height={28} rx={10} fill={WD.beanieD} />
      <circle cx={0} cy={-224} r={22} fill={WD.beanie} />
    </g>
  );
};

/* ------------------------------------------------------------------ people: bodies */

const plaid = (x: number, y: number, w: number, h: number, key: string) => (
  <g key={key} opacity={0.5}>
    {Array.from({ length: Math.ceil(w / 40) + 1 }).map((_, i) => (
      <rect key={"v" + i} x={x + i * 40} y={y} width={10} height={h} fill={WD.plaidLine} />
    ))}
    {Array.from({ length: Math.ceil(h / 40) + 1 }).map((_, i) => (
      <rect key={"h" + i} x={x} y={y + i * 40} width={w} height={10} fill={WD.plaidLine} />
    ))}
  </g>
);

export type DadHold = "none" | "rifle" | "finger" | "lantern" | "point";

/** father, front. Origin = feet, ≈ 680 tall. */
export const Dad: React.FC<{ x: number; y: number; scale?: number; mood?: DadMood; hold?: DadHold; look?: number; snow?: number; shine?: number; rim?: string; slump?: number }> = ({
  x,
  y,
  scale = 1,
  mood = "serious",
  hold = "none",
  look = 0,
  snow = 0,
  shine = 0,
  rim = "rim",
  slump = 0,
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.07) * 2.5;
  const clipId = `dadplaid${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={120} ry={18} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`} transform={`rotate(${slump * 6} 0 -260)`}>
        {/* boots + trousers */}
        <path d="M -78 0 L -74 -40 L -16 -40 L -10 0 Z M 10 0 L 16 -40 L 74 -40 L 78 0 Z" fill={WD.boot} />
        <path d="M -76 -270 L -8 -270 L -16 -38 L -72 -38 Z" fill={WD.pantsD} />
        <path d="M 8 -270 L 76 -270 L 72 -38 L 16 -38 Z" fill={WD.pants} />
        {/* plaid jacket */}
        <clipPath id={clipId}>
          <path d={`M -96 ${-500 + b} C -110 -430 -104 -330 -92 -250 L 92 -250 C 104 -330 110 -430 96 ${-500 + b} Q 0 ${-528 + b} -96 ${-500 + b} Z`} />
        </clipPath>
        <path d={`M -96 ${-500 + b} C -110 -430 -104 -330 -92 -250 L 92 -250 C 104 -330 110 -430 96 ${-500 + b} Q 0 ${-528 + b} -96 ${-500 + b} Z`} fill={WD.plaid} />
        <g clipPath={`url(#${clipId})`}>
          {plaid(-110, -540, 220, 300, "p")}
          <path d="M 30 -540 L 110 -540 L 110 -240 L 60 -240 Z" fill={WD.plaidD} opacity={0.6} />
        </g>
        <path d={`M 0 ${-510 + b} L 0 -252`} stroke={WD.plaidLine} strokeWidth={5} />
        <path d={`M -40 ${-512 + b} L 0 ${-460 + b} L 40 ${-512 + b}`} stroke={WD.plaidD} strokeWidth={14} fill="none" />
        {snow > 0 && <path d={`M -96 ${-496 + b} Q 0 ${-526 + b} 96 ${-496 + b}`} stroke={WD.snow} strokeWidth={18} fill="none" opacity={snow} strokeLinecap="round" />}
        {/* left arm */}
        {hold === "rifle" ? (
          <g>
            <path d={`M -96 ${-490 + b} C -120 -420 -80 -370 -20 -360`} stroke={WD.plaid} strokeWidth={46} fill="none" strokeLinecap="round" />
            <circle cx={-12} cy={-360} r={22} fill={WD.skin} />
          </g>
        ) : (
          <g>
            <path d={`M -96 ${-490 + b} C -124 -410 -118 -330 -108 -260`} stroke={WD.plaid} strokeWidth={46} fill="none" strokeLinecap="round" />
            <circle cx={-108} cy={-248} r={22} fill={WD.skin} />
          </g>
        )}
        {/* right arm */}
        {hold === "finger" ? (
          <g>
            <path d={`M 96 ${-490 + b} C 150 -480 166 -560 148 -620`} stroke={WD.plaidD} strokeWidth={46} fill="none" strokeLinecap="round" />
            <ellipse cx={146} cy={-632} rx={22} ry={26} fill={WD.skin} />
            <path d="M 150 -650 L 154 -704" stroke={WD.skin} strokeWidth={14} strokeLinecap="round" />
          </g>
        ) : hold === "point" ? (
          <g>
            <path d={`M 96 ${-490 + b} C 160 -480 220 -470 270 -480`} stroke={WD.plaidD} strokeWidth={46} fill="none" strokeLinecap="round" />
            <circle cx={284} cy={-480} r={22} fill={WD.skin} />
            <path d="M 300 -482 L 346 -486" stroke={WD.skin} strokeWidth={13} strokeLinecap="round" />
          </g>
        ) : hold === "lantern" ? (
          <g>
            <path d={`M 96 ${-490 + b} C 124 -420 132 -360 130 -310`} stroke={WD.plaidD} strokeWidth={46} fill="none" strokeLinecap="round" />
            <circle cx={130} cy={-298} r={22} fill={WD.skin} />
            <Lantern x={130} y={-290} />
          </g>
        ) : (
          <g>
            <path d={`M 96 ${-490 + b} C 124 -410 118 -330 108 -260`} stroke={WD.plaidD} strokeWidth={46} fill="none" strokeLinecap="round" />
            <circle cx={108} cy={-248} r={22} fill={WD.skin} />
          </g>
        )}
        {hold === "rifle" && (
          <g transform="translate(-10 -360) rotate(-58)">
            <rect x={-60} y={-8} width={330} height={14} rx={4} fill="#2A2420" />
            <path d="M -60 -10 L -170 -24 L -176 20 L -60 10 Z" fill="#6A4426" />
            <rect x={60} y={-14} width={60} height={8} fill="#1A1614" />
          </g>
        )}
        {/* neck + head */}
        <path d={`M -24 ${-540 + b} L 24 ${-540 + b} L 26 ${-500 + b} L -26 ${-500 + b} Z`} fill={WD.skinD} />
        <g transform={`translate(0 ${-530 + b}) rotate(${Math.sin(f * 0.03) * 1.5})`}>
          <DadHead mood={mood} look={look} snow={snow} shine={shine} />
        </g>
      </g>
    </g>
  );
};

/** father seen from behind (back of jacket + cap). Origin = feet. */
export const DadBack: React.FC<{ x: number; y: number; scale?: number; snow?: number; rim?: string; tilt?: number }> = ({ x, y, scale = 1, snow = 0, rim = "rim", tilt = 0 }) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.07) * 2.5;
  const clipId = `dadback${Math.round(x)}${Math.round(y)}`;
  const body = `M -100 ${-500 + b} C -114 -430 -108 -330 -96 -250 L 96 -250 C 108 -330 114 -430 100 ${-500 + b} Q 0 ${-530 + b} -100 ${-500 + b} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt} 0 -300)`}>
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        <path d="M -76 -270 L -8 -270 L -16 -38 L -72 -38 Z" fill={WD.pantsD} />
        <path d="M 8 -270 L 76 -270 L 72 -38 L 16 -38 Z" fill={WD.pants} />
        <clipPath id={clipId}>
          <path d={body} />
        </clipPath>
        <path d={body} fill={WD.plaid} />
        <g clipPath={`url(#${clipId})`}>{plaid(-120, -540, 240, 300, "pb")}</g>
        <path d={`M -100 ${-490 + b} C -128 -410 -122 -330 -112 -260`} stroke={WD.plaidD} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d={`M 100 ${-490 + b} C 128 -410 122 -330 112 -260`} stroke={WD.plaid} strokeWidth={46} fill="none" strokeLinecap="round" />
        {snow > 0 && <path d={`M -100 ${-496 + b} Q 0 ${-528 + b} 100 ${-496 + b}`} stroke={WD.snow} strokeWidth={20} fill="none" opacity={snow} strokeLinecap="round" />}
        <path d={`M -26 ${-540 + b} L 26 ${-540 + b} L 28 ${-500 + b} L -28 ${-500 + b} Z`} fill={WD.skinD} />
        <g transform={`translate(0 ${-530 + b})`}>
          <ellipse cx={-64} cy={-92} rx={11} ry={18} fill={WD.skinD} />
          <ellipse cx={64} cy={-92} rx={11} ry={18} fill={WD.skinD} />
          <path d="M -64 -100 C -66 -160 -34 -180 0 -180 C 34 -180 66 -160 64 -100 C 62 -40 38 0 0 4 C -38 0 -62 -40 -64 -100 Z" fill={WD.beardD} />
          <path d="M -72 -130 C -76 -200 -40 -236 0 -236 C 40 -236 76 -200 72 -130 Z" fill={WD.cap} />
          <rect x={-76} y={-150} width={152} height={30} rx={10} fill={WD.capD} />
          {snow > 0 && <path d="M -64 -200 Q 0 -250 64 -200" stroke={WD.snow} strokeWidth={14} fill="none" opacity={snow} strokeLinecap="round" />}
        </g>
      </g>
    </g>
  );
};

/** the kid, front, in a blue parka. Origin = feet, ≈ 480 tall. hands: down | mouth | up */
export const Kid: React.FC<{ x: number; y: number; scale?: number; mood?: KidMood; look?: number; lookY?: number; hands?: "down" | "mouth" | "up"; rim?: string; tremble?: number }> = ({
  x,
  y,
  scale = 1,
  mood = "neutral",
  look = 0,
  lookY = 0,
  hands = "down",
  rim = "rimR",
  tremble = 0,
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.09 + 1) * 2.5;
  const tr = tremble * Math.sin(f * 2.1) * 2.5;
  return (
    <g transform={`translate(${x + tr} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        <path d="M -60 0 L -56 -30 L -10 -30 L -6 0 Z M 6 0 L 10 -30 L 56 -30 L 60 0 Z" fill={WD.boot} />
        <path d="M -54 -160 L -8 -160 L -12 -28 L -52 -28 Z" fill={WD.pantsD} />
        <path d="M 8 -160 L 54 -160 L 52 -28 L 12 -28 Z" fill={WD.pants} />
        {/* puffy parka */}
        <path d={`M -76 ${-340 + b} C -90 -290 -86 -200 -74 -150 L 74 -150 C 86 -200 90 -290 76 ${-340 + b} Q 0 ${-360 + b} -76 ${-340 + b} Z`} fill={WD.parka} />
        <path d={`M 34 ${-350 + b} C 80 -300 86 -210 74 -150 L 50 -150 C 60 -220 60 -290 34 ${-350 + b} Z`} fill={WD.parkaD} />
        {[-290, -240, -190].map((yy, i) => (
          <path key={i} d={`M -74 ${yy} Q 0 ${yy + 10} 74 ${yy}`} stroke={WD.parkaD} strokeWidth={5} fill="none" />
        ))}
        <path d={`M 0 ${-346 + b} L 0 -152`} stroke={WD.parkaD} strokeWidth={5} />
        {/* fur collar */}
        <path d={`M -60 ${-352 + b} Q 0 ${-320 + b} 60 ${-352 + b} Q 40 ${-372 + b} 0 ${-370 + b} Q -40 ${-372 + b} -60 ${-352 + b} Z`} fill={WD.fur} />
        {/* arms */}
        {hands === "mouth" ? (
          <g>
            <path d={`M -76 ${-330 + b} C -110 -280 -80 -330 -30 -372`} stroke={WD.parka} strokeWidth={38} fill="none" strokeLinecap="round" />
            <path d={`M 76 ${-330 + b} C 110 -280 80 -330 30 -372`} stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
          </g>
        ) : hands === "up" ? (
          <g>
            <path d={`M -76 ${-330 + b} C -120 -340 -130 -400 -110 -450`} stroke={WD.parka} strokeWidth={38} fill="none" strokeLinecap="round" />
            <circle cx={-108} cy={-466} r={20} fill="#2A3A4A" />
            <path d={`M 76 ${-330 + b} C 120 -340 130 -400 110 -450`} stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
            <circle cx={108} cy={-466} r={20} fill="#2A3A4A" />
          </g>
        ) : (
          <g>
            <path d={`M -76 ${-330 + b} C -100 -270 -98 -220 -92 -170`} stroke={WD.parka} strokeWidth={38} fill="none" strokeLinecap="round" />
            <circle cx={-92} cy={-158} r={20} fill="#2A3A4A" />
            <path d={`M 76 ${-330 + b} C 100 -270 98 -220 92 -170`} stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
            <circle cx={92} cy={-158} r={20} fill="#2A3A4A" />
          </g>
        )}
        <g transform={`translate(0 ${-356 + b}) scale(0.9)`}>
          <KidHead mood={mood} look={look} lookY={lookY} />
        </g>
        {hands === "mouth" && (
          <g transform={`translate(0 ${-356 + b}) scale(0.9)`}>
            <ellipse cx={-14} cy={-36} rx={30} ry={24} fill="#2A3A4A" />
            <ellipse cx={18} cy={-34} rx={30} ry={24} fill="#34465A" />
          </g>
        )}
      </g>
    </g>
  );
};

/** kid seen from behind (parka back + beanie). Origin = feet. arms: down | hug (arms reaching forward/around) */
export const KidBack: React.FC<{ x: number; y: number; scale?: number; arms?: "down" | "hug"; tremble?: number; rim?: string }> = ({ x, y, scale = 1, arms = "down", tremble = 0, rim = "rimR" }) => {
  const f = useCurrentFrame();
  const tr = tremble * Math.sin(f * 2.3) * 2.5;
  return (
    <g transform={`translate(${x + tr} ${y}) scale(${scale})`}>
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        <path d="M -54 -160 L -8 -160 L -12 -28 L -52 -28 Z" fill={WD.pantsD} />
        <path d="M 8 -160 L 54 -160 L 52 -28 L 12 -28 Z" fill={WD.pants} />
        {arms === "hug" ? (
          <g>
            <path d="M -70 -320 C -120 -300 -150 -260 -130 -230" stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
            <path d="M 70 -320 C 120 -300 150 -260 130 -230" stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
        <path d="M -78 -340 C -92 -290 -88 -200 -76 -150 L 76 -150 C 88 -200 92 -290 78 -340 Q 0 -362 -78 -340 Z" fill={WD.parka} />
        {[-290, -240, -190].map((yy, i) => (
          <path key={i} d={`M -76 ${yy} Q 0 ${yy + 10} 76 ${yy}`} stroke={WD.parkaD} strokeWidth={5} fill="none" />
        ))}
        {arms === "down" && (
          <g>
            <path d="M -78 -330 C -102 -270 -100 -220 -94 -170" stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
            <path d="M 78 -330 C 102 -270 100 -220 94 -170" stroke={WD.parkaD} strokeWidth={38} fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* hood down + fur */}
        <path d="M -64 -350 Q 0 -300 64 -350 Q 40 -380 0 -378 Q -40 -380 -64 -350 Z" fill={WD.fur} />
        <g transform="translate(0 -356) scale(0.9)">
          <path d="M -66 -92 C -70 -150 -36 -170 0 -170 C 36 -170 70 -150 66 -92 C 64 -36 40 0 0 2 C -40 0 -64 -36 -66 -92 Z" fill={WD.hairK} />
          <ellipse cx={-68} cy={-88} rx={10} ry={16} fill={WD.skinD} />
          <ellipse cx={68} cy={-88} rx={10} ry={16} fill={WD.skinD} />
          <path d="M -74 -120 C -78 -196 -40 -218 0 -218 C 40 -218 78 -196 74 -120 Z" fill={WD.beanie} />
          <rect x={-78} y={-140} width={156} height={28} rx={10} fill={WD.beanieD} />
          <circle cx={0} cy={-224} r={22} fill={WD.beanie} />
        </g>
      </g>
    </g>
  );
};

/** side-view walker (facing right), simple leg swing. kind dad | kid. Origin = feet. */
export const Walker: React.FC<{ x: number; y: number; scale?: number; kind: "dad" | "kid"; phase?: number; rifle?: boolean; lantern?: boolean; rim?: string }> = ({
  x,
  y,
  scale = 1,
  kind,
  phase = 0,
  rifle = false,
  lantern = false,
  rim = "rim",
}) => {
  const f = useCurrentFrame();
  const k = kind === "dad" ? 1 : 0.72;
  const sw = Math.sin(f * 0.22 + phase);
  const bob = Math.abs(Math.cos(f * 0.22 + phase)) * 6;
  const coat = kind === "dad" ? WD.plaid : WD.parka;
  const coatD = kind === "dad" ? WD.plaidD : WD.parkaD;
  const leg = (s: number, col: string) => (
    <g transform={`rotate(${s * 22} 0 ${-270 * k})`}>
      <path d={`M -22 ${-270 * k} L 22 ${-270 * k} L 18 -30 L -16 -30 Z`} fill={col} />
      <path d="M -20 -36 L 30 -36 L 40 0 L -22 0 Z" fill={WD.boot} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${scale})`}>
      <ellipse cx={0} cy={bob + 4} rx={90 * k} ry={14} fill="#000" opacity={0.35} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {leg(-sw, WD.pantsD)}
        {/* back arm */}
        <path d={`M -6 ${-480 * k} L ${-6 + sw * 50} ${-280 * k}`} stroke={coatD} strokeWidth={40 * k + 6} strokeLinecap="round" />
        <path d={`M -56 ${-520 * k} C -64 ${-420 * k} -60 ${-330 * k} -50 ${-250 * k} L 56 ${-250 * k} C 66 ${-330 * k} 64 ${-420 * k} 50 ${-520 * k} Q 0 ${-540 * k} -56 ${-520 * k} Z`} fill={coat} />
        {kind === "dad" && <path d={`M -56 ${-470 * k} L 56 ${-470 * k} M -58 ${-400 * k} L 60 ${-400 * k} M -56 ${-330 * k} L 60 ${-330 * k} M -20 ${-520 * k} L -20 ${-250 * k} M 20 ${-520 * k} L 20 ${-250 * k}`} stroke={WD.plaidLine} strokeWidth={7} opacity={0.5} />}
        {kind === "kid" && <path d={`M -56 ${-470 * k} Q 0 ${-460 * k} 56 ${-470 * k} M -58 ${-400 * k} Q 0 ${-390 * k} 60 ${-400 * k}`} stroke={WD.parkaD} strokeWidth={5} fill="none" />}
        {leg(sw, WD.pants)}
        {/* front arm */}
        {lantern ? (
          <g>
            <path d={`M 6 ${-480 * k} L 70 ${-330 * k}`} stroke={coat} strokeWidth={40 * k + 6} strokeLinecap="round" />
            <Lantern x={74} y={-310 * k} />
          </g>
        ) : (
          <path d={`M 6 ${-480 * k} L ${6 - sw * 50} ${-280 * k}`} stroke={coat} strokeWidth={40 * k + 6} strokeLinecap="round" />
        )}
        {rifle && (
          <g transform={`translate(-10 ${-500 * k}) rotate(-60)`}>
            <rect x={-200} y={-6} width={300} height={12} rx={4} fill="#2A2420" />
            <path d="M 100 -8 L 200 -20 L 206 18 L 100 8 Z" fill="#6A4426" />
          </g>
        )}
        {/* head (side) */}
        <g transform={`translate(10 ${-540 * k}) scale(${k})`}>
          <ellipse cx={0} cy={-90} rx={62} ry={84} fill={WD.skin} />
          {kind === "dad" ? (
            <g>
              <path d="M -50 -70 C -50 -10 0 20 40 4 C 66 -10 66 -50 60 -70 L 30 -60 Z" fill={WD.beard} />
              <path d="M -66 -120 C -70 -196 -30 -226 10 -222 C 50 -218 72 -190 66 -120 Z" fill={WD.cap} />
              <rect x={-70} y={-136} width={140} height={26} rx={8} fill={WD.capD} />
            </g>
          ) : (
            <g>
              <path d="M -66 -116 C -70 -196 -30 -214 10 -212 C 50 -210 72 -186 66 -116 Z" fill={WD.beanie} />
              <rect x={-70} y={-132} width={140} height={24} rx={8} fill={WD.beanieD} />
              <circle cx={-10} cy={-216} r={20} fill={WD.beanie} />
              <ellipse cx={40} cy={-60} rx={10} ry={6} fill="#E48A7A" opacity={0.5} />
            </g>
          )}
          <circle cx={36} cy={-96} r={6} fill="#1A0F0A" />
          <ellipse cx={-14} cy={-86} rx={10} ry={16} fill={WD.skinD} />
        </g>
      </g>
    </g>
  );
};

/** oil lantern hanging from (x,y) = handle top. glow 0..1 */
export const Lantern: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 1 }) => {
  const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f * 0.5) * Math.sin(f * 0.17);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <circle cx={0} cy={60} r={160} fill={WD.lantern} opacity={0.3 * glow * fl} filter="url(#blur30)" />}
      <path d="M -22 20 Q 0 -10 22 20" stroke="#1A1612" strokeWidth={5} fill="none" />
      <rect x={-26} y={20} width={52} height={14} rx={4} fill="#2A2420" />
      <path d="M -22 34 L 22 34 L 26 90 L -26 90 Z" fill={`rgba(255,200,110,${0.25 + 0.65 * glow * fl})`} stroke="#2A2420" strokeWidth={5} />
      {glow > 0 && <ellipse cx={0} cy={66} rx={7} ry={13} fill="#FFF2C8" opacity={glow * fl} />}
      <rect x={-30} y={88} width={60} height={14} rx={4} fill="#2A2420" />
    </g>
  );
};
