import React from "react";
import { C } from "../theme";

/** 10 original monster silhouettes, drawn in a ~100x120 box centred on (0,0), "up" = -y. */
export const MonsterIcon: React.FC<{ kind: string; color?: string; hole?: string }> = ({ kind, color = C.fg, hole = C.bg }) => {
  switch (kind) {
    case "choir": // three hooded heads singing salt
      return (
        <g fill={color}>
          {[-34, 0, 34].map((x, i) => (
            <g key={i} transform={`translate(${x} ${i === 1 ? -10 : 6})`}>
              <path d="M -18 34 C -22 0 -16 -30 0 -38 C 16 -30 22 0 18 34 Z" />
              <ellipse cx={0} cy={-4} rx={6} ry={9} fill={hole} />
              <circle cx={-6} cy={-18} r={2.5} fill={hole} />
              <circle cx={6} cy={-18} r={2.5} fill={hole} />
            </g>
          ))}
        </g>
      );
    case "tallow": // candle-headed man with drips
      return (
        <g fill={color}>
          <path d="M -14 -50 L 14 -50 L 14 -16 L -14 -16 Z" />
          <path d="M -14 -50 q 4 12 0 18 M 8 -50 q 6 16 2 24" stroke={hole} strokeWidth={3} fill="none" />
          <path d="M 0 -52 C -5 -60 -3 -68 0 -74 C 3 -68 5 -60 0 -52 Z" />
          <path d="M -26 -14 L 26 -14 L 22 26 L 10 26 L 8 56 L -8 56 L -10 26 L -22 26 Z" />
          <path d="M -26 -14 L -42 24 M 26 -14 L 42 24" stroke={color} strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case "moth": // moth wings with a woman's veiled head
      return (
        <g fill={color}>
          <path d="M 0 -10 C -30 -60 -70 -50 -60 -10 C -70 20 -40 40 0 10 Z" />
          <path d="M 0 -10 C 30 -60 70 -50 60 -10 C 70 20 40 40 0 10 Z" />
          <circle cx={-34} cy={-18} r={8} fill={hole} />
          <circle cx={34} cy={-18} r={8} fill={hole} />
          <ellipse cx={0} cy={6} rx={9} ry={40} />
          <circle cx={0} cy={-38} r={11} />
          <path d="M -4 -48 C -16 -64 -24 -66 -30 -62 M 4 -48 C 16 -64 24 -66 30 -62" stroke={color} strokeWidth={3} fill="none" />
        </g>
      );
    case "knock": // a door with a long hand reaching around it
      return (
        <g>
          <rect x={-26} y={-54} width={52} height={104} rx={4} fill={color} />
          <rect x={-18} y={-46} width={36} height={40} fill={hole} opacity={0.5} />
          <circle cx={16} cy={4} r={4} fill={hole} />
          <path d="M 26 -40 C 42 -40 46 -20 40 0 L 34 0 M 40 -20 l 12 -6 M 42 -10 l 12 0 M 40 0 l 10 6" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "tenant": // pale face pressed in a window
      return (
        <g>
          <rect x={-40} y={-50} width={80} height={96} fill="none" stroke={color} strokeWidth={7} />
          <line x1={0} y1={-50} x2={0} y2={46} stroke={color} strokeWidth={5} />
          <line x1={-40} y1={-2} x2={40} y2={-2} stroke={color} strokeWidth={5} />
          <ellipse cx={0} cy={0} rx={24} ry={32} fill={color} />
          <ellipse cx={-9} cy={-6} rx={5} ry={8} fill={hole} />
          <ellipse cx={9} cy={-6} rx={5} ry={8} fill={hole} />
          <path d="M -8 16 Q 0 22 8 16" stroke={hole} strokeWidth={3} fill="none" />
        </g>
      );
    case "tree": // tree with a gaping mouth
      return (
        <g fill={color}>
          <path d="M -14 56 L -10 -6 C -30 -10 -46 -30 -40 -44 M 10 -6 L 14 56" />
          <path d="M -16 56 C -12 20 -14 0 -20 -20 L 20 -20 C 14 0 12 20 16 56 Z" />
          <path d="M -20 -20 C -50 -30 -56 -60 -40 -62 M 20 -20 C 50 -34 52 -60 36 -64 M 0 -20 C -4 -50 4 -60 0 -70" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={16} rx={9} ry={16} fill={hole} />
          <circle cx={-7} cy={-6} r={3} fill={hole} />
          <circle cx={7} cy={-6} r={3} fill={hole} />
        </g>
      );
    case "echowick": // tall figure, hooked wick head, ember tip
      return (
        <g>
          <path d="M -6 60 L -4 0 C -8 -20 -6 -34 2 -42 C 6 -60 16 -72 28 -70 C 40 -68 42 -54 34 -48" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M 0 -30 C 10 -10 12 10 12 30 M -4 -30 C -14 -10 -18 10 -16 30" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -4 0 L -14 60 M -4 0 L 6 60" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <circle cx={32} cy={-46} r={6} fill={C.red} stroke={color === C.red ? C.fg : "none"} strokeWidth={2} />
        </g>
      );
    case "usher": // drowned usher: top hat, lantern, dripping coat
      return (
        <g fill={color}>
          <rect x={-14} y={-66} width={28} height={22} />
          <rect x={-22} y={-46} width={44} height={6} />
          <circle cx={0} cy={-30} r={12} />
          <path d="M -22 -16 L 22 -16 L 28 50 L 18 44 L 12 52 L 4 44 L -4 54 L -12 44 L -20 52 L -28 50 Z" />
          <path d="M 22 -10 L 40 10" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <rect x={34} y={10} width={14} height={18} fill="none" stroke={color} strokeWidth={4} />
        </g>
      );
    case "child": // still child with huge empty eyes
      return (
        <g fill={color}>
          <circle cx={0} cy={-26} r={26} />
          <circle cx={-10} cy={-28} r={8} fill={hole} />
          <circle cx={10} cy={-28} r={8} fill={hole} />
          <path d="M -20 2 L 20 2 L 26 40 L -26 40 Z" />
          <path d="M -10 40 L -10 60 M 10 40 L 10 60" stroke={color} strokeWidth={8} />
        </g>
      );
    case "deacon": // rain deacon: faceless under a black umbrella
    default:
      return (
        <g fill={color}>
          <path d="M -54 -30 C -50 -70 50 -70 54 -30 Q 36 -38 18 -30 Q 0 -40 -18 -30 Q -36 -38 -54 -30 Z" />
          <line x1={0} y1={-60} x2={0} y2={-6} stroke={color} strokeWidth={4} />
          <ellipse cx={0} cy={-8} rx={11} ry={13} />
          <path d="M -18 6 L 18 6 L 22 60 L -22 60 Z" />
          {[-40, -20, 20, 40].map((x) => (
            <line key={x} x1={x} y1={-20} x2={x - 6} y2={0} stroke={color} strokeWidth={2} opacity={0.6} />
          ))}
        </g>
      );
  }
};
