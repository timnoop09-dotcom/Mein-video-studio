import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, amber, bg } from "../theme";
import { easeOut, tw } from "../lib/anim";
import type { Word } from "../lib/timing";

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");

/**
 * The current sentence, large and high-contrast at the top. Each word rises in exactly when it is
 * spoken; the key word turns amber and gets an underline on its spoken frame.
 */
export const Headline: React.FC<{
  words: Word[];
  text: string;
  highlight: string;
  highlightFrame: number;
  duration: number;
  fadeOut?: boolean;
}> = ({ words, text, highlight, highlightFrame, duration, fadeOut = true }) => {
  const f = useCurrentFrame();
  // keep a dash on the line of the word before it
  const tokens = text.replace(/ —/g, "\u00A0—").split(" ");
  let wi = 0;
  const len = text.length;
  const size = len > 70 ? 68 : len > 52 ? 74 : 82;
  const out = fadeOut ? tw(f, [duration - 6, duration], [1, 0]) : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          height: 760,
          background: `linear-gradient(180deg, ${bg(0.94)} 0%, ${bg(0.82)} 34%, ${bg(0.45)} 66%, ${bg(0)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 70,
          right: 70,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.13,
          letterSpacing: -1.2,
          color: C.fg,
          opacity: out,
          textShadow: `0 4px 26px ${bg(0.95)}, 0 1px 3px ${bg(0.9)}`,
        }}
      >
        {tokens.map((tok, i) => {
          const isWord = /[A-Za-z0-9]/.test(tok);
          const w = isWord ? words[wi++] : undefined;
          // a dash appears together with the word before it
          const at = w ? w.f - 2 : (words[Math.max(0, wi - 1)]?.f ?? 0) + 2;
          const o = tw(f, [at, at + 6], [0, 1]);
          const y = tw(f, [at, at + 9], [22, 0]);
          const isHl = !!w && norm(w.w) === norm(highlight);
          const lit = isHl ? tw(f, [highlightFrame - 2, highlightFrame + 4], [0, 1], easeOut) : 0;
          const pop = isHl && f >= highlightFrame - 1 ? 1 + 0.08 * Math.exp(-(f - highlightFrame + 1) / 6) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "0.24em",
                opacity: o,
                transform: `translateY(${y}px) scale(${pop})`,
                transformOrigin: "50% 75%",
                color: lit > 0.5 ? C.amber : C.fg,
                textShadow: lit > 0.5 ? `0 0 ${30 * lit}px ${amber(0.5)}, 0 4px 26px ${bg(0.95)}` : undefined,
                position: "relative",
              }}
            >
              {tok}
              {isHl && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    bottom: -4,
                    height: 7,
                    width: `${lit * 100}%`,
                    background: C.amber,
                    borderRadius: 4,
                    boxShadow: `0 0 14px ${amber(0.6)}`,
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
