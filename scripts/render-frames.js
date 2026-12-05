// Renders src/popstar frames with headless Chromium (Playwright).
// Usage: node scripts/render-frames.js [--scene src/popstar/scenes.json] [--frames frames] [--stills t1,t2,...] [--workers 4]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SCENE_DIR = path.join(ROOT, 'src/popstar');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const scenePath = path.resolve(ROOT, opt('scene', 'src/popstar/scenes.json'));
const scenes = JSON.parse(fs.readFileSync(scenePath, 'utf8'));
const sceneName = path.basename(scenePath, '.json');
const stills = opt('stills', null);
const workers = parseInt(opt('workers', '4'), 10);
const scale = parseFloat(opt('scale', '1'));

async function main() {
  const { fps, duration, width, height } = scenes.meta;
  let jobs;
  let outDir;
  if (stills) {
    outDir = path.join(ROOT, sceneName === 'scenes' ? 'out/stills' : `out/stills-${sceneName}`);
    jobs = stills.split(',').map((s) => ({ t: parseFloat(s), file: `still_${parseFloat(s).toFixed(2).padStart(5, '0')}.png` }));
  } else {
    outDir = path.join(ROOT, opt('frames', 'frames'));
    const n = Math.round(fps * duration);
    jobs = Array.from({ length: n }, (_, i) => ({ t: i / fps, file: `f_${String(i).padStart(5, '0')}.png` }));
  }
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  let next = 0, done = 0;
  const t0 = Date.now();
  async function worker() {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    page.on('pageerror', (e) => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
    await page.goto('file://' + path.join(SCENE_DIR, 'index.html'));
    await page.evaluate((s) => window.initScene(s), scenes);
    await page.evaluate(() => document.fonts.ready);
    while (next < jobs.length) {
      const job = jobs[next++];
      await page.evaluate((t) => window.renderFrame(t), job.t);
      await page.screenshot({ path: path.join(outDir, job.file), type: 'png' });
      done++;
      if (done % 30 === 0 || stills) process.stdout.write(`\r${done}/${jobs.length}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));
  await browser.close();
  console.log(`\nrendered ${jobs.length} images to ${path.relative(ROOT, outDir)}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
