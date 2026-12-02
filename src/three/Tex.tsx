import * as THREE from 'three';

/** Prozedurale Oberflächen-Texturen (Asphalt, Beton, Gras, Holz, Stoff …), einmal erzeugt und gecacht */
const cache = new Map<string, THREE.CanvasTexture>();

type Kind = 'noise' | 'asphalt' | 'concrete' | 'grass' | 'siding' | 'brick' | 'marble' | 'cloth' | 'tiles' | 'wood';

let seed = 1;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export function tex(kind: Kind, base: string, repeat: [number, number] = [1, 1], amt = 0.18): THREE.CanvasTexture {
  const key = `${kind}|${base}|${repeat.join('x')}|${amt}`;
  const hit = cache.get(key);
  if (hit) return hit;
  seed = 12345 + kind.length * 31;
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const g = cv.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  const c = new THREE.Color(base);
  const shade = (k: number) => `rgb(${Math.min(255, c.r * 255 * k) | 0},${Math.min(255, c.g * 255 * k) | 0},${Math.min(255, c.b * 255 * k) | 0})`;
  // Grundrauschen
  const n = kind === 'grass' ? 9000 : kind === 'siding' ? 1200 : 6000;
  for (let i = 0; i < n; i++) {
    const k = 1 + (rnd() - 0.5) * amt * 2;
    g.fillStyle = shade(k);
    const s = kind === 'asphalt' ? 1 + rnd() * 2 : kind === 'grass' ? 1 : 1 + rnd() * 3;
    if (kind === 'grass') g.fillRect(rnd() * S, rnd() * S, 1, 3 + rnd() * 4);
    else g.fillRect(rnd() * S, rnd() * S, s, s);
  }
  // großflächige Flecken
  for (let i = 0; i < (kind === 'siding' ? 6 : 18); i++) {
    g.fillStyle = shade(1 + (rnd() - 0.6) * amt);
    g.globalAlpha = 0.25;
    g.beginPath();
    g.ellipse(rnd() * S, rnd() * S, 10 + rnd() * 50, 10 + rnd() * 40, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  if (kind === 'asphalt' || kind === 'concrete') {
    g.strokeStyle = shade(0.6);
    g.lineWidth = 1;
    for (let i = 0; i < (kind === 'asphalt' ? 6 : 3); i++) {
      g.beginPath();
      let x = rnd() * S, y = rnd() * S;
      g.moveTo(x, y);
      for (let j = 0; j < 6; j++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.5) * 40; g.lineTo(x, y); }
      g.stroke();
    }
    if (kind === 'concrete') {
      g.strokeStyle = shade(0.75); g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.moveTo(0, 0); g.lineTo(0, S); g.stroke();
    }
  }
  if (kind === 'siding') {
    for (let y = 0; y < S; y += 32) {
      g.fillStyle = shade(0.78); g.fillRect(0, y, S, 3);
      g.fillStyle = shade(1.08); g.fillRect(0, y + 3, S, 2);
    }
  }
  if (kind === 'brick') {
    for (let y = 0; y < S; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < S; x += 64) {
      g.fillStyle = shade(0.85 + rnd() * 0.3); g.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  if (kind === 'tiles' || kind === 'marble') {
    if (kind === 'marble') {
      g.strokeStyle = shade(0.82); g.globalAlpha = 0.5;
      for (let i = 0; i < 10; i++) {
        g.lineWidth = 0.5 + rnd() * 1.5;
        g.beginPath(); let x = rnd() * S, y = 0; g.moveTo(x, y);
        while (y < S) { x += (rnd() - 0.5) * 30; y += 10 + rnd() * 20; g.lineTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.strokeStyle = shade(0.7); g.lineWidth = 2;
    g.strokeRect(0, 0, S, S);
  }
  if (kind === 'wood') {
    for (let y = 0; y < S; y += 3) {
      g.fillStyle = shade(0.9 + Math.sin(y * 0.3 + rnd()) * 0.08); g.fillRect(0, y, S, 2);
    }
  }
  if (kind === 'cloth') {
    for (let y = 0; y < S; y += 2) { g.fillStyle = shade(0.94); g.fillRect(0, y, S, 1); }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

/** Text-/Graffiti-Textur */
export function textTex(text: string, color: string, bg = 'transparent', font = 'bold 90px Inter', w = 512, h = 160, rotate = -0.05): THREE.CanvasTexture {
  const key = `txt|${text}|${color}|${bg}|${font}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!;
  if (bg !== 'transparent') { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.translate(w / 2, h / 2); g.rotate(rotate);
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(text, 0, 0);
  g.fillStyle = color; g.fillText(text, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}
