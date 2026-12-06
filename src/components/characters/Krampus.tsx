import React from "react";
import { useCurrentFrame } from "remotion";
import { WD } from "./Wendigo";

/** Krampus episode palette */
export const KR = {
  fur: "#2A2220",
  furD: "#181212",
  furL: "#3E3430",
  face: "#5A3A30",
  faceD: "#3A2420",
  horn: "#C8B89A",
  hornD: "#8E7E62",
  tongue: "#C8304A",
  tongueD: "#8A1A2E",
  eye: "#FFB02A",
  hoof: "#141010",
  chain: "#7A7E86",
  chainD: "#4A4E56",
  wicker: "#A8783E",
  wickerD: "#6E4A22",
  rod: "#5A4A3A",
  // Saint Nicholas
  robe: "#B8232A",
  robeD: "#7E1418",
  gold: "#E0B23A",
  beard: "#F2EFE8",
  // dog
  dog: "#C89A5A",
  dogD: "#9A6E3A",
  dogL: "#E8C890",
};

/* ------------------------------------------------------------------ chains */

/** a hanging chain from (x1,y1) to (x2,y2) with sag */
export const Chain: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number; links?: number; swing?: number }> = ({ x1, y1, x2, y2, sag = 80, links = 14, swing = 0 }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.12) * 20 * swing;
  return (
    <g>
      {Array.from({ length: links }).map((_, i) => {
        const t = (i + 0.5) / links;
        const x = x1 + (x2 - x1) * t + Math.sin(t * Math.PI) * sw;
        const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
        return <ellipse key={i} cx={x} cy={y} rx={i % 2 ? 6 : 11} ry={i % 2 ? 11 : 6} fill="none" stroke={i % 2 ? KR.chainD : KR.chain} strokeWidth={5} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ Krampus */

/** Krampus head (front). Origin = chin. tongue 0..1 (out length), grin 0..1, eyes 0..1 glow, breath on/off */
export const KrampusHead: React.FC<{ tongue?: number; grin?: number; eyes?: number; look?: number; breath?: boolean }> = ({ tongue = 0.5, grin = 0.3, eyes = 0.8, look = 0, breath = true }) => {
  const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f * 0.37) * Math.sin(f * 0.11);
  const tw = Math.sin(f * 0.2) * 14;
  return (
    <g>
      {/* horns: long, curving out and up */}
      <path d="M -60 -170 C -140 -210 -200 -300 -170 -420 C -160 -350 -130 -280 -50 -230 Z" fill={KR.horn} />
      <path d="M 60 -170 C 140 -210 200 -300 170 -420 C 160 -350 130 -280 50 -230 Z" fill={KR.hornD} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M ${-80 - i * 22} ${-190 - i * 40} l -34 ${-10 + i * 4}`} stroke={KR.hornD} strokeWidth={5} />
          <path d={`M ${80 + i * 22} ${-190 - i * 40} l 34 ${-10 + i * 4}`} stroke="#6E6048" strokeWidth={5} />
        </g>
      ))}
      {/* shaggy mane: jagged fur collar hugging the head */}
      <path
        d={`M -96 -190 ${Array.from({ length: 13 })
          .map((_, i) => {
            const a = Math.PI * (1.08 - (i / 12) * 1.16);
            const r = i % 2 ? 128 : 160;
            return `L ${Math.cos(a) * r} ${-90 - Math.sin(a) * -r * 0.9}`;
          })
          .join(" ")} L 96 -190 Z`}
        fill={KR.fur}
      />
      {/* forehead tuft between the horns */}
      <path d="M -60 -196 L -44 -236 L -24 -206 L 0 -244 L 24 -206 L 44 -236 L 60 -196 Z" fill={KR.furL} />
      {/* long goat-devil face */}
      <path d="M -80 -150 C -90 -200 -40 -220 0 -220 C 40 -220 90 -200 80 -150 C 76 -90 50 -20 0 0 C -50 -20 -76 -90 -80 -150 Z" fill={KR.face} />
      <path d="M 30 -214 C 80 -180 86 -110 60 -50 C 44 -20 20 -4 4 0 C 40 -40 56 -120 30 -214 Z" fill={KR.faceD} />
      {/* goat ears */}
      <path d="M -78 -160 C -130 -170 -160 -150 -170 -130 C -140 -130 -110 -134 -76 -140 Z" fill={KR.faceD} />
      <path d="M 78 -160 C 130 -170 160 -150 170 -130 C 140 -130 110 -134 76 -140 Z" fill={KR.faceD} />
      {/* brow ridge */}
      <path d="M -66 -150 Q -34 -130 -8 -142 M 8 -142 Q 34 -130 66 -150" stroke={KR.furD} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* glowing slit eyes */}
      {[-36, 36].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={-122} rx={18} ry={12} fill="#1A0A06" />
          {eyes > 0 && (
            <g opacity={eyes * fl}>
              <ellipse cx={cx} cy={-122} rx={34} ry={22} fill={KR.eye} opacity={0.35} filter="url(#blur4)" />
              <ellipse cx={cx} cy={-122} rx={15} ry={10} fill={KR.eye} />
              <rect x={cx - 2 + look * 6} y={-131} width={4} height={18} fill="#1A0A06" />
            </g>
          )}
        </g>
      ))}
      {/* snout */}
      <path d="M -26 -86 C -30 -60 -20 -50 0 -48 C 20 -50 30 -60 26 -86 Z" fill={KR.faceD} />
      <ellipse cx={-10} cy={-62} rx={5} ry={7} fill="#140806" />
      <ellipse cx={10} cy={-62} rx={5} ry={7} fill="#140806" />
      {/* grin with fangs */}
      <path d={`M ${-46 - grin * 10} -30 Q 0 ${-14 + grin * 14} ${46 + grin * 10} -30 Q 0 ${-6 + grin * 30} ${-46 - grin * 10} -30 Z`} fill="#1A0606" />
      {[-32, -14, 14, 32].map((tx, i) => (
        <path key={i} d={`M ${tx - 6} ${-28 + grin * 4} L ${tx} ${-12 + grin * 6} L ${tx + 6} ${-28 + grin * 4} Z`} fill={KR.horn} />
      ))}
      {/* the tongue */}
      {tongue > 0.02 && (
        <path
          d={`M -14 -20 C -18 ${20 + tongue * 60} ${tw - 10} ${60 + tongue * 140} ${tw} ${80 + tongue * 200} C ${tw + 16} ${60 + tongue * 140} 18 ${20 + tongue * 60} 14 -20 Z`}
          fill={KR.tongue}
          stroke={KR.tongueD}
          strokeWidth={3}
        />
      )}
      {/* goatee */}
      <path d="M -20 -6 C -16 30 -6 50 0 60 C 6 50 16 30 20 -6 Z" fill={KR.fur} opacity={tongue > 0.3 ? 0 : 1} />
      {breath &&
        Array.from({ length: 3 }).map((_, i) => {
          const ph = ((f + i * 12) % 36) / 36;
          return <circle key={i} cx={(i - 1) * 30 + Math.sin(f * 0.1 + i) * 10} cy={-40 - ph * 30 + ph * 60} r={14 + ph * 40} fill="rgba(235,235,240,0.3)" opacity={1 - ph} filter="url(#blur4)" />;
        })}
    </g>
  );
};

/** Krampus, front. Origin = between the hooves, ≈ 1000 tall (horns incl.). basket peeks over shoulders. */
export const Krampus: React.FC<{ x: number; y: number; scale?: number; tongue?: number; grin?: number; eyes?: number; look?: number; chainSwing?: number; rod?: boolean; basket?: boolean; rim?: string; lean?: number }> = ({
  x,
  y,
  scale = 1,
  tongue = 0.4,
  grin = 0.3,
  eyes = 0.8,
  look = 0,
  chainSwing = 1,
  rod = true,
  basket = true,
  rim = "rimR",
  lean = 0,
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.06) * 4;
  const ry = -620 + b;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={8} rx={190} ry={24} fill="#000" opacity={0.45} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`} transform={`rotate(${lean * 8} 0 -300)`}>
        {/* basket behind the shoulders */}
        {basket && (
          <g transform={`translate(0 ${ry - 40})`}>
            <path d="M -190 -40 L 190 -40 L 160 260 L -160 260 Z" fill={KR.wickerD} />
            {Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d={`M -186 ${-20 + i * 40} Q 0 ${-6 + i * 40} 186 ${-20 + i * 40}`} stroke={KR.wicker} strokeWidth={14} fill="none" />
            ))}
            <rect x={-200} y={-60} width={400} height={30} rx={12} fill={KR.wicker} />
            {/* birch rods sticking out */}
            {[-120, -90, 140].map((rx, i) => (
              <path key={i} d={`M ${rx} -50 L ${rx + (i - 1) * 30} -220`} stroke={KR.rod} strokeWidth={8} strokeLinecap="round" />
            ))}
          </g>
        )}
        {/* goat legs: thigh, backward knee, shin, hoof */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 30} -420 C ${s * 110} -380 ${s * 120} -300 ${s * 80} -230 C ${s * 60} -190 ${s * 90} -120 ${s * 80} -30 L ${s * 40} -30 C ${s * 46} -110 ${s * 20} -190 ${s * 30} -240 C ${s * 50} -300 ${s * 40} -360 ${s * 10} -420 Z`} fill={s < 0 ? KR.furD : KR.fur} />
            {Array.from({ length: 5 }).map((_, i) => (
              <path key={i} d={`M ${s * (60 + (i % 2) * 20)} ${-380 + i * 60} l ${s * 18} 20`} stroke={KR.furL} strokeWidth={8} strokeLinecap="round" />
            ))}
            <path d={`M ${s * 30} 0 L ${s * 34} -36 L ${s * 92} -36 L ${s * 98} 0 Z`} fill={KR.hoof} />
            <path d={`M ${s * 64} -36 L ${s * 64} 0`} stroke="#2A2220" strokeWidth={4} />
          </g>
        ))}
        {/* shaggy torso */}
        <path d={`M -150 ${ry} C -170 -540 -150 -460 -110 -400 L 110 -400 C 150 -460 170 -540 150 ${ry} Q 0 ${ry - 50} -150 ${ry} Z`} fill={KR.fur} />
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M ${-130 + (i % 7) * 42} ${-590 + Math.floor(i / 7) * 120 + (i % 2) * 20} l ${(i % 3) - 1} 60`} stroke={KR.furL} strokeWidth={10} strokeLinecap="round" opacity={0.8} />
        ))}
        <path d={`M -110 -400 Q 0 -370 110 -400 L 100 -430 Q 0 -400 -100 -430 Z`} fill={KR.furD} />
        {/* chains across the chest + hanging */}
        <Chain x1={-140} y1={ry + 20} x2={130} y2={-460} sag={20} links={16} swing={0} />
        <Chain x1={-150} y1={-420} x2={-180} y2={-120} sag={30} links={12} swing={chainSwing} />
        {/* left arm with rod (birch bundle) */}
        <path d={`M -150 ${ry + 20} C -210 -520 -220 -440 -200 -360`} stroke={KR.furD} strokeWidth={46} fill="none" strokeLinecap="round" />
        <g transform="translate(-200 -350)">
          <path d="M -24 0 l -30 40 M -10 6 l -10 44 M 6 6 l 10 40" stroke={KR.hoof} strokeWidth={10} strokeLinecap="round" />
          {rod && (
            <g transform={`rotate(${-30 + Math.sin(f * 0.1) * 6})`}>
              {[-10, -4, 2, 8, 14].map((dx, i) => (
                <path key={i} d={`M ${dx} 20 L ${dx * 3} -320`} stroke={KR.rod} strokeWidth={5} strokeLinecap="round" />
              ))}
              <rect x={-16} y={-10} width={36} height={22} rx={6} fill={KR.robeD} />
            </g>
          )}
        </g>
        {/* right arm with clawed hand holding a chain end */}
        <path d={`M 150 ${ry + 20} C 210 -520 220 -440 200 -360`} stroke={KR.fur} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M 196 -340 l 30 44 M 208 -344 l 14 52 M 186 -336 l -6 50" stroke={KR.hoof} strokeWidth={10} strokeLinecap="round" />
        <Chain x1={200} y1={-330} x2={230} y2={-80} sag={20} links={10} swing={chainSwing} />
        {/* head */}
        <g transform={`translate(0 ${ry - 30}) scale(0.9) rotate(${Math.sin(f * 0.04) * 3})`}>
          <KrampusHead tongue={tongue} grin={grin} eyes={eyes} look={look} />
        </g>
      </g>
    </g>
  );
};

/** wicker basket (close prop). Origin = bottom centre. lid 0..1 open, boot = a kicking boot sticks out */
export const WickerBasket: React.FC<{ x: number; y: number; scale?: number; lid?: number; boot?: boolean; dark?: number }> = ({ x, y, scale = 1, lid = 0, boot = false, dark = 0 }) => {
  const f = useCurrentFrame();
  const kick = Math.sin(f * 0.6) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {boot && (
        <g transform={`translate(80 -520) rotate(${-20 + kick})`}>
          <rect x={-22} y={-140} width={44} height={140} fill={WD.pants} />
          <path d="M -30 -150 L 40 -150 L 60 -110 L -30 -110 Z" fill={WD.boot} />
        </g>
      )}
      <path d="M -300 -500 L 300 -500 L 250 0 L -250 0 Z" fill={KR.wickerD} />
      {Array.from({ length: 11 }).map((_, i) => (
        <path key={i} d={`M ${-296 + i * 2} ${-470 + i * 45} Q 0 ${-450 + i * 45} ${296 - i * 2} ${-470 + i * 45}`} stroke={KR.wicker} strokeWidth={20} fill="none" />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={"v" + i} d={`M ${-260 + i * 65} -500 L ${-220 + i * 55} 0`} stroke={KR.wickerD} strokeWidth={8} opacity={0.7} />
      ))}
      {/* opening */}
      <ellipse cx={0} cy={-500} rx={304} ry={50} fill={KR.wicker} />
      <ellipse cx={0} cy={-500} rx={270} ry={36} fill="#0A0604" />
      {/* lid hinged at the back */}
      <g transform={`translate(-310 -530) rotate(${-lid * 105}) translate(310 0)`}>
        <ellipse cx={0} cy={0} rx={310} ry={54} fill={KR.wicker} stroke={KR.wickerD} strokeWidth={10} />
        <path d="M -200 -10 Q 0 20 200 -10" stroke={KR.wickerD} strokeWidth={8} fill="none" />
      </g>
      {dark > 0 && <rect x={-320} y={-600} width={640} height={620} fill="#000" opacity={dark} />}
    </g>
  );
};

/* ------------------------------------------------------------------ Saint Nicholas */

/** Saint Nicholas: red bishop robe, mitre, white beard, curled staff. Origin = feet ≈ 760 tall. give 0..1 extends a gift */
export const Nicholas: React.FC<{ x: number; y: number; scale?: number; give?: number; look?: number; rim?: string }> = ({ x, y, scale = 1, give = 0, look = 0, rim = "rim" }) => {
  const f = useCurrentFrame();
  const b = Math.sin(f * 0.05) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={140} ry={18} fill="#000" opacity={0.4} />
      <g filter={rim === "none" ? undefined : `url(#${rim})`}>
        {/* staff */}
        <rect x={-170} y={-760} width={14} height={760} fill={KR.gold} />
        <path d="M -163 -760 C -163 -840 -90 -850 -86 -790 C -84 -760 -120 -756 -126 -780" stroke={KR.gold} strokeWidth={14} fill="none" strokeLinecap="round" />
        {/* robe */}
        <path d={`M -130 0 C -120 -200 -110 -400 -90 ${-500 + b} Q 0 ${-530 + b} 90 ${-500 + b} C 110 -400 120 -200 130 0 Z`} fill={KR.robe} />
        <path d={`M 40 ${-520 + b} C 100 -400 120 -200 130 0 L 80 0 C 80 -200 70 -400 40 ${-520 + b} Z`} fill={KR.robeD} />
        <rect x={-26} y={-500} width={52} height={500} fill={KR.gold} opacity={0.9} />
        <path d="M -130 -20 L 130 -20" stroke={KR.gold} strokeWidth={14} />
        {/* cape collar */}
        <path d={`M -100 ${-500 + b} Q 0 ${-420 + b} 100 ${-500 + b} L 90 ${-520 + b} Q 0 ${-450 + b} -90 ${-520 + b} Z`} fill={KR.gold} />
        {/* arms */}
        <path d={`M -90 ${-490 + b} C -140 -420 -150 -360 -160 -330`} stroke={KR.robeD} strokeWidth={44} fill="none" strokeLinecap="round" />
        <circle cx={-162} cy={-322} r={22} fill={WD.skin} />
        <path d={`M 90 ${-490 + b} C ${130 + give * 60} ${-430 + give * 20} ${150 + give * 120} ${-370 + give * 10} ${150 + give * 160} ${-330 + give * 10}`} stroke={KR.robe} strokeWidth={44} fill="none" strokeLinecap="round" />
        <circle cx={150 + give * 160} cy={-322 + give * 10} r={22} fill={WD.skin} />
        {give > 0 && (
          <g transform={`translate(${150 + give * 160} ${-360 + give * 10})`}>
            <rect x={-50} y={-60} width={100} height={80} fill="#3E7A5A" />
            <rect x={-8} y={-60} width={16} height={80} fill={KR.gold} />
            <path d="M -30 -70 Q 0 -100 0 -60 Q 0 -100 30 -70" stroke={KR.gold} strokeWidth={8} fill="none" />
          </g>
        )}
        {/* head */}
        <g transform={`translate(0 ${-530 + b})`}>
          <path d="M -60 -100 C -64 -160 -32 -180 0 -180 C 32 -180 64 -160 60 -100 C 58 -50 36 -20 0 -16 C -36 -20 -58 -50 -60 -100 Z" fill={WD.skin} />
          <path d="M -44 -112 Q -28 -120 -14 -114 M 14 -114 Q 28 -120 44 -112" stroke={KR.beard} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M -40 -96 Q -28 -90 -16 -96 M 16 -96 Q 28 -90 40 -96" stroke="#1A120C" strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(${look * 4} 0)`} />
          <circle cx={0} cy={-76} r={10} fill="#E09A7A" />
          {/* big white beard */}
          <path d="M -64 -90 C -76 -10 -50 60 0 90 C 50 60 76 -10 64 -90 C 50 -60 30 -50 0 -54 C -30 -50 -50 -60 -64 -90 Z" fill={KR.beard} />
          <path d="M -34 -58 Q -16 -70 0 -60 Q 16 -70 34 -58 Q 16 -48 0 -52 Q -16 -48 -34 -58 Z" fill="#DAD6CE" />
          {/* mitre */}
          <path d="M -62 -150 L -50 -280 L 0 -330 L 50 -280 L 62 -150 Z" fill={KR.robe} />
          <path d="M -62 -150 L 62 -150 L 60 -170 L -60 -170 Z" fill={KR.gold} />
          <rect x={-8} y={-310} width={16} height={150} fill={KR.gold} />
          <path d="M -50 -280 L 0 -330 L 50 -280" stroke={KR.gold} strokeWidth={8} fill="none" />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ the dog */

/** dog head close-up (front). Origin = chin. judge 0..1 squint, sign shows a hanging "I DID IT" sign */
export const DogHead: React.FC<{ judge?: number; look?: number }> = ({ judge = 0, look = 0 }) => {
  const f = useCurrentFrame();
  const ear = Math.sin(f * 0.05) * 3;
  return (
    <g>
      <path d={`M -90 -150 C -150 -150 -170 -60 -140 10 C -120 -30 -100 -80 -80 -110 Z`} fill={KR.dogD} transform={`rotate(${ear} -90 -150)`} />
      <path d={`M 90 -150 C 150 -150 170 -60 140 10 C 120 -30 100 -80 80 -110 Z`} fill={KR.dogD} transform={`rotate(${-ear} 90 -150)`} />
      <path d="M -100 -100 C -110 -180 -50 -210 0 -210 C 50 -210 110 -180 100 -100 C 96 -40 60 0 0 4 C -60 0 -96 -40 -100 -100 Z" fill={KR.dog} />
      <path d="M -44 -90 C -60 -40 -40 0 0 4 C 40 0 60 -40 44 -90 C 30 -70 -30 -70 -44 -90 Z" fill={KR.dogL} />
      {/* brows: flat, judging */}
      <path d={`M -64 ${-130 + judge * 8} L -16 ${-122 + judge * 12} M 16 ${-122 + judge * 12} L 64 ${-130 + judge * 8}`} stroke={KR.dogD} strokeWidth={12} strokeLinecap="round" />
      {[-40, 40].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={-108} rx={18} ry={16 - judge * 9} fill="#1A120C" />
          <circle cx={cx + 5 + look * 5} cy={-112 + judge * 3} r={4} fill="#FFFFFF" opacity={judge > 0.8 ? 0 : 1} />
        </g>
      ))}
      <ellipse cx={0} cy={-58} rx={24} ry={16} fill="#1A120C" />
      <path d={`M -30 -30 Q 0 ${-24 + judge * 6} 30 -30`} stroke="#1A120C" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** dog sitting, front. Origin = feet ≈ 300 tall. sign = cardboard "I DID IT" around the neck */
export const Dog: React.FC<{ x: number; y: number; scale?: number; judge?: number; sign?: boolean; look?: number }> = ({ x, y, scale = 1, judge = 0, sign = false, look = 0 }) => {
  const f = useCurrentFrame();
  const tail = Math.sin(f * 0.3) * 20 * (judge > 0.5 ? 0 : 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={110} ry={14} fill="#000" opacity={0.35} />
      <path d={`M 80 -30 C 140 -40 ${160 + tail} -90 ${150 + tail} -130`} stroke={KR.dog} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M -90 0 C -100 -100 -70 -170 0 -180 C 70 -170 100 -100 90 0 Z" fill={KR.dog} />
      <path d="M -40 0 C -40 -80 -20 -130 0 -140 C 20 -130 40 -80 40 0 Z" fill={KR.dogL} />
      <ellipse cx={-50} cy={-6} rx={30} ry={14} fill={KR.dogL} />
      <ellipse cx={50} cy={-6} rx={30} ry={14} fill={KR.dogL} />
      <g transform="translate(0 -150) scale(0.62)">
        <DogHead judge={judge} look={look} />
      </g>
      {sign && (
        <g transform="translate(0 -90)">
          <path d="M -40 -50 L 0 -80 L 40 -50" stroke="#6A4A2A" strokeWidth={3} fill="none" />
          <rect x={-80} y={-50} width={160} height={70} fill="#C8A878" stroke="#8A6A3A" strokeWidth={4} transform="rotate(-4)" />
          <text x={0} y={-6} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={28} fill="#2A1A0A" transform="rotate(-4)">
            I DID IT
          </text>
        </g>
      )}
    </g>
  );
};
