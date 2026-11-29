// Renders preview stills: node scripts/stills.mjs <outDir> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {serveUrl, id: 'FlowState', chromiumOptions: {gl: 'swangle'}, browserExecutable: process.env.REMOTION_BROWSER ?? null};
const composition = await selectComposition(opts);
for (const f of frames) {
  await renderStill({...opts, composition, frame: Number(f), output: path.join(outDir, `f${f}.jpg`), imageFormat: 'jpeg', scale: 0.4});
  console.log('rendered', f);
}
