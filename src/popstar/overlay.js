// Screen-space overlay: CaptionTop (one sentence, accent word), HeightCounter (AnimatedCounter), BeatDots.
(function () {
  const { f, clamp, easeOutCubic, impulse } = E;
  const WHITE = '#f7f8fc', DARK = '#0d1024';
  let ACCENT = '#ffc531';

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function captionLine(line, y, size) {
    // "*WORD*" marks the accent word
    const parts = line.split(/(\*[^*]+\*)/).filter(Boolean);
    let tspans = '';
    for (const p of parts) {
      if (p.startsWith('*')) tspans += `<tspan fill="${ACCENT}">${esc(p.slice(1, -1))}</tspan>`;
      else tspans += `<tspan>${esc(p)}</tspan>`;
    }
    return `<text x="540" y="${y}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${size}" fill="${WHITE}" letter-spacing="-1.5" paint-order="stroke" stroke="${DARK}" stroke-width="10" stroke-linejoin="round">${tspans}</text>`;
  }

  function caption(S, t) {
    const c = S.captions.find((c) => t >= c.start && t < c.end) || S.captions[S.captions.length - 1];
    const inP = easeOutCubic((t - c.start) / 0.42);
    const outP = clamp((c.end - t) / 0.22, 0, 1);
    const last = c === S.captions[S.captions.length - 1];
    const op = Math.min(inP, last ? 1 : outP);
    const dy = (1 - inP) * 34;
    const lines = c.text.split('|');
    const size = 84;
    let s = `<g opacity="${f(op * 100) / 100}" transform="translate(0,${f(dy)})">`;
    lines.forEach((ln, i) => { s += captionLine(ln, 196 + i * 100, size); });
    return s + '</g>';
  }

  function counter(S, st) {
    const meters = st.height / S.scale.unitsPerMeter;
    const val = meters >= 10 ? Math.round(meters).toString() : meters.toFixed(1);
    const pop = 1 + 0.12 * impulse(st.beatTau, 9);
    const op = clamp((st.t - 0.4) / 0.5, 0, 1);
    let s = `<g opacity="${f(op * 100) / 100}">`;
    s += `<g transform="translate(540,452)">`;
    s += `<rect x="-205" y="-46" width="410" height="92" rx="46" fill="${DARK}" opacity="0.72"/>`;
    s += `<text x="-150" y="11" font-family="Inter" font-weight="600" font-size="28" letter-spacing="4" fill="${WHITE}" opacity="0.85">HEIGHT</text>`;
    s += `<g transform="translate(118,0) scale(${pop.toFixed(3)})"><text x="0" y="20" text-anchor="end" font-family="Inter" font-weight="800" font-size="58" fill="${WHITE}" font-variant-numeric="tabular-nums">${val}</text>`;
    s += `<text x="10" y="20" font-family="Inter" font-weight="800" font-size="40" fill="${ACCENT}">m</text></g>`;
    s += `</g>`;
    // beat dots
    const n = S.beats.count, done = st.beatsDone;
    const gap = n > 20 ? 19 : 22, x0 = 540 - ((n - 1) * gap) / 2;
    for (let i = 0; i < n; i++) {
      const on = i < done;
      const r = (on ? 5.5 + 3 * impulse(st.t - st.beats[i], 8) : 4.2) * (n > 20 ? 0.9 : 1);
      s += `<circle cx="${f(x0 + i * gap)}" cy="528" r="${f(r)}" fill="${on ? ACCENT : WHITE}" opacity="${on ? 1 : 0.4}"/>`;
    }
    return s + '</g>';
  }

  function topShade() {
    return `<rect x="0" y="0" width="1080" height="640" fill="url(#gTopShade)"/>`;
  }

  window.Overlay = { setAccent: (c) => { ACCENT = c; }, caption, counter, topShade };
})();
