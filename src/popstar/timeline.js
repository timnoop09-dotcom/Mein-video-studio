// Timeline: turns scenes.json (storyboard) into per-frame state.
(function () {
  const { clamp, spring01, impulse, monotone, smoothstep } = E;

  function beatTimes(S) {
    const b = S.beats;
    return Array.from({ length: b.count }, (_, i) => b.first + i * b.interval);
  }

  // Smooth clamp of a ramp (for the camera's continuous "expected" height)
  function softRamp(u, lo, hi, w) {
    const sp = (x) => w * Math.log(1 + Math.exp(x / w));
    return lo + sp(u - lo) - sp(u - hi);
  }

  window.Timeline = function (S) {
    const beats = beatTimes(S);
    const H0 = S.scale.startHeight, I = S.beats.interval;
    const f = Math.pow(S.scale.endHeight / H0, 1 / S.beats.count);
    const lastBeatT = beats[beats.length - 1];
    const W = S.walk || { startZ: 0, strideOfHeight: 0, start: 1e9, stopAfterLastBeat: 1 };
    const heightAt = (t) => { let n = 0; for (const b of beats) n += spring01(t - b); return H0 * Math.pow(f, n); };
    // walking: 0 -> 1 when she starts, back to 0 after the last step
    const walkAt = (t) => smoothstep(W.start, W.start + 0.8, t) * (1 - smoothstep(lastBeatT + 0.1, lastBeatT + W.stopAfterLastBeat, t));
    // integrate her position along the avenue (walking toward the camera, -z)
    const DT = 1 / 240, NS = Math.ceil((S.meta.duration + 1) / DT) + 2;
    const zs = new Float64Array(NS);
    zs[0] = W.startZ;
    for (let i = 1; i < NS; i++) {
      const tt = (i - 0.5) * DT;
      const g = (tt - beats[0]) / I;
      const step = 0.75 + 0.5 * Math.pow(Math.sin(Math.PI * (g - Math.floor(g))), 2); // faster mid-step
      zs[i] = zs[i - 1] - (W.strideOfHeight * heightAt(tt) * walkAt(tt) * step) / I * DT;
    }
    const herZ = (t) => { const x = clamp(t / DT, 0, NS - 1.001); const i = Math.floor(x); return zs[i] + (zs[i + 1] - zs[i]) * (x - i); };
    const keys = S.camera;
    const kt = keys.map((k) => k.t);

    function state(t) {
      // stepped shrink with spring overshoot
      let punch = 0, lastBeat = -1;
      for (let i = 0; i < beats.length; i++) {
        const tau = t - beats[i];
        punch += impulse(tau, 6.5);
        if (tau >= 0) lastBeat = i;
      }
      const height = heightAt(t);
      const z = herZ(t);
      // continuous height the camera expects (lags/leads the steps smoothly)
      const u = (t - beats[0]) / I + 0.5;
      const nCam = softRamp(u, 0, beats.length, 0.6);
      const camHeight = H0 * Math.pow(f, nCam);

      const lin = (field) => monotone(kt, keys.map((k) => k[field]), t);
      const logi = (field) => Math.exp(monotone(kt, keys.map((k) => Math.log(k[field])), t));
      const k = logi('k') * (1 + 0.035 * punch);
      const view = camHeight * k;
      const a = lin('a');
      // during the opening close-up, frame is relative to her (fixed) height; blend later
      const cam = {
        d: logi('d'),
        view,
        cy: a * view,
        ey: logi('ey'),
        roll: lin('roll') + 0.5 * punch * Math.sin(t * 37),
        cx: lin('cx') * clamp(camHeight / 2000, 0.05, 1) + 0,
        zLook: z,
      };
      const shake = [6 * punch * Math.sin(t * 91.3), 6 * punch * Math.cos(t * 73.1)];

      // groove (dance) clock runs from t=0 using the beat grid
      const g = (t - beats[0]) / I;
      const gi = Math.floor(g);
      const gp = g - gi;
      const beatTau = lastBeat >= 0 ? t - beats[lastBeat] : 99;

      return {
        t, height, camHeight, cam, shake, z, walk: walkAt(t), shrinkF: f, punch, beats, lastBeat, beatTau,
        g, gi, gp, beatsDone: lastBeat + 1,
        intro: 1 - smoothstep(2.6, 3.4, t),
      };
    }
    return { state, beats, heightAt, herZ, walkAt, endZ: herZ(S.meta.duration), shrinkF: f };
  };
})();
