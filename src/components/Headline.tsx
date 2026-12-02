import React from "react";
import { spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C, FONT, prog, redA } from "../theme";

/** Rule 3: current sentence, large, top; the key word turns blood red exactly when it is spoken. */
export const Headline: React.FC<{ text: string; highlight: string; hlFrame: number; dur: number }> = ({ text, highlight, hlFrame, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  const key = highlight.toLowerCase();
  const hlIndex = words.findIndex((w) => w.toLowerCase().replace(/[^a-z0-9:]/g, "") === key.replace(/[^a-z0-9:]/g, ""));
  const size = text.length < 62 ? 82 : text.length < 80 ? 74 : 68;
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hlP = spring({ frame: frame - hlFrame, fps, config: { damping: 18, stiffness: 140 } });

  return (
    <div style={{ position: "absolute", top: 150, left: 70, right: 70, opacity: out }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.02em", color: C.fg, textShadow: "0 2px 18px rgba(9,10,15,0.9)" }}>
        {words.map((w, i) => {
          const p = prog(frame, 2 + i * 1.6, 12);
          const isHl = i === hlIndex;
          // split trailing punctuation so only the word itself is coloured
          const m = w.match(/^(.*?)([.,:;?!]*)$/)!;
          return (
            <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
              {isHl ? (
                <span style={{ position: "relative", display: "inline-block" }}>
                  <span style={{ color: hlP > 0.5 ? C.red : C.fg, textShadow: `0 0 ${28 * hlP}px ${redA(0.55 * hlP)}`, transform: `scale(${1 + 0.06 * Math.sin(Math.min(1, hlP) * Math.PI)})`, display: "inline-block" }}>{m[1]}</span>
                  <span style={{ position: "absolute", left: 0, right: 0, bottom: -4, height: 6, background: C.red, transformOrigin: "left", transform: `scaleX(${hlP})`, borderRadius: 3 }} />
                </span>
              ) : (
                m[1]
              )}
              {m[2]}
            </span>
          );
        })}
      </div>
    </div>
  );
};
