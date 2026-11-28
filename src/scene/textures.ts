import * as THREE from 'three';
import {rand} from './math';

const FONT = '"Inter Display", "Inter", "Liberation Sans", sans-serif';

const cache = new Map<string, THREE.Texture>();
function cached(key: string, make: () => THREE.Texture) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key)!;
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Jersey wrap for a cylinder whose front is at u = 0.5 */
export function jerseyTexture(base: string, trim: string, team: string, num: string) {
  return cached(`j-${base}-${team}-${num}`, () => {
    const W = 1024;
    const H = 512;
    const [c, g] = canvas(W, H);
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    // subtle fabric mesh
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `rgba(0,0,0,${0.03 + rand(i) * 0.04})`;
      g.fillRect(rand(i * 3.1) * W, rand(i * 7.7) * H, 2, 2);
    }
    // side panels
    for (const u of [0.25, 0.75]) {
      g.fillStyle = trim;
      g.fillRect(u * W - 22, 0, 44, H);
      g.fillStyle = base;
      g.fillRect(u * W - 8, 0, 16, H);
    }
    // collar + hem bands
    g.fillStyle = trim;
    g.fillRect(0, 0, W, 22);
    g.fillRect(0, H - 16, W, 16);

    const drawText = (txt: string, x: number, y: number, size: number) => {
      g.font = `900 ${size}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = size * 0.16;
      g.strokeStyle = trim === '#ffffff' ? '#111111' : '#ffffff';
      g.strokeStyle = 'rgba(0,0,0,0.85)';
      g.strokeText(txt, x, y);
      g.fillStyle = trim;
      g.fillText(txt, x, y);
    };
    // front (u=.5)
    g.save();
    g.translate(W * 0.5, 0);
    g.scale(0.9, 1);
    drawText(team, 0, 120, 64);
    g.restore();
    drawText(num, W * 0.5, 290, 210);
    // back (u=0 / u=1)
    drawText(num, 0, 230, 230);
    drawText(num, W, 230, 230);
    return tex(c);
  });
}

export function ballTexture() {
  return cached('ball', () => {
    const W = 512;
    const H = 256;
    const [c, g] = canvas(W, H);
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#d9662a');
    grd.addColorStop(0.5, '#e8762f');
    grd.addColorStop(1, '#c95a22');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(90,30,0,${rand(i) * 0.18})`;
      g.beginPath();
      g.arc(rand(i * 1.3) * W, rand(i * 2.9) * H, 1.2, 0, 7);
      g.fill();
    }
    g.strokeStyle = '#1b0e08';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, H / 2);
    g.lineTo(W, H / 2);
    for (const u of [0, 0.5]) {
      g.moveTo(u * W + 2, 0);
      g.lineTo(u * W + 2, H);
    }
    g.stroke();
    for (const u of [0.25, 0.75]) {
      g.beginPath();
      for (let y = 0; y <= H; y += 4) {
        const k = y / H;
        const x = u * W + Math.sin(k * Math.PI) * 70 * (u === 0.25 ? 1 : -1);
        if (y === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    return tex(c);
  });
}

/** Court floor: maps x in [-14,14], z in [-4,20] */
export const COURT = {x0: -14, x1: 14, z0: -4, z1: 20};
export function courtTexture() {
  return cached('court', () => {
    const PX = 110; // pixels per meter
    const W = (COURT.x1 - COURT.x0) * PX;
    const H = (COURT.z1 - COURT.z0) * PX;
    const [c, g] = canvas(W, H);
    const X = (x: number) => (x - COURT.x0) * PX;
    const Z = (z: number) => (z - COURT.z0) * PX;
    // planks
    const plank = 0.075 * PX;
    for (let i = 0; i * plank < W; i++) {
      let z = -rand(i) * 3 * PX;
      while (z < H) {
        const len = (1.6 + rand(i * 13 + z) * 2.5) * PX;
        const r = rand(i * 7 + z * 0.01);
        const l = 50 + r * 9;
        g.fillStyle = `hsl(${30 + r * 6}, ${52 + r * 12}%, ${l}%)`;
        g.fillRect(i * plank, z, plank, len);
        // grain
        g.strokeStyle = `rgba(120,60,20,0.10)`;
        g.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const gx = i * plank + rand(i + k * 9 + z) * plank;
          g.beginPath();
          g.moveTo(gx, z);
          g.lineTo(gx + (rand(k + i) - 0.5) * 4, z + len);
          g.stroke();
        }
        g.fillStyle = 'rgba(70,35,10,0.35)';
        g.fillRect(i * plank, z, plank, 2);
        z += len;
      }
      g.fillStyle = 'rgba(70,35,10,0.25)';
      g.fillRect(i * plank, 0, 1.5, H);
    }
    // painted key
    g.fillStyle = 'rgba(150,20,30,0.82)';
    g.fillRect(X(-2.45), Z(-1.575), 4.9 * PX, 5.8 * PX);
    // outside 3pt subtle tint
    // lines
    g.strokeStyle = '#fbf7ef';
    g.lineWidth = 0.05 * PX;
    g.lineCap = 'butt';
    // baseline
    g.beginPath();
    g.moveTo(X(-7.5), Z(-1.575));
    g.lineTo(X(7.5), Z(-1.575));
    g.stroke();
    g.strokeRect(X(-2.45), Z(-1.575), 4.9 * PX, 5.8 * PX);
    // free throw circle
    g.beginPath();
    g.arc(X(0), Z(4.225), 1.8 * PX, 0, Math.PI);
    g.stroke();
    g.setLineDash([0.3 * PX, 0.25 * PX]);
    g.beginPath();
    g.arc(X(0), Z(4.225), 1.8 * PX, Math.PI, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    // restricted arc
    g.beginPath();
    g.arc(X(0), Z(0), 1.25 * PX, 0, Math.PI);
    g.stroke();
    // three point line
    const r = 6.75;
    const cx = 6.6;
    const zc = Math.sqrt(r * r - cx * cx);
    const a0 = Math.atan2(zc, cx);
    g.beginPath();
    g.moveTo(X(cx), Z(-1.575));
    g.lineTo(X(cx), Z(zc));
    g.arc(X(0), Z(0), r * PX, a0, Math.PI - a0);
    g.lineTo(X(-cx), Z(-1.575));
    g.stroke();
    // half court
    g.beginPath();
    g.moveTo(X(-7.5), Z(12.425));
    g.lineTo(X(7.5), Z(12.425));
    g.stroke();
    g.beginPath();
    g.arc(X(0), Z(12.425), 1.8 * PX, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = 'rgba(150,20,30,0.75)';
    g.beginPath();
    g.arc(X(0), Z(12.425), 1.7 * PX, 0, Math.PI * 2);
    g.fill();
    // sidelines
    g.beginPath();
    g.moveTo(X(-7.5), Z(-1.575));
    g.lineTo(X(-7.5), Z(20));
    g.moveTo(X(7.5), Z(-1.575));
    g.lineTo(X(7.5), Z(20));
    g.stroke();
    // apron outside the court darker
    g.fillStyle = 'rgba(60,20,10,0.45)';
    g.fillRect(0, 0, X(-7.5), H);
    g.fillRect(X(7.5), 0, W - X(7.5), H);
    g.fillRect(0, 0, W, Z(-1.575));
    // varnish sheen vignette
    const vg = g.createRadialGradient(X(0), Z(6), 2 * PX, X(0), Z(6), 16 * PX);
    vg.addColorStop(0, 'rgba(255,220,160,0.10)');
    vg.addColorStop(1, 'rgba(40,15,5,0.35)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    return tex(c);
  });
}

/** Blurred packed crowd for a cylindrical wall. variant 0 = seated, 1 = cheering */
export function crowdTexture(variant: number) {
  return cached(`crowd-${variant}`, () => {
    const W = 4096;
    const H = 1024;
    const [src, g] = canvas(W, H);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#120a08');
    bg.addColorStop(1, '#3a2016');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const palette = ['#c8102e', '#e8e2d6', '#b5121b', '#1f1f24', '#d9a441', '#8a1c22', '#f1ece3', '#2a4a8a', '#a33', '#e6d3b3'];
    const skins = ['#5a3420', '#8a5a3c', '#c48a63', '#e2b08c', '#3e2416', '#a7704c'];
    const rows = 16;
    for (let r = 0; r < rows; r++) {
      const y = 40 + r * ((H - 30) / rows);
      const scale = 0.55 + (r / rows) * 0.6;
      const step = 34 * scale;
      for (let x = -20, i = 0; x < W + 20; x += step * (0.85 + rand(r * 99 + i) * 0.3), i++) {
        const s = r * 1000 + i;
        const col = palette[Math.floor(rand(s) * palette.length)];
        const skin = skins[Math.floor(rand(s + 5) * skins.length)];
        const bob = variant === 1 ? -rand(s + 2) * 14 * scale : 0;
        const light = 0.55 + (r / rows) * 0.45;
        g.globalAlpha = light;
        // body
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(x, y + 26 * scale + bob, 14 * scale, 20 * scale, 0, 0, 7);
        g.fill();
        // arms up when cheering
        if (variant === 1 && rand(s + 9) > 0.25) {
          g.strokeStyle = skin;
          g.lineWidth = 6 * scale;
          g.beginPath();
          g.moveTo(x - 9 * scale, y + 16 * scale + bob);
          g.lineTo(x - 16 * scale, y - 18 * scale + bob);
          g.moveTo(x + 9 * scale, y + 16 * scale + bob);
          g.lineTo(x + 16 * scale, y - 18 * scale + bob);
          g.stroke();
        }
        // head
        g.fillStyle = skin;
        g.beginPath();
        g.arc(x, y + bob, 10 * scale, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    // railings
    g.fillStyle = 'rgba(20,10,6,0.9)';
    g.fillRect(0, H - 60, W, 60);
    g.fillStyle = '#c8102e';
    g.fillRect(0, H - 64, W, 8);
    // blur to fake depth of field
    const [c, g2] = canvas(W, H);
    g2.filter = 'blur(7px)';
    g2.drawImage(src, 0, 0);
    g2.filter = 'none';
    // warm bokeh
    for (let i = 0; i < 160; i++) {
      const x = rand(i * 4.1 + variant * 0.01) * W;
      const y = rand(i * 9.3) * H * 0.9;
      const rr = 6 + rand(i * 2.2) * 22;
      const grd = g2.createRadialGradient(x, y, 0, x, y, rr);
      const warm = rand(i) > 0.3;
      grd.addColorStop(0, warm ? 'rgba(255,214,150,0.45)' : 'rgba(255,255,255,0.35)');
      grd.addColorStop(1, 'rgba(255,200,120,0)');
      g2.fillStyle = grd;
      g2.beginPath();
      g2.arc(x, y, rr, 0, 7);
      g2.fill();
    }
    const t = tex(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    return t;
  });
}

/** Glow text label */
export function labelTexture(text: string, color = '#ffd27a') {
  return cached(`label-${text}-${color}`, () => {
    const [c, g] = canvas(1024, 256);
    g.font = `900 120px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = color;
    g.shadowBlur = 40;
    g.fillStyle = 'rgba(20,8,2,0.75)';
    g.beginPath(); g.roundRect(40, 40, 944, 176, 88); g.fill();
    g.fillStyle = color;
    g.fillText(text, 512, 128);
    g.shadowBlur = 0;
    g.fillStyle = '#fffaf0';
    g.fillText(text, 512, 128);
    return tex(c);
  });
}

/** Soft radial glow sprite */
export function glowTexture() {
  return cached('glow', () => {
    const [c, g] = canvas(256, 256);
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    return tex(c);
  });
}

/** Vertical fade for light cones */
export function coneTexture() {
  return cached('cone', () => {
    const [c, g] = canvas(32, 256);
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, 'rgba(255,255,255,0.9)');
    grd.addColorStop(0.5, 'rgba(255,255,255,0.3)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 256);
    return tex(c);
  });
}
