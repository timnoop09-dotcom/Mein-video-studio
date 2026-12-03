import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, fg } from "../theme";
import { tw } from "../lib/anim";

/** Series end card: "M-0X · STILL LOOSE" + title with the last word in red, then fade to black. */
export const EndTitle: React.FC<{ dur: number; code: string; pre: string; word: string; status?: string; top?: number }> = ({
  dur,
  code,
  pre,
  word,
  status = "STILL LOOSE",
  top = 1690,
}) => {
  const f = useCurrentFrame();
  const title = tw(f, [dur - 62, dur - 48], [0, 1]);
  const black = tw(f, [dur - 10, dur], [0, 1]);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: FONT, opacity: title }}>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 8, color: fg(0.75) }}>
          {code} · {status}
        </div>
        <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: 4, color: C.fg }}>
          {pre} <span style={{ color: C.red }}>{word}</span>
        </div>
      </div>
      <AbsoluteFill style={{ background: C.bg, opacity: black }} />
    </>
  );
};
