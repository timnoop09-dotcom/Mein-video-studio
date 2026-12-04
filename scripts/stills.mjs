// Visual QA: render stills of every scene (at ~30% and just after the key word) or given frames.
// usage: node scripts/stills.mjs            -> out/stills/<scene>_a.png / _b.png
//        node scripts/stills.mjs frames 0,40 -> out/stills/f0000.png ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const timing = JSON.parse(fs.readFileSync("src/videos/choice/timing.json", "utf8"));
const outDir = "out/stills";
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "TenMinutesOrTenYears", browserExecutable });
const shot = async (frame, name) => {
  const output = `${outDir}/${name}.png`;
  await renderStill({ serveUrl, composition, frame, output, browserExecutable, scale: 0.5, imageFormat: "png" });
  console.log("still", output, frame);
};
if (process.argv[2] === "frames") {
  for (const fr of process.argv[3].split(",").map(Number)) await shot(fr, `f${String(fr).padStart(4, "0")}`);
} else {
  const only = process.argv[2];
  for (const s of timing.scenes) {
    if (only && !only.split(",").some((o) => s.id.includes(o))) continue;
    await shot(s.start + Math.round(s.duration * 0.3), `${s.id}_a`);
    await shot(Math.min(s.start + s.duration - 2, s.start + s.highlightFrame + 12), `${s.id}_b`);
  }
}
