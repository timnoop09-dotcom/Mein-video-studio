import React from "react";
import { Composition, continueRender, delayRender, staticFile } from "remotion";
import { Main } from "./Main";
import { TOTAL_FRAMES, FPS } from "./scenes";
import { W, H } from "./theme";

// Load Inter (local woff2, no network) before any frame renders.
const handle = delayRender("Loading Inter");
Promise.all(
  ([400, 600, 800] as const).map((w) => {
    const f = new FontFace("Inter", `url(${staticFile(`fonts/inter-latin-${w}-normal.woff2`)}) format("woff2")`, { weight: String(w) });
    return f.load().then((ff) => document.fonts.add(ff));
  }),
).then(() => continueRender(handle));

export const Root: React.FC = () => (
  <Composition id="Main" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
