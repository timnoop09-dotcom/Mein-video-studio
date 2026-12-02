import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT, bg, red } from "../theme";
import { easeOut, tw } from "../lib/anim";

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");

/**
 * The current sentence, large and high-contrast at the top.
 * Words rise in quickly; the key word ignites in Blood Red exactly when it is spoken.
 */
export const Headline: React.FC<{
  text: string;
  highlight: string;
  highlightFrame: number;
  duration: number;
}> = ({ text, highlight, highlightFrame, duration }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const hlIndex = words.findIndex((w) => norm(w) === norm(highlight));
  const out = tw(f, [duration - 5, duration + 2], [1, 0]);
  const len = text.length;
  const size = len > 52 ? 74 : len > 40 ? 80 : 88;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* legibility scrim */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 720,
          background: `linear-gradient(180deg, ${bg(0.96)} 0%, ${bg(0.9)} 38%, ${bg(0.55)} 70%, ${bg(0)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 64,
          right: 64,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.1,
          letterSpacing: -1.5,
          color: C.fg,
          opacity: out,
          textShadow: `0 4px 24px ${bg(0.9)}`,
        }}
      >
        {words.map((w, i) => {
          const start = i * 1.6;
          const o = tw(f, [start, start + 7], [0, 1]);
          const y = tw(f, [start, start + 9], [26, 0]);
          const isHl = i === hlIndex;
          const lit = isHl ? interpolate(f, [highlightFrame - 2, highlightFrame + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }) : 0;
          const pop = isHl ? 1 + 0.09 * Math.exp(-Math.max(0, f - highlightFrame) / 5) * (f >= highlightFrame - 1 ? 1 : 0) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "0.24em",
                opacity: o,
                transform: `translateY(${y}px) scale(${pop})`,
                transformOrigin: "50% 70%",
                color: isHl && lit > 0.5 ? C.red : C.fg,
                textShadow: isHl && lit > 0.5 ? `0 0 ${28 * lit}px ${red(0.55)}` : undefined,
                position: "relative",
              }}
            >
              {w}
              {isHl && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    bottom: -6,
                    height: 7,
                    width: `${lit * 100}%`,
                    background: C.red,
                    borderRadius: 4,
                  }}
                />
              )}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
