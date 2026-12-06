// Frame composer: renderFrame(t) builds the whole SVG for time t.
(function () {
  const { f, clamp, impulse } = E;
  let S, TL, WORLD;

  const setStops = (id, cols) => {
    const st = document.querySelectorAll('#' + id + ' stop');
    cols.forEach((c, i) => { if (st[i]) st[i].setAttribute('stop-color', c); });
  };

  window.initScene = function (scenes) {
    S = scenes;
    TL = Timeline(S);
    WORLD = City.buildCity(S, TL);
    const th = S.theme;
    City.setNight(th && th.night ? 1 : 0);
    if (th) {
      if (th.accent) Overlay.setAccent(th.accent);
      if (th.hero) {
        window.HERO = th.hero;
        for (const [id, cols] of Object.entries(th.hero.gradients || {})) setStops(id, cols);
        if (th.hero.sequin) document.querySelectorAll('#sequin circle').forEach((c, i) => c.setAttribute('fill', th.hero.sequin[i] || th.hero.sequin[0]));
      }
    }
    return true;
  };

  // time-of-day look (sky, haze, colour grade, window lights) interpolated from theme.sky keys
  const DAY = { top: '#1f7fe0', mid: '#5db2f2', hor: '#bfe3fb', haze: '#d3e9f8', grade: 0, lights: 0, cloud: '#ffffff' };
  function look(t) {
    const keys = S.theme && S.theme.sky;
    if (!keys) return DAY;
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    const a = keys[i], b = keys[i + 1];
    const u = E.smoothstep(a.t, b.t, t);
    const o = {};
    for (const k of ['top', 'mid', 'hor', 'haze', 'cloud']) o[k] = E.mix(a[k], b[k], u);
    for (const k of ['grade', 'lights']) o[k] = E.lerp(a[k], b[k], u);
    return o;
  }

  function sky(cam, L) {
    const hy = cam.horizonY;
    const top = L.top, mid = L.mid, hor = L.hor;
    const low = S.theme ? E.mix(hor, '#ffffff', 0.25) : '#e2f2fd';
    const hi = S.theme ? E.mix(mid, hor, 0.6) : '#bfe3fb';
    return `<linearGradient id="gSkyDyn" gradientUnits="userSpaceOnUse" x1="0" y1="${f(hy - 2600)}" x2="0" y2="${f(hy + 40)}">` +
      `<stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="0.9" stop-color="${hi}"/><stop offset="1" stop-color="${low}"/></linearGradient>` +
      `<rect x="-700" y="-700" width="2480" height="3320" fill="url(#gSkyDyn)"/>`;
  }

  function clouds(t, cam) {
    const z = clamp(1 + 0.18 * Math.log(cam.F / 1000), 0.8, 2.2);
    const list = [[-120, 300, 1.1], [520, 180, 0.8], [900, 420, 1.3], [260, 640, 0.7], [-300, 820, 0.9], [780, 760, 0.6]];
    const yShift = (cam.horizonY - 1300) * 0.25;
    let s = '';
    list.forEach(([x, y, sc], i) => {
      const cx = ((x + t * (10 + i * 3) + 1600) % 1800) - 400;
      const k = sc * z;
      s += `<g transform="translate(${f(cx)},${f(y + yShift)}) scale(${k.toFixed(3)})" opacity="0.92">` +
        `<ellipse cx="0" cy="0" rx="150" ry="46" fill="url(#gCloud)"/><circle cx="-50" cy="-30" r="58" fill="url(#gCloud)"/><circle cx="40" cy="-44" r="72" fill="url(#gCloud)"/><circle cx="110" cy="-10" r="48" fill="url(#gCloud)"/></g>`;
    });
    return s;
  }

  // night sky: stars + moon (screen space, gentle parallax with the camera roll)
  const STARS = (() => { const r = E.rng(99); return Array.from({ length: 140 }, () => [r() * 1300 - 110, r() * 1700, 0.8 + r() * 2.2, r() * 6.28]); })();
  function nightSky(t, cam) {
    let s = '';
    const lim = cam.horizonY - 120;
    for (const [x, y, rr, ph] of STARS) {
      if (y > lim) continue;
      const tw = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(t * 1.7 + ph)), 2);
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#ffffff" opacity="${tw.toFixed(2)}"/>`;
    }
    const my = Math.min(560, lim - 200);
    s += `<circle cx="830" cy="${f(my)}" r="230" fill="url(#gMoonGlow)"/><circle cx="830" cy="${f(my)}" r="72" fill="#fdf6e3"/><circle cx="808" cy="${f(my - 14)}" r="14" fill="#e9dfc6"/><circle cx="852" cy="${f(my + 20)}" r="9" fill="#e9dfc6"/>`;
    return s;
  }

  // sweeping searchlights from behind the skyline once she is a giant
  function searchlights(t, cam, st) {
    const amt = E.smoothstep(20, 26, t);
    if (amt <= 0) return '';
    let s = '';
    const spots = [[-5200, 9000, 0.0], [4800, 12000, 2.1], [-1800, 16000, 4.2], [3000, 7000, 1.2]];
    for (const [x, dz, ph] of spots) {
      const p = cam.project(x, 0, st.z + dz);
      if (!p) continue;
      const ang = (-90 + 28 * Math.sin(t * 0.55 + ph)) * Math.PI / 180;
      const L = 3600, w = 140;
      const ex = p[0] + Math.cos(ang) * L, ey = p[1] + Math.sin(ang) * L;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      s += `<polygon points="${f(p[0] - nx * 8)},${f(p[1] - ny * 8)} ${f(p[0] + nx * 8)},${f(p[1] + ny * 8)} ${f(ex + nx * w)},${f(ey + ny * w)} ${f(ex - nx * w)},${f(ey - ny * w)}" fill="url(#gBeam)" style="mix-blend-mode:screen" opacity="${(0.75 * amt).toFixed(2)}"/>`;
    }
    return s;
  }

  function shockwaves(st, cam) {
    let s = '';
    for (let i = 0; i < st.beats.length; i++) {
      const tau = st.t - st.beats[i];
      if (tau < 0 || tau > 0.9) continue;
      const hAt = S.scale.startHeight * Math.pow(st.shrinkF, i);
      const r = hAt * (0.12 + 0.55 * E.easeOutCubic(tau / 0.9));
      const zb = TL.herZ(st.beats[i]);
      const c = cam.project(0, 0, zb), a = cam.project(r, 0, zb), b = cam.project(0, 0, zb - r), bb = cam.project(0, 0, zb + r);
      if (!c || !a || !b || !bb) continue;
      const rx = Math.abs(a[0] - c[0]), ry = Math.max(2, Math.abs(b[1] - bb[1]) / 2);
      const cy = (b[1] + bb[1]) / 2;
      const op = (1 - tau / 0.9) * 0.9;
      s += `<ellipse cx="${f(c[0])}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="#fff4c2" stroke-width="${f(Math.max(3, rx * 0.04))}" opacity="${f(op * 100) / 100}"/>`;
      s += `<ellipse cx="${f(c[0])}" cy="${f(cy)}" rx="${f(rx * 0.92)}" ry="${f(ry * 0.92)}" fill="#ffd54a" opacity="${f(op * 18) / 100}"/>`;
    }
    return s;
  }

  window.renderFrame = function (t) {
    const st = TL.state(t);
    const cam = E.makeCamera(st.cam);
    const L = look(t);
    if (S.theme) {
      City.setHaze(L.haze);
      setStops('gHorizonHaze', [L.haze, L.haze, L.haze]);
      setStops('gCloud', ['#ffffff', E.mix('#ffffff', L.cloud, 0.6), L.cloud]);
      const lit = L.lights * 0.75;
      setStops('gGlass', [E.mix('#a9dcff', '#ffeab0', lit), E.mix('#4d86bf', '#ffbf66', lit), E.mix('#28507e', '#d9773a', lit)]);
    }
    let defs = '', w = '';
    defs += sky(cam, L);
    w += defs;
    const night = S.theme && S.theme.night;
    w += night ? nightSky(t, cam) + searchlights(t, cam, st) : clouds(t, cam);
    w += City.drawGround(cam, WORLD);
    // horizon haze band over the ground
    w += `<rect x="-700" y="${f(cam.horizonY - 260)}" width="2480" height="420" fill="url(#gHorizonHaze)"/>`;
    // her shadow + shockwaves on the ground
    const h = st.height;
    const Z = st.z;
    const sc0 = cam.project(0, 0, Z);
    {
      const r = h * 0.16, a = cam.project(r, 0, Z), b = cam.project(h * 0.05, 0, Z - r * 0.5), bb = cam.project(h * 0.05, 0, Z + r * 0.5);
      if (sc0 && a && b && bb) {
        w += `<ellipse cx="${f((b[0] + bb[0]) / 2)}" cy="${f((b[1] + bb[1]) / 2)}" rx="${f(Math.abs(a[0] - sc0[0]))}" ry="${f(Math.max(2, Math.abs(b[1] - bb[1]) / 2))}" fill="#1d2550" opacity="0.32"/>`;
      }
    }
    w += shockwaves(st, cam);

    // collect depth-sorted objects
    const items = [];
    for (const b of WORLD.buildings) items.push({ z: b.z0 < 0 && b.z1 > 0 ? b.z1 : b.z0, draw: () => City.drawBuilding(cam, b) });
    for (const tr of WORLD.trees) items.push({ z: tr.z, draw: () => City.drawTree(cam, tr) });
    for (const l of WORLD.lamps || []) items.push({ z: l.z, draw: () => City.drawLamp(cam, l) });
    for (const c of WORLD.cars) { const z = City.carZ(c, t); items.push({ z, draw: () => City.drawCar(cam, c, z) }); }
    for (const p of WORLD.peds) {
      const pos = City.pedPos(p, t);
      if (pos.hidden) continue;
      if (p.fan && t < p.t0 - 0.01) continue;
      const lookAt = clamp(-pos.x / 60, -1, 1);
      items.push({ z: pos.z, draw: () => City.drawPed(cam, p, t, pos, lookAt) });
    }
    // the star
    items.push({
      z: Z + 0.5,
      draw: () => {
        if (!sc0) return '';
        const P = Popstar.pose(st, S);
        const pxPerLocal = (h / 1000) * sc0[2];
        const imp = impulse(st.beatTau, 9);
        const grow = S.scale.endHeight > S.scale.startHeight;
        const sx = pxPerLocal * (1 + (grow ? -0.03 : 0.05) * imp), sy = pxPerLocal * (1 + (grow ? 0.06 : -0.07) * imp);
        return `<g transform="translate(${f(sc0[0])},${f(sc0[1])}) scale(${sx.toPrecision(5)},${sy.toPrecision(5)})">${Popstar.draw(P)}</g>`;
      },
    });
    items.sort((a, b) => b.z - a.z);
    for (const it of items) w += it.draw();

    const roll = st.cam.roll;
    let svg = `<g transform="translate(${f(st.shake[0])},${f(st.shake[1])}) rotate(${f(roll)},540,960)">${w}</g>`;
    // time-of-day grade: dusk colour multiply + low sun glow at the horizon
    if (S.theme && L.grade > 0.001) {
      svg += `<rect width="1080" height="1920" fill="url(#gDusk)" style="mix-blend-mode:multiply" opacity="${L.grade.toFixed(3)}"/>`;
      const hy = clamp(cam.horizonY, -200, 2200);
      svg += `<ellipse cx="820" cy="${f(hy - 60)}" rx="700" ry="520" fill="url(#gLowSun)" style="mix-blend-mode:screen" opacity="${(0.25 + 0.6 * L.grade).toFixed(3)}"/>`;
    }
    // light grade: warm sun bloom + vignette
    svg += `<rect width="1080" height="1920" fill="url(#gSun)"/>`;
    svg += `<rect width="1080" height="1920" fill="url(#gVignette)"/>`;
    // beat flash
    const flash = impulse(st.beatTau, 12) * 0.12;
    if (flash > 0.005) svg += `<rect width="1080" height="1920" fill="#fff6d6" opacity="${flash.toFixed(3)}"/>`;
    svg += Overlay.topShade();
    svg += Overlay.caption(S, t);
    svg += Overlay.counter(S, st);
    document.getElementById('scene').innerHTML = svg;
    return true;
  };
})();
