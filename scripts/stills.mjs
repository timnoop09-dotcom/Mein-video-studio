// Render preview stills: node scripts/stills.mjs 60 140 205 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';

const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumOptions = {gl: 'swangle'};
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id: 'StepBack', puppeteerInstance, chromiumOptions});
for (const f of frames) {
  await renderStill({composition, serveUrl, frame: f, output: `out/s${f}.png`, scale: 0.5, puppeteerInstance, chromiumOptions});
  console.log('ok', f);
}
await puppeteerInstance.close({silent: true});
