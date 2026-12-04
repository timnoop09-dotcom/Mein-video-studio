// Render stills of every scene (early / on the key word / late) into out/stills for visual review.
// Usage: node scripts/render-stills.mjs [sceneId,sceneId] [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const timing = JSON.parse(fs.readFileSync('src/timing.json', 'utf8'));
const fps = 30;
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null;
const scale = Number(process.argv[3] ?? 0.5);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell';
fs.mkdirSync('out/stills', {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'TheButton', browserExecutable});
for (const s of timing.scenes) {
  if (only && !only.includes(s.id)) continue;
  const a = Math.round(s.start * fps), b = Math.round(s.end * fps), k = Math.round(s.keyAt * fps);
  const frames = {a_early: a + 10, b_key: Math.min(b - 3, k + 14), c_late: b - 2};
  for (const [tag, frame] of Object.entries(frames)) {
    const output = `out/stills/${s.id}-${tag}.jpg`;
    await renderStill({serveUrl, composition, frame, output, scale, imageFormat: 'jpeg', jpegQuality: 88, browserExecutable});
    console.log(output, 'frame', frame);
  }
}
