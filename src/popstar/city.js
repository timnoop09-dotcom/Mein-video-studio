// City: ground plane, skyscraper boxes, cars, pedestrians, trees (all projected through the camera).
(function () {
  const { f, poly, mix, shade, clamp, rng, smoothstep, lerp } = E;
  let HAZE = '#d3e9f8';
  const setHaze = (c) => { HAZE = c; };
  let NIGHT = 0;
  const setNight = (n) => { NIGHT = n; };
  const N = (c) => (NIGHT > 0 ? mix(c, '#121534', 0.62 * NIGHT) : c);
  const NEON = ['#ff3fa4', '#38e1ff', '#b14bff', '#ffd23f', '#3dff9e', '#ff6a3d'];
  const ROAD_HALF = 280, WALK_EDGE = 440;
  const GAP = [-6200, 1900]; // open plaza around the star (main avenue)
  const SIDE_AVES = [-8600, -4300, 4300, 8600]; // secondary avenues (x centre), half width 260
  const CROSS = 3400; // cross street spacing along z

  const STYLES = [
    { base: '#f2a477', win: 'w1' }, { base: '#3fb6b0', win: 'w2' }, { base: '#f5e2bf', win: 'w1' },
    { base: '#5aa2e6', win: 'w3' }, { base: '#f17c6e', win: 'w1' }, { base: '#8fd3b8', win: 'w2' },
    { base: '#a99be3', win: 'w3' }, { base: '#f3c64f', win: 'w1' }, { base: '#7cc6f2', win: 'w3' },
    { base: '#e9eef5', win: 'w2' },
  ];

  const haze = (dz) => clamp(1 - Math.exp(-dz / 34000), 0, 0.9);

  let TLREF = null;
  function buildCity(S, TL) {
    TLREF = TL;
    const r = rng(7);
    const buildings = [];
    const parks = [];
    const pickH = (z, x) => {
      let h = 1800 + Math.pow(r(), 1.3) * 4800;
      if (z > 15000 && r() < 0.18) h = 7500 + r() * 4500;
      if (z > GAP[1] && z < GAP[1] + 9000) h = 3000 + r() * 2800; // skyline right behind her
      if (z < GAP[0]) h = 700 + Math.pow(r(), 1.5) * 1900; // low-rise near the camera: we look over the rooftops
      if (Math.abs(x) > 4000 && z < 20000) h *= 0.8;
      return h;
    };
    const add = (xa, xb, z0, z1, h) => {
      const st = STYLES[Math.floor(r() * STYLES.length)];
      buildings.push({ kind: 'b', xa, xb, z0, z1, h, st, spire: h > 7500 && r() < 0.6, roof: r() < 0.7 ? [0.2 + r() * 0.3, 0.2 + r() * 0.3] : null,
        neon: r() < 0.5 ? { col: NEON[Math.floor(r() * NEON.length)], y: 0.08 + r() * 0.5, v: r() < 0.35 } : null });
    };
    // main avenue: continuous street walls
    for (const side of [-1, 1]) {
      let z = -70000 + r() * 800;
      while (z < 150000) {
        const depth = 1000 + r() * 1300;
        if (z + depth > GAP[0] && z < GAP[1]) { z = GAP[1] + r() * 200; continue; }
        const w = 1200 + r() * 2200;
        const h = pickH(z, side * WALK_EDGE);
        add(side > 0 ? WALK_EDGE : -WALK_EDGE - w, side > 0 ? WALK_EDGE + w : -WALK_EDGE, z, z + depth, h);
        z += depth + 60 + r() * 260;
      }
    }
    // city grid beyond: blocks between side avenues and cross streets
    const colEdges = [[-15000, -8900], [-8300, -4600], [4600, 8300], [8900, 15000]];
    for (const [xl, xr] of colEdges) {
      for (let zb = -64600; zb < 70000; zb += CROSS) {
        const z0 = zb + 220, z1 = zb + CROSS - 220;
        if (z1 > GAP[0] - 1000 && z0 < GAP[1] + 600 && Math.abs(xl) < 5000 && r() < 0.5) { parks.push([xl, xr, z0, z1]); continue; } // a little park by the plaza
        // split block into 1-3 buildings along x and 1-2 along z
        const nx = 1 + Math.floor(r() * 3), nz = 1 + Math.floor(r() * 2);
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          const xa = xl + ((xr - xl) * i) / nx + 40, xb = xl + ((xr - xl) * (i + 1)) / nx - 40;
          const za = z0 + ((z1 - z0) * j) / nz + 40, zb2 = z0 + ((z1 - z0) * (j + 1)) / nz - 40;
          add(xa, xb, za, zb2, pickH(za, (xa + xb) / 2));
        }
      }
    }

    // Trees along sidewalks
    const trees = [];
    for (const side of [-1, 1]) {
      for (let z = -60000; z < 60000; z += 900 + r() * 500) {
        if (z > GAP[0] + 300 && z < GAP[1] - 300) continue;
        if (S.clearZ && z > S.clearZ[0] && z < S.clearZ[1]) continue;
        trees.push({ kind: 't', x: side * (380 + r() * 20), z, s: 0.85 + r() * 0.35, hue: r() });
      }
    }
    for (const [xl, xr, z0, z1] of parks) {
      for (let k = 0; k < 14; k++) trees.push({ kind: 't', x: xl + 300 + r() * (xr - xl - 600), z: z0 + 300 + r() * (z1 - z0 - 600), s: 1.6 + r() * 1.2, hue: r() });
    }
    // street lamps (night scenes)
    const lamps = [];
    if (S.theme && S.theme.night) {
      for (const side of [-1, 1]) for (let z = -40000; z < 40000; z += 1100) {
        if (z > GAP[0] - 200 && z < GAP[1] + 200) continue;
        if (S.clearZ && z + side * 300 > S.clearZ[0] && z + side * 300 < S.clearZ[1]) continue;
        lamps.push({ kind: 'l', side, x: side * 315, z: z + side * 300 });
      }
    }
    // plaza trees in planters
    for (const p of [[-900, -1500], [900, -1700], [-1200, 1400], [1100, 1200], [-2000, -3800], [2100, -3400]]) {
      trees.push({ kind: 't', x: p[0], z: p[1], s: 1.1, hue: r() });
    }

    // Cars: one-way avenue toward the camera. Traffic catches up with her as she shrinks and
    // overtakes her once she is small enough; at the end a red light queues cars behind her.
    const DUR = S.meta.duration;
    const stop = TL.endZ + S.traffic.stopBehindEnd;
    const tRed = S.traffic.red;
    const footprint = (h, carH) => (carH > 0.38 * h ? [0, 0.14 * h] : [0.018 * h, 0.085 * h]);
    const cars = [];
    const carColors = ['#ffcc2e', '#ff5a5f', '#ffffff', '#2f7de1', '#ffcc2e', '#26c6a6', '#ff8a3d', '#f4f4f4', '#7a5cff', '#ffcc2e'];
    for (const lx of [70, 210, -70, -210]) {
      const list = [];
      let z = -60000 + r() * 400;
      while (z < 60000) {
        const v = 480 + r() * 150;
        const bus = r() < 0.12;
        list.push({ kind: 'c', lane: { x: lx, dir: -1 }, x: lx + (r() - 0.5) * 10, z0: z, v, color: carColors[Math.floor(r() * carColors.length)], bus, len: bus ? 480 : 190 });
        z += 350 + r() * 1100 + (bus ? 300 : 0);
      }
      list.sort((a, b) => a.z0 - b.z0);
      let qpos = stop;
      for (const c of list) {
        if (c.z0 - c.v * tRed > stop) {
          if (c.bus && qpos - stop < 2600) { c.bus = false; c.len = 190; }
          c.stopAt = qpos;
          qpos += c.len + 70 + r() * 40;
        }
        // last moment it passes her (so it can speed off afterwards)
        let tp = null, ok = true, prevBehind = null;
        const carH = c.bus ? 128 : 64;
        for (let t = 0; t <= DUR; t += 0.05) {
          const zc = carZ(c, t), zh = TL.herZ(t), h = TL.heightAt(t);
          if (Math.abs(zc - zh) < c.len * 0.5 + 120) {
            const [i0, i1] = footprint(h, carH);
            const cx0 = Math.abs(c.x) - 40, cx1 = Math.abs(c.x) + 40;
            if (cx1 > i0 && cx0 < i1) { ok = false; break; }
          }
          const behind = zc >= zh - 200;
          if (c.stopAt === undefined && prevBehind === true && !behind) tp = t;
          prevBehind = behind;
        }
        if (!ok) continue;
        c.tp = tp;
        cars.push(c);
      }
    }

    // Pedestrians
    const peds = [];
    const shirt = ['#ff4f7b', '#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#ef476f', '#ffffff', '#fb5607', '#118ab2', '#f15bb5'];
    const skin = ['#f6cfb3', '#e0ac85', '#b97a56', '#8d5a3b', '#f3d2be', '#5c3a26'];
    const hair = ['#2b1b12', '#5b3a1e', '#111', '#c98b3c', '#8a4b2a', '#e7c25a'];
    for (let i = 0; i < 260; i++) {
      const side = r() < 0.5 ? -1 : 1;
      peds.push({
        kind: 'p', x: side * (300 + r() * 120), z0: -40000 + r() * 64000, v: (r() < 0.5 ? -1 : 1) * (45 + r() * 20),
        h: 62 + r() * 12, shirt: shirt[Math.floor(r() * shirt.length)], skin: skin[Math.floor(r() * skin.length)],
        hair: hair[Math.floor(r() * hair.length)], pants: r() < 0.5 ? '#2d3a5c' : '#3b3b44', ph: r() * 6,
      });
    }
    // Plaza wanderers
    for (let i = 0; i < 40; i++) {
      const x = (r() < 0.5 ? -1 : 1) * (330 + r() * 2600);
      peds.push({
        kind: 'p', x, z0: GAP[0] + 400 + r() * (GAP[1] - GAP[0] - 800), v: (r() - 0.5) * 70, h: 62 + r() * 12,
        shirt: shirt[Math.floor(r() * shirt.length)], skin: skin[Math.floor(r() * skin.length)],
        hair: hair[Math.floor(r() * hair.length)], pants: '#2d3a5c', ph: r() * 6,
      });
    }
    // Fans: either a ring of onlookers around her (backing off as she grows) or fans gathering at her end point
    if (S.crowd && S.crowd.mode === 'ring') {
      const ringStyles = ['short', 'long', 'bun', 'cap', 'long', 'short'];
      const ring = [[-17, 85], [16, 125], [30, 200], [-34, 240]];
      for (let i = 0; i < 26; i++) { const th = (r() - 0.5) * 2 * 2.25; const rr = 60 + r() * 130; ring.push([Math.sin(th) * rr, Math.cos(th) * rr]); }
      ring.forEach(([x, z], i) => {
        const r0 = Math.hypot(x, z);
        peds.push({
          kind: 'p', fan: true, ring: true, ux: x / r0, uz: z / r0, r0, h: 63 + r() * 10, phone: i % 3 !== 1, style: ringStyles[i % ringStyles.length],
          shirt: shirt[(i * 3) % shirt.length], skin: skin[i % skin.length], hair: hair[(i * 5) % hair.length], pants: i % 2 ? '#2d3a5c' : '#46464f', ph: r() * 6,
        });
      });
      peds.forEach((p, i) => { if (!p.style) p.style = ringStyles[i % ringStyles.length]; });
      return { buildings, trees, cars, peds, parks, lamps };
    }
    const spots = [[-96, 520], [-72, 360], [-50, 640], [-28, 840], [28, 780], [52, 600], [76, 400], [98, 540], [-108, -110], [110, -80], [-120, 260], [122, 220]];
    const styles = ['short', 'long', 'bun', 'cap', 'long', 'short'];
    spots.forEach((s, i) => {
      const side = s[0] < 0 ? -1 : 1;
      peds.push({
        kind: 'p', fan: true, sx: side * (1500 + r() * 500), sz: TL.endZ + s[1] + (r() - 0.5) * 600, tx: s[0], tz: TL.endZ + s[1],
        t0: 24.5 + r() * 3.0, v: 165 + r() * 30, h: 63 + r() * 10, phone: i % 3 !== 1, style: styles[i % styles.length],
        shirt: shirt[(i * 3) % shirt.length], skin: skin[i % skin.length], hair: hair[(i * 5) % hair.length],
        pants: i % 2 ? '#2d3a5c' : '#46464f', ph: r() * 6,
      });
    });
    peds.forEach((p, i) => { if (!p.style) p.style = styles[i % styles.length]; });

    return { buildings, trees, cars, peds, parks, lamps };
  }

  // ---------- Ground ----------
  function groundQuad(cam, x0, x1, z0, z1, fill, extra = '') {
    const zn = cam.cz + cam.near * 1.05;
    z0 = Math.max(z0, zn);
    if (z1 <= z0) return '';
    const pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((p) => cam.project(p[0], 0, p[1]));
    if (pts.some((p) => !p)) return '';
    return `<polygon points="${poly(pts)}" fill="${fill.startsWith('url') ? fill : N(fill)}" ${extra}/>`;
  }

  function drawGround(cam, world) {
    let s = '';
    const FAR = 320000;
    s += groundQuad(cam, -80000, 80000, -60000, FAR, '#c7ccd6');
    s += groundQuad(cam, -ROAD_HALF, ROAD_HALF, -60000, FAR, '#5d6474');
    s += groundQuad(cam, -80000, 80000, -ROAD_HALF, ROAD_HALF, '#5d6474');
    for (const ax of SIDE_AVES) s += groundQuad(cam, ax - 260, ax + 260, -60000, 80000, '#636a7a');
    for (let zc = -64600; zc < 70000; zc += CROSS) if (zc < GAP[0] - 600 || zc > GAP[1] + 600) s += groundQuad(cam, -80000, 80000, zc - 200, zc + 200, '#636a7a');
    // curbs
    for (const sx of [-1, 1]) {
      s += groundQuad(cam, sx > 0 ? ROAD_HALF : -ROAD_HALF - 12, sx > 0 ? ROAD_HALF + 12 : -ROAD_HALF, -60000, -ROAD_HALF, '#eef1f6');
      s += groundQuad(cam, sx > 0 ? ROAD_HALF : -ROAD_HALF - 12, sx > 0 ? ROAD_HALF + 12 : -ROAD_HALF, ROAD_HALF, FAR, '#eef1f6');
    }
    for (const [xl, xr, z0, z1] of world.parks) s += groundQuad(cam, xl, xr, z0, z1, '#8fd18a');
    // building cast shadows (sun from the left)
    for (const b of world.buildings) {
      if (b.z1 < cam.cz || b.z0 > cam.cz + cam.F * 60) continue;
      s += groundQuad(cam, b.xb, b.xb + Math.min(360, b.h * 0.07), b.z0, b.z1 + 300, '#3a4470', 'opacity="0.22"');
    }
    // centre double yellow + lane dashes (only where readable)
    const dzMax = cam.F * 6; // stripes thinner than ~1px beyond this
    const zA = cam.cz + cam.near, zB = Math.min(FAR, cam.cz + dzMax);
    for (const seg of [[zA, -560], [560, zB]]) {
      if (seg[1] <= seg[0]) continue;
      s += groundQuad(cam, -9, -3, seg[0], seg[1], '#ffd23f');
      s += groundQuad(cam, 3, 9, seg[0], seg[1], '#ffd23f');
    }
    const dashStart = Math.ceil(zA / 400) * 400;
    for (let z = dashStart; z < zB; z += 400) {
      if (z > -620 && z < 600) continue;
      for (const lx of [-143, 137]) s += groundQuad(cam, lx, lx + 6, z, z + 170, '#f4f6fa');
    }
    // crosswalks
    for (const zc of [-400, 400]) {
      for (let x = -260; x < 260; x += 52) s += groundQuad(cam, x, x + 30, zc - 70, zc + 70, '#f6f7fb');
      s += groundQuad(cam, zc < 0 ? 0 : -ROAD_HALF, zc < 0 ? ROAD_HALF : 0, zc < 0 ? zc - 130 : zc + 112, zc < 0 ? zc - 112 : zc + 130, '#f6f7fb');
    }
    for (const xc of [-400, 400]) {
      for (let z = -260; z < 260; z += 52) s += groundQuad(cam, xc - 70, xc + 70, z, z + 30, '#f6f7fb');
    }
    // pools of lamp light on the ground
    for (const l of world.lamps || []) {
      const lx = l.x - l.side * 70;
      const c = cam.project(lx, 0, l.z), a = cam.project(lx + 190, 0, l.z), b = cam.project(lx, 0, l.z - 190), bb = cam.project(lx, 0, l.z + 190);
      if (!c || !a || !b || !bb) continue;
      const rx = Math.abs(a[0] - c[0]), ry = Math.abs(b[1] - bb[1]) / 2;
      if (rx < 1 || c[0] < -rx || c[0] > E.W + rx || c[1] < -200 || c[1] > E.H + 200) continue;
      s += `<ellipse cx="${f(c[0])}" cy="${f((b[1] + bb[1]) / 2)}" rx="${f(rx)}" ry="${f(Math.max(1, ry))}" fill="url(#gPool)" style="mix-blend-mode:screen" opacity="${(0.85 * NIGHT).toFixed(2)}"/>`;
    }
    // plaza tiles hint (lighter bands)
    for (let z = GAP[0] + 200; z < GAP[1] - 200; z += 420) {
      s += groundQuad(cam, -80000, -ROAD_HALF - 40, z, z + 14, '#d6dae3');
      s += groundQuad(cam, ROAD_HALF + 40, 80000, z, z + 14, '#d6dae3');
    }
    return s;
  }

  // ---------- Buildings ----------
  function drawBuilding(cam, b) {
    const zn = cam.cz + cam.near * 1.05;
    if (b.z1 <= zn) return '';
    const dzf = Math.max(b.z0 - cam.cz, 1);
    const hz = haze(dzf);
    const base = N(b.st.base);
    const za = Math.max(b.z0, zn);
    // cull: project the footprint + top
    const corners = [[b.xa, 0, za], [b.xb, 0, za], [b.xa, 0, b.z1], [b.xb, 0, b.z1], [b.xa, b.h, za], [b.xb, b.h, za], [b.xa, b.h, b.z1]]
      .map((p) => cam.project(p[0], p[1], p[2])).filter(Boolean);
    if (!corners.length) return '';
    const xs = corners.map((p) => p[0]), ys = corners.map((p) => p[1]);
    if (Math.max(...xs) < -50 || Math.min(...xs) > E.W + 50 || Math.max(...ys) < -400 || Math.min(...ys) > E.H + 400) return '';
    if (Math.max(...xs) - Math.min(...xs) < 0.6 && Math.max(...ys) - Math.min(...ys) < 0.6) return '';
    let s = '';
    const sideFace = (x, lit) => {
      const q = [[x, 0, za], [x, b.h, za], [x, b.h, b.z1], [x, 0, b.z1]].map((p) => cam.project(p[0], p[1], p[2]));
      if (!q.every(Boolean)) return '';
      let o = `<polygon points="${poly(q)}" fill="${mix(shade(base, lit ? 1.06 : 0.74), HAZE, hz)}"/>`;
      const span = Math.abs(q[2][0] - q[1][0]) + Math.abs(q[2][1] - q[1][1]);
      if (span > 6) {
        let d = '';
        const step = b.h / Math.max(6, Math.round(b.h / 150));
        for (let y = step; y < b.h - step * 0.4; y += step) {
          const p1 = cam.project(x, y, za), p2 = cam.project(x, y, b.z1);
          d += `M${f(p1[0])},${f(p1[1])}L${f(p2[0])},${f(p2[1])}`;
        }
        const lw = Math.max(0.4, (cam.F / dzf) * 18);
        o += `<path d="${d}" stroke="${mix(shade(base, lit ? 0.86 : 0.55), HAZE, hz)}" stroke-width="${f(Math.min(lw, 5))}" fill="none"/>`;
        const g1 = cam.project(x, b.h, za + 90), g2 = cam.project(x, 0, za + 90);
        if (g1 && g2) o += `<polygon points="${poly([q[0], q[1], g1, g2])}" fill="#ffffff" opacity="${(0.3 * (1 - hz)).toFixed(2)}"/>`;
      }
      return o;
    };
    if (cam.cx < b.xa) s += sideFace(b.xa, true);
    if (cam.cx > b.xb) s += sideFace(b.xb, false);
    // roof (visible if camera above)
    if (cam.ey > b.h) {
      const rq = [[b.xa, b.h, za], [b.xb, b.h, za], [b.xb, b.h, b.z1], [b.xa, b.h, b.z1]].map((p) => cam.project(p[0], p[1], p[2]));
      if (rq.every(Boolean)) {
        s += `<polygon points="${poly(rq)}" fill="${mix(shade(base, 1.18), HAZE, hz)}"/>`;
        if (b.roof && b.z0 > zn) {
          const [u, v] = b.roof, w = b.xb - b.xa, dd = b.z1 - b.z0;
          const ri = [[b.xa + w * u, b.h, b.z0 + dd * v], [b.xb - w * 0.15, b.h, b.z0 + dd * v], [b.xb - w * 0.15, b.h, b.z1 - dd * 0.15], [b.xa + w * u, b.h, b.z1 - dd * 0.15]].map((p) => cam.project(p[0], p[1], p[2]));
          if (ri.every(Boolean)) s += `<polygon points="${poly(ri)}" fill="${mix(shade(base, 0.9), HAZE, hz)}"/>`;
        }
      }
    }
    // front face (affine: plane parallel to the image)
    if (b.z0 > zn) {
      const o = cam.project(0, 0, b.z0);
      const sc = o[2];
      const w = b.xb - b.xa;
      s += `<g transform="translate(${f(o[0])},${f(o[1])}) scale(${sc.toPrecision(5)})">`;
      s += `<g transform="translate(${f(b.xa)},${f(-b.h)})">`;
      s += `<rect width="${f(w)}" height="${f(b.h)}" fill="${base}"/>`;
      if (sc * 120 > 1.5) s += `<rect width="${f(w)}" height="${f(b.h)}" fill="url(#${b.st.win})"/>`;
      s += `<rect width="${f(w)}" height="${f(b.h)}" fill="url(#facadeShade)"/>`;
      s += `<rect width="${f(w)}" height="${f(Math.min(60, b.h))}" fill="${shade(base, 0.82)}"/>`;
      if (b.spire) s += `<rect x="${f(w / 2 - 14)}" y="-900" width="28" height="900" fill="${shade(base, 0.9)}"/><circle cx="${f(w / 2)}" cy="-900" r="26" fill="#ff4f5a"/>`;
      if (NIGHT > 0 && b.neon && sc * b.h > 6) {
        const ny = b.h * b.neon.y, nc = b.neon.col;
        if (b.neon.v) s += `<rect x="${f(w * 0.1 - 40)}" y="${f(ny - 40)}" width="${f(70 + 80)}" height="${f(b.h * 0.35 + 80)}" fill="${nc}" opacity="0.22"/><rect x="${f(w * 0.1)}" y="${f(ny)}" width="70" height="${f(b.h * 0.35)}" fill="${nc}"/>`;
        else s += `<rect y="${f(ny - 46)}" width="${f(w)}" height="120" fill="${nc}" opacity="0.22"/><rect y="${f(ny)}" width="${f(w)}" height="28" fill="${nc}"/><rect y="${f(ny + 4)}" width="${f(w)}" height="7" fill="#ffffff" opacity="0.55"/>`;
      }
      if (hz > 0.01) s += `<rect y="${b.spire ? -900 : 0}" width="${f(w)}" height="${f(b.h + (b.spire ? 900 : 0))}" fill="${HAZE}" opacity="${hz.toFixed(3)}"/>`;
      s += `</g></g>`;
    }
    return s;
  }

  // ---------- Billboards ----------
  function drawTree(cam, tr) {
    const p = cam.project(tr.x, 0, tr.z);
    if (!p || p[0] < -400 || p[0] > E.W + 400) return '';
    const sc = p[2] * tr.s;
    if (sc * 300 < 1.2) return '';
    const hz = haze(tr.z - cam.cz);
    const g1 = mix(N(E.mix('#3cb371', '#7ccf5a', tr.hue)), HAZE, hz), g2 = mix(N(E.mix('#23935a', '#55a83e', tr.hue)), HAZE, hz), g3 = mix(N('#b6f08a'), HAZE, hz);
    return `<g transform="translate(${f(p[0])},${f(p[1])}) scale(${sc.toPrecision(4)})">` +
      `<ellipse cx="18" cy="2" rx="80" ry="16" fill="#2a3260" opacity="0.18"/>` +
      `<rect x="-10" y="-150" width="20" height="150" rx="8" fill="${mix(N('#8a5a3c'), HAZE, hz)}"/>` +
      `<circle cx="0" cy="-230" r="100" fill="${g2}"/><circle cx="-38" cy="-262" r="70" fill="${g1}"/><circle cx="40" cy="-205" r="62" fill="${g1}"/>` +
      `<circle cx="-48" cy="-286" r="26" fill="${g3}" opacity="0.7"/></g>`;
  }

  function drawLamp(cam, l) {
    const p = cam.project(l.x, 0, l.z);
    if (!p || p[0] < -300 || p[0] > E.W + 300) return '';
    const sc = p[2];
    if (sc * 240 < 2) return '';
    const hz = haze(l.z - cam.cz);
    const pole = mix(N('#5a6275'), HAZE, hz);
    const dx = -l.side * 70;
    return `<g transform="translate(${f(p[0])},${f(p[1])}) scale(${sc.toPrecision(4)})">` +
      `<path d="M0,0 L0,-236 Q0,-250 ${f(dx * 0.3)},-250 L${f(dx)},-250" stroke="${pole}" stroke-width="7" fill="none"/>` +
      `<circle cx="${f(dx)}" cy="-244" r="${f(44 * Math.min(1, 0.45 + 0.55 * Math.min(1, 1.2 / sc)))}" fill="url(#gHead)" opacity="${(0.9 * (1 - hz * 0.5) * (0.45 + 0.55 * Math.min(1, 1.2 / sc))).toFixed(2)}"/>` +
      `<rect x="${f(dx - 13)}" y="-252" width="26" height="9" rx="4" fill="#fff6d8"/></g>`;
  }

  function carZ(c, t) {
    let zf = c.z0 - c.v * t;
    if (c.stopAt === undefined) {
      if (c.tp !== undefined && c.tp !== null && t > c.tp) zf -= 0.5 * 240 * (t - c.tp) * (t - c.tp);
      return zf;
    }
    const s = 90;
    const x = (zf - c.stopAt) / s;
    if (x > 30) return zf;
    return c.stopAt + s * Math.log(1 + Math.exp(x));
  }

  function drawCar(cam, c, z) {
    const p = cam.project(c.x, 0, z);
    if (!p || p[0] < -300 || p[0] > E.W + 300 || p[1] < -200) return '';
    const sc = p[2];
    if (sc * 80 < 1) return '';
    const hz = haze(z - cam.cz);
    const body = mix(N(c.color), HAZE, hz), dark = mix(N(shade(c.color, 0.7)), HAZE, hz), glass = mix(N('#22334f'), HAZE, hz);
    const rear = c.lane.dir > 0;
    let g = `<g transform="translate(${f(p[0])},${f(p[1])}) scale(${sc.toPrecision(4)})">`;
    g += `<ellipse cx="6" cy="0" rx="50" ry="9" fill="#1c2340" opacity="0.28"/>`;
    if (c.bus) {
      g += `<rect x="-46" y="-128" width="92" height="122" rx="12" fill="${body}"/><rect x="-40" y="-120" width="80" height="44" rx="6" fill="${glass}"/>`;
      g += `<rect x="-46" y="-40" width="92" height="12" fill="${dark}"/><rect x="-40" y="-24" width="14" height="8" rx="3" fill="${rear ? '#ff3b3b' : '#fff7d6'}"/><rect x="26" y="-24" width="14" height="8" rx="3" fill="${rear ? '#ff3b3b' : '#fff7d6'}"/>`;
      g += `<rect x="-40" y="-8" width="16" height="10" rx="3" fill="#15161c"/><rect x="24" y="-8" width="16" height="10" rx="3" fill="#15161c"/>`;
    } else {
      g += `<rect x="-36" y="-12" width="14" height="14" rx="4" fill="#15161c"/><rect x="22" y="-12" width="14" height="14" rx="4" fill="#15161c"/>`;
      g += `<path d="M-38,-8 L-38,-34 Q-38,-40 -32,-40 L32,-40 Q38,-40 38,-34 L38,-8 Q38,-4 34,-4 L-34,-4 Q-38,-4 -38,-8Z" fill="${body}"/>`;
      g += `<path d="M-27,-40 L-21,-60 Q-19,-64 -14,-64 L14,-64 Q19,-64 21,-60 L27,-40Z" fill="${body}"/>`;
      g += `<path d="M-23,-41 L-18,-57 L18,-57 L23,-41Z" fill="${glass}"/><path d="M-12,-56 L-6,-56 L-14,-42 L-20,-42Z" fill="#ffffff" opacity="0.35"/>`;
      g += `<rect x="-38" y="-22" width="76" height="5" fill="${dark}"/>`;
      if (rear) g += `<rect x="-35" y="-34" width="13" height="8" rx="2" fill="#ff3348"/><rect x="22" y="-34" width="13" height="8" rx="2" fill="#ff3348"/>`;
      else g += `<rect x="-35" y="-33" width="13" height="7" rx="3" fill="#fffbe0"/><rect x="22" y="-33" width="13" height="7" rx="3" fill="#fffbe0"/><rect x="-14" y="-31" width="28" height="7" rx="2" fill="${dark}"/>`;
      g += `<rect x="-9" y="-17" width="18" height="7" rx="1" fill="${N('#f3f3f3')}"/>`;
      if (NIGHT > 0 && !rear) {
        // tame glare at close range: glows shrink/dim when the car is big on screen
        const gl = Math.min(1, Math.pow(2.5 / Math.max(sc, 0.01), 1.3)), gr = f(22 * (0.5 + 0.5 * gl));
        g += `<ellipse cx="0" cy="8" rx="${f(40 + 30 * gl)}" ry="${f(6 + 6 * gl)}" fill="#fff1c4" opacity="${(0.35 * NIGHT * gl).toFixed(2)}"/><g opacity="${(0.35 + 0.65 * gl).toFixed(2)}"><circle cx="-28" cy="-30" r="${gr}" fill="url(#gHead)"/><circle cx="28" cy="-30" r="${gr}" fill="url(#gHead)"/></g>`;
      }
      if (c.color === '#ffcc2e') g += `<rect x="-9" y="-70" width="18" height="6" rx="2" fill="#fff3b0"/>`;
      g += `<path d="M-36,-38 L36,-38" stroke="#ffffff" stroke-width="2.5" opacity="0.5"/>`;
    }
    return g + '</g>';
  }

  function herBlocks(x, z, t) {
    if (!TLREF) return false;
    const h = TLREF.heightAt(t);
    if (h < 1200) return false;
    return Math.abs(z - TLREF.herZ(t)) < 500 && Math.abs(x) > 0.01 * h && Math.abs(x) < 0.1 * h;
  }

  function pedPos(p, t) {
    if (p.ring) {
      const rad = (tt) => Math.min(1800, Math.max(p.r0, 0.17 * TLREF.heightAt(tt) + 25));
      const rr = rad(t), moving = rr - rad(t - 0.15) > 2;
      return { x: p.ux * rr, z: p.uz * rr, walking: moving, dirx: 0, arrived: !moving };
    }
    if (p.fan) {
      const dist = Math.hypot(p.tx - p.sx, p.tz - p.sz);
      const prog = clamp(((t - p.t0) * p.v) / dist, 0, 1);
      const e = prog;
      const walking = prog > 0 && prog < 1;
      return { x: lerp(p.sx, p.tx, e), z: lerp(p.sz, p.tz, e), walking, dirx: Math.sign(p.tx - p.sx), arrived: prog >= 1, prog };
    }
    const z = p.z0 + p.v * t;
    return { x: p.x, z, walking: Math.abs(p.v) > 8, dirx: 0, hidden: herBlocks(p.x, z, t) };
  }

  function drawPed(cam, p, t, pos, lookAt) {
    const pr = cam.project(pos.x, 0, pos.z);
    if (!pr || pr[0] < -100 || pr[0] > E.W + 100) return '';
    const sc = (pr[2] * p.h) / 100;
    if (sc * 100 < 1.5) return '';
    const hz = haze(pos.z - cam.cz);
    const c = (col) => (hz > 0.02 ? mix(N(col), HAZE, hz) : N(col));
    const detail = sc * 100 > 60;
    const cad = p.fan ? 14 : 9;
    const sw = pos.walking ? Math.sin(t * cad + p.ph) : 0;
    const bob = pos.walking ? Math.abs(Math.cos(t * cad + p.ph)) * (p.fan ? 4 : 2) : Math.sin(t * 3 + p.ph) * 0.8;
    const shirt = c(p.shirt), skin = c(p.skin), hairC = c(p.hair), pants = c(p.pants);
    let g = `<g transform="translate(${f(pr[0])},${f(pr[1])}) scale(${sc.toPrecision(4)})">`;
    g += `<ellipse cx="5" cy="0" rx="19" ry="4" fill="#1c2340" opacity="0.25"/>`;
    g += `<g transform="translate(0,${f(-bob)})">`;
    if (p.style === 'long') g += `<path d="M-13,-96 Q-16,-70 -12,-62 L12,-62 Q16,-70 13,-96Z" fill="${hairC}"/>`;
    // legs + shoes
    g += `<path d="M-5,-48 L${f(-5 + sw * 9)},-5" stroke="${pants}" stroke-width="9" stroke-linecap="round"/>`;
    g += `<path d="M5,-48 L${f(5 - sw * 9)},-5" stroke="${pants}" stroke-width="9" stroke-linecap="round"/>`;
    for (const sx of [-6 + sw * 9, 6 - sw * 9]) {
      g += `<path d="M${f(sx - 6.5)},-1 Q${f(sx - 6.5)},-6 ${f(sx - 2)},-6 L${f(sx + 3)},-6 Q${f(sx + 7)},-5 ${f(sx + 7)},-1Z" fill="${c(p.shoe || '#2b2f3c')}"/>`;
      if (detail) g += `<rect x="${f(sx - 6.8)}" y="-1.6" width="14" height="1.9" rx="0.9" fill="${c('#f4f4f6')}"/>`;
    }
    // torso
    g += `<path d="M-14,-74 Q-15,-82 -8,-82 L8,-82 Q15,-82 14,-74 L13,-46 Q0,-42 -13,-46Z" fill="${shirt}"/>`;
    if (detail) g += `<path d="M4,-82 L8,-82 Q15,-82 14,-74 L13,-46 Q8,-44 4,-44Z" fill="#1b2340" opacity="0.16"/><path d="M-11,-78 L-11,-50" stroke="#ffffff" stroke-width="3" opacity="0.25" stroke-linecap="round"/>`;
    const arm = (x1, y1, x2, y2) => `<path d="M${x1},${y1} L${f(x2)},${f(y2)}" stroke="${shirt}" stroke-width="7" stroke-linecap="round"/><circle cx="${f(x2)}" cy="${f(y2)}" r="3.6" fill="${skin}"/>`;
    const phoneUp = p.fan && p.phone && pos.arrived;
    if (phoneUp) {
      const hx = lookAt * 3;
      g += arm(-12, -76, -13, -52);
      g += arm(12, -76, 12 + hx, -102);
      g += `<rect x="${f(6 + hx)}" y="-122" width="13" height="21" rx="2.5" fill="#20242e"/><rect x="${f(7.6 + hx)}" y="-120" width="9.8" height="16" rx="1.2" fill="#9fe3ff"/>`;
      g += `<circle cx="${f(12.5 + hx)}" cy="-112" r="${f(2 + 1.5 * Math.abs(Math.sin(t * 5 + p.ph)))}" fill="#ffffff" opacity="0.8"/>`;
    } else if (p.fan && pos.arrived) {
      const wv = Math.sin(t * 7 + p.ph) * 8;
      g += arm(-12, -76, -15, -52);
      g += arm(12, -76, 18 + wv, -106);
    } else {
      g += arm(-12, -76, -13 - sw * 6, -52);
      g += arm(12, -76, 13 + sw * 6, -52);
    }
    // head
    const tilt = p.fan && pos.arrived ? lookAt * 7 : 0;
    g += `<g transform="rotate(${f(tilt)},0,-84)">`;
    g += `<rect x="-4" y="-88" width="8" height="8" fill="${skin}"/>`;
    g += `<circle cx="0" cy="-95" r="11.5" fill="${skin}"/>`;
    if (detail) {
      g += `<circle cx="-4" cy="-95" r="1.5" fill="#1d1d26"/><circle cx="4" cy="-95" r="1.5" fill="#1d1d26"/>`;
      g += `<path d="M-3.5,-90 Q0,-87 3.5,-90" stroke="#7a2a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
      g += `<circle cx="-7" cy="-91" r="2.2" fill="#ff8fa3" opacity="0.45"/><circle cx="7" cy="-91" r="2.2" fill="#ff8fa3" opacity="0.45"/>`;
      g += `<path d="M5,-104 A11.5,11.5 0 0 1 9,-88 A12,12 0 0 0 5,-104Z" fill="#1b2340" opacity="0.12"/>`;
    }
    if (p.style === 'cap') g += `<path d="M-12,-98 Q-12,-108 0,-108 Q12,-108 12,-98Z" fill="${c(p.shirt === '#ffffff' ? '#ef476f' : '#20242e')}"/><path d="M-2,-99 L16,-98" stroke="${c('#20242e')}" stroke-width="3" stroke-linecap="round"/>`;
    else if (p.style === 'bun') g += `<path d="M-12,-96 Q-12,-108 0,-108 Q12,-108 12,-96 Q4,-102 -12,-96Z" fill="${hairC}"/><circle cx="0" cy="-110" r="5.5" fill="${hairC}"/>`;
    else g += `<path d="M-12.5,-93 Q-13,-108 0,-108 Q13,-108 12.5,-93 Q8,-101 -2,-101 Q-9,-100 -12.5,-93Z" fill="${hairC}"/>`;
    g += `</g></g></g>`;
    return g;
  }

  window.City = { setHaze, setNight, drawLamp, buildCity, drawGround, drawBuilding, drawTree, drawCar, carZ, pedPos, drawPed, HAZE, haze, GAP };
})();
