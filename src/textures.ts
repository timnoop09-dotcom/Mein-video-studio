import * as THREE from 'three';

// Deterministic PRNG so every render frame builds identical textures.
export const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
};

const tex = (c: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

// ---------------------------------------------------------------- jersey
export function jerseyTexture() {
  const [c, g] = canvas(2048, 1024);
  const rnd = mulberry(3);
  g.fillStyle = '#b5121b';
  g.fillRect(0, 0, 2048, 1024);
  // vintage fabric: mesh dots + subtle fade
  for (let i = 0; i < 26000; i++) {
    g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.06})`;
    g.fillRect(rnd() * 2048, rnd() * 1024, 2, 2);
  }
  const fade = g.createLinearGradient(0, 0, 0, 1024);
  fade.addColorStop(0, 'rgba(255,220,200,0.06)');
  fade.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 2048, 1024);

  // white trim along the top edge (arm holes + collar) and side panels
  g.fillStyle = '#f4efe6';
  g.fillRect(0, 0, 2048, 26);
  // side stripes (at u = 0.25 / 0.75 -> the character's flanks)
  for (const cx of [512, 1536]) {
    g.fillStyle = '#f4efe6';
    g.fillRect(cx - 34, 0, 68, 1024);
    g.fillStyle = '#111';
    g.fillRect(cx - 34, 0, 8, 1024);
    g.fillRect(cx + 26, 0, 8, 1024);
  }
  // V collar on the front (u = 0.5 -> x = 1024) and back
  const collar = (cx: number, depth: number) => {
    g.beginPath();
    g.moveTo(cx - 170, 0);
    g.lineTo(cx, depth);
    g.lineTo(cx + 170, 0);
    g.lineWidth = 34;
    g.strokeStyle = '#f4efe6';
    g.stroke();
    g.beginPath();
    g.moveTo(cx - 140, 0);
    g.lineTo(cx, depth - 40);
    g.lineTo(cx + 140, 0);
    g.closePath();
    g.fillStyle = '#5a2a1a';
    g.fill();
  };
  collar(1024, 190);
  collar(0, 90);
  collar(2048, 90);

  const outlined = (text: string, x: number, y: number, size: number, font: string, spacing = 0) => {
    g.font = `${font} ${size}px "DejaVu Serif", serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // @ts-ignore letterSpacing is supported in Chromium canvas
    g.letterSpacing = `${spacing}px`;
    g.lineJoin = 'round';
    g.lineWidth = size * 0.16;
    g.strokeStyle = '#141414';
    g.strokeText(text, x, y);
    g.fillStyle = '#f7f2e8';
    g.fillText(text, x, y);
  };

  // arched "CHICAGO"
  const word = 'CHICAGO';
  const R = 900;
  const cx = 1024;
  const cy = 300 + R;
  const span = 0.42;
  g.save();
  for (let i = 0; i < word.length; i++) {
    const a = -span / 2 + (span * i) / (word.length - 1);
    g.save();
    g.translate(cx + Math.sin(a) * R, cy - Math.cos(a) * R);
    g.rotate(a);
    outlined(word[i], 0, 0, 120, 'bold');
    g.restore();
  }
  g.restore();
  outlined('10', 1024, 580, 300, 'bold');
  // back number
  outlined('10', 0, 470, 330, 'bold');
  outlined('10', 2048, 470, 330, 'bold');
  return tex(c);
}

export function shortsTexture() {
  const [c, g] = canvas(1024, 256);
  g.fillStyle = '#b5121b';
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#f4efe6';
  g.fillRect(0, 0, 1024, 22); // waistband
  g.fillStyle = '#111';
  g.fillRect(0, 22, 1024, 5);
  for (const x of [256, 768]) {
    g.fillStyle = '#f4efe6';
    g.fillRect(x - 26, 0, 52, 256);
    g.fillStyle = '#111';
    g.fillRect(x - 26, 0, 6, 256);
    g.fillRect(x + 20, 0, 6, 256);
  }
  return tex(c);
}

export function legTrimTexture() {
  const [c, g] = canvas(256, 128);
  g.fillStyle = '#b5121b';
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#f4efe6';
  g.fillRect(0, 104, 256, 24);
  g.fillStyle = '#111';
  g.fillRect(0, 100, 256, 5);
  return tex(c);
}

// ---------------------------------------------------------------- eye
export function eyeTexture() {
  const [c, g] = canvas(512, 256);
  const w = g.createLinearGradient(0, 0, 512, 0);
  w.addColorStop(0, '#d9c3b8');
  w.addColorStop(0.5, '#f6f1ec');
  w.addColorStop(0.75, '#fbf8f4');
  w.addColorStop(1, '#d9c3b8');
  g.fillStyle = w;
  g.fillRect(0, 0, 512, 256);
  const cx = 384;
  const cy = 128;
  const ir = g.createRadialGradient(cx, cy, 6, cx, cy, 46);
  ir.addColorStop(0, '#2a1407');
  ir.addColorStop(0.35, '#6b3a17');
  ir.addColorStop(0.75, '#4a250e');
  ir.addColorStop(1, '#1a0b04');
  g.fillStyle = ir;
  g.beginPath();
  g.arc(cx, cy, 46, 0, Math.PI * 2);
  g.fill();
  const rnd = mulberry(11);
  g.strokeStyle = 'rgba(200,130,60,0.35)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    g.lineTo(cx + Math.cos(a) * (36 + rnd() * 8), cy + Math.sin(a) * (36 + rnd() * 8));
    g.stroke();
  }
  g.fillStyle = '#050302';
  g.beginPath();
  g.arc(cx, cy, 19, 0, Math.PI * 2);
  g.fill();
  return tex(c);
}

// ---------------------------------------------------------------- ball
export function ballTexture() {
  const [c, g] = canvas(1024, 512);
  g.fillStyle = '#d4601c';
  g.fillRect(0, 0, 1024, 512);
  const rnd = mulberry(5);
  for (let i = 0; i < 60000; i++) {
    const v = rnd();
    g.fillStyle = v > 0.5 ? 'rgba(255,170,90,0.18)' : 'rgba(90,30,5,0.2)';
    g.fillRect(rnd() * 1024, rnd() * 512, 2, 2);
  }
  g.strokeStyle = '#1b0f08';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(0, 256);
  g.lineTo(1024, 256);
  for (const x of [0, 512, 1024]) {
    g.moveTo(x, 0);
    g.lineTo(x, 512);
  }
  g.stroke();
  for (const sgn of [1, -1]) {
    g.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const u = x / 1024;
      const y = 256 + sgn * (130 + 75 * Math.cos(4 * Math.PI * u));
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  return tex(c);
}

// ---------------------------------------------------------------- court
export const COURT_SIZE = 26;
export function courtTexture() {
  const S = 4096;
  const [c, g] = canvas(S, S);
  const m = S / COURT_SIZE; // px per meter; plane centered at (0, 0, -4)
  const X = (x: number) => S / 2 + x * m;
  const Z = (z: number) => S / 2 + (z + 4) * m;
  const rnd = mulberry(9);
  // planks run toward the hoop (along z)
  const pw = 0.08 * m;
  for (let x = 0; x < S; x += pw) {
    let z = -rnd() * 3 * m;
    while (z < S) {
      const len = (1.5 + rnd() * 2.5) * m;
      const l = 52 + rnd() * 10;
      g.fillStyle = `hsl(${30 + rnd() * 6}, ${55 + rnd() * 12}%, ${l}%)`;
      g.fillRect(x, z, pw, len);
      g.fillStyle = 'rgba(70,35,10,0.35)';
      g.fillRect(x, z, pw, 2);
      z += len;
    }
    g.fillStyle = 'rgba(70,35,10,0.25)';
    g.fillRect(x, 0, 1.5, S);
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(90,45,15,${rnd() * 0.08})`;
    g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 6 + rnd() * 30);
  }
  // painted key (lane)
  const lane = 4.9;
  const baseZ = -5.9;
  const ftZ = -0.15;
  g.fillStyle = 'rgba(165,18,28,0.88)';
  g.fillRect(X(-lane / 2), Z(baseZ), lane * m, (ftZ - baseZ) * m);
  // center court logo area hint (red circle far behind the player)
  g.strokeStyle = 'rgba(165,18,28,0.75)';
  g.lineWidth = 0.35 * m;
  g.beginPath();
  g.arc(X(0), Z(9.0), 2.0 * m, 0, Math.PI * 2);
  g.stroke();
  // lines
  g.strokeStyle = '#f6f1e7';
  g.lineWidth = 0.055 * m;
  g.strokeRect(X(-lane / 2), Z(baseZ), lane * m, (ftZ - baseZ) * m);
  g.beginPath();
  g.arc(X(0), Z(ftZ), 1.8 * m, 0, Math.PI); // free-throw circle (half behind the line, toward the player)
  g.stroke();
  g.setLineDash([0.35 * m, 0.25 * m]);
  g.beginPath();
  g.arc(X(0), Z(ftZ), 1.8 * m, Math.PI, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  // baseline + sideline + three-point arc
  g.beginPath();
  g.moveTo(X(-7.5), Z(baseZ));
  g.lineTo(X(7.5), Z(baseZ));
  g.moveTo(X(-7.5), Z(baseZ));
  g.lineTo(X(-7.5), Z(10));
  g.moveTo(X(7.5), Z(baseZ));
  g.lineTo(X(7.5), Z(10));
  g.stroke();
  g.beginPath();
  g.moveTo(X(-6.6), Z(baseZ));
  g.lineTo(X(-6.6), Z(-2.9));
  g.arc(X(0), Z(-4.3), 6.75 * m, Math.PI - 0.21, 0.21, true);
  g.lineTo(X(6.6), Z(baseZ));
  g.stroke();
  // lane hash marks
  for (const zz of [-4.1, -3.2, -2.3, -1.4]) {
    for (const sx of [-1, 1]) {
      g.fillStyle = '#f6f1e7';
      g.fillRect(X((sx * lane) / 2) + (sx > 0 ? 0 : -0.2 * m), Z(zz), 0.2 * m, 0.06 * m);
    }
  }
  const t = tex(c);
  t.anisotropy = 16;
  return t;
}

// ---------------------------------------------------------------- crowd backdrop
export function crowdTexture() {
  const W = 4096;
  const H = 1024;
  const [raw, g] = canvas(W, H);
  const rnd = mulberry(21);
  g.fillStyle = '#0d0806';
  g.fillRect(0, 0, W, H);
  const rows = 34;
  const top = H * 0.08;
  const bottom = H * 0.86;
  for (let r = 0; r < rows; r++) {
    const y = bottom - ((bottom - top) * r) / rows;
    const light = 1 - r / rows;
    // stand step
    g.fillStyle = `rgba(${40 + 40 * light},${18 + 15 * light},${12 + 8 * light},1)`;
    g.fillRect(0, y - 6, W, 10);
    let x = rnd() * 10;
    const step = 13 + r * 0.05;
    while (x < W) {
      const pick = rnd();
      const col =
        pick < 0.42 ? [190, 25, 35] : pick < 0.62 ? [235, 230, 220] : pick < 0.8 ? [25, 22, 22] : [60 + rnd() * 160, 60 + rnd() * 120, 60 + rnd() * 140];
      const b = 0.35 + 0.65 * light * (0.7 + rnd() * 0.3);
      g.fillStyle = `rgb(${col[0] * b},${col[1] * b},${col[2] * b})`;
      const up = rnd() < 0.25 ? 6 : 0; // standing / arms up
      g.beginPath();
      g.ellipse(x, y - 9 - up, 5.5, 8, 0, 0, Math.PI * 2);
      g.fill();
      const skin = [[120, 72, 45], [190, 140, 105], [80, 50, 32], [225, 185, 150]][Math.floor(rnd() * 4)];
      g.fillStyle = `rgb(${skin[0] * b},${skin[1] * b},${skin[2] * b})`;
      g.beginPath();
      g.arc(x, y - 20 - up, 3.6, 0, Math.PI * 2);
      g.fill();
      if (up && rnd() < 0.5) {
        g.fillRect(x - 6, y - 32 - up, 2, 10);
        g.fillRect(x + 4, y - 32 - up, 2, 10);
      }
      x += step * (0.8 + rnd() * 0.5);
    }
  }
  // phone lights / bokeh speckles
  for (let i = 0; i < 700; i++) {
    const y = top + rnd() * (bottom - top);
    g.fillStyle = `rgba(255,${200 + rnd() * 55},${150 + rnd() * 80},${0.5 + rnd() * 0.5})`;
    g.beginPath();
    g.arc(rnd() * W, y, 1.5 + rnd() * 2, 0, Math.PI * 2);
    g.fill();
  }
  // courtside LED boards
  const led = g.createLinearGradient(0, bottom + 12, 0, H);
  led.addColorStop(0, '#ff8a2a');
  led.addColorStop(0.5, '#c2281e');
  led.addColorStop(1, '#2a0a06');
  g.fillStyle = led;
  g.fillRect(0, bottom + 10, W, 52);
  g.fillStyle = 'rgba(255,240,210,0.9)';
  g.font = 'bold 34px Inter, sans-serif';
  g.textBaseline = 'middle';
  for (let x = 40; x < W; x += 520) g.fillText('CHAMPIONSHIP  •  FINALS', x, bottom + 36);
  g.fillStyle = '#0a0605';
  g.fillRect(0, bottom + 62, W, H - bottom - 62);

  // blur pass for depth of field
  const [c, g2] = canvas(W, H);
  g2.filter = 'blur(3.2px)';
  g2.drawImage(raw, 0, 0);
  g2.filter = 'none';
  // keep a faint sharp layer so it does not look like a smear
  g2.globalAlpha = 0.18;
  g2.drawImage(raw, 0, 0);
  const t = tex(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- glow + focus ring
export function glowTexture() {
  const [c, g] = canvas(256, 256);
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.18, 'rgba(255,255,255,0.65)');
  r.addColorStop(0.45, 'rgba(255,255,255,0.18)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return tex(c);
}

export function focusRingTexture() {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const cx = S / 2;
  g.strokeStyle = 'rgba(255,255,255,0.95)';
  g.shadowColor = 'rgba(255,255,255,0.9)';
  g.shadowBlur = 14;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(cx, cx, 300, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 3;
  g.setLineDash([22, 18]);
  g.beginPath();
  g.arc(cx, cx, 360, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 390, cx + Math.sin(a) * 390);
    g.lineTo(cx + Math.cos(a) * 455, cx + Math.sin(a) * 455);
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cx, 420, a - 0.28, a - 0.1);
    g.stroke();
    g.beginPath();
    g.arc(cx, cx, 420, a + 0.1, a + 0.28);
    g.stroke();
  }
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI * 2) / 72;
    const l = i % 6 === 0 ? 22 : 10;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 318, cx + Math.sin(a) * 318);
    g.lineTo(cx + Math.cos(a) * (318 + l), cx + Math.sin(a) * (318 + l));
    g.stroke();
  }
  return tex(c);
}
