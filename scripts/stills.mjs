// Renders review stills: for each scene a few frames (start, beats, after highlight, end).
// Usage: node scripts/stills.mjs [sceneId...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const timing = JSON.parse(fs.readFileSync(path.join(root, "public/timing.json"), "utf8"));
const only = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Main", browserExecutable });
const outDir = path.join(root, "stills");
fs.mkdirSync(outDir, { recursive: true });
const FPS = 30;
for (const [i, s] of timing.scenes.entries()) {
  if (only.length && !only.includes(s.id)) continue;
  const from = i === 0 ? 0 : Math.round(s.start * FPS);
  const to = Math.round(s.end * FPS) - 1;
  const hl = Math.round(s.highlightAt * FPS);
  const frames = [...new Set([from + 20, Math.round((from + hl) / 2), hl + 14, Math.round((hl + to) / 2), to - 6])].filter((f) => f >= from && f <= to).sort((a, b) => a - b);
  for (const f of frames) {
    const file = path.join(outDir, `${String(i + 1).padStart(2, "0")}-${s.id}-${f}.png`);
    await renderStill({ serveUrl, composition, frame: f, output: file, browserExecutable, scale: 0.5 });
    console.log(file);
  }
}
