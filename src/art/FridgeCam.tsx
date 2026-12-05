import React from 'react';
import {Pizza} from './Boy';
import {Container, Egg, Jar, Milk, Mustard} from './Items';

// View from INSIDE the fridge, looking out at the kid. The boy (children) stands in the opening.
// open: 1 = door fully open, 0 = closed (dark). Item offsets let the kid shove food around.
export type CamItems = {milkX?: number; contX?: number; contY?: number; eggX?: number; pizza?: number; mustardX?: number};

export const KitchenBehind: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#0E1528" />
    <rect x={-200} y={1200} width={1480} height={1000} fill="#0A0F1E" />
    {/* blurred window + cabinets far behind */}
    <g filter="url(#softer)" opacity={0.85}>
      <rect x={660} y={360} width={360} height={320} rx={20} fill="#1D2B55" />
      <circle cx={860} cy={460} r={46} fill="#BFC6E6" opacity={0.55} />
      <rect x={-120} y={300} width={420} height={300} rx={14} fill="#18223F" />
      <rect x={-120} y={980} width={1400} height={40} fill="#26335A" />
    </g>
  </g>
);

export const FridgeFrame: React.FC<{open: number; items?: CamItems; f?: number; children?: React.ReactNode}> = ({open, items = {}, children}) => {
  const dark = 1 - open;
  return (
    <g>
      <KitchenBehind />
      {/* warm light falling on the kid */}
      {children}
      <rect x={-200} y={-200} width={1480} height={2400} fill="#05070E" opacity={dark * 0.85} />
      <circle cx={540} cy={900} r={900} fill="url(#fridgeBloom)" opacity={open * 0.8} style={{mixBlendMode: 'screen'}} />
      {/* interior walls framing the opening */}
      <defs>
        <linearGradient id="wallL" x1="0" x2="1">
          <stop offset="0" stopColor="#E9E4D6" />
          <stop offset="1" stopColor="#FFFDF4" />
        </linearGradient>
        <linearGradient id="wallR" x1="1" x2="0">
          <stop offset="0" stopColor="#E9E4D6" />
          <stop offset="1" stopColor="#FFFDF4" />
        </linearGradient>
        <linearGradient id="shelfG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DFF3F5" stopOpacity={0.5} />
          <stop offset="1" stopColor="#BFDDE2" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      <g opacity={0.25 + open * 0.75}>
        <path d="M-60,-60 L96,160 L96,1720 L-60,1990 Z" fill="url(#wallL)" />
        <path d="M1140,-60 L984,160 L984,1720 L1140,1990 Z" fill="url(#wallR)" />
        <path d="M96,160 L120,160 L120,1720 L96,1720 Z" fill="#9AA3AE" />
        <path d="M984,160 L960,160 L960,1720 L984,1720 Z" fill="#9AA3AE" />
        <path d="M-60,-60 L1140,-60 L984,160 L96,160 Z" fill="#F6F1E4" />
        <rect x={300} y={70} width={480} height={26} rx={13} fill="#FFFFFF" />
        {/* shelf ribs on the side walls */}
        {[520, 980].map((sy) => (
          <g key={sy}>
            <path d={`M-60,${sy - 120} L96,${sy}`} stroke="#CFC7B6" strokeWidth={12} />
            <path d={`M1140,${sy - 120} L984,${sy}`} stroke="#CFC7B6" strokeWidth={12} />
          </g>
        ))}
        {/* foreground glass shelf with food (close to camera, slightly soft) */}
        <path d="M-60,1990 L96,1720 L984,1720 L1140,1990 Z" fill="#ECE6D6" />
        <rect x={-60} y={1500} width={1200} height={30} fill="#E8FAFF" opacity={0.85} />
        <rect x={-60} y={1530} width={1200} height={480} fill="#D9E9EC" opacity={0.94} />
        <rect x={-60} y={1530} width={1200} height={480} fill="url(#shelfG)" />
        <g filter="url(#blur4)">
          <Milk x={190 + (items.milkX ?? 0)} y={1520} s={1.5} />
          <Mustard x={900 + (items.mustardX ?? 0)} y={1520} s={1.35} />
          <Egg x={640 + (items.eggX ?? 0)} y={1520} s={1.3} />
          <Container x={460 + (items.contX ?? 0)} y={1520 + (items.contY ?? 0)} s={1.15} />
          <Jar x={-20} y={1520} s={1.2} />
        </g>
        {(items.pizza ?? 0) > 0 && (
          <g transform={`translate(640,1440) rotate(-84) scale(1.6)`} opacity={items.pizza}>
            <Pizza glow={items.pizza} />
          </g>
        )}
      </g>
      {/* the door swinging shut = darkness sweeping in from the right */}
      <rect x={1080 * open} y={-200} width={1300} height={2400} fill="#04060C" opacity={dark > 0.001 ? 1 : 0} />
    </g>
  );
};
