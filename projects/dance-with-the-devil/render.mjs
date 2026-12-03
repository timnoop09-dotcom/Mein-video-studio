// Usage:
//   node render.mjs stills            -> out/stills/<scene>.png (mid + late frame of every scene) + contact sheets
//   node render.mjs video             -> out/dance-with-the-devil.mp4 + cue sheet
//   node render.mjs frame <seconds>   -> out/frame.png
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const repo = path.resolve(here, '../..');
const out = path.join(repo, 'out');
fs.mkdirSync(out, { recursive: true });
const data = JSON.parse(fs.readFileSync(path.join(here, 'script.json'), 'utf8'));
const mode = process.argv[2] || 'video';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: data.width, height: data.height }, deviceScaleFactor: 1 });
await page.goto('file://' + path.join(here, 'index.html'));
await page.evaluate(() => document.fonts.ready);
const info = await page.evaluate((d) => window.init(d), data);
const shot = async (T, file) => {
  await page.evaluate((T) => window.renderAt(T), T);
  return page.screenshot({ type: 'png', path: file, clip: { x: 0, y: 0, width: data.width, height: data.height } });
};

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}`;

if (mode === 'frame') {
  await shot(parseFloat(process.argv[3] || '0'), path.join(out, 'frame.png'));
} else if (mode === 'stills') {
  const dir = path.join(out, 'stills');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const c of info.cues) {
    const d = c.end - c.start;
    await shot(c.start + d * 0.55, path.join(dir, `${c.id}_a.png`));
    await shot(c.start + d * 0.95, path.join(dir, `${c.id}_b.png`));
  }
  // contact sheets: 4 scenes (a/b) per sheet, small, for review
  const ids = info.cues.map((c) => c.id);
  for (let i = 0; i < ids.length; i += 4) {
    const files = ids.slice(i, i + 4).flatMap((id) => [`${id}_a.png`, `${id}_b.png`]).map((f) => path.join(dir, f));
    const args = [];
    files.forEach((f) => args.push('-i', f));
    const n = files.length;
    const filter = files.map((_, k) => `[${k}:v]scale=360:640[v${k}]`).join(';') + ';' +
      files.map((_, k) => `[v${k}]`).join('') + `xstack=inputs=${n}:layout=` +
      files.map((_, k) => `${(k % 4) * 360}_${Math.floor(k / 4) * 640}`).join('|') + `:fill=gray[o]`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-filter_complex', filter, '-map', '[o]', path.join(dir, `sheet_${String(i / 4 + 1).padStart(2, '0')}.png`)]);
  }
  console.log('stills done');
} else {
  const file = path.join(out, 'dance-with-the-devil.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(data.fps), '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-r', String(data.fps),
    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < info.frames; f++) {
    await page.evaluate((T) => window.renderAt(T), f / data.fps);
    const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: data.width, height: data.height } });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${info.frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));

  // cue sheet for laying the song on top
  let md = `# Dance with the Devil – Cue Sheet\n\n` +
    `Tempo grid: **${data.bpm} BPM**, ${data.beatsPerBar}/4 → 1 beat = ${info.beat.toFixed(4)} s, 1 bar = ${(info.beat * data.beatsPerBar).toFixed(4)} s.\n` +
    `t = 00:00.00 is beat 1 of bar 1. Total length: ${fmt(info.total)} (${info.frames} frames @ ${data.fps} fps).\n` +
    `Video has a silent audio track – put the song's first downbeat at 00:00.00 (or shift the song until the first cut lands on a downbeat).\n\n` +
    `| # | Act | Start | End | Bars | On-screen text | Keyword | Word cues (s) |\n|---|---|---|---|---|---|---|---|\n`;
  info.cues.forEach((c, i) => {
    const bars = Math.round((c.end - c.start) / (info.beat * data.beatsPerBar));
    md += `| ${i + 1} | ${c.act} | ${fmt(c.start)} | ${fmt(c.end)} | ${bars} | ${c.caption || '(channel outro)'} | ${c.keyword || '–'} | ${c.wStart.map((w) => w.toFixed(2)).join(' · ')} |\n`;
  });
  fs.writeFileSync(path.join(out, 'dance-with-the-devil_cues.md'), md);
  console.log('video done', file);
}
await browser.close();
