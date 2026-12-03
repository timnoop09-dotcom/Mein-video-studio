// Reusable 2D vector components (pure functions -> SVG strings).
// No timing knowledge lives here: every component gets its progress/time from the caller.

const W = 1080, H = 1920;
const CX = 540, CY = 1000;              // centre of the graphic stage (y 640..1380)
const COL = {
  bg: '#07070a',
  ink: '#101014',
  white: '#F2EFEA',
  red: '#E3141B',
  yellow: '#FFD21A',
};

// ---------- math / easing ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);                       // ease-out cubic
const eo5 = (t) => 1 - Math.pow(1 - clamp(t), 5);                      // ease-out quint
const eio = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const spring = (t) => { t = Math.max(0, t); return 1 - Math.exp(-7 * t) * Math.cos(11 * t); };
const prog = (t, start, dur) => clamp((t - start) / dur);
function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const f1 = (n) => Math.round(n * 10) / 10;

// ---------- primitives ----------
const g = (inner, attrs = '') => `<g ${attrs}>${inner}</g>`;
const txt = (x, y, s, o = {}) =>
  `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.size || 28}" font-weight="${o.weight || 700}" fill="${o.fill || COL.white}" ` +
  `text-anchor="${o.anchor || 'middle'}" letter-spacing="${o.ls || 0}" opacity="${o.op ?? 1}" ${o.extra || ''}>${s}</text>`;
const line = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${o.stroke || COL.white}" stroke-width="${o.sw || 2}" opacity="${o.op ?? 1}" stroke-linecap="round" ${o.extra || ''}/>`;
const circ = (x, y, r, o = {}) =>
  `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(0, r))}" fill="${o.fill || 'none'}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 2}" opacity="${o.op ?? 1}" ${o.extra || ''}/>`;
const rect = (x, y, w, h, o = {}) =>
  `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" rx="${o.rx || 0}" fill="${o.fill || 'none'}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 2}" opacity="${o.op ?? 1}" ${o.extra || ''}/>`;
const path = (d, o = {}) =>
  `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 2}" opacity="${o.op ?? 1}" stroke-linejoin="round" stroke-linecap="round" ${o.extra || ''}/>`;
// stroke that draws itself on (p: 0..1). len = approximate path length.
const drawOn = (p, len) => `stroke-dasharray="${len}" stroke-dashoffset="${f1(len * (1 - clamp(p)))}"`;

// ---------- people ----------
const MALE = 'M-14,-236 L14,-236 L52,-222 Q63,-217 64,-204 L73,-112 Q74,-100 64,-98 L57,-98 L50,-178 L47,-104 L41,0 L12,0 L4,-96 L-4,-96 L-12,0 L-41,0 L-47,-104 L-50,-178 L-57,-98 L-64,-98 Q-74,-100 -73,-112 L-64,-204 Q-63,-217 -52,-222 Z';
const FEMALE = 'M-12,-236 L12,-236 L44,-224 Q55,-219 56,-206 L64,-118 Q65,-106 56,-104 L50,-104 L44,-176 L62,-48 L26,-44 L22,0 L8,0 L4,-44 L-4,-44 L-8,0 L-22,0 L-26,-44 L-62,-48 L-44,-176 L-50,-104 L-56,-104 Q-65,-106 -64,-118 L-56,-206 Q-55,-219 -44,-224 Z';
const HAIR = 'M-28,-262 Q-31,-298 0,-300 Q31,-298 28,-262 L31,-218 Q16,-212 4,-236 L-4,-236 Q-16,-212 -31,-218 Z';
const HOOD = 'M-37,-242 Q-44,-304 0,-308 Q44,-304 37,-242 L24,-230 L-24,-230 Z';

// Full-body silhouette with rim light. o: {s, female, hood, rim, rimOp, fill, breathe, op, lean}
function Person(x, y, o = {}) {
  const s = o.s || 1;
  const rim = o.rim || COL.white;
  const rimOp = o.rimOp ?? 0.75;
  const fill = o.fill || COL.ink;
  const br = 1 + (o.breathe || 0);
  const st = `stroke="${rim}" stroke-width="2.5" stroke-opacity="${rimOp}" vector-effect="non-scaling-stroke"`;
  let inner = `<path d="${o.female ? FEMALE : MALE}" fill="${fill}" ${st}/>`;
  if (o.female) inner += `<path d="${HAIR}" fill="${fill}" ${st}/>` + `<circle cx="0" cy="-262" r="22" fill="${fill}"/>`;
  else if (o.hood) inner += `<path d="${HOOD}" fill="${fill}" ${st}/><ellipse cx="0" cy="-260" rx="17" ry="21" fill="#000"/>`;
  else inner += `<circle cx="0" cy="-262" r="25" fill="${fill}" ${st}/>`;
  if (o.eyes) inner += `<circle cx="-7" cy="-262" r="3.2" fill="${COL.red}" opacity="${o.eyes}"/><circle cx="7" cy="-262" r="3.2" fill="${COL.red}" opacity="${o.eyes}"/>`;
  return `<g transform="translate(${f1(x)},${f1(y)}) rotate(${o.lean || 0}) scale(${s},${s * br})" opacity="${o.op ?? 1}">${inner}</g>`;
}

// Head + shoulders bust (for portraits / line-ups)
function Bust(x, y, o = {}) {
  const s = o.s || 1, fill = o.fill || COL.ink, rim = o.rim || COL.white;
  const st = `stroke="${rim}" stroke-width="3" stroke-opacity="${o.rimOp ?? 0.8}" vector-effect="non-scaling-stroke"`;
  const body = 'M-150,120 Q-150,20 -70,0 Q-40,-8 -30,-30 L30,-30 Q40,-8 70,0 Q150,20 150,120 Z';
  let head;
  if (o.female) head = `<path d="M-62,-110 Q-70,-210 0,-214 Q70,-210 62,-110 L72,-10 Q40,6 22,-40 L-22,-40 Q-40,6 -72,-10 Z" fill="${fill}" ${st}/><ellipse cx="0" cy="-110" rx="46" ry="60" fill="${fill}" ${st}/>`;
  else if (o.hood) head = `<path d="M-88,10 Q-96,-196 0,-206 Q96,-196 88,10 Z" fill="${fill}" ${st}/><ellipse cx="0" cy="-100" rx="44" ry="58" fill="#000"/>`;
  else head = `<ellipse cx="0" cy="-110" rx="50" ry="64" fill="${fill}" ${st}/>`;
  return `<g transform="translate(${f1(x)},${f1(y)}) scale(${s})" opacity="${o.op ?? 1}"><path d="${body}" fill="${fill}" ${st}/>${head}</g>`;
}

// ---------- environment ----------
function Skyline(baseY, seed, o = {}) {
  const r = rng(seed);
  let out = '', x = (o.x0 ?? -40);
  const lit = o.lit ?? 0.35;
  while (x < (o.x1 ?? 1120)) {
    const w = 70 + r() * 110, h = (o.hMin || 140) + r() * (o.hVar || 300);
    out += rect(x, baseY - h, w - 6, h, { fill: COL.ink, stroke: COL.white, sw: 1.5, op: 1, extra: 'stroke-opacity="0.22"' });
    for (let wy = baseY - h + 18; wy < baseY - 20; wy += 34)
      for (let wx = x + 12; wx < x + w - 24; wx += 22) {
        const v = r();
        const off = o.offAfter !== undefined && v * 1 > 1 - o.offAfter; // windows switching off
        if (v < lit && !off) out += rect(wx, wy, 9, 14, { fill: COL.white, op: 0.18 + v * 0.6 });
      }
    x += w;
  }
  return out;
}

function StreetLamp(x, baseY, h, flicker = 1, o = {}) {
  const top = baseY - h;
  const cone = `<polygon points="${x + 46},${top + 22} ${x - 120},${baseY} ${x + 210},${baseY}" fill="url(#cone)" opacity="${0.9 * flicker}"/>`;
  return (o.noCone ? '' : cone) +
    line(x, baseY, x, top, { sw: 6, op: 0.85, stroke: '#2a2a30' }) +
    line(x, baseY, x, top, { sw: 2, op: 0.5 }) +
    path(`M${x},${top} Q${x + 10},${top - 20} ${x + 46},${top - 8}`, { stroke: COL.white, sw: 3, op: 0.6 }) +
    rect(x + 30, top - 8, 34, 12, { fill: COL.white, op: 0.95 * flicker, rx: 4 }) +
    circ(x + 46, top + 4, 26, { fill: 'url(#glowW)', op: flicker });
}

function Moon(x, y, r, op = 1) {
  return circ(x, y, r * 2.2, { fill: 'url(#glowW)', op: 0.35 * op }) +
    `<path d="M${x},${y - r} A${r},${r} 0 1,0 ${x},${y + r} A${r * 0.75},${r} 0 1,1 ${x},${y - r} Z" fill="${COL.white}" opacity="${0.9 * op}"/>`;
}

// ---------- HUD / infographic ----------
function Reticle(x, y, r, t, o = {}) {
  const c = o.color || COL.red, op = o.op ?? 1;
  const a = t * 40;
  let s = circ(x, y, r, { stroke: c, sw: 3, op: 0.9 * op });
  s += `<g transform="rotate(${f1(a)} ${x} ${y})">` + circ(x, y, r * 1.35, { stroke: c, sw: 2, op: 0.5 * op, extra: 'stroke-dasharray="14 18"' }) + '</g>';
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
    s += line(x + dx * r * 0.55, y + dy * r * 0.55, x + dx * r * 1.6, y + dy * r * 1.6, { stroke: c, sw: 3, op: op });
  return s + circ(x, y, 5, { fill: c, op });
}

// Corner brackets (focus frame)
function Brackets(x, y, w, h, o = {}) {
  const L = o.len || 46, c = o.color || COL.white, sw = o.sw || 4, op = o.op ?? 1;
  const d = `M${x},${y + L} L${x},${y} L${x + L},${y} M${x + w - L},${y} L${x + w},${y} L${x + w},${y + L} ` +
    `M${x + w},${y + h - L} L${x + w},${y + h} L${x + w - L},${y + h} M${x + L},${y + h} L${x},${y + h} L${x},${y + h - L}`;
  return path(d, { stroke: c, sw, op });
}

// Callout box with leader line (p: 0..1 reveal)
function CalloutLabel(ax, ay, bx, by, label, p, o = {}) {
  const c = o.color || COL.white;
  const dir = bx >= ax ? 1 : -1;
  const ex = bx + dir * (o.run || 60);
  const p1 = eo(p / 0.5), p2 = eo((p - 0.35) / 0.65);
  let s = circ(ax, ay, 7, { fill: o.dot || COL.red, op: p1 }) + circ(ax, ay, 7 + 14 * p1, { stroke: o.dot || COL.red, sw: 2, op: 0.6 * (1 - p1 * 0.6) });
  const len = Math.hypot(bx - ax, by - ay) + Math.abs(ex - bx);
  s += path(`M${ax},${ay} L${bx},${by} L${ex},${by}`, { stroke: c, sw: 2.5, op: 0.85, extra: drawOn(p1, len) });
  const anchor = dir > 0 ? 'start' : 'end';
  s += txt(ex + dir * 12, by + 10, label, { size: o.size || 30, weight: 800, anchor, ls: 2, op: p2, fill: o.textColor || COL.white });
  return s;
}

function MapPin(x, y, p, o = {}) {
  const drop = spring(p);
  const yy = y - (1 - drop) * 220;
  const c = o.color || COL.red;
  const ring = clamp(p * 1.4);
  return circ(x, y, 18 + ring * 80, { stroke: c, sw: 3, op: 0.7 * (1 - ring) }) +
    `<ellipse cx="${x}" cy="${y}" rx="${f1(16 * drop)}" ry="${f1(6 * drop)}" fill="#000" opacity="0.6"/>` +
    `<g transform="translate(${f1(x)},${f1(yy)})" opacity="${clamp(p * 5)}">` +
    `<path d="M0,0 C-10,-26 -34,-40 -34,-66 A34,34 0 1,1 34,-66 C34,-40 10,-26 0,0 Z" fill="${c}" stroke="${COL.white}" stroke-width="3"/>` +
    `<circle cx="0" cy="-66" r="12" fill="${COL.bg}"/></g>`;
}

function AnimatedCounter(x, y, from, to, p, o = {}) {
  const v = lerp(from, to, eo(p));
  const dec = o.decimals || 0;
  let s = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
  if (o.pad) s = s.padStart(o.pad, '0');
  return txt(x, y, (o.prefix || '') + s + (o.suffix || ''), { size: o.size || 120, weight: 900, fill: o.fill || COL.white, anchor: o.anchor || 'middle', ls: o.ls || -2, op: o.op ?? 1 });
}

// Radial or directional speed lines. dir: 'radial' | 'up' | 'down'
function SpeedLines(t, amount, o = {}) {
  if (amount <= 0.01) return '';
  const r = rng(o.seed || 7), n = o.n || 46;
  let s = '';
  for (let i = 0; i < n; i++) {
    const sp = 0.6 + r() * 1.2, ph = r();
    const k = ((t * sp * (o.speed || 1.4) + ph) % 1);
    const col = r() < (o.redRatio ?? 0.55) ? COL.red : COL.white;
    if (o.dir === 'up' || o.dir === 'down') {
      const x = r() * W, len = 120 + r() * 420;
      const y = o.dir === 'up' ? lerp(H + len, -len, k) : lerp(-len, H + len, k);
      s += line(x, y, x, y + len, { stroke: col, sw: 1.5 + r() * 4, op: amount * (0.25 + r() * 0.6) });
    } else {
      const a = r() * Math.PI * 2;
      const r0 = (o.r0 || 380) + k * 700, len = 80 + r() * 260 * (0.5 + k);
      const cx = o.cx ?? CX, cy = o.cy ?? CY;
      s += line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * (r0 + len), cy + Math.sin(a) * (r0 + len),
        { stroke: col, sw: 2 + r() * 4, op: amount * (0.2 + 0.7 * k) });
    }
  }
  return s;
}

// Warning triangle icon
function WarnIcon(x, y, s, op = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${op}">` +
    path('M0,-46 L44,34 L-44,34 Z', { stroke: COL.red, sw: 6, fill: 'rgba(227,20,27,0.12)' }) +
    rect(-4, -18, 8, 30, { fill: COL.white, rx: 3 }) + circ(0, 22, 5, { fill: COL.white }) + '</g>';
}

// Camera rig: wraps the stage in a transform. cam = {scale, x, y, rot}
function CameraRig(inner, cam) {
  return `<g transform="translate(${f1(CX + cam.x)},${f1(CY + cam.y)}) rotate(${f1(cam.rot || 0)}) scale(${cam.scale.toFixed(4)}) translate(${-CX},${-CY})">${inner}</g>`;
}

// Top HUD: REC dot, case number, timecode, global progress bar with act markers
function TimelineHeader(T, total, acts, actName, pulse, fps, label = 'NOW PLAYING', sub = '') {
  const y = 150;
  const fr = Math.floor(T * fps) % fps, sec = Math.floor(T) % 60, min = Math.floor(T / 60);
  const tc = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  let s = circ(78, y - 10, 11, { fill: COL.red, op: 0.45 + 0.55 * pulse });
  s += txt(100, y, label, { size: 28, weight: 800, anchor: 'start', ls: 3 });
  s += txt(100 + label.length * 21 + 14, y, sub ? '// ' + sub : '', { size: 28, weight: 600, anchor: 'start', ls: 3, op: 0.55 });
  s += txt(1012, y, tc, { size: 28, weight: 700, anchor: 'end', ls: 2, op: 0.75 });
  const x0 = 68, x1 = 1012, by = y + 34;
  s += line(x0, by, x1, by, { sw: 3, op: 0.18 });
  s += line(x0, by, lerp(x0, x1, T / total), by, { sw: 3, stroke: COL.red });
  for (const a of acts) {
    const ax = lerp(x0, x1, a.start / total);
    const on = a.name === actName;
    s += line(ax, by - 8, ax, by + 8, { sw: 3, op: 0.5 });
    s += txt(ax + 8, by + 34, a.name, { size: 20, weight: 700, anchor: 'start', ls: 3, op: on ? 0.95 : 0.3, fill: on ? COL.red : COL.white });
  }
  return s;
}

// Bottom metadata line with type-on effect
function MetaLine(text, p) {
  if (!text) return '';
  const n = Math.round(text.length * eo(p / 0.6));
  const shown = text.slice(0, n) + (p < 0.6 && Math.floor(p * 20) % 2 === 0 ? '_' : '');
  const y = 1500;
  return rect(68, y - 26, 14, 14, { fill: COL.red }) +
    txt(100, y - 12, shown.replace(/&/g, '&amp;'), { size: 30, weight: 700, anchor: 'start', ls: 3, op: 0.88, extra: 'dominant-baseline="middle"' }) +
    line(68, y + 24, lerp(68, 1012, eo(p / 0.5)), y + 24, { sw: 2, op: 0.2 });
}
