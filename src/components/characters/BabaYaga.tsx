import React from "react";
import { useCurrentFrame } from "remotion";
import { WD } from "./Wendigo";

/** Baba Yaga episode palette */
export const BY = {
  skin: "#C9B49A",
  skinD: "#9E8A70",
  skinDD: "#6E5E4A",
  hair: "#D8D4CC",
  hairD: "#A8A49C",
  scarf: "#7A2E3A",
  scarfD: "#521C26",
  dress: "#3E4A36",
  dressD: "#283022",
  patch: "#8A6A3A",
  iron: "#9AA4AE",
  ironD: "#5E6872",
  wood: "#8A5A32",
  woodD: "#5E3A1E",
  woodL: "#B07A48",
  mortar: "#6E6A64",
  mortarD: "#46423E",
  leg: "#D8A23A",
  legD: "#A8741E",
  claw: "#3A2A1A",
  thatch: "#6A5A3A",
  // grandmother (kind)
  gscarf: "#3E6AA8",
  gscarfD: "#2A4A7A",
  gdress: "#A84A3A",
  gdressD: "#7A3226",
  // doll
  dollRed: "#C8352A",
  dollRedD: "#8E2218",
  dollFace: "#F2DCC0",
  dollGold: "#E0B23A",
};

/* ------------------------------------------------------------------ Baba Yaga */

/** Baba Yaga's head (front). Origin = chin. grin 0..1 shows the iron teeth, jaw 0..1 opens wide, look -1..1 */
export const YagaHead: React.FC<{ grin?: number; jaw?: number; look?: number; glint?: number; squint?: number }> = ({ grin = 0.4, jaw = 0, look = 0, glint = 0, squint = 0 }) => {
  const f = useCurrentFrame();
  const blink = f % 97 > 93;
  const mouthW = 34 + 14 * grin;
  return (
    <g>
      {/* wild grey hair behind */}
      <path d="M -96 -120 C -150 -100 -150 -20 -120 40 C -110 0 -100 -40 -84 -60 Z M 96 -120 C 150 -100 150 -20 120 40 C 110 0 100 -40 84 -60 Z" fill={BY.hair} />
      <path d="M -110 -40 l -30 30 M -120 0 l -26 36 M 110 -40 l 30 30 M 120 0 l 26 36" stroke={BY.hairD} strokeWidth={6} strokeLinecap="round" />
      {/* long face */}
      <path d="M -66 -120 C -70 -170 -36 -190 0 -190 C 36 -190 70 -170 66 -120 C 64 -60 44 -4 0 6 C -44 -4 -64 -60 -66 -120 Z" fill={BY.skin} />
      <path d="M 30 -184 C 64 -150 70 -90 52 -40 C 40 -10 22 2 6 6 C 36 -24 50 -90 30 -184 Z" fill={BY.skinD} opacity={0.6} />
      {/* wrinkles */}
      <path d="M -40 -150 Q 0 -158 40 -150 M -34 -140 Q 0 -146 34 -140 M -58 -80 Q -50 -70 -54 -56 M 58 -80 Q 50 -70 54 -56" stroke={BY.skinDD} strokeWidth={3} fill="none" opacity={0.7} />
      {/* bushy brows */}
      <path d={`M -54 ${-124 + squint * 6} Q -36 ${-138 + squint * 10} -14 ${-122 + squint * 8} M 14 ${-122 + squint * 8} Q 36 ${-138 + squint * 10} 54 ${-124 + squint * 6}`} stroke={BY.hair} strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* eyes: small, sharp */}
      {blink ? (
        <path d="M -46 -106 Q -34 -100 -22 -106 M 22 -106 Q 34 -100 46 -106" stroke="#1A120C" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={-34} cy={-106} rx={14} ry={9 - squint * 4} fill="#F0E8C8" />
          <ellipse cx={34} cy={-106} rx={14} ry={9 - squint * 4} fill="#F0E8C8" />
          <circle cx={-34 + look * 6} cy={-106} r={6} fill="#1A120C" />
          <circle cx={34 + look * 6} cy={-106} r={6} fill="#1A120C" />
          {glint > 0 && (
            <g opacity={glint}>
              <circle cx={-34 + look * 6} cy={-106} r={18} fill="#E8F060" opacity={0.35} filter="url(#blur4)" />
              <circle cx={34 + look * 6} cy={-106} r={18} fill="#E8F060" opacity={0.35} filter="url(#blur4)" />
            </g>
          )}
        </g>
      )}
      {/* long hooked nose + wart */}
      <path d="M -6 -104 C -8 -80 -10 -60 -4 -40 C 6 -26 30 -30 30 -44 C 30 -52 20 -54 14 -50 C 10 -70 8 -90 6 -104 Z" fill={BY.skinD} />
      <circle cx={18} cy={-66} r={6} fill={BY.skinDD} />
      {/* mouth with iron teeth */}
      <g transform="translate(0 -18)">
        <path d={`M ${-mouthW} 0 Q 0 ${10 + jaw * 60} ${mouthW} 0 Q 0 ${-8 + grin * 4} ${-mouthW} 0 Z`} fill="#2A0E0A" />
        {grin > 0.05 &&
          Array.from({ length: 7 }).map((_, i) => {
            const tx = -mouthW + 6 + i * ((mouthW * 2 - 12) / 6);
            return <rect key={i} x={tx - 4} y={-4} width={9} height={10 + grin * 4} fill={BY.iron} stroke={BY.ironD} strokeWidth={1.5} />;
          })}
        {jaw > 0.1 &&
          Array.from({ length: 6 }).map((_, i) => {
            const tx = -mouthW + 12 + i * ((mouthW * 2 - 24) / 5);
            return <rect key={i} x={tx - 4} y={2 + jaw * 44} width={9} height={10} fill={BY.iron} stroke={BY.ironD} strokeWidth={1.5} />;
          })}
        {grin > 0.5 && <circle cx={mouthW * 0.4} cy={2} r={3} fill="#FFFFFF" opacity={0.6 + 0.4 * Math.sin(f * 0.3)} />}
      </g>
      {/* chin hair */}
      <path d="M -4 2 l -4 12 M 6 2 l 4 10" stroke={BY.hairD} strokeWidth={3} />
      {/* headscarf */}
      <path d="M -82 -110 C -96 -200 -46 -236 0 -236 C 46 -236 96 -200 82 -110 C 70 -150 40 -176 0 -176 C -40 -176 -70 -150 -82 -110 Z" fill={BY.scarf} />
      <path d="M 30 -232 C 70 -214 92 -170 82 -110 C 74 -136 60 -156 40 -168 Z" fill={BY.scarfD} />
      {[[-40, -210], [10, -220], [50, -196], [-60, -170]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={6} fill="#D8B46A" opacity={0.7} />
      ))}
      <path d="M -84 -112 C -90 -60 -80 -10 -60 20 L -40 0 C -60 -40 -66 -80 -66 -118 Z" fill={BY.scarf} />
      <path d="M 84 -112 C 90 -60 80 -10 60 20 L 40 0 C 60 -40 66 -80 66 -118 Z" fill={BY.scarfD} />
    </g>
  );
};

/** Baba Yaga standing, front. Origin = feet, ≈ 600 tall. hold: none | pestle | ladle | wave | give */
export const Yaga: React.FC<{ x: number; y: number; scale?: number; grin?: number; jaw?: number; look?: number; glint?: number; hold?: "none" | "pestle" | "ladle" | "wave" | "give"; rim?: string }> = ({
  x,
  y,
  scale = 1,
  grin = 0.4,
  jaw = 0,
  look = 0,
  glint = 0,
  hold = "none",
  rim = "rimR",
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.06) * 3;
  const wave = Math.sin(f * 0.35) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={130} ry={18} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* bare bony feet */}
        <path d="M -70 0 C -70 -20 -30 -24 -16 -10 L -14 0 Z M 70 0 C 70 -20 30 -24 16 -10 L 14 0 Z" fill={BY.skinD} />
        {/* layered patched dress, hunched */}
        <path d={`M -120 -10 C -110 -150 -110 -300 -80 ${-400 + b} Q 0 ${-440 + b} 90 ${-410 + b} C 120 -300 120 -150 120 -10 Z`} fill={BY.dress} />
        <path d={`M 40 ${-430 + b} C 110 -330 124 -160 120 -10 L 70 -10 C 80 -160 76 -320 40 ${-430 + b} Z`} fill={BY.dressD} />
        <rect x={-80} y={-200} width={70} height={60} fill={BY.patch} transform="rotate(-8 -45 -170)" />
        <path d="M -80 -200 l 70 0 M -80 -170 l 70 0" stroke={BY.dressD} strokeWidth={3} strokeDasharray="6 6" transform="rotate(-8 -45 -170)" />
        <path d="M -116 -60 Q -60 -40 0 -60 Q 60 -40 118 -60" stroke={BY.dressD} strokeWidth={8} fill="none" />
        {/* shawl */}
        <path d={`M -96 ${-400 + b} Q 0 ${-330 + b} 100 ${-404 + b} L 90 ${-440 + b} Q 0 ${-470 + b} -86 ${-436 + b} Z`} fill={BY.scarf} />
        {/* left arm */}
        <path d={`M -90 ${-396 + b} C -130 -320 -130 -250 -110 -200`} stroke={BY.dressD} strokeWidth={40} fill="none" strokeLinecap="round" />
        <path d="M -110 -200 l -16 34 M -110 -200 l -4 38 M -110 -200 l 10 34" stroke={BY.skinD} strokeWidth={8} strokeLinecap="round" />
        {/* right arm by hold */}
        {hold === "wave" ? (
          <g>
            <path d={`M 90 ${-400 + b} C 140 -420 160 -480 ${150 + wave * 0.4} -560`} stroke={BY.dress} strokeWidth={40} fill="none" strokeLinecap="round" />
            <g transform={`translate(${150 + wave * 0.4} -566) rotate(${wave})`}>
              <ellipse cx={0} cy={-10} rx={22} ry={26} fill={BY.skin} />
              <path d="M -14 -28 l -6 -30 M -4 -32 l -2 -34 M 6 -32 l 4 -32 M 16 -26 l 10 -26" stroke={BY.skin} strokeWidth={8} strokeLinecap="round" />
            </g>
          </g>
        ) : hold === "give" ? (
          <g>
            <path d={`M 90 ${-400 + b} C 150 -380 200 -340 240 -320`} stroke={BY.dress} strokeWidth={40} fill="none" strokeLinecap="round" />
            <ellipse cx={258} cy={-318} rx={24} ry={20} fill={BY.skin} />
          </g>
        ) : (
          <g>
            <path d={`M 90 ${-400 + b} C 140 -330 150 -280 140 -230`} stroke={BY.dress} strokeWidth={40} fill="none" strokeLinecap="round" />
            <ellipse cx={140} cy={-220} rx={22} ry={20} fill={BY.skin} />
            {hold === "pestle" && <rect x={130} y={-480} width={24} height={300} rx={10} fill={BY.wood} transform="rotate(14 142 -220)" />}
            {hold === "ladle" && (
              <g transform="rotate(-20 140 -220)">
                <rect x={134} y={-420} width={12} height={220} fill={BY.woodD} />
                <ellipse cx={140} cy={-430} rx={34} ry={20} fill={BY.woodD} />
              </g>
            )}
          </g>
        )}
        {/* neck + head, pushed forward (hunch) */}
        <g transform={`translate(10 ${-418 + b}) rotate(${Math.sin(f * 0.04) * 3})`}>
          <YagaHead grin={grin} jaw={jaw} look={look} glint={glint} />
        </g>
      </g>
    </g>
  );
};

/** Baba Yaga flying in her mortar, pestle raised, broom trailing. Origin = mortar bottom. lean -1..1 */
export const YagaMortar: React.FC<{ x: number; y: number; scale?: number; lean?: number; shake?: number; grin?: number; rim?: string }> = ({ x, y, scale = 1, lean = 0.2, shake = 0, grin = 0.7, rim = "rimR" }) => {
  const f = useCurrentFrame();
  const sh = Math.sin(f * 0.9) * 14 * shake;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean * 12})`}>
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* broom behind */}
        <g transform="translate(-150 -120) rotate(-24)">
          <rect x={-200} y={-8} width={220} height={16} fill={BY.woodD} />
          <path d="M -200 -40 L -320 -60 L -330 60 L -200 40 Z" fill="#B0904A" />
          <path d="M -210 -30 L -320 -40 M -210 0 L -330 0 M -210 30 L -320 40" stroke="#8A6A2A" strokeWidth={4} />
        </g>
        {/* body peeking out */}
        <path d="M -90 -230 Q 0 -280 90 -230 L 100 -170 L -100 -170 Z" fill={BY.dress} />
        <path d="M -80 -250 Q 0 -200 90 -254 L 80 -280 Q 0 -300 -70 -276 Z" fill={BY.scarf} />
        {/* pestle arm raised, shaking */}
        <path d={`M 70 -240 C 130 -280 150 -340 ${150 + sh} -400`} stroke={BY.dress} strokeWidth={36} fill="none" strokeLinecap="round" />
        <g transform={`translate(${150 + sh} -404) rotate(${10 + sh})`}>
          <rect x={-14} y={-200} width={28} height={230} rx={12} fill={BY.wood} />
          <ellipse cx={0} cy={-200} rx={26} ry={34} fill={BY.woodL} />
          <ellipse cx={0} cy={4} rx={22} ry={20} fill={BY.skin} />
        </g>
        <g transform="translate(-10 -264)">
          <YagaHead grin={grin} look={0.6} squint={0.5} />
        </g>
        {/* the mortar */}
        <path d="M -150 -180 L 150 -180 L 120 -20 C 110 10 -110 10 -120 -20 Z" fill={BY.mortar} />
        <path d="M 60 -180 L 150 -180 L 120 -20 C 116 -6 100 2 80 6 C 100 -40 90 -120 60 -180 Z" fill={BY.mortarD} />
        <ellipse cx={0} cy={-180} rx={156} ry={30} fill={BY.mortarD} />
        <ellipse cx={0} cy={-184} rx={140} ry={22} fill="#2A2622" />
        <path d="M -130 -110 L 130 -110" stroke={BY.mortarD} strokeWidth={8} />
        <path d="M -40 -150 l 20 30 l -10 20" stroke="#3A3632" strokeWidth={4} fill="none" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ the hut */

/**
 * Izba on chicken legs. Origin = between the feet. turn 0 = back (no door) … 1 = front (door + window).
 * step 0..1 stomps a leg up, scratch 0..1 makes the right foot scrape. lit 0..1, door 0..1 open
 */
export const ChickenHut: React.FC<{ x: number; y: number; scale?: number; turn?: number; step?: number; scratch?: number; lit?: number; door?: number; bob?: boolean }> = ({
  x,
  y,
  scale = 1,
  turn = 1,
  step = 0,
  scratch = 0,
  lit = 1,
  door = 0,
  bob = true,
}) => {
  const f = useCurrentFrame();
  const by = bob ? Math.sin(f * 0.08) * 6 : 0;
  const fl = 0.85 + 0.15 * Math.sin(f * 0.4) * Math.sin(f * 0.13);
  const sq = Math.abs(Math.cos(turn * Math.PI)); // width squash while turning
  const front = turn > 0.5;
  const lift = step * 80;
  const scr = Math.sin(f * 0.8) * 30 * scratch;
  const leg = (s: 1 | -1, up: number, dx: number) => (
    <g transform={`translate(${s * 90} ${-560 + by})`}>
      {/* thigh feathers */}
      <ellipse cx={0} cy={0} rx={80} ry={70} fill={BY.thatch} />
      <path d={`M 0 40 C ${s * 20} 160 ${s * 10} 260 ${dx} ${400 - up}`} stroke={BY.leg} strokeWidth={46} fill="none" strokeLinecap="round" />
      {[120, 180, 240, 300].map((yy, i) => (
        <path key={i} d={`M ${s * 6 - 20 + dx * (yy / 400)} ${yy} l 40 0`} stroke={BY.legD} strokeWidth={5} />
      ))}
      <g transform={`translate(${dx} ${400 - up + 20})`}>
        <path d="M 0 0 L -90 30 M 0 0 L 0 46 M 0 0 L 90 30 M 0 0 L -30 -26" stroke={BY.leg} strokeWidth={22} strokeLinecap="round" />
        <path d="M -90 30 l -18 8 M 0 46 l 0 18 M 90 30 l 18 8" stroke={BY.claw} strokeWidth={10} strokeLinecap="round" />
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={34} rx={300} ry={30} fill="#000" opacity={0.4} />
      {leg(-1, lift, 0)}
      {leg(1, 0, scr)}
      <g transform={`translate(0 ${by}) scale(${0.35 + 0.65 * sq} 1)`}>
        {lit > 0 && <ellipse cx={0} cy={-760} rx={420} ry={300} fill={WD.lantern} opacity={0.12 * lit * fl} filter="url(#blur30)" />}
        {/* log body */}
        <path d="M -260 -560 L -250 -900 L 250 -900 L 260 -560 Z" fill={BY.woodD} />
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i}>
            <rect x={-272} y={-900 + i * 43} width={544} height={40} rx={19} fill={i % 2 ? BY.wood : "#7A4E2A"} />
            <circle cx={-272} cy={-880 + i * 43} r={19} fill={BY.woodL} />
            <circle cx={272} cy={-880 + i * 43} r={19} fill={BY.woodL} />
          </g>
        ))}
        {/* thatched roof, crooked */}
        <path d="M -330 -880 L -20 -1150 L 40 -1140 L 340 -880 Z" fill={BY.thatch} />
        <path d="M -330 -880 L 340 -880 L 330 -860 L -320 -860 Z" fill="#4A3E28" />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M ${-300 + i * 54} -880 L ${-250 + i * 46} -980`} stroke="#4A3E28" strokeWidth={4} />
        ))}
        {/* crooked chimney */}
        <path d="M 120 -1080 L 120 -1180 L 180 -1176 L 176 -1040 Z" fill="#5A5450" />
        {front ? (
          <g>
            {/* window */}
            <rect x={-210} y={-820} width={130} height={120} fill={lit > 0 ? `rgba(255,190,90,${0.4 + 0.55 * lit * fl})` : "#0A0E18"} stroke={BY.woodD} strokeWidth={12} />
            <path d="M -145 -820 L -145 -700 M -210 -760 L -80 -760" stroke={BY.woodD} strokeWidth={8} />
            <path d="M -226 -836 L -64 -836 L -80 -852 L -210 -852 Z" fill={BY.woodL} />
            {/* door */}
            <rect x={20} y={-800} width={160} height={240} fill={door > 0 ? `rgba(255,190,90,${0.85 * fl})` : "#2A1A0E"} />
            <g transform={`translate(20 0) scale(${1 - door * 0.85} 1)`}>
              <rect x={0} y={-800} width={160} height={240} fill={BY.woodD} stroke="#2A1A0E" strokeWidth={8} />
              <path d="M 0 -740 L 160 -740 M 0 -620 L 160 -620" stroke="#2A1A0E" strokeWidth={6} />
              <circle cx={136} cy={-680} r={8} fill="#B08A50" />
            </g>
            {/* skull on a stick by the door */}
            <g transform="translate(230 -760)">
              <ellipse cx={0} cy={0} rx={22} ry={26} fill="#E4DCC8" />
              <circle cx={-8} cy={-2} r={6} fill={lit > 0 ? `rgba(255,200,80,${0.8 * fl})` : "#1A120C"} />
              <circle cx={8} cy={-2} r={6} fill={lit > 0 ? `rgba(255,200,80,${0.8 * fl})` : "#1A120C"} />
            </g>
          </g>
        ) : (
          <g>
            {/* back wall: just a tiny dark vent */}
            <rect x={-30} y={-800} width={60} height={30} fill="#1A0E06" />
          </g>
        )}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ grandmother (kind) */

export const GrannyHead: React.FC<{ look?: number; talk?: boolean }> = ({ look = 0, talk = false }) => {
  const f = useCurrentFrame();
  const m = talk ? Math.abs(Math.sin(f * 0.5)) * 8 : 0;
  return (
    <g>
      <path d="M -62 -110 C -66 -160 -34 -180 0 -180 C 34 -180 66 -160 62 -110 C 60 -50 38 0 0 4 C -38 0 -60 -50 -62 -110 Z" fill={WD.skin} />
      <ellipse cx={-38} cy={-66} rx={14} ry={9} fill="#E48A7A" opacity={0.5} />
      <ellipse cx={38} cy={-66} rx={14} ry={9} fill="#E48A7A" opacity={0.5} />
      <path d="M -44 -116 Q -30 -124 -16 -118 M 16 -118 Q 30 -124 44 -116" stroke="#C8C4BC" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M -40 -98 Q -30 -92 -20 -98 M 20 -98 Q 30 -92 40 -98" stroke="#1A120C" strokeWidth={5} fill="none" strokeLinecap="round" />
      <g stroke="#6A4A2A" strokeWidth={3} fill="none">
        <circle cx={-30} cy={-96} r={18} />
        <circle cx={30} cy={-96} r={18} />
        <path d="M -12 -96 L 12 -96" />
      </g>
      <circle cx={0 + look * 4} cy={-70} r={9} fill={WD.skinD} />
      <path d={`M -16 -36 Q ${look * 4} ${-26 + m} 16 -36`} stroke="#5A2A1A" strokeWidth={5} fill={talk ? "#5A1A10" : "none"} strokeLinecap="round" />
      <path d="M -80 -110 C -94 -200 -46 -232 0 -232 C 46 -232 94 -200 80 -110 C 70 -150 40 -170 0 -170 C -40 -170 -70 -150 -80 -110 Z" fill={BY.gscarf} />
      {[[-40, -206], [10, -214], [48, -190], [-58, -166], [60, -150]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={7} fill="#F2E6C8" opacity={0.8} />
      ))}
      <path d="M -82 -112 C -84 -60 -70 -10 -40 20 L -20 6 C -50 -30 -60 -70 -62 -116 Z M 82 -112 C 84 -60 70 -10 40 20 L 20 6 C 50 -30 60 -70 62 -116 Z" fill={BY.gscarfD} />
    </g>
  );
};

/** kind grandmother, front, sitting/standing. Origin = feet ≈ 560 tall. finger raised optional */
export const Granny: React.FC<{ x: number; y: number; scale?: number; finger?: boolean; talk?: boolean; look?: number; rim?: string }> = ({ x, y, scale = 1, finger = false, talk = false, look = 0, rim = "rim" }) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.06) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={120} ry={16} fill="#000" opacity={0.35} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        <path d={`M -110 0 C -110 -140 -100 -280 -80 ${-380 + b} Q 0 ${-410 + b} 80 ${-380 + b} C 100 -280 110 -140 110 0 Z`} fill={BY.gdress} />
        <path d="M -90 -160 L 90 -160 L 100 0 L -100 0 Z" fill="#E8E0CC" opacity={0.85} />
        <path d="M -90 -140 L 90 -140 M -94 -100 L 94 -100" stroke={BY.gdressD} strokeWidth={6} strokeDasharray="10 8" />
        <path d={`M -80 ${-372 + b} C -120 -300 -110 -240 -90 -200`} stroke={BY.gdressD} strokeWidth={38} fill="none" strokeLinecap="round" />
        <circle cx={-88} cy={-190} r={20} fill={WD.skin} />
        {finger ? (
          <g>
            <path d={`M 80 ${-376 + b} C 130 -380 150 -440 140 -490`} stroke={BY.gdress} strokeWidth={38} fill="none" strokeLinecap="round" />
            <ellipse cx={140} cy={-500} rx={20} ry={22} fill={WD.skin} />
            <path d="M 142 -516 L 146 -560" stroke={WD.skin} strokeWidth={12} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d={`M 80 ${-372 + b} C 120 -300 110 -240 90 -200`} stroke={BY.gdress} strokeWidth={38} fill="none" strokeLinecap="round" />
            <circle cx={88} cy={-190} r={20} fill={WD.skin} />
          </g>
        )}
        <g transform={`translate(0 ${-392 + b})`}>
          <GrannyHead look={look} talk={talk} />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ the doll */

/** painted wooden doll (nesting-doll shape). Origin = base. smile 0 kind … 1 iron grin; eyes 0..1 glow; walk animates tiny feet */
export const WoodDoll: React.FC<{ x: number; y: number; scale?: number; smile?: number; eyes?: number; walk?: number; look?: number }> = ({ x, y, scale = 1, smile = 0, eyes = 0, walk = 0, look = 0 }) => {
  const f = useCurrentFrame();
  const st = walk > 0 ? Math.sin(f * 0.5) : 0;
  return (
    <g transform={`translate(${x} ${y - (walk > 0 ? Math.abs(st) * 8 : 0)}) scale(${scale}) rotate(${st * 4 * walk})`}>
      {walk > 0 && (
        <g>
          <rect x={-56 + st * 16} y={-14 - Math.max(0, st) * 12} width={44} height={30} rx={10} fill={BY.woodL} stroke={BY.woodD} strokeWidth={4} />
          <rect x={12 - st * 16} y={-14 - Math.max(0, -st) * 12} width={44} height={30} rx={10} fill={BY.woodL} stroke={BY.woodD} strokeWidth={4} />
        </g>
      )}
      {/* body */}
      <path d="M -90 0 C -110 -80 -100 -160 -70 -200 C -100 -240 -90 -320 0 -330 C 90 -320 100 -240 70 -200 C 100 -160 110 -80 90 0 Z" fill={BY.dollRed} />
      <path d="M 30 -326 C 100 -300 96 -240 70 -200 C 100 -160 110 -80 90 0 L 50 0 C 70 -80 66 -160 40 -200 C 70 -250 66 -300 30 -326 Z" fill={BY.dollRedD} />
      {/* apron + flowers */}
      <ellipse cx={0} cy={-90} rx={64} ry={70} fill="#F2E6C8" />
      {[[-20, -100], [20, -80], [0, -120], [-10, -60], [26, -116]].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={12} fill={i % 2 ? BY.dollGold : BY.dollRed} />
          <circle cx={cx} cy={cy} r={4} fill="#2A4A2A" />
        </g>
      ))}
      {/* face */}
      <ellipse cx={0} cy={-252} rx={52} ry={50} fill={BY.dollFace} />
      <path d="M -52 -270 Q 0 -310 52 -270" stroke="#2A1A10" strokeWidth={14} fill="none" />
      <circle cx={-26} cy={-236} r={11} fill="#E46A5A" opacity={0.7} />
      <circle cx={26} cy={-236} r={11} fill="#E46A5A" opacity={0.7} />
      <circle cx={-18 + look * 4} cy={-256} r={6} fill="#1A120C" />
      <circle cx={18 + look * 4} cy={-256} r={6} fill="#1A120C" />
      {eyes > 0 && (
        <g opacity={eyes}>
          <circle cx={-18 + look * 4} cy={-256} r={16} fill="#E8F060" opacity={0.4} filter="url(#blur4)" />
          <circle cx={18 + look * 4} cy={-256} r={16} fill="#E8F060" opacity={0.4} filter="url(#blur4)" />
          <circle cx={-18 + look * 4} cy={-256} r={3} fill="#F8FF9A" />
          <circle cx={18 + look * 4} cy={-256} r={3} fill="#F8FF9A" />
        </g>
      )}
      {smile < 0.5 ? (
        <path d="M -12 -228 Q 0 -220 12 -228" stroke="#A8261A" strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <path d={`M -26 -230 Q 0 ${-210 + smile * 6} 26 -230 Q 0 -226 -26 -230 Z`} fill="#2A0E0A" />
          {[-18, -9, 0, 9, 18].map((tx) => (
            <rect key={tx} x={tx - 3} y={-230} width={6} height={8} fill={BY.iron} />
          ))}
        </g>
      )}
      {/* headscarf painted */}
      <path d="M -70 -260 C -80 -330 -40 -352 0 -352 C 40 -352 80 -330 70 -260 C 60 -300 30 -312 0 -312 C -30 -312 -60 -300 -70 -260 Z" fill={BY.dollGold} />
    </g>
  );
};

/* ------------------------------------------------------------------ kid, side bow */

/** the kid in side view (facing right) bowing. bow 0..1. Origin = feet. */
export const KidBow: React.FC<{ x: number; y: number; scale?: number; bow?: number; rim?: string }> = ({ x, y, scale = 1, bow = 0, rim = "rimR" }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={4} rx={80} ry={12} fill="#000" opacity={0.35} />
    <g filter={rim === "none" ? undefined : `url(#${rim})`}>
      <path d="M -22 -170 L 22 -170 L 18 -30 L -18 -30 Z" fill={WD.pants} />
      <path d="M -24 -36 L 36 -36 L 44 0 L -26 0 Z" fill={WD.boot} />
      <g transform={`rotate(${bow * 75} 0 -170)`}>
        <path d="M -44 -380 C -52 -300 -50 -220 -44 -160 L 44 -160 C 50 -220 52 -300 44 -380 Q 0 -394 -44 -380 Z" fill={WD.parka} />
        <path d="M -44 -330 Q 0 -320 44 -330 M -46 -270 Q 0 -260 46 -270" stroke={WD.parkaD} strokeWidth={5} fill="none" />
        <path d="M 0 -360 L 10 -200" stroke={WD.parkaD} strokeWidth={34} strokeLinecap="round" />
        <circle cx={12} cy={-188} r={18} fill="#2A3A4A" />
        <g transform="translate(10 -400)">
          <ellipse cx={0} cy={-60} rx={58} ry={70} fill={WD.skin} />
          <path d="M -60 -84 C -64 -150 -26 -170 10 -168 C 50 -166 66 -146 62 -84 Z" fill={WD.beanie} />
          <rect x={-64} y={-100} width={130} height={24} rx={8} fill={WD.beanieD} />
          <circle cx={-6} cy={-170} r={18} fill={WD.beanie} />
          <path d="M 30 -60 Q 38 -54 46 -60" stroke="#1A0F0A" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 26 -26 Q 40 -18 54 -30" stroke="#5A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />
          <ellipse cx={-14} cy={-54} rx={10} ry={16} fill={WD.skinD} />
        </g>
      </g>
    </g>
  </g>
);
