// Scene drawers: one per `type` in script.json. Each gets
// c = { t: local sec, d: scene duration, p: t/d, B: beat length, b: beat (float), bi: beat index, bp: beat phase, pulse }
// and returns SVG for the stage (camera is applied outside).

const SCENES = {
  // 1 — red radar scan / signal motif
  scan(c) {
    let s = '';
    for (let r = 110; r <= 390; r += 70) s += circ(CX, CY, r, { stroke: COL.white, sw: 2, op: 0.13 + (r === 390 ? 0.15 : 0) });
    s += line(CX - 420, CY, CX + 420, CY, { op: 0.12 }) + line(CX, CY - 420, CX, CY + 420, { op: 0.12 });
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, L = i % 6 === 0 ? 26 : 12;
      s += line(CX + Math.cos(a) * 400, CY + Math.sin(a) * 400, CX + Math.cos(a) * (400 + L), CY + Math.sin(a) * (400 + L), { sw: 2, op: 0.35 });
    }
    const ang = c.t * 1.6 - Math.PI / 2;
    const a2 = ang - 0.75;
    s += `<path d="M${CX},${CY} L${f1(CX + Math.cos(a2) * 390)},${f1(CY + Math.sin(a2) * 390)} A390,390 0 0,1 ${f1(CX + Math.cos(ang) * 390)},${f1(CY + Math.sin(ang) * 390)} Z" fill="url(#sweep)" opacity="0.9"/>`;
    s += line(CX, CY, CX + Math.cos(ang) * 390, CY + Math.sin(ang) * 390, { stroke: COL.red, sw: 4 });
    // blip appears on beat 2, pulses every beat
    const bx = CX + 150, by = CY - 170;
    const on = eo(prog(c.b, 1, 0.5));
    for (let k = 0; k < 2; k++) {
      const ph = (c.bp + k * 0.5) % 1;
      s += circ(bx, by, 14 + ph * 90, { stroke: COL.red, sw: 3, op: on * 0.8 * (1 - ph) });
    }
    s += circ(bx, by, 40, { fill: 'url(#glowR)', op: on }) + circ(bx, by, 12, { fill: COL.red, op: on });
    s += CalloutLabel(bx - 8, by - 12, bx - 150, by - 150, 'UNKNOWN SIGNAL', prog(c.b, 2, 2));
    s += AnimatedCounter(1010, CY - 440, 0, 100, prog(c.t, 0, c.d * 0.9), { size: 36, anchor: 'end', suffix: '%  LOCKED', ls: 4, op: 0.8 });
    s += circ(CX, CY, 16, { fill: COL.white, op: 0.9 });
    return s;
  },

  // 2 — oscilloscope signal dropping (the descent)
  signal(c) {
    let s = '';
    const x0 = 100, x1 = 980, y = CY - 70;
    for (let i = 0; i <= 8; i++) s += line(x0, y - 220 + i * 55, x1, y - 220 + i * 55, { op: 0.07 });
    for (let i = 0; i <= 16; i++) s += line(x0 + i * 55, y - 220, x0 + i * 55, y + 220, { op: 0.07 });
    s += rect(x0, y - 220, x1 - x0, 440, { stroke: COL.white, sw: 2, op: 0.3 });
    const amp = lerp(170, 26, eio(c.p));
    let d = '';
    for (let x = x0; x <= x1; x += 6) {
      const u = (x - x0) / (x1 - x0);
      const v = Math.sin(u * 18 + c.t * 5) * 0.6 + Math.sin(u * 47 - c.t * 9) * 0.3 + Math.sin(u * 7 + c.t * 2) * 0.4;
      const beatHit = Math.exp(-Math.pow((u - c.bp) * 14, 2)) * 0.9;
      d += (x === x0 ? 'M' : 'L') + f1(x) + ',' + f1(y + v * amp * (0.7 + beatHit));
    }
    s += path(d, { stroke: COL.red, sw: 9, op: 0.25 }) + path(d, { stroke: COL.red, sw: 4 });
    // frequency bars, sinking
    const r = rng(3);
    for (let i = 0; i < 22; i++) {
      const h = (40 + r() * 150) * lerp(1, 0.25, eio(c.p)) * (0.75 + 0.25 * Math.sin(c.t * 6 + i));
      s += rect(x0 + i * 40 + 4, CY + 360 - h, 26, h, { fill: i % 5 === 0 ? COL.red : COL.white, op: i % 5 === 0 ? 0.9 : 0.35 });
    }
    // depth gauge with descending marker
    const gy0 = CY - 300, gy1 = CY + 360, gx = 1010;
    s += line(gx, gy0, gx, gy1, { op: 0.35 });
    for (let i = 0; i <= 10; i++) s += line(gx - 12, lerp(gy0, gy1, i / 10), gx, lerp(gy0, gy1, i / 10), { op: 0.35 });
    const my = lerp(gy0, gy1, eio(c.p));
    s += path(`M${gx - 16},${my} l-22,-14 l0,28 Z`, { fill: COL.red });
    s += txt(x0, y - 240, 'FREQ', { size: 24, anchor: 'start', ls: 4, op: 0.5 }) +
      AnimatedCounter(x1, y - 240, 0, -12, c.p, { size: 30, anchor: 'end', suffix: ' dB', ls: 2, op: 0.8, decimals: 1 });
    return s;
  },

  // 3 — title card
  title(c) {
    let s = '';
    const reveal = eo5(prog(c.b, 0, 2));
    s += `<clipPath id="tclip"><rect x="0" y="0" width="${f1(W * reveal)}" height="${H}"/></clipPath>`;
    s += Brackets(90, CY - 300, 900, 560, { color: COL.white, op: 0.55, len: 60 });
    s += g(
      txt(CX, CY - 120, 'DANCE WITH', { size: 112, weight: 900, ls: -2 }) +
      txt(CX, CY + 40, 'THE DEVIL', { size: 168, weight: 900, ls: -4, fill: COL.red }), 'clip-path="url(#tclip)"');
    const lp = eo(prog(c.b, 1.5, 1.5));
    s += line(CX - 380 * lp, CY + 92, CX + 380 * lp, CY + 92, { stroke: COL.red, sw: 6 });
    s += txt(CX, CY + 170, 'IMMORTAL TECHNIQUE', { size: 40, weight: 700, ls: 14 * lp + 4, op: lp * 0.85 });
    // stamp on beat 5
    const sp = prog(c.b, 4, 1);
    if (sp > 0) {
      const sc = lerp(2.2, 1, spring(sp * 1.2));
      s += `<g transform="translate(${CX + 260},${CY - 250}) rotate(-12) scale(${sc.toFixed(3)})" opacity="${clamp(sp * 4)}">` +
        rect(-150, -38, 300, 76, { stroke: COL.red, sw: 5, rx: 6 }) + txt(0, 14, 'CASE 089', { size: 40, weight: 900, fill: COL.red, ls: 4 }) + '</g>';
    }
    return s;
  },

  // 4 — the block: skyline, lamps, street perspective
  block(c) {
    let s = Moon(860, CY - 280, 54, 0.9);
    const px = -c.p * 60;
    s += g(Skyline(CY + 240, 11, { lit: 0.25, hMin: 220, hVar: 260 }), `transform="translate(${f1(px * 0.5)},0)" opacity="0.55"`);
    s += g(Skyline(CY + 300, 23, { lit: 0.35, hMin: 120, hVar: 220 }), `transform="translate(${f1(px)},0)"`);
    s += rect(-100, CY + 300, 1300, 140, { fill: '#0b0b0e' });
    for (let i = -8; i <= 8; i++) s += line(CX + i * 30, CY + 300, CX + i * 160, CY + 440, { op: 0.08 });
    const fl = 0.75 + 0.25 * Math.sin(c.t * 23) * Math.sin(c.t * 7);
    s += StreetLamp(200 + px, CY + 330, 400, fl) + StreetLamp(880 + px, CY + 330, 360, 0.9);
    s += Person(560 + px * 0.8, CY + 340, { s: 0.75, hood: true, breathe: 0.01 * Math.sin(c.t * 2.4) });
    s += CalloutLabel(560 + px * 0.8, CY + 110, 700, CY - 70, 'THE BLOCK', prog(c.b, 1, 2));
    return s;
  },

  // 5 — the kid: hero silhouette in focus under a lamp
  kid(c) {
    let s = g(Skyline(CY + 330, 5, { lit: 0.2 }), 'opacity="0.22" filter="url(#blur6)"');
    const fl = 0.85 + 0.15 * Math.sin(c.t * 17);
    s += StreetLamp(330, CY + 360, 560, fl);
    s += `<ellipse cx="${CX}" cy="${CY + 360}" rx="220" ry="34" fill="url(#glowW)" opacity="0.5"/>`;
    s += Person(CX, CY + 360, { s: 1.45, hood: false, breathe: 0.012 * Math.sin(c.t * 2.2), rim: COL.white, rimOp: 0.9 });
    const fr = eo(prog(c.b, 0.5, 1.5));
    s += circ(CX, CY - 20, 300, { stroke: COL.red, sw: 3, op: fr, extra: `stroke-dasharray="${f1(1885 * fr)} 2000" transform="rotate(-90 ${CX} ${CY - 20})"` });
    s += Brackets(CX - 170, CY - 420, 340, 800, { color: COL.white, op: 0.5 * fr, len: 40, sw: 3 });
    s += CalloutLabel(CX + 40, CY - 330, CX + 230, CY - 400, 'SUBJECT 01', prog(c.b, 1.5, 1.5));
    return s;
  },

  // 6 — money: counter, rising bars, stacking bills
  money(c) {
    let s = '';
    s += AnimatedCounter(CX + 20, CY - 250, 0, 48200, prog(c.t, 0, c.d * 0.85), { size: 150, prefix: '', ls: -4 });
    s += txt(CX - 330, CY - 250, '$', { size: 150, weight: 900, fill: COL.red, anchor: 'end' });
    const base = CY + 330;
    s += line(120, base, 960, base, { op: 0.4 });
    const tops = [];
    for (let i = 0; i < 8; i++) {
      const hFull = (60 + i * i * 7 + i * 20) * 0.8, h = hFull * eo(prog(c.b, i * 0.4, 1.2));
      const x = 140 + i * 72;
      tops.push([x + 24, base - hFull - 30]);
      s += rect(x, base - h, 48, h, { fill: i === 7 ? COL.red : COL.white, op: i === 7 ? 0.95 : 0.25 + i * 0.05 });
    }
    s += path('M' + tops.map(([x, y]) => `${x},${y}`).join(' L'), { stroke: COL.red, sw: 5, extra: drawOn(prog(c.b, 0, 3.6), 900) });
    // bills stacking on each beat
    for (let k = 0; k < 4; k++) {
      const pp = prog(c.b, k, 0.6);
      if (pp <= 0) continue;
      const y = base - 30 - k * 30 - (1 - eo(pp)) * 140;
      s += `<g transform="translate(${CX + 300},${f1(y)}) rotate(${(k % 2 ? 4 : -3)})" opacity="${clamp(pp * 3)}">` +
        rect(-100, -20, 200, 46, { fill: COL.ink, stroke: COL.white, sw: 2.5, rx: 4 }) + circ(0, 3, 13, { stroke: COL.red, sw: 3 }) + '</g>';
    }
    return s;
  },

  // 7 — crew: hooded silhouettes + network links
  crew(c) {
    let s = '';
    const pos = [[220, CY + 260, 0.95], [860, CY + 260, 0.95], [360, CY + 320, 1.1], [720, CY + 320, 1.1]];
    const lp = eo(prog(c.b, 1, 2));
    const hub = [CX, CY - 90];
    for (const [x, y] of pos) s += line(hub[0], hub[1], x, y - 300, { stroke: COL.red, sw: 2.5, op: 0.8 * lp, extra: 'stroke-dasharray="10 10"' });
    pos.forEach(([x, y, sc], i) => {
      const pp = eo(prog(c.b, i * 0.25, 0.8));
      s += Person(x, y + (1 - pp) * 40, { s: sc, hood: true, op: pp * 0.9, rimOp: 0.55, breathe: 0.01 * Math.sin(c.t * 2 + i) });
      s += txt(x, y - 330 * sc - 10, 'A' + (i + 1), { size: 26, weight: 800, ls: 3, op: 0.6 * lp, fill: COL.white });
    });
    s += Person(CX, CY + 400, { s: 1.35, breathe: 0.012 * Math.sin(c.t * 2.2), rim: COL.red, rimOp: 1 });
    s += circ(hub[0], hub[1], 10, { fill: COL.red, op: lp });
    return s;
  },

  // 8 — night: time-lapse clock, moon, windows switching off
  night(c) {
    let s = Moon(860, CY - 300, 46, 0.8);
    s += g(Skyline(CY + 380, 41, { lit: 0.5, hMin: 120, hVar: 220, offAfter: eio(c.p) * 0.9 }), 'opacity="0.8"');
    const R = 220, cy = CY - 70;
    s += circ(CX, cy, R + 30, { fill: 'url(#glowW)', op: 0.15 });
    s += circ(CX, cy, R, { fill: COL.bg, stroke: COL.white, sw: 4, op: 0.95 });
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, L = i % 5 === 0 ? 26 : 10;
      s += line(CX + Math.sin(a) * (R - 14), cy - Math.cos(a) * (R - 14), CX + Math.sin(a) * (R - 14 - L), cy - Math.cos(a) * (R - 14 - L), { sw: i % 5 === 0 ? 4 : 2, op: 0.7 });
    }
    const hours = lerp(23, 27.2, eio(c.p)); // 23:00 -> 03:12
    const ha = (hours % 12) / 12 * Math.PI * 2, ma = (hours % 1) * Math.PI * 2;
    s += line(CX, cy, CX + Math.sin(ha) * 110, cy - Math.cos(ha) * 110, { sw: 10 });
    s += line(CX, cy, CX + Math.sin(ma) * 170, cy - Math.cos(ma) * 170, { sw: 6, stroke: COL.red });
    s += circ(CX, cy, 12, { fill: COL.white });
    const hh = Math.floor(hours) % 24, mm = Math.floor((hours % 1) * 60);
    s += txt(CX, cy + R + 80, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} AM`.replace(/^(2\d:\d\d) AM/, '$1 PM'), { size: 56, weight: 900, ls: 4 });
    return s;
  },

  // 9 — ECG: heartbeat on the beat, flattening; heart cracks
  ecg(c) {
    let s = '';
    const x0 = 90, x1 = 990, y = CY + 150;
    s += rect(x0, y - 170, x1 - x0, 340, { stroke: COL.white, sw: 2, op: 0.25, rx: 10 });
    const amp = lerp(1, 0.18, eio(c.p));
    let d = '';
    for (let x = x0 + 10; x <= x1 - 10; x += 4) {
      const u = (x - x0) / (x1 - x0);
      const phase = (u * 2 - c.b) % 1; // one spike per beat
      const q = ((phase % 1) + 1) % 1;
      let v = 0;
      if (q > 0.40 && q < 0.44) v = -0.15;
      else if (q > 0.46 && q < 0.5) v = 1.0 * (1 - Math.abs(q - 0.48) / 0.02);
      else if (q > 0.5 && q < 0.54) v = -0.35 * (1 - Math.abs(q - 0.52) / 0.02);
      else if (q > 0.6 && q < 0.7) v = 0.18 * Math.sin((q - 0.6) / 0.1 * Math.PI);
      d += (d ? 'L' : 'M') + x + ',' + f1(y - v * 140 * amp);
    }
    s += path(d, { stroke: COL.red, sw: 10, op: 0.25 }) + path(d, { stroke: COL.red, sw: 4 });
    // heart with crack
    const hs = 1 + 0.06 * c.pulse * amp;
    const hy = CY - 230;
    s += `<g transform="translate(${CX},${hy}) scale(${hs.toFixed(3)})">` +
      path('M0,60 C-40,30 -110,-10 -110,-60 C-110,-100 -60,-120 0,-80 C60,-120 110,-100 110,-60 C110,-10 40,30 0,60 Z', { stroke: COL.white, sw: 6, fill: 'rgba(242,239,234,0.06)' }) +
      path('M0,-80 L-14,-44 L12,-18 L-10,14 L6,40', { stroke: COL.red, sw: 6, extra: drawOn(prog(c.b, 1.5, 2), 150) }) + '</g>';
    s += AnimatedCounter(x1 - 10, y - 190, 88, 52, c.p, { size: 44, anchor: 'end', suffix: ' BPM', ls: 3, op: 0.85 });
    s += txt(x0 + 10, y - 190, 'PULSE', { size: 30, anchor: 'start', ls: 5, op: 0.5 });
    return s;
  },

  // 10 — rank: stairs, figure climbs one step per beat
  rank(c) {
    let s = '';
    const labels = ['LOOKOUT', 'RUNNER', 'DEALER', 'SOLDIER', '???'];
    const sx = 130, sy = CY + 380, sw = 168, sh = 120;
    for (let i = 0; i < 5; i++) {
      const x = sx + i * sw, y = sy - (i + 1) * sh;
      s += rect(x, y, sw, (i + 1) * sh, { fill: COL.ink, stroke: i === 4 ? COL.red : COL.white, sw: 2.5, op: 1, extra: `stroke-opacity="${i === 4 ? 1 : 0.35}"` });
      s += txt(x + sw / 2, y + 50, labels[i], { size: 24, weight: 800, ls: 2, op: i === 4 ? 1 : 0.6, fill: i === 4 ? COL.red : COL.white });
    }
    const step = Math.min(3, c.b);
    const si = Math.floor(step), sf = eo(step - si);
    const pos = si + (step - si >= 1 ? 0 : sf);
    const px = sx + sw / 2 + pos * sw;
    const py = sy - (Math.min(pos, 4) + 1) * sh - Math.sin(sf * Math.PI) * 40 * (si < 3 ? 1 : 0);
    s += Person(px, py + 0, { s: 0.62, breathe: 0, rim: COL.white });
    s += path(`M${sx + 40},${sy - 40} L${sx + 4 * sw + 120},${sy - 5 * sh - 120}`, { stroke: COL.red, sw: 4, op: 0.7, extra: drawOn(prog(c.b, 0, 3), 1100) });
    s += path(`M${sx + 4 * sw + 120},${sy - 5 * sh - 120} l-40,6 m40,-6 l-10,38`, { stroke: COL.red, sw: 4, op: prog(c.b, 2.6, 0.4) });
    return s;
  },

  // 11 — case file folder with stamp
  casefile(c) {
    let s = '';
    const fx = 160, fy = CY - 330, fw = 760, fh = 640;
    const slide = eo(prog(c.b, 0, 1));
    s += `<g transform="translate(0,${f1((1 - slide) * 120)})" opacity="${slide}">`;
    s += path(`M${fx},${fy + 40} L${fx},${fy} L${fx + 260},${fy} L${fx + 300},${fy + 40} L${fx + fw},${fy + 40} L${fx + fw},${fy + fh} L${fx},${fy + fh} Z`, { fill: COL.ink, stroke: COL.white, sw: 3, op: 1, extra: 'stroke-opacity="0.6"' });
    s += txt(fx + 30, fy + 30, 'CASE 089-B', { size: 24, anchor: 'start', ls: 4, op: 0.6 });
    // photo
    s += rect(fx + 50, fy + 90, 260, 320, { fill: '#0c0c10', stroke: COL.white, sw: 3, op: 1, extra: 'stroke-opacity="0.7"' });
    s += `<clipPath id="ph"><rect x="${fx + 50}" y="${fy + 90}" width="260" height="320"/></clipPath>`;
    s += g(Bust(fx + 180, fy + 350, { s: 0.9, hood: true, rimOp: 0.7 }), 'clip-path="url(#ph)"');
    s += txt(fx + 180, fy + 450, 'SUBJECT 01', { size: 26, weight: 800, ls: 3, op: 0.8 });
    for (let i = 0; i < 7; i++) {
      const w = [300, 260, 330, 200, 310, 240, 280][i];
      s += rect(fx + 360, fy + 110 + i * 46, w * eo(prog(c.b, 0.6 + i * 0.12, 0.6)), 14, { fill: COL.white, op: 0.22, rx: 3 });
    }
    s += rect(fx + 360, fy + 110 + 7 * 46, 220 * eo(prog(c.b, 1.6, 0.6)), 14, { fill: COL.red, op: 0.9, rx: 3 });
    s += '</g>';
    const sp = prog(c.b, 2, 1);
    if (sp > 0) {
      const sc = lerp(2.4, 1, spring(sp * 1.3));
      s += `<g transform="translate(${CX + 60},${CY + 200}) rotate(-10) scale(${sc.toFixed(3)})" opacity="${clamp(sp * 5)}">` +
        rect(-250, -52, 500, 104, { stroke: COL.red, sw: 7, rx: 8 }) + txt(0, 20, 'NO WAY BACK', { size: 60, weight: 900, fill: COL.red, ls: 4 }) + '</g>';
    }
    return s;
  },

  // 12 — alley: one-point perspective, dead CCTV, crossed eye
  alley(c) {
    let s = '';
    const vx = CX, vy = CY - 40;
    s += path(`M60,${CY - 400} L${vx - 90},${vy - 140} L${vx - 90},${vy + 160} L60,${CY + 420} Z`, { fill: '#0d0d11', stroke: COL.white, sw: 2, op: 1, extra: 'stroke-opacity="0.3"' });
    s += path(`M1020,${CY - 400} L${vx + 90},${vy - 140} L${vx + 90},${vy + 160} L1020,${CY + 420} Z`, { fill: '#0d0d11', stroke: COL.white, sw: 2, op: 1, extra: 'stroke-opacity="0.3"' });
    for (let i = 1; i < 7; i++) {
      const k = i / 7;
      s += line(lerp(60, vx - 90, k), lerp(CY - 400, vy - 140, k), lerp(60, vx - 90, k), lerp(CY + 420, vy + 160, k), { op: 0.12 });
      s += line(lerp(1020, vx + 90, k), lerp(CY - 400, vy - 140, k), lerp(1020, vx + 90, k), lerp(CY + 420, vy + 160, k), { op: 0.12 });
    }
    s += rect(vx - 90, vy - 140, 180, 300, { fill: 'url(#glowW)', op: 0.35 });
    // fog drifting
    s += `<ellipse cx="${f1(CX + Math.sin(c.t) * 60)}" cy="${CY + 250}" rx="420" ry="70" fill="url(#glowW)" opacity="0.18"/>`;
    // distant tiny figure
    s += Person(vx + 20, vy + 150, { s: 0.32, female: true, rimOp: 0.6 });
    // CCTV
    const cx = 230, cy = CY - 330;
    s += `<g transform="translate(${cx},${cy}) rotate(${f1(12 + Math.sin(c.t * 1.5) * 6)})">` + rect(-10, -16, 120, 50, { fill: COL.ink, stroke: COL.white, sw: 3, rx: 6 }) + rect(110, -6, 24, 30, { fill: COL.white, op: 0.6 }) + '</g>' + line(cx - 60, cy - 40, cx, cy, { sw: 4, op: 0.6 });
    const off = c.bi % 2 === 0;
    s += circ(cx - 30, cy + 110, 9, { fill: COL.red, op: off ? 1 : 0.2 });
    s += txt(cx - 8, cy + 120, 'OFFLINE', { size: 26, weight: 800, anchor: 'start', fill: COL.red, ls: 3, op: eo(prog(c.b, 0.5, 0.6)) });
    // crossed eye
    const ep = eo(prog(c.b, 1.5, 1));
    s += `<g transform="translate(820,${CY - 300})" opacity="${ep}">` +
      path('M-70,0 Q0,-56 70,0 Q0,56 -70,0 Z', { stroke: COL.white, sw: 5 }) + circ(0, 0, 18, { fill: COL.white }) +
      line(-70, 50, 70, -50, { stroke: COL.red, sw: 8, extra: drawOn(prog(c.b, 2, 0.6), 180) }) + '</g>';
    return s;
  },

  // 13 — map tracking: route, pin, lens with lone walker
  mappin(c) {
    let s = '';
    const r = rng(9);
    s += `<g opacity="0.9">`;
    for (let y = CY - 380; y < CY + 400; y += 110)
      for (let x = 70; x < 1010; x += 130) {
        if (r() < 0.12) continue;
        s += rect(x + 10, y + 10, 110 - r() * 20, 90 - r() * 20, { fill: '#0f0f13', stroke: COL.white, sw: 1.5, op: 1, extra: 'stroke-opacity="0.14"' });
      }
    s += '</g>';
    const route = `M130,${CY + 340} L130,${CY + 120} L390,${CY + 120} L390,${CY - 100} L650,${CY - 100} L650,${CY - 210} L780,${CY - 210}`;
    s += path(route, { stroke: COL.white, sw: 3, op: 0.35, extra: 'stroke-dasharray="12 12"' });
    s += path(route, { stroke: COL.red, sw: 6, extra: drawOn(prog(c.b, 0, 2.2), 1200) });
    s += MapPin(780, CY - 210, prog(c.b, 2, 1.2));
    s += Reticle(780, CY - 276, 54, c.t, { op: eo(prog(c.b, 2.4, 0.6)) });
    // lens inset
    const lp = eo(prog(c.b, 1, 1));
    const lx = 330, ly = CY + 260, lr = 150;
    s += `<clipPath id="lens"><circle cx="${lx}" cy="${ly}" r="${lr}"/></clipPath>`;
    s += circ(lx, ly, lr, { fill: COL.bg, op: lp });
    s += g(StreetLamp(lx - 70, ly + 140, 240, 0.9) + Person(lx + 30 + c.t * 8, ly + 130, { s: 0.85, female: true, rimOp: 0.9, breathe: 0 }), `clip-path="url(#lens)" opacity="${lp}"`);
    s += circ(lx, ly, lr, { stroke: COL.white, sw: 4, op: lp });
    s += line(lx + lr * 0.7, ly - lr * 0.7, 700, CY - 150, { stroke: COL.white, sw: 2, op: 0.5 * lp, extra: 'stroke-dasharray="6 8"' });
    return s;
  },

  // 14 — masks: line-up of hooded busts, faceless, scan bar
  masks(c) {
    let s = '';
    const xs = [230, CX, 850];
    xs.forEach((x, i) => {
      const pp = eo(prog(c.b, i * 0.35, 0.8));
      s += Bust(x, CY + 210 + (1 - pp) * 60, { s: i === 1 ? 1.25 : 1.05, hood: true, op: pp, rimOp: 0.7 });
      s += txt(x, CY + 400, 'UNKNOWN', { size: 28, weight: 800, ls: 4, fill: COL.red, op: eo(prog(c.b, 1.2 + i * 0.3, 0.5)) });
      s += txt(x, CY + 105 - (i === 1 ? 40 : 0), '?', { size: 90, weight: 900, fill: COL.red, op: 0.85 * eo(prog(c.b, 1.4 + i * 0.3, 0.4)) });
    });
    const sx = lerp(60, 1020, (c.t / (c.B * 2)) % 1);
    s += rect(sx - 6, CY - 260, 12, 700, { fill: COL.red, op: 0.7 }) + rect(sx - 60, CY - 260, 60, 700, { fill: 'url(#scanGrad)', op: 0.5 });
    s += line(60, CY + 440, 1020, CY + 440, { op: 0.3 });
    for (let i = 0; i < 6; i++) s += line(60, CY - 240 + i * 120, 90, CY - 240 + i * 120, { op: 0.4 }) + txt(100, CY - 232 + i * 120, `${7 - i}'`, { size: 22, anchor: 'start', op: 0.4 });
    return s;
  },

  // 15 — evidence markers + siren light, crime tape
  evidence(c) {
    let s = '';
    const sideL = c.bi % 2 === 0;
    s += circ(80, CY - 380, 380, { fill: 'url(#glowR)', op: (sideL ? 0.7 : 0.15) * (0.5 + 0.5 * c.pulse) });
    s += circ(1000, CY - 380, 380, { fill: 'url(#glowW)', op: (!sideL ? 0.45 : 0.1) * (0.5 + 0.5 * c.pulse) });
    // ground perspective grid
    for (let i = 0; i < 9; i++) { const y = CY + 20 + i * i * 6; s += line(40, y, 1040, y, { op: 0.08 + i * 0.01 }); }
    for (let i = -6; i <= 6; i++) s += line(CX + i * 40, CY + 20, CX + i * 190, CY + 520, { op: 0.07 });
    const marks = [[300, CY + 260], [620, CY + 180], [800, CY + 360], [470, CY + 410]];
    marks.forEach(([x, y], i) => {
      const pp = prog(c.b, i, 0.5);
      if (pp <= 0) return;
      const sc = spring(pp * 1.2);
      s += `<g transform="translate(${x},${y}) scale(${sc.toFixed(3)})">` +
        `<ellipse cx="0" cy="8" rx="44" ry="10" fill="#000" opacity="0.6"/>` +
        path('M-34,0 L-22,-78 L22,-78 L34,0 Z', { fill: COL.white, stroke: COL.white, sw: 2 }) +
        txt(0, -24, String(i + 1), { size: 44, weight: 900, fill: COL.bg }) + '</g>';
    });
    // tape
    const tp = eo(prog(c.b, 0.3, 1));
    s += `<g transform="translate(${CX},${CY - 120}) rotate(-8)">` +
      rect(-620 * tp, -34, 1240 * tp, 68, { fill: COL.red, op: 0.95 }) +
      `<clipPath id="tape"><rect x="${-620 * tp}" y="-34" width="${1240 * tp}" height="68"/></clipPath>` +
      g(Array.from({ length: 4 }, (_, k) => txt(-450 + k * 300, 12, 'CRIME SCENE', { size: 32, weight: 900, fill: COL.bg, ls: 3 })).join(''), 'clip-path="url(#tape)"') + '</g>';
    return s;
  },

  // 16 — walking away: figure shrinks into the distance, footprints
  walkaway(c) {
    let s = '';
    const vy = CY - 60;
    s += path(`M0,${CY + 460} L${CX - 40},${vy} L${CX + 40},${vy} L1080,${CY + 460} Z`, { fill: '#0c0c10' });
    for (let i = 0; i < 10; i++) { const k = Math.pow(i / 10, 2); s += line(lerp(CX - 40, 0, k), lerp(vy, CY + 460, k), lerp(CX + 40, 1080, k), lerp(vy, CY + 460, k), { op: 0.08 }); }
    s += StreetLamp(820, CY + 60, 300, 0.8);
    const k = eio(c.p);
    const y = lerp(CY + 400, vy + 120, k), sc = lerp(1.05, 0.35, k);
    // footprints along the path
    for (let i = 0; i < 9; i++) {
      const kk = i / 9;
      if (kk > k) break;
      const fy = lerp(CY + 430, vy + 130, kk), fs = lerp(1, 0.35, kk);
      s += `<ellipse cx="${f1(CX + (i % 2 ? 14 : -14) * fs)}" cy="${f1(fy)}" rx="${f1(8 * fs)}" ry="${f1(16 * fs)}" fill="${COL.red}" opacity="${f1(0.6 - kk * 0.3)}"/>`;
    }
    s += `<ellipse cx="${CX + 60 * sc}" cy="${f1(y)}" rx="${f1(130 * sc)}" ry="${f1(12 * sc)}" fill="#000" opacity="0.7"/>`;
    s += Person(CX, y, { s: sc, hood: true, breathe: 0, lean: Math.sin(c.b * Math.PI) * 2, rimOp: 0.8 });
    s += CalloutLabel(CX + 10, y - 300 * sc, CX + 210, y - 300 * sc - 120, '03:47 AM', prog(c.b, 1, 1.6));
    return s;
  },

  // 17 — face scan with landmark mesh
  facescan(c) {
    let s = SpeedLines(c.t, 0.3 + 0.5 * c.p, { seed: 17, r0: 420, n: 40 });
    const fx = CX, fy = CY - 20;
    const face = `M${fx - 150},${fy - 90} Q${fx - 160},${fy - 300} ${fx},${fy - 310} Q${fx + 160},${fy - 300} ${fx + 150},${fy - 90} Q${fx + 148},${fy + 120} ${fx + 70},${fy + 210} Q${fx},${fy + 260} ${fx - 70},${fy + 210} Q${fx - 148},${fy + 120} ${fx - 150},${fy - 90} Z`;
    s += path(face, { fill: COL.ink, stroke: COL.white, sw: 4, op: 1 });
    s += path(`M${fx - 150},${fy - 100} Q${fx - 190},${fy - 240} ${fx - 60},${fy - 330} Q${fx + 90},${fy - 360} ${fx + 170},${fy - 220} L${fx + 175},${fy - 20} L${fx + 150},${fy - 120} Q${fx + 60},${fy - 230} ${fx - 120},${fy - 200} Z`, { fill: COL.ink, stroke: COL.white, sw: 3, op: 0.9 });
    const eye = (x) => path(`M${x - 46},${fy - 20} Q${x},${fy - 54} ${x + 46},${fy - 20} Q${x},${fy + 6} ${x - 46},${fy - 20} Z`, { stroke: COL.white, sw: 3.5 }) + circ(x, fy - 22, 12, { fill: COL.white });
    s += eye(fx - 64) + eye(fx + 64);
    s += path(`M${fx},${fy - 10} L${fx - 18},${fy + 80} Q${fx},${fy + 92} ${fx + 18},${fy + 80}`, { stroke: COL.white, sw: 3, op: 0.8 });
    s += path(`M${fx - 52},${fy + 140} Q${fx},${fy + 162} ${fx + 52},${fy + 140}`, { stroke: COL.white, sw: 4, op: 0.85 });
    // landmark mesh
    const pts = [[-130, -90], [-64, -22], [64, -22], [130, -90], [0, -10], [0, 86], [-52, 140], [52, 140], [-90, 120], [90, 120], [0, 230], [-110, -170], [110, -170], [0, -200]];
    const mp = prog(c.b, 0.3, 2.4);
    const lines = [[0, 1], [1, 4], [4, 2], [2, 3], [1, 5], [2, 5], [5, 6], [5, 7], [6, 8], [7, 9], [6, 10], [7, 10], [0, 8], [3, 9], [0, 11], [11, 13], [13, 12], [12, 3], [11, 1], [12, 2]];
    lines.forEach(([a, b], i) => {
      const lp = clamp(mp * lines.length - i);
      if (lp <= 0) return;
      const [x1, y1] = pts[a], [x2, y2] = pts[b];
      s += line(fx + x1, fy + y1, fx + lerp(x1, x2, lp), fy + lerp(y1, y2, lp), { stroke: COL.red, sw: 2.5, op: 0.85 });
    });
    pts.forEach(([x, y], i) => { if (mp * 14 > i) s += circ(fx + x, fy + y, 6, { fill: COL.red }); });
    const sy = lerp(fy - 330, fy + 270, (c.t / (c.B * 2)) % 1);
    s += rect(fx - 230, sy - 3, 460, 6, { fill: COL.red, op: 0.9 }) + rect(fx - 230, sy - 70, 460, 70, { fill: 'url(#scanGradV)', op: 0.6 });
    s += Brackets(fx - 240, fy - 360, 480, 660, { color: COL.white, sw: 5, len: 54 });
    s += AnimatedCounter(fx, fy + 400, 0, 87, prog(c.t, 0, c.d), { size: 48, prefix: 'MATCHING ', suffix: '%', ls: 4, op: 0.9 });
    return s;
  },

  // 18 — ID MATCH 100%: alarm
  match(c) {
    let s = SpeedLines(c.t, 0.9, { seed: 18, r0: 300, n: 60, speed: 2 });
    const flash = c.pulse;
    s += rect(110, CY - 330, 860, 660, { stroke: COL.red, sw: 6 + 6 * flash, op: 0.5 + 0.5 * flash, rx: 6 });
    s += rect(110, CY - 330, 860, 660, { fill: COL.red, op: 0.06 + 0.1 * flash, rx: 6 });
    const pp = prog(c.t, 0, c.B * 1.5);
    const sc = lerp(1.6, 1, spring(pp));
    s += `<g transform="translate(${CX},${CY - 20}) scale(${sc.toFixed(3)})">` +
      AnimatedCounter(0, 70, 87, 100, pp, { size: 230, suffix: '%', ls: -8, fill: COL.white }) + '</g>';
    s += rect(CX - 220, CY + 110, 440, 84, { fill: COL.red, rx: 6, op: eo(prog(c.b, 0.6, 0.4)) });
    s += txt(CX, CY + 168, 'ID MATCH', { size: 52, weight: 900, fill: COL.white, ls: 8, op: eo(prog(c.b, 0.6, 0.4)) });
    s += WarnIcon(240, CY - 230, 1, 0.5 + 0.5 * flash) + WarnIcon(840, CY - 230, 1, 0.5 + 0.5 * flash);
    s += txt(CX, CY - 230, 'ALERT', { size: 40, weight: 900, ls: 14, fill: COL.red, op: 0.6 + 0.4 * flash });
    return s;
  },

  // 19 — the reveal: portrait of the mother, over-the-shoulder kid, hard contrast
  mother(c) {
    let s = '';
    const fl = clamp(1 - c.t / 0.35);       // hard white flash at the cut
    const zoom = lerp(1, 1.08, eio(c.p));
    s += `<g transform="translate(${CX},${CY - 60}) scale(${zoom.toFixed(4)})">`;
    s += circ(0, 0, 420, { fill: 'url(#glowR)', op: 0.55 + 0.25 * c.pulse });
    s += rect(-230, -330, 460, 560, { fill: COL.white, op: 1, rx: 6 });
    s += rect(-206, -306, 412, 440, { fill: '#0b0b0e' });
    s += `<clipPath id="pf"><rect x="-206" y="-306" width="412" height="440"/></clipPath>`;
    s += g(Bust(0, 90, { s: 1.15, female: true, rim: COL.red, rimOp: 1 }), 'clip-path="url(#pf)"');
    const tp = prog(c.b, 2, 1.6);
    const label = 'MOTHER';
    s += txt(0, 200, label.slice(0, Math.round(label.length * eo(tp))), { size: 52, weight: 900, fill: COL.red, ls: 10 });
    // crack across the photo on beat 5
    const cp = prog(c.b, 4, 0.5);
    s += path('M-206,-120 L-80,-60 L-20,-150 L60,-20 L130,-80 L206,30', { stroke: COL.white, sw: 3, extra: drawOn(cp, 700) });
    s += '</g>';
    // foreground kid, over the shoulder
    s += g(Bust(860, CY + 520, { s: 1.6, rimOp: 0.5 }), `opacity="${eo(prog(c.b, 0.5, 1.5))}"`);
    s += SpeedLines(c.t, 0.25 + 0.35 * c.pulse, { seed: 19, r0: 460, n: 34 });
    if (fl > 0) s += rect(-50, -50, W + 100, H + 100, { fill: COL.white, op: fl });
    return s;
  },

  // 20 — roof: high-rise edge, city far below, altitude counter
  roof(c) {
    let s = '';
    s += g(Skyline(CY + 470, 77, { lit: 0.6, hMin: 60, hVar: 120 }), 'opacity="0.55" transform="translate(0,0)"');
    const ry = CY + 120;
    s += path(`M60,${ry} L1020,${ry} L1020,${ry + 40} L60,${ry + 40} Z`, { fill: COL.ink, stroke: COL.white, sw: 3, op: 1 });
    s += path(`M60,${ry + 40} L240,${CY + 480} M1020,${ry + 40} L840,${CY + 480}`, { stroke: COL.white, sw: 2, op: 0.25 });
    // wind lines
    for (let i = 0; i < 7; i++) {
      const x = ((c.t * 600 + i * 230) % 1300) - 200;
      s += line(x, CY - 320 + i * 60, x + 160, CY - 320 + i * 60, { op: 0.25 });
    }
    s += Person(CX + 120, ry, { s: 1.2, hood: true, lean: Math.sin(c.t * 2.5) * 2.2, rim: COL.red, rimOp: 1 });
    s += AnimatedCounter(150, CY - 300, 0, 112, prog(c.t, 0, c.d * 0.8), { size: 96, anchor: 'start', suffix: ' FT', ls: -2 });
    s += txt(150, CY - 400, 'ALTITUDE', { size: 30, anchor: 'start', ls: 6, op: 0.6 });
    s += path(`M118,${CY - 340} l0,-70 l-16,20 m16,-20 l16,20`, { stroke: COL.red, sw: 5 });
    s += SpeedLines(c.t, 0.4, { dir: 'down', seed: 20, n: 26 });
    return s;
  },

  // 21 — the fall: vertical speedlines, tumbling silhouette dissolving, flatline
  fall(c) {
    let s = SpeedLines(c.t, 1, { dir: 'up', seed: 21, n: 70, speed: 2.2, redRatio: 0.5 });
    const k = c.p;
    const dissolve = clamp((k - 0.55) / 0.3);
    s += `<g transform="translate(${CX},${CY + 60}) rotate(${f1(-20 + k * 70)})">` + Person(0, 140, { s: 0.9, hood: true, op: 1 - dissolve, rim: COL.white }) + '</g>';
    for (let i = 0; i < 18; i++) {
      const r = rng(100 + i);
      const x = CX + (r() - 0.5) * 220, y = CY - 80 + (r() - 0.5) * 300 - dissolve * 400 * (0.5 + r());
      if (dissolve > 0) s += rect(x, y, 6, 30 + r() * 60, { fill: r() < 0.5 ? COL.red : COL.white, op: dissolve * (1 - dissolve) * 2 });
    }
    s += AnimatedCounter(CX, CY - 380, 112, 0, k, { size: 72, suffix: ' FT', ls: 2, fill: COL.white });
    const fp = prog(c.b, 3, 0.6);
    if (fp > 0) {
      s += rect(-50, CY - 520, W + 100, 1040, { fill: COL.bg, op: eo(fp) });
      s += line(80, CY + 40, lerp(80, 1000, eo(fp)), CY + 40, { stroke: COL.red, sw: 5 });
      s += txt(CX, CY - 40, 'SIGNAL LOST', { size: 56, weight: 900, ls: 12, fill: COL.white, op: eo(fp) });
    }
    return s;
  },

  // 22 — the devil: horned shadow rises, sigil ring, flames, sways on the beat
  devil(c) {
    let s = '';
    const rise = eo(prog(c.b, 0, 3));
    const sway = Math.sin(c.b * Math.PI) * 3;
    s += circ(CX, CY - 80, 470, { fill: 'url(#glowR)', op: 0.4 + 0.3 * c.pulse });
    s += `<g transform="rotate(${f1(c.t * 10)} ${CX} ${CY - 80})">` + circ(CX, CY - 80, 380, { stroke: COL.red, sw: 3, op: 0.7 }) + circ(CX, CY - 80, 340, { stroke: COL.red, sw: 2, op: 0.5, extra: 'stroke-dasharray="4 14"' });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += line(CX + Math.cos(a) * 340, CY - 80 + Math.sin(a) * 340, CX + Math.cos(a) * 380, CY - 80 + Math.sin(a) * 380, { stroke: COL.red, sw: 4, op: 0.8 }); }
    s += '</g>';
    const hy = CY + 480 - rise * 380;
    s += `<g transform="translate(${CX},${f1(hy)}) rotate(${f1(sway)})">` +
      path('M-330,320 Q-320,120 -170,70 Q-110,50 -96,10 L-110,-120 Q-120,-220 -40,-250 Q-150,-300 -190,-440 Q-120,-330 -50,-290 Q0,-305 50,-290 Q120,-330 190,-440 Q150,-300 40,-250 Q120,-220 110,-120 L96,10 Q110,50 170,70 Q320,120 330,320 Z', { fill: '#060608', stroke: COL.red, sw: 4, op: 1 }) +
      `<ellipse cx="-42" cy="-140" rx="24" ry="10" fill="${COL.red}" opacity="${0.6 + 0.4 * c.pulse}"/><ellipse cx="42" cy="-140" rx="24" ry="10" fill="${COL.red}" opacity="${0.6 + 0.4 * c.pulse}"/>` +
      circ(-42, -140, 40, { fill: 'url(#glowR)', op: 0.9 }) + circ(42, -140, 40, { fill: 'url(#glowR)', op: 0.9 }) + '</g>';
    // flames
    const r = rng(22);
    let fl = '';
    for (let i = 0; i < 16; i++) {
      const x = 40 + i * 66, h = 70 + r() * 110 + Math.sin(c.t * 9 + i * 1.7) * 30, fb = CY + 420;
      fl += path(`M${x - 34},${fb} Q${x - 10},${fb - h * 0.6} ${x},${fb - h} Q${x + 10},${fb - h * 0.6} ${x + 34},${fb} Z`, { fill: i % 3 ? COL.red : COL.white, op: i % 3 ? 0.75 : 0.35 });
    }
    s += fl;
    s += SpeedLines(c.t, 0.35, { dir: 'up', seed: 222, n: 20, redRatio: 1 });
    // fade toward the end of the scene
    const fo = prog(c.b, 7, 1);
    if (fo > 0) s += rect(-50, CY - 560, W + 100, 1120, { fill: COL.bg, op: eio(fo) * 0.85 });
    return s;
  },

  // 23 — outro question: red line + arrow down (caption is drawn centered by main.js)
  question(c) {
    let s = '';
    const lp = eo(prog(c.b, 0.5, 1.2));
    const ly = CY + 20;
    s += line(CX - 330 * lp, ly, CX + 330 * lp, ly, { stroke: COL.red, sw: 8 });
    const ap = eo(prog(c.b, 1.2, 1));
    const bounce = Math.sin(c.bp * Math.PI) * 26 * (c.b > 2 ? 1 : 0);
    s += `<g transform="translate(${CX},${f1(ly + 80 + bounce)})" opacity="${ap}">` +
      line(0, 0, 0, 230 * ap, { stroke: COL.red, sw: 14 }) +
      path(`M-70,${f1(170 * ap)} L0,${f1(250 * ap)} L70,${f1(170 * ap)}`, { stroke: COL.red, sw: 14 }) + '</g>';
    s += txt(CX, ly + 450, 'COMMENT BELOW', { size: 40, weight: 800, ls: 10, op: 0.8 * eo(prog(c.b, 2.5, 1)) });
    return s;
  },

  // 24 — channel outro (name comes from script.json)
  channel(c, data) {
    let s = '';
    const lp = spring(prog(c.t, 0, 1.2));
    s += `<g transform="translate(${CX},${CY - 170}) scale(${lp.toFixed(3)})">` +
      circ(0, 0, 150, { fill: COL.ink, stroke: COL.red, sw: 10 }) +
      circ(0, 0, 118, { stroke: COL.white, sw: 2, op: 0.4 }) +
      path('M-30,-56 L58,0 L-30,56 Z', { fill: COL.white }) + '</g>';
    s += `<g transform="rotate(${f1(c.t * 30)} ${CX} ${CY - 170})">` + circ(CX, CY - 170, 185, { stroke: COL.red, sw: 3, op: 0.6 * lp, extra: 'stroke-dasharray="20 22"' }) + '</g>';
    const tp = eo(prog(c.b, 1, 1));
    s += txt(CX, CY + 100, data.channelName, { size: 96, weight: 900, ls: -1, op: tp });
    s += txt(CX, CY + 160, data.channelHandle, { size: 38, weight: 600, ls: 3, op: 0.6 * tp });
    const bp = eo(prog(c.b, 2, 0.8));
    s += rect(CX - 230, CY + 230, 460, 100, { fill: COL.red, rx: 50, op: bp });
    s += txt(CX, CY + 296, 'FOLLOW FOR MORE', { size: 40, weight: 900, ls: 4, op: bp });
    return s;
  },
};

// ---------- lyric-video scenes ----------
Object.assign(SCENES, {
  // INTRO — long reel of song capsules scrolling until the marker locks on the song
  capsules(c, data) {
    const titles = [...data.capsuleTitles, ...data.capsuleTitles.slice().reverse()];
    const target = titles.length;
    const list = [...titles, data.songTitle, ...data.capsuleTitles.slice(10, 18)];
    const gap = 150;
    const scrollDur = Math.min(c.d * 0.62, 7);
    const k = clamp(c.t / scrollDur);
    const dist = target * gap;
    const pos = dist * eo(k);
    const vel = (dist * 3 * Math.pow(1 - k, 2)) / scrollDur;       // px per second
    const locked = c.t >= scrollDur;
    const lock = prog(c.t, scrollDur, 0.6);
    const spread = eo(prog(c.t, scrollDur + 0.25, 0.8));
    let s = '';
    s += SpeedLines(c.t, clamp(vel / 4000) * 0.7, { dir: 'up', seed: 31, n: 36, speed: 3, redRatio: 0.4 });
    let reel = '';
    const i0 = Math.max(0, Math.floor((pos - 800) / gap)), i1 = Math.min(list.length - 1, Math.ceil((pos + 800) / gap));
    for (let i = i0; i <= i1; i++) {
      let y = CY + i * gap - pos;
      const isT = i === target, sel = isT && locked;
      if (locked && !isT) y += (i < target ? -1 : 1) * spread * 150;
      const fade = locked && !isT ? lerp(1, 0.22, spread) : 1;
      const stretch = 1 + Math.min(0.35, vel / 12000);
      const sc = sel ? lerp(1, 1.05, eo(lock)) + 0.015 * c.pulse : 1;
      const blur = Math.min(40, vel * 0.01);
      const cap = (fill, op, dy = 0) =>
        `<g transform="translate(${CX},${f1(y + dy)}) scale(${sc.toFixed(3)},${(sc * stretch).toFixed(3)})" opacity="${f1(op * 100) / 100}">` +
        rect(-380, -55, 760, 110, { rx: 55, fill, stroke: sel ? COL.white : COL.white, sw: sel ? 4 : 2, op: 1, extra: `stroke-opacity="${sel ? 1 : 0.35}"` }) +
        txt(-320, 12, String((i % 99) + 1).padStart(2, '0'), { size: 26, weight: 700, anchor: 'start', op: sel ? 0.9 : 0.4, ls: 2 }) +
        txt(20, 15, list[i], { size: sel ? 46 : 40, weight: 900, op: sel ? 1 : 0.78, ls: 1 }) + '</g>';
      if (sel) reel += `<ellipse cx="${CX}" cy="${f1(y)}" rx="${f1(560 * sc)}" ry="${f1(170 * sc)}" fill="url(#glowR)" opacity="${f1((0.6 + 0.4 * c.pulse) * eo(lock) * 100) / 100}"/>`;
      if (blur > 4) reel += cap(COL.ink, 0.25 * fade, -blur) + cap(COL.ink, 0.25 * fade, blur);
      reel += cap(sel ? COL.red : COL.ink, fade);
    }
    s += `<g mask="url(#reelMask)">${reel}</g>`;
    // selection marker
    const m = locked ? spring(lock) : 0;
    const mo = locked ? 1 : 0.65;
    s += path(`M${CX - 500 + 14 * m},${CY - 34} L${CX - 450 + 14 * m},${CY} L${CX - 500 + 14 * m},${CY + 34} Z`, { fill: COL.red, op: mo });
    s += path(`M${CX + 500 - 14 * m},${CY - 34} L${CX + 450 - 14 * m},${CY} L${CX + 500 - 14 * m},${CY + 34} Z`, { fill: COL.red, op: mo });
    s += line(CX - 470, CY - 78, CX + 470, CY - 78, { stroke: COL.red, sw: 2, op: 0.45 }) + line(CX - 470, CY + 78, CX + 470, CY + 78, { stroke: COL.red, sw: 2, op: 0.45 });
    s += txt(CX, 520, locked ? 'NOW PLAYING' : 'SELECTING SONG', { size: 30, weight: 800, ls: 10, fill: locked ? COL.red : COL.white, op: 0.85 });
    s += txt(CX, CY + 135 + (1 - spread) * 20, data.artist, { size: 36, weight: 800, ls: 12, op: 0.85 * spread });
    const fl = locked ? clamp(1 - (c.t - scrollDur) / 0.18) : 0;
    if (fl > 0) s += rect(-400, -400, W + 800, H + 800, { fill: COL.white, op: 0.2 * fl });
    return s;
  },

  // GANG — initiation ritual: hooded circle closes around the kid under a red light
  ritual(c) {
    let s = '';
    const gy = CY + 300;
    s += `<polygon points="${CX - 50},620 ${CX + 50},620 ${CX + 230},${gy} ${CX - 230},${gy}" fill="url(#coneR)" opacity="${f1(0.7 + 0.3 * c.pulse)}"/>`;
    const R = lerp(400, 300, eio(c.p));
    s += `<ellipse cx="${CX}" cy="${gy}" rx="${f1(R)}" ry="${f1(R * 0.22)}" fill="none" stroke="${COL.red}" stroke-width="3" opacity="0.7" stroke-dasharray="16 12"/>`;
    const figs = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + c.t * 0.22;
      figs.push({ x: CX + Math.cos(a) * R, y: gy + Math.sin(a) * R * 0.22, d: Math.sin(a) });
    }
    figs.sort((p, q) => p.y - q.y);
    const back = figs.filter((f) => f.y < gy), front = figs.filter((f) => f.y >= gy);
    const fig = (f) => Person(f.x, f.y, { s: lerp(0.78, 1.05, (f.d + 1) / 2), hood: true, rimOp: 0.5, eyes: 0.9, breathe: 0.01 * Math.sin(c.t * 2 + f.x) });
    s += back.map(fig).join('');
    s += `<ellipse cx="${CX}" cy="${gy}" rx="120" ry="20" fill="url(#glowR)" opacity="0.9"/>`;
    s += Person(CX, gy, { s: 1.05, rim: COL.red, rimOp: 1, breathe: 0.012 * Math.sin(c.t * 2.4) });
    s += front.map(fig).join('');
    return s;
  },

  // GANG — group pressure: hooded figures close in, all eyes on the kid
  pressure(c) {
    let s = '';
    const kx = CX, ky = CY + 260;
    s += `<ellipse cx="${kx}" cy="${ky}" rx="160" ry="26" fill="url(#glowW)" opacity="0.45"/>`;
    const n = 8, R = lerp(520, 330, eio(c.p));
    const figs = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI;           // upper half arc behind + sides
      figs.push({ i, x: kx + Math.cos(a) * R * 1.05, y: ky + Math.sin(a) * R * 0.32 + 40 });
    }
    figs.forEach((f) => {
      const lp = eo(prog(c.b, 0.3 + f.i * 0.35, 0.5));
      s += line(f.x, f.y - 240, lerp(f.x, kx, 0.82 * lp), lerp(f.y - 240, ky - 230, 0.82 * lp), { stroke: COL.red, sw: 2.5, op: 0.75 * lp, extra: 'stroke-dasharray="8 10"' });
    });
    figs.sort((p, q) => p.y - q.y).forEach((f) => { s += Person(f.x, f.y, { s: 0.9, hood: true, rimOp: 0.45, eyes: 1, breathe: 0.01 * Math.sin(c.t * 2 + f.i) }); });
    s += Person(kx, ky, { s: 0.95, rim: COL.red, rimOp: 1, breathe: 0.014 * Math.sin(c.t * 3) });
    s += Reticle(kx, ky - 262 * 0.95, 34, c.t, { op: 0.6 + 0.4 * c.pulse });
    return s;
  },

  // ESCALATION — stretched shadows crawl along a brick wall toward a lone figure
  shadows(c) {
    let s = '';
    const wy0 = CY - 400, wy1 = CY + 300;
    s += rect(40, wy0, 1000, wy1 - wy0, { fill: '#0e0e12' });
    for (let y = wy0; y < wy1; y += 42) {
      s += line(40, y, 1040, y, { op: 0.07 });
      const off = ((y - wy0) / 42) % 2 ? 0 : 50;
      for (let x = 40 + off; x < 1040; x += 100) s += line(x, y, x, y + 42, { op: 0.06 });
    }
    s += circ(860, CY - 160, 420, { fill: 'url(#glowW)', op: 0.35 });
    s += rect(40, wy1, 1000, 160, { fill: '#09090c' });
    s += StreetLamp(900, wy1 + 60, 560, 0.9, { noCone: true });
    for (let k = 0; k < 3; k++) {
      const x = lerp(1150 + k * 170, 420 + k * 150, eio(prog(c.t, k * 0.25, c.d)));
      s += `<g transform="translate(${f1(x)},${wy1}) skewX(-24) scale(1.35,1.9)" opacity="0.92">` +
        `<path d="${MALE}" fill="#000"/><path d="${HOOD}" fill="#000"/></g>`;
    }
    s += Person(170, wy1 + 70, { s: 0.7, female: true, rimOp: 0.85 });
    return s;
  },

  // ESCALATION — the streetlight dies; only red eyes remain in the dark
  ambush(c) {
    let s = '';
    const gy = CY + 340;
    const dark = eo(prog(c.b, 3, 0.12));
    const r = rng(Math.floor(c.t * 20) + 5);
    const flick = c.b < 2 ? 0.85 + 0.15 * r() : c.b < 3 ? (r() < 0.45 ? 0.15 : 0.9) : 0;
    s += rect(-60, gy, W + 120, 200, { fill: '#0b0b0e' });
    s += StreetLamp(430, gy, 560, flick);
    s += Person(CX + 30, gy, { s: 1.05, female: true, rimOp: 0.85 });
    const app = eo(prog(c.b, 0, 3));
    const figs = [[lerp(-120, 200, app), gy + 20, 1.1], [lerp(-260, 70, app), gy + 50, 1.25], [lerp(1200, 860, app), gy + 20, 1.1], [lerp(1340, 1000, app), gy + 50, 1.25]];
    figs.forEach(([x, y, sc]) => { s += Person(x, y, { s: sc, hood: true, rimOp: 0.4, eyes: 1 }); });
    if (dark > 0) {
      s += rect(-400, -400, W + 800, H + 800, { fill: '#000', op: 0.93 * dark });
      s += circ(CX, CY, 520, { fill: 'url(#glowR)', op: dark * (0.25 + 0.35 * c.pulse) });
      figs.forEach(([x, y, sc]) => {
        s += circ(x - 7 * sc, y - 262 * sc, 4.5 * sc, { fill: COL.red, op: dark }) + circ(x + 7 * sc, y - 262 * sc, 4.5 * sc, { fill: COL.red, op: dark });
      });
    }
    return s;
  },

  // TWIST — a door opens, light floods a dark room and reaches her face
  darkroom(c) {
    let s = '';
    const open = eo(prog(c.b, 0, 1.2));
    const dx0 = CX - 115, dy0 = CY - 360, dh = 520;
    s += rect(dx0 - 14, dy0 - 14, 258, dh + 14, { stroke: COL.white, sw: 3, op: 0.35 });
    s += rect(dx0, dy0, 230 * open, dh, { fill: COL.white, op: 0.95 });
    s += `<polygon points="${dx0},${dy0 + dh} ${dx0 + 230 * open},${dy0 + dh} ${CX + 420 * open},${CY + 470} ${CX - 420 * open},${CY + 470}" fill="url(#cone)" opacity="${f1(1.4 * open)}"/>`;
    s += Person(CX, dy0 + dh, { s: 1.35, fill: '#000', rimOp: 0, breathe: 0.01 * Math.sin(c.t * 3) });
    const lit = eo(prog(c.b, 1, 1.5));
    s += Bust(CX + 10, CY + 560, { s: 1.15, female: true, rim: COL.red, rimOp: 0.3 + 0.7 * lit, op: 0.4 + 0.6 * lit });
    s += SpeedLines(c.t, 0.35 * lit, { seed: 41, r0: 470, n: 30 });
    return s;
  },
});
