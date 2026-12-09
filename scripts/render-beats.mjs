// Motion-director review: render every shot at its beat points (0 / 25 / 50 / 68 / 85 %) and build
// contact sheets (one row per shot) in out/beats/<episode>/sheet_<n>.jpg.
// Usage: node scripts/render-beats.mjs <episode> [shotId,shotId|all] [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ep = process.argv[2];
const COMP = {escobar: 'EscobarVideo', chapo: 'ChapoVideo', laundering: 'LaunderingVideo', ponzi: 'PonziVideo', wirecard: 'WirecardVideo'}[ep];
if (!COMP) throw new Error('usage: render-beats.mjs <episode> [shots|all] [scale]');
const timing = JSON.parse(fs.readFileSync(`src/episodes/${ep}/timing.json`, 'utf8'));
const only = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : null;
const scale = Number(process.argv[4] ?? 0.3);
const BEATS = [0, 0.25, 0.5, 0.68, 0.85];
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell';
const dir = `out/beats/${ep}`;
fs.mkdirSync(dir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: COMP, browserExecutable});
const rows = [];
for (const s of timing.shots) {
  if (only && !only.includes(s.id)) continue;
  const a = Math.round(s.start * 30);
  const b = Math.round(s.end * 30);
  const files = [];
  for (const p of BEATS) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(a + 2 + (b - a - 4) * p));
    const output = `${dir}/${s.id}-${Math.round(p * 100)}.jpg`;
    await renderStill({serveUrl, composition, frame, output, scale, imageFormat: 'jpeg', jpegQuality: 82, browserExecutable});
    files.push(output);
  }
  rows.push(files);
  console.log(s.id);
}
// sheets of 4 shots (rows) × 5 beats
for (let i = 0; i < rows.length; i += 4) {
  const files = rows.slice(i, i + 4).flat();
  execFileSync('python3', ['scripts/grid.py', `${dir}/sheet_${i / 4}.jpg`, '5', ...files]);
}
