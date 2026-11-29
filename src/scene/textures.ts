import * as THREE from 'three';
import {hash} from '../timeline';

const cache = new Map<string, THREE.Texture>();

function make(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

let seed = 1;
const rnd = () => hash(seed++ * 1.37);

// ---------------- Parkett mit Spielfeld-Markierungen ----------------
// Fläche: x ∈ [-9.62, 9.62], z ∈ [-7.8, 24.85]  (100 px pro Meter)
export const FLOOR = {x0: -9.62, x1: 9.62, z0: -7.8, z1: 24.85};
export function courtTexture() {
  const PX = 100;
  const W = Math.round((FLOOR.x1 - FLOOR.x0) * PX);
  const H = Math.round((FLOOR.z1 - FLOOR.z0) * PX);
  return make('court', W, H, (c) => {
    const X = (x: number) => (x - FLOOR.x0) * PX;
    const Z = (z: number) => (z - FLOOR.z0) * PX;
    // Planken längs z
    const plank = 7;
    for (let col = 0; col * plank < W; col++) {
      let y = -rnd() * 300;
      while (y < H) {
        const len = 140 + rnd() * 260;
        const l = 0.82 + rnd() * 0.22;
        const hue = 30 + rnd() * 6;
        c.fillStyle = `hsl(${hue + 4}, ${46 + rnd() * 10}%, ${58 * l}%)`;
        c.fillRect(col * plank, y, plank, len);
        c.fillStyle = 'rgba(60,30,10,0.35)';
        c.fillRect(col * plank, y, plank, 1);
        y += len;
      }
      c.fillStyle = 'rgba(70,35,12,0.18)';
      c.fillRect(col * plank, 0, 1, H);
    }
    // Maserung
    for (let i = 0; i < 9000; i++) {
      c.strokeStyle = `rgba(${rnd() < 0.5 ? '90,45,15' : '255,220,170'},${0.04 + rnd() * 0.05})`;
      c.lineWidth = 0.6 + rnd();
      const x = rnd() * W;
      const y = rnd() * H;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + rnd() * 2 - 1, y + 30, x + rnd() * 2 - 1, y + 60, x + rnd() * 2 - 1, y + 90 + rnd() * 80);
      c.stroke();
    }
    // Außenbereich (Apron) dunkler rot
    c.fillStyle = 'rgba(110,18,22,0.78)';
    c.fillRect(0, 0, W, Z(-5.8));
    c.fillRect(0, Z(22.85), W, H);
    c.fillRect(0, 0, X(-7.62), H);
    c.fillRect(X(7.62), 0, W, H);

    const line = (w = 5) => {
      c.strokeStyle = 'rgba(250,246,236,0.95)';
      c.lineWidth = w;
    };
    const drawEnd = (base: number, dir: number) => {
      const bz = (d: number) => Z(base + dir * d);
      // Zone rot
      c.fillStyle = 'rgba(165,20,30,0.82)';
      c.fillRect(X(-2.45), Math.min(bz(0), bz(5.8)), 4.9 * PX, 5.8 * PX);
      line();
      c.strokeRect(X(-2.45), Math.min(bz(0), bz(5.8)), 4.9 * PX, 5.8 * PX);
      // Freiwurfkreis
      c.beginPath();
      c.arc(X(0), bz(5.8), 1.8 * PX, 0, Math.PI * 2);
      c.stroke();
      // Dreier-Linie
      const cz = base + dir * 1.575;
      c.beginPath();
      const ang = Math.asin(6.6 / 6.75);
      if (dir > 0) c.arc(X(0), Z(cz), 6.75 * PX, Math.PI / 2 - ang, Math.PI / 2 + ang);
      else c.arc(X(0), Z(cz), 6.75 * PX, -Math.PI / 2 - ang, -Math.PI / 2 + ang);
      c.stroke();
      const zEnd = cz + dir * Math.cos(ang) * 6.75;
      c.beginPath();
      c.moveTo(X(-6.6), bz(0));
      c.lineTo(X(-6.6), Z(zEnd));
      c.moveTo(X(6.6), bz(0));
      c.lineTo(X(6.6), Z(zEnd));
      c.stroke();
      // Hash-Marks
      for (const d of [1.75, 2.6, 3.45, 4.3]) {
        c.beginPath();
        c.moveTo(X(-2.45), bz(d));
        c.lineTo(X(-2.65), bz(d));
        c.moveTo(X(2.45), bz(d));
        c.lineTo(X(2.65), bz(d));
        c.stroke();
      }
    };
    drawEnd(-5.8, 1);
    drawEnd(22.85, -1);
    line(6);
    c.strokeRect(X(-7.62), Z(-5.8), 15.24 * PX, 28.65 * PX);
    // Mittellinie + Mittelkreis
    const mz = (-5.8 + 22.85) / 2;
    c.beginPath();
    c.moveTo(X(-7.62), Z(mz));
    c.lineTo(X(7.62), Z(mz));
    c.stroke();
    c.fillStyle = 'rgba(165,20,30,0.85)';
    c.beginPath();
    c.arc(X(0), Z(mz), 1.8 * PX, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.save();
    c.translate(X(0), Z(mz));
    c.fillStyle = 'rgba(250,246,236,0.95)';
    c.font = 'bold 64px Inter, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('CHICAGO', 0, 0);
    c.restore();
    // Grundlinien-Schrift
    c.save();
    c.translate(X(0), Z(-6.7));
    c.fillStyle = 'rgba(250,240,225,0.85)';
    c.font = 'bold 70px Inter, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('C H I C A G O', 0, 0);
    c.restore();
  });
}

// ---------------- Trikot ----------------
// Lathe-UV: u=0.5 zeigt nach -z (vorn), v=1 oben
export function jerseyTexture() {
  return make('jersey', 1024, 512, (c, w, h) => {
    c.fillStyle = '#c4122f';
    c.fillRect(0, 0, w, h);
    // feine Mesh-Struktur
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.04})`;
      c.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    // weiße Kante oben (Ausschnitt & Armlöcher) + Seitenstreifen
    c.fillStyle = '#f5f1e8';
    c.fillRect(0, 0, w, 26);
    c.fillStyle = '#111';
    c.fillRect(0, 26, w, 6);
    for (const x of [w * 0.25, w * 0.75]) {
      c.fillStyle = '#f5f1e8';
      c.fillRect(x - 16, 0, 32, h);
      c.fillStyle = '#111';
      c.fillRect(x - 4, 0, 8, h);
    }
    c.fillStyle = '#f5f1e8';
    c.fillRect(0, h - 18, w, 18);
    const outlined = (text: string, x: number, y: number, size: number, arc = 0) => {
      c.save();
      c.font = `900 ${size}px "Inter Display", Inter, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (arc) {
        const chars = text.split('');
        const total = chars.length;
        chars.forEach((ch, i) => {
          const a = (i - (total - 1) / 2) * arc;
          c.save();
          c.translate(x + Math.sin(a) * 900, y - Math.cos(a) * 900 + 900);
          c.rotate(a);
          c.lineWidth = 14;
          c.strokeStyle = '#111';
          c.strokeText(ch, 0, 0);
          c.lineWidth = 8;
          c.strokeStyle = '#f5f1e8';
          c.fillStyle = '#c4122f';
          c.strokeText(ch, 0, 0);
          c.fillStyle = '#f5f1e8';
          c.fillText(ch, 0, 0);
          c.restore();
        });
      } else {
        c.lineWidth = 16;
        c.strokeStyle = '#111';
        c.strokeText(text, x, y);
        c.lineWidth = 7;
        c.strokeStyle = '#f5f1e8';
        c.fillStyle = '#f5f1e8';
        c.fillText(text, x, y);
      }
      c.restore();
    };
    outlined('CHICAGO', w * 0.5, 150, 66, 0.052);
    outlined('10', w * 0.5, 300, 160);
    // Rücken (u = 0 / 1)
    outlined('10', 0, 230, 200);
    outlined('10', w, 230, 200);
  });
}

export function shortsTexture() {
  return make('shorts', 512, 256, (c, w, h) => {
    c.fillStyle = '#c4122f';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f5f1e8';
    c.fillRect(0, 0, w, 22);
    for (const x of [w * 0.25, w * 0.75]) c.fillRect(x - 10, 0, 20, h);
    c.fillStyle = '#111';
    for (const x of [w * 0.25, w * 0.75]) c.fillRect(x - 3, 0, 6, h);
  });
}

// ---------------- Basketball ----------------
export function ballTexture() {
  return make('ball', 1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c9561a');
    g.addColorStop(0.5, '#de6d22');
    g.addColorStop(1, '#c9561a');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40000; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(90,30,5,0.18)' : 'rgba(255,190,130,0.12)';
      c.beginPath();
      c.arc(rnd() * w, rnd() * h, 1.2 + rnd(), 0, 6.283);
      c.fill();
    }
    c.strokeStyle = '#1a0d06';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(0, h / 2);
    c.lineTo(w, h / 2);
    c.stroke();
    for (const x of [w * 0.25, w * 0.75]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (const cx of [0, w * 0.5, w]) {
      c.beginPath();
      for (let y = 0; y <= h; y += 4) {
        const v = y / h;
        const x = cx + Math.sin(v * Math.PI) * w * 0.17 * (cx === w ? -1 : 1) * (cx === w * 0.5 ? 0 : 1);
        if (y === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
      if (cx === w * 0.5) {
        for (const s of [-1, 1]) {
          c.beginPath();
          for (let y = 0; y <= h; y += 4) {
            const v = y / h;
            const x = cx + s * Math.sin(v * Math.PI) * w * 0.17;
            if (y === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
          }
          c.stroke();
        }
      }
    }
  });
}

// ---------------- Lichteffekte ----------------
export function glowTexture() {
  return make('glow', 256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.12, 'rgba(255,240,210,0.85)');
    g.addColorStop(0.35, 'rgba(255,200,130,0.25)');
    g.addColorStop(1, 'rgba(255,160,80,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

export function ringTexture() {
  return make('ring', 512, 512, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,170,60,0)');
    g.addColorStop(0.78, 'rgba(255,170,60,0)');
    g.addColorStop(0.86, 'rgba(255,190,90,0.35)');
    g.addColorStop(0.9, 'rgba(255,236,190,1)');
    g.addColorStop(0.94, 'rgba(255,180,80,0.35)');
    g.addColorStop(1, 'rgba(255,150,50,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

export function beamTexture() {
  return make('beam', 64, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,225,170,0.9)');
    g.addColorStop(0.6, 'rgba(255,200,130,0.35)');
    g.addColorStop(1, 'rgba(255,190,120,0.05)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

export function ledTexture() {
  return make('led', 2048, 128, (c, w, h) => {
    c.fillStyle = '#1a0503';
    c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#ff3b1f');
    g.addColorStop(0.5, '#ffb347');
    g.addColorStop(1, '#ff3b1f');
    c.fillStyle = g;
    c.font = '900 84px "Inter Display", Inter, sans-serif';
    c.textBaseline = 'middle';
    let x = 20;
    while (x < w) {
      c.fillText('CHICAGO  ★  DEFENSE  ★', x, h / 2 + 4);
      x += c.measureText('CHICAGO  ★  DEFENSE  ★').width + 40;
    }
    c.fillStyle = 'rgba(0,0,0,0.35)';
    for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
  });
}

export function scoreTexture(final: boolean) {
  return make('score' + final, 512, 320, (c, w, h) => {
    c.fillStyle = '#0b0605';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ff9a3c';
    c.lineWidth = 6;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '800 46px Inter, sans-serif';
    c.fillStyle = '#ffd7a0';
    c.fillText('CHI', w * 0.27, 70);
    c.fillText('VIS', w * 0.73, 70);
    c.font = '900 120px "Inter Display", Inter, sans-serif';
    c.fillStyle = '#ff4a2a';
    c.fillText(final ? '100' : '99', w * 0.27, 175);
    c.fillStyle = '#ffd7a0';
    c.fillText('100', w * 0.73, 175);
    c.font = '700 40px Inter, sans-serif';
    c.fillStyle = '#ffb347';
    c.fillText('4TH  0:00.8', w / 2, 272);
  });
}

export function socksTexture() {
  return make('socks', 128, 256, (c, w, h) => {
    c.fillStyle = '#f4f1ea';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c4122f';
    c.fillRect(0, 26, w, 22);
    c.fillRect(0, 62, w, 22);
  });
}
