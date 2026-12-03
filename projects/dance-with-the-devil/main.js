// Timeline + compositor. Reads script.json (passed in via init) and renders one frame for a given time.
// All timing is derived from the beat grid: bar = beatsPerBar * 60 / bpm.

let DATA, TL, TOTAL, BEAT, ACTS, NOISE;
const kwCache = {};

const DEFS = `
<defs>
  <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2EFEA" stop-opacity="0.38"/><stop offset="1" stop-color="#F2EFEA" stop-opacity="0"/></linearGradient>
  <radialGradient id="glowW"><stop offset="0" stop-color="#F2EFEA" stop-opacity="0.7"/><stop offset="1" stop-color="#F2EFEA" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowR"><stop offset="0" stop-color="#E3141B" stop-opacity="0.75"/><stop offset="1" stop-color="#E3141B" stop-opacity="0"/></radialGradient>
  <radialGradient id="sweep" cx="${CX}" cy="${CY}" r="390" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#E3141B" stop-opacity="0.05"/><stop offset="1" stop-color="#E3141B" stop-opacity="0.45"/></radialGradient>
  <linearGradient id="scanGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E3141B" stop-opacity="0"/><stop offset="1" stop-color="#E3141B" stop-opacity="0.6"/></linearGradient>
  <linearGradient id="scanGradV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3141B" stop-opacity="0"/><stop offset="1" stop-color="#E3141B" stop-opacity="0.6"/></linearGradient>
  <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient>
  <radialGradient id="bgGlow" cx="0.5" cy="0.52" r="0.6"><stop offset="0" stop-color="#E3141B" stop-opacity="0.10"/><stop offset="1" stop-color="#E3141B" stop-opacity="0"/></radialGradient>
  <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60,0 L0,0 0,60" fill="none" stroke="#F2EFEA" stroke-opacity="0.035" stroke-width="1.5"/></pattern>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" fill-opacity="0.22"/></pattern>
  <linearGradient id="capBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07070a" stop-opacity="0.9"/><stop offset="0.75" stop-color="#07070a" stop-opacity="0.75"/><stop offset="1" stop-color="#07070a" stop-opacity="0"/></linearGradient>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

function makeNoise() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d'), im = x.createImageData(256, 256), r = rng(42);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0);
  return cv.toDataURL();
}

function keywordSize(k) {
  if (kwCache[k]) return kwCache[k];
  const x = document.createElement('canvas').getContext('2d');
  x.font = '900 100px Inter';
  const w = x.measureText(k).width;
  return (kwCache[k] = Math.min(320, (1000 / w) * 100));
}

window.init = function (data) {
  DATA = data;
  BEAT = 60 / data.bpm;
  const bar = BEAT * data.beatsPerBar;
  let t = 0;
  TL = data.scenes.map((s, i) => {
    const d = s.bars * bar;
    const words = (s.caption || '').toUpperCase().split(/\s+/).filter(Boolean);
    const beats = s.bars * data.beatsPerBar;
    // word i lights up on a half-beat-quantised, evenly spaced position
    const wStart = words.map((_, k) => Math.round((k * beats * 2) / words.length) / 2);
    const o = { ...s, i, start: t, end: t + d, d, words, wStart };
    t += d;
    return o;
  });
  TOTAL = t;
  ACTS = [];
  for (const s of TL) if (!ACTS.length || ACTS[ACTS.length - 1].name !== s.act) ACTS.push({ name: s.act, start: s.start });
  NOISE = makeNoise();
  return { total: TOTAL, frames: Math.round(TOTAL * data.fps), beat: BEAT, cues: TL.map(s => ({ id: s.id, act: s.act, start: s.start, end: s.end, caption: s.caption, keyword: s.keyword, words: s.words, wStart: s.wStart.map(b => s.start + b * BEAT) })) };
};

const ACT_INT = { INTRO: 0.15, STORY: 0.2, TWIST: 0.32, OUTRO: 0.12 };

window.renderAt = function (T) {
  T = Math.min(T, TOTAL - 1e-6);
  const sc = TL.find(s => T >= s.start && T < s.end) || TL[TL.length - 1];
  const t = T - sc.start;
  const b = t / BEAT, bi = Math.floor(b), bp = b - bi;
  const pulse = Math.exp(-bp * 5);
  const c = { t, d: sc.d, p: t / sc.d, B: BEAT, b, bi, bp, pulse, T };
  const twist = sc.act === 'TWIST';
  const frameIdx = Math.round(T * DATA.fps);

  let svg = DEFS;
  svg += `<rect width="${W}" height="${H}" fill="${COL.bg}"/><rect width="${W}" height="${H}" fill="url(#bgGlow)" opacity="${twist ? 1.6 : 1}"/>`;
  svg += `<rect width="${W}" height="${H}" fill="url(#grid)" transform="translate(0,${f1((T * 12) % 60)})"/>`;

  // ---- background keyword overlay (red fill + white outline ghost) ----
  if (sc.keyword) {
    const k = sc.keyword, fs = keywordSize(k);
    const inP = eo(prog(t, 0, 0.5));
    const kS = lerp(1.14, 1, inP) * lerp(1, 1.05, c.p);
    const op = ACT_INT[sc.act] * inP * (twist ? 0.8 + 0.4 * pulse : 1);
    const jx = twist ? Math.sin(T * 61) * 10 * pulse : 0;
    const base = `font-size="${f1(fs)}" font-weight="900" text-anchor="middle" dominant-baseline="central" letter-spacing="-2"`;
    svg += `<g transform="translate(${CX},${CY}) scale(${kS.toFixed(4)})">` +
      `<text x="${f1(jx)}" y="0" ${base} fill="${COL.red}" opacity="${op.toFixed(3)}">${k}</text>` +
      `<text x="${f1(-jx + 8)}" y="8" ${base} fill="none" stroke="${COL.white}" stroke-width="2" opacity="${(op * 0.55).toFixed(3)}">${k}</text></g>`;
  }

  // ---- stage with camera ----
  const dir = sc.i % 2 ? 1 : -1;
  const zin = sc.i % 3 !== 2;
  let scale = zin ? lerp(1, 1.07, eio(c.p)) : lerp(1.07, 1, eio(c.p));
  scale *= lerp(1.05, 1, eo(t / 0.4));
  if (twist) scale += 0.016 * pulse;
  const cam = {
    scale,
    x: dir * lerp(-18, 18, eio(c.p)) + (twist ? Math.sin(T * 53) * 7 * pulse : 0),
    y: lerp(10, -10, eio(c.p)) + (twist ? Math.cos(T * 47) * 5 * pulse : 0),
    rot: twist ? Math.sin(T * 31) * 0.4 * pulse : 0,
  };
  const stage = SCENES[sc.type](c, DATA);
  svg += `<g opacity="${eo(t / 0.18).toFixed(3)}">${CameraRig(stage, cam)}</g>`;

  // cut accent: red sweep line across the stage at every scene start
  const sw = prog(t, 0, 0.26);
  if (sw < 1 && sc.type !== 'channel') svg += line(0, lerp(620, 1420, eo(sw)), W, lerp(620, 1420, eo(sw)), { stroke: COL.red, sw: 4, op: 1 - sw });

  // twist act: alarm frame + micro flash on each cut
  if (twist) {
    svg += rect(18, 18, W - 36, H - 36, { stroke: COL.red, sw: 10, op: 0.25 + 0.55 * pulse });
    const fl = clamp(1 - t / 0.1);
    if (fl > 0) svg += rect(0, 0, W, H, { fill: COL.white, op: 0.35 * fl });
  }

  // darkening band behind the caption keeps text crisp over speedlines
  if (sc.type !== 'question' && sc.type !== 'channel') svg += `<rect x="0" y="0" width="${W}" height="640" fill="url(#capBand)"/>`;

  // ---- HUD ----
  if (sc.act !== 'OUTRO') {
    svg += TimelineHeader(T, TOTAL, ACTS, sc.act, pulse, DATA.fps);
    svg += MetaLine(sc.meta, prog(t, 0.1, Math.min(1.6, sc.d * 0.7)));
  }

  // ---- film finish ----
  svg += `<rect width="${W}" height="${H}" fill="url(#scan)" opacity="0.5"/>`;
  svg += `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  const r = rng(frameIdx + 1);
  svg += `<image href="${NOISE}" x="${-f1(r() * 256)}" y="${-f1(r() * 256)}" width="${W + 512}" height="${H + 512}" preserveAspectRatio="none" opacity="0.06" style="mix-blend-mode:screen"/>`;

  // final fade to black
  const fo = prog(T, TOTAL - 0.9, 0.9);
  if (fo > 0) svg += rect(0, 0, W, H, { fill: '#000', op: eio(fo) });

  document.getElementById('stage').innerHTML = svg;

  // ---- caption (HTML so it wraps cleanly) ----
  const cap = document.getElementById('caption');
  if (!sc.words.length) { cap.innerHTML = ''; return; }
  let active = 0;
  sc.wStart.forEach((wb, k) => { if (b >= wb) active = k; });
  const isQ = sc.type === 'question';
  cap.style.top = isQ ? '660px' : '262px';
  cap.style.fontSize = isQ ? '124px' : '92px';
  const inP = eo(prog(t, 0, 0.22));
  const outP = prog(t, sc.d - 0.1, 0.1);
  cap.style.opacity = (inP * (1 - outP) * (1 - eio(fo))).toFixed(3);
  cap.style.transform = `translateY(${f1((1 - inP) * 34)}px)`;
  cap.innerHTML = sc.words.map((w, k) => {
    const on = k === active;
    const pop = on ? 1 + 0.07 * Math.exp(-(b - sc.wStart[k]) * 6) : 1;
    return `<span class="${on ? 'on' : ''}" style="transform:scale(${pop.toFixed(3)})">${w.replace(/&/g, '&amp;')}</span>`;
  }).join('');
};
