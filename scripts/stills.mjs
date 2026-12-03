// Render review stills for a list of frames with a single bundle.
// usage: node scripts/stills.mjs 30 120 250 ...   (outputs to stills/)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const chrome = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(chrome) ? chrome : undefined;
const frames = process.argv.slice(2).map(Number);
const scale = Number(process.env.SCALE ?? 0.5);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: process.env.COMP ?? 'NoirSequence', browserExecutable});
fs.mkdirSync('stills', {recursive: true});
for (const frame of frames) {
  await renderStill({composition, serveUrl, frame, output: `stills/${process.env.PREFIX ?? 'f'}${frame}.png`, scale, browserExecutable, chromiumOptions: {gl: 'swangle'}});
  console.log('rendered', frame);
}
