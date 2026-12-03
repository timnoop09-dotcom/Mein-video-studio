import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT } from "../theme";
import { tw } from "../lib/anim";

type Word = { w: string; start: number; end: number };
const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");

/** split a scene's words into short caption groups (≤3 words, ≤13 chars, break after punctuation) */
const groupWords = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  const len = (g: Word[]) => g.map((x) => x.w).join(" ").length;
  for (const w of words) {
    if (cur.length && (cur.length >= 3 || len([...cur, w]) > 13)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.,!?]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

/**
 * TikTok-style word-synced captions: 1–3 uppercase words at a time, big white Inter 900 with a heavy black
 * outline, danger words in red. Frames are local to the scene. Words pop in exactly when spoken.
 */
export const Captions: React.FC<{
  words: Word[];
  fps: number;
  duration: number;
  highlight: string;
  redWords: string[];
  y?: number;
}> = ({ words, fps, duration, highlight, redWords, y = 1320 }) => {
  const f = useCurrentFrame();
  const groups = groupWords(words);
  const t = f / fps;
  let gi = -1;
  for (let i = 0; i < groups.length; i++) if (t >= groups[i][0].start - 0.04) gi = i;
  if (gi < 0) return null;
  const g = groups[gi];
  const gStart = Math.round(g[0].start * fps) - 1;
  const out = tw(f, [duration - 4, duration], [1, 0]);
  const reds = new Set([...redWords.map(norm), norm(highlight)]);
  const pop = tw(f, [gStart, gStart + 5], [0.78, 1]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: y,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 112,
          lineHeight: 1.04,
          letterSpacing: -1,
          textTransform: "uppercase",
          opacity: out,
          transform: `scale(${pop})`,
          transformOrigin: "50% 50%",
        }}
      >
        {g.map((w, i) => {
          const ws = Math.round(w.start * fps);
          const on = f >= ws - 1;
          const isRed = reds.has(norm(w.w));
          const k = tw(f, [ws - 1, ws + 4], [0, 1]);
          const bump = on ? 1 + 0.12 * Math.exp(-Math.max(0, f - ws) / 4) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 0.12em",
                color: isRed && on ? C.red : C.fg,
                opacity: 0.55 + 0.45 * k,
                transform: `scale(${bump})`,
                WebkitTextStroke: "14px #000",
                paintOrder: "stroke fill",
                textShadow: `0 8px 0 #000, 0 0 30px rgba(0,0,0,0.85)${isRed ? `, 0 0 40px rgba(220,38,38,${0.5 * k})` : ""}`,
              }}
            >
              {w.w.replace(/[,]$/, "")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
