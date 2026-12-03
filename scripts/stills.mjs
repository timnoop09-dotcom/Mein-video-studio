// Render one still per scene (at ~35% and just after the highlight word) for visual QA.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

// usage: node scripts/stills.mjs <episode> [filter,filter]
const EP = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync("scripts/eps.json", "utf8"))).map(([k, v]) => [k, v.comp]));
const ep = process.argv[2] ?? "echowick";
const timing = JSON.parse(fs.readFileSync(`src/videos/${ep}/timing.json`, "utf8"));
const only = process.argv[3];
const outDir = `out/stills/${ep}`;
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const composition = await selectComposition({ serveUrl, id: EP[ep], browserExecutable });
// optional: node scripts/stills.mjs <episode> frames 0,20,45  -> out/stills/<ep>/f<frame>.png
if (only === "frames") {
  for (const frame of process.argv[4].split(",").map(Number)) {
    const output = `${outDir}/f${String(frame).padStart(4, "0")}.png`;
    await renderStill({ serveUrl, composition, frame, output, browserExecutable, scale: 0.5, imageFormat: "png" });
    console.log("still", output);
  }
  process.exit(0);
}
for (const s of timing.scenes) {
  if (only && !only.split(",").some((o) => s.id.includes(o))) continue;
  const frames = {
    a: s.start + Math.round(s.duration * 0.3),
    b: Math.min(s.start + s.duration - 3, s.start + s.highlightFrame + 10),
  };
  for (const [k, frame] of Object.entries(frames)) {
    const output = `${outDir}/${s.id}_${k}.png`;
    await renderStill({ serveUrl, composition, frame, output, browserExecutable, scale: 0.5, imageFormat: "png" });
    console.log("still", output, frame);
  }
}
