// Core math + perspective camera (2.5D). World units: y up, z away from camera.
(function () {
  const E = {};
  E.W = 1080;
  E.H = 1920;
  E.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  E.lerp = (a, b, t) => a + (b - a) * t;
  E.smoothstep = (e0, e1, x) => {
    const t = E.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  E.easeOutCubic = (t) => 1 - Math.pow(1 - E.clamp(t, 0, 1), 3);
  E.easeInOutCubic = (t) => {
    t = E.clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  E.easeOutBack = (t, s = 1.4) => {
    t = E.clamp(t, 0, 1);
    const c3 = s + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };
  // 0 -> 1 with a springy overshoot, settles in ~0.5s
  E.spring01 = (tau) => (tau <= 0 ? 0 : 1 - Math.exp(-tau * 8.5) * Math.cos(tau * Math.PI * 2 * 2.1));
  // short impulse 1 -> 0
  E.impulse = (tau, k = 7) => (tau < 0 ? 0 : Math.exp(-tau * k));

  E.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Monotone cubic (Fritsch-Carlson) interpolation through keyframes
  E.monotone = function (ts, vs, t) {
    const n = ts.length;
    if (t <= ts[0]) return vs[0];
    if (t >= ts[n - 1]) return vs[n - 1];
    const dk = [], m = [];
    for (let i = 0; i < n - 1; i++) dk.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
    m.push(dk[0]);
    for (let i = 1; i < n - 1; i++) m.push(dk[i - 1] * dk[i] <= 0 ? 0 : (dk[i - 1] + dk[i]) / 2);
    m.push(dk[n - 2]);
    for (let i = 0; i < n - 1; i++) {
      if (dk[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / dk[i], b = m[i + 1] / dk[i];
      const s = a * a + b * b;
      if (s > 9) { const tt = 3 / Math.sqrt(s); m[i] = tt * a * dk[i]; m[i + 1] = tt * b * dk[i]; }
    }
    let i = 0;
    while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h;
    const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u;
    const h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
    return h00 * vs[i] + h10 * h * m[i] + h01 * vs[i + 1] + h11 * h * m[i + 1];
  };

  E.hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  E.mix = function (c1, c2, t) {
    const a = E.hex(c1), b = E.hex(c2);
    const r = a.map((v, i) => Math.round(v + (b[i] - v) * t));
    return '#' + r.map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  E.shade = (c, f) => (f < 1 ? E.mix(c, '#1b2340', 1 - f) : E.mix(c, '#ffffff', f - 1));

  // Perspective camera with lens shift so that look point (0, cy, 0) sits at frame centre.
  E.makeCamera = function (p) {
    const F = (E.H * p.d) / p.view;
    const cz = (p.zLook || 0) - p.d;
    const cam = {
      F, cz, cx: p.cx, ey: p.ey, cy: p.cy, d: p.d, view: p.view, roll: p.roll,
      near: Math.max(30, p.d * 0.04),
    };
    cam.project = function (x, y, z) {
      const dz = z - cz;
      if (dz < cam.near) return null;
      return [
        E.W / 2 + F * ((x - cam.cx) / dz + cam.cx / cam.d),
        E.H / 2 - F * ((y - cam.ey) / dz - (cam.cy - cam.ey) / cam.d),
        F / dz,
      ];
    };
    cam.horizonY = E.H / 2 + (F * (cam.cy - cam.ey)) / cam.d;
    return cam;
  };

  E.f = (n) => (Math.round(n * 10) / 10).toString();
  E.poly = (pts) => pts.map((p) => E.f(p[0]) + ',' + E.f(p[1])).join(' ');

  // Catmull-Rom -> cubic bezier path through points
  E.smoothPath = function (pts, closed) {
    const n = pts.length;
    const P = (i) => (closed ? pts[(i + n) % n] : pts[E.clamp(i, 0, n - 1)]);
    let d = 'M' + E.f(pts[0][0]) + ',' + E.f(pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + E.f(c1[0]) + ',' + E.f(c1[1]) + ' ' + E.f(c2[0]) + ',' + E.f(c2[1]) + ' ' + E.f(p2[0]) + ',' + E.f(p2[1]);
    }
    return d + (closed ? 'Z' : '');
  };

  // 4-point sparkle star centred at 0,0 with radius r
  E.sparkle = function (x, y, r, rot = 0) {
    const k = r * 0.22;
    return `<path transform="translate(${E.f(x)},${E.f(y)}) rotate(${E.f(rot)})" d="M0,${-r} Q${k},${-k} ${r},0 Q${k},${k} 0,${r} Q${-k},${k} ${-r},0 Q${-k},${-k} 0,${-r}Z"/>`;
  };
  E.starPath = function (r, inner = 0.45) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * inner : r;
      d += (i ? 'L' : 'M') + E.f(Math.cos(a) * rr) + ',' + E.f(Math.sin(a) * rr);
    }
    return d + 'Z';
  };

  window.E = E;
})();
