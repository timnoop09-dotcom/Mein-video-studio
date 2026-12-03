// Usage:
//   node render.mjs stills            -> out/stills/<scene>.png (mid + late frame of every scene) + contact sheets
//   node render.mjs video             -> out/dance-with-the-devil.mp4 + cue sheet
//   node render.mjs frame <seconds>   -> out/frame.png
//   node render.mjs mux <song file> [start sec in song]
//                                     -> out/dance-with-the-devil_with-song.mp4 (adds your own audio file, no re-render)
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

// ---- lyrics.txt -> timeline ----
const POOLS = {
  GANG: ['block', 'kid', 'money', 'crew', 'night', 'ritual', 'pressure', 'rank'],
  ESCALATION: ['alley', 'mappin', 'shadows', 'masks', 'ambush', 'evidence', 'walkaway'],
  TWIST: ['darkroom', 'facescan', 'match', 'mother', 'roof', 'fall', 'devil'],
};
function parseTime(str) {
  const p = str.trim().split(':').map(Number);
  if (p.some(Number.isNaN)) throw new Error(`bad timestamp "${str}"`);
  return p.length === 2 ? p[0] * 60 + p[1] : p[0];
}
function buildTimeline(txt) {
  let section = 'GANG', outro = null;
  const items = [], used = {};
  txt.split(/\r?\n/).forEach((raw, n) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const m = line.match(/^\[(\w+)\]\s*([\d:.]+)?\s*$/);
    if (m) {
      const name = m[1].toUpperCase();
      if (name === 'OUTRO') outro = parseTime(m[2] || '');
      else if (!POOLS[name]) throw new Error(`line ${n + 1}: unknown section [${m[1]}]`);
      else section = name;
      return;
    }
    const [t, text = '', kw = '', scene = ''] = line.split('|').map((x) => x.trim());
    if (scene && !Object.values(POOLS).flat().includes(scene)) throw new Error(`line ${n + 1}: unknown scene "${scene}"`);
    items.push({ section, start: parseTime(t), text: text === '-' ? '' : text, keyword: kw.toUpperCase(), scene, line: n + 1 });
  });
  if (!items.length) throw new Error('lyrics file has no timed lines');
  if (outro === null) throw new Error('lyrics file needs an [OUTRO] m:ss.xx marker');
  items.forEach((it, i) => {
    if (i && it.start <= items[i - 1].start) throw new Error(`line ${it.line}: timestamps must increase`);
    it.end = i + 1 < items.length ? items[i + 1].start : outro;
  });
  if (items[items.length - 1].end <= items[items.length - 1].start) throw new Error('[OUTRO] must come after the last line');
  const tl = [];
  for (const it of items) {
    // instrumental gap without its own scene: keep the previous scene running
    if (!it.text && !it.scene && tl.length && tl[tl.length - 1].section === it.section) { tl[tl.length - 1].end = it.end; continue; }
    if (!it.scene) {
      const pool = POOLS[it.section];
      used[it.section] = used[it.section] ?? 0;
      it.scene = pool[used[it.section]++ % pool.length];
    }
    if (!it.keyword && it.text) it.keyword = it.text.toUpperCase().replace(/[^A-Z' ]/g, '').split(' ').sort((a, b) => b.length - a.length)[0] || '';
    tl.push(it);
  }
  const half = data.outroSeconds / 2;
  return [
    { section: 'INTRO', start: 0, end: items[0].start, text: '', keyword: '', scene: 'capsules' },
    ...tl,
    { section: 'OUTRO', start: outro, end: outro + half, text: 'Which song next?', keyword: 'NEXT', scene: 'question' },
    { section: 'OUTRO', start: outro + half, end: outro + 2 * half, text: '', keyword: '', scene: 'channel' },
  ].filter((s) => s.end - s.start > 0.05);
}
data.timeline = buildTimeline(fs.readFileSync(path.join(here, data.lyricsFile), 'utf8'));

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

if (mode === 'mux') {
  const song = process.argv[3] && path.resolve(process.argv[3]);
  if (!song || !fs.existsSync(song)) throw new Error('usage: node render.mjs mux <path to your song file> [start second in the song]');
  const offset = parseFloat(process.argv[4] || '0');
  const src = path.join(out, 'dance-with-the-devil.mp4'), dst = path.join(out, 'dance-with-the-devil_with-song.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-ss', String(offset), '-i', song,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
    '-af', `afade=t=out:st=${(info.total - 1.5).toFixed(2)}:d=1.5`, '-t', info.total.toFixed(3), '-movflags', '+faststart', dst]);
  console.log('muxed', dst);
} else if (mode === 'frame') {
  await shot(parseFloat(process.argv[3] || '0'), path.join(out, 'frame.png'));
} else if (mode === 'stills') {
  const dir = path.join(out, 'stills');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [i, c] of info.cues.entries()) {
    const d = c.end - c.start;
    c.id = `s${String(i + 1).padStart(2, '0')}_${c.scene}`;
    await shot(c.start + d * 0.55, path.join(dir, `${c.id}_a.png`));
    await shot(c.start + d * 0.95, path.join(dir, `${c.id}_b.png`));
  }
  // contact sheets: 4 scenes (a/b) per sheet, small, for review
  const ids = info.cues.map((c, i) => `s${String(i + 1).padStart(2, '0')}_${c.scene}`);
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
  let md = `# Dance with the Devil – Cue Sheet (lyric video, no voiceover)\n\n` +
    `Source of all timing and text: \`projects/dance-with-the-devil/lyrics.txt\`. t = 00:00.00 is the start of the song.\n` +
    `Total length: ${fmt(info.total)} (${info.frames} frames @ ${data.fps} fps). Beat pulses use ${data.bpm} BPM.\n` +
    `The video has a silent audio track – drop the song in at 00:00.00.\n\n` +
    `| # | Section | Scene | Start | End | On-screen text | Keyword | Word cues (s) |\n|---|---|---|---|---|---|---|---|\n`;
  info.cues.forEach((c, i) => {
    md += `| ${i + 1} | ${c.act} | ${c.scene} | ${fmt(c.start)} | ${fmt(c.end)} | ${c.caption || (c.scene === 'capsules' ? '(capsule intro)' : c.scene === 'channel' ? '(channel outro)' : '–')} | ${c.keyword || '–'} | ${c.wStart.map((w) => w.toFixed(2)).join(' · ')} |\n`;
  });
  fs.writeFileSync(path.join(out, 'dance-with-the-devil_cues.md'), md);
  console.log('video done', file);
}
await browser.close();
