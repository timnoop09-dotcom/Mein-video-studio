// Render stills of every shot (early / middle / late) into out/stills for visual review.
// Usage: node scripts/render-stills.mjs <episode> [shotId,shotId|all] [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const ep = process.argv[2];
const COMP = {laundering: 'LaunderingVideo', ponzi: 'PonziVideo', wirecard: 'WirecardVideo', escobar: 'EscobarVideo', chapo: 'ChapoVideo'}[ep];
if (!COMP) throw new Error('usage: render-stills.mjs <laundering> [shots] [scale]');
const timing = JSON.parse(fs.readFileSync(`src/episodes/${ep}/timing.json`, 'utf8'));
const fps = 30;
const only = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : null;
const scale = Number(process.argv[4] ?? 0.5);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell';
fs.mkdirSync(`out/stills/${ep}`, {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: COMP, browserExecutable});
for (const s of timing.shots) {
  if (only && !only.includes(s.id)) continue;
  const a = Math.round(s.start * fps), b = Math.round(s.end * fps);
  const frames = {a: a + 4, b: Math.round((a + b) / 2), c: b - 2};
  for (const [tag, frame] of Object.entries(frames)) {
    const output = `out/stills/${ep}/${s.id}-${tag}.jpg`;
    await renderStill({serveUrl, composition, frame, output, scale, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable});
    console.log(output, 'frame', frame);
  }
}
