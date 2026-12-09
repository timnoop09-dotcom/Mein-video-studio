// Render specific frames for review: node scripts/render-frames.mjs <episode> <sec,sec,...> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const ep = process.argv[2];
const COMP = {laundering: 'LaunderingVideo', ponzi: 'PonziVideo', wirecard: 'WirecardVideo', escobar: 'EscobarVideo', chapo: 'ChapoVideo'}[ep];
const secs = process.argv[3].split(',').map(Number);
const scale = Number(process.argv[4] ?? 0.4);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell';
fs.mkdirSync(`out/frames/${ep}`, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: COMP, browserExecutable});
for (const s of secs) {
  const frame = Math.round(s * 30);
  const output = `out/frames/${ep}/t${s.toFixed(2)}.jpg`;
  await renderStill({serveUrl, composition, frame, output, scale, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable});
  console.log(output);
}
