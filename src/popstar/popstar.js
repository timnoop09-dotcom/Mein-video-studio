// The popstar: a toy-like rig drawn as shaded vector art. Local units: 1000 = full height, feet at (0,0), y down.
(function () {
  const { f, clamp, lerp, easeOutBack, impulse, smoothPath, sparkle, starPath, rng } = E;

  const FREE_POSES = {
    up: [172, -940], hip: [72, -566], out: [305, -738], pump: [148, -884], point: [272, -802], wave: [236, -906],
  };

  function ik(S, T, L1, L2, preferOut) {
    let dx = T[0] - S[0], dy = T[1] - S[1];
    let d = Math.hypot(dx, dy);
    d = clamp(d, Math.abs(L1 - L2) + 2, L1 + L2 - 0.5);
    const a = Math.atan2(dy, dx);
    const cb = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const b = Math.acos(cb);
    const e1 = [S[0] + L1 * Math.cos(a + b), S[1] + L1 * Math.sin(a + b)];
    const e2 = [S[0] + L1 * Math.cos(a - b), S[1] + L1 * Math.sin(a - b)];
    const E1 = preferOut(e1, e2) ? e1 : e2;
    const ang = Math.atan2(T[1] - E1[1], T[0] - E1[0]);
    const H = [E1[0] + L2 * Math.cos(ang), E1[1] + L2 * Math.sin(ang)];
    return { E: E1, H };
  }

  // static sparkle seeds on the dress / boots
  const R = rng(42);
  const dressSeeds = Array.from({ length: 26 }, () => ({ x: (R() - 0.5) * 200, y: -420 - R() * 240, ph: R() * 6.28, sp: 2.5 + R() * 3 }))
    .filter((p) => Math.abs(p.x) < 40 + (-p.y - 420) * -0.25 + 80);
  const bootSeeds = Array.from({ length: 10 }, () => ({ u: 0.55 + R() * 0.4, side: R() < 0.5 ? -1 : 1, off: (R() - 0.5) * 30, ph: R() * 6.28 }));

  const HC = () => Object.assign({
    belt: '#ff3d8b', beltHi: '#ff9cc5', beltStars: '#ffe066', buckle: 'star', buckleStroke: '#a86f00',
    trim: '#fff3b8', fringe: '#ffe27a', cuff: '#fff0a6', bracelet: '#ffcf3a', burst: '#fff6c8',
  }, window.HERO || {});
  const HEART = 'M0,9 C-4,5 -14,-1 -14,-8 C-14,-14 -8,-17 -4,-15 C-2,-14 -1,-12 0,-10 C1,-12 2,-14 4,-15 C8,-17 14,-14 14,-8 C14,-1 4,5 0,9Z';

  function pose(st, S) {
    const t = st.t, g = st.g, gi = st.gi, gp = st.gp;
    const sgn = gi % 2 === 0 ? 1 : -1;
    const ease = easeOutBack(gp / 0.34, 1.6);
    const belt = S.belts.some((b) => g >= b && g < b + 1.6);
    const beltAmt = S.belts.reduce((m, b) => Math.max(m, E.smoothstep(b - 0.15, b + 0.15, g) * (1 - E.smoothstep(b + 1.4, b + 1.8, g))), 0);

    const P = {};
    P.hx = 16 * Math.sin(Math.PI * g);
    P.dip = 15 * impulse(gp, 7) + 5 * Math.pow(Math.sin(Math.PI * 2 * g), 2);
    P.torso = 3.4 * Math.sin(Math.PI * g + 0.7);
    P.head = 5.5 * Math.sin(Math.PI * g + 1.4) - 3 * impulse(gp, 9) * sgn - 7 * beltAmt;
    P.hairSway = 26 * Math.sin(Math.PI * g - 0.9) + 8 * Math.sin(t * 5.1);
    P.skirtSway = -14 * Math.cos(Math.PI * g);
    // free arm pose (snappy pose change on each groove beat)
    const list = S.freeArmPoses;
    const idx = (k) => list[((k % list.length) + list.length) % list.length];
    const a = FREE_POSES[idx(gi - 1)], b = FREE_POSES[belt ? 'up' : idx(gi)];
    P.free = [lerp(a[0], b[0], ease) + 6 * Math.sin(t * 6), lerp(a[1], b[1], ease) + 8 * Math.sin(t * 7.3)];
    P.freeName = belt ? 'up' : idx(gi);
    // feet: dancing = alternating heel lift; walking = swing leg lifts between beats and lands on the beat
    const hs = Math.sin(Math.PI * g);
    const W = st.walk;
    const swing = Math.pow(Math.sin(Math.PI * gp), 1.2) * 78;
    P.heelL = (1 - W) * (hs < 0 ? 26 * hs * hs : 0);
    P.heelR = (1 - W) * (hs > 0 ? 26 * hs * hs : 0);
    P.stepL = W * (hs > 0 ? swing : 0);
    P.stepR = W * (hs < 0 ? swing : 0);
    P.walk = W;
    P.hx += W * 6 * Math.sin(Math.PI * g); // weight over the stance leg
    P.dip += W * (-10 * Math.sin(Math.PI * gp)); // rise over the stance leg mid-step
    // singing
    let o = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 3.1 + 1.7 * Math.sin(t * 2.3));
    o = Math.pow(o, 1.4) * (0.65 + 0.35 * Math.sin(t * 1.7 + 1));
    P.mouth = clamp(lerp(0.12 + 0.88 * o, 1, beltAmt), 0, 1);
    P.belt = beltAmt;
    const blink = S.blinks.some((b) => t > b && t < b + 0.16);
    P.eyesClosed = blink || beltAmt > 0.6;
    P.look = 3 * Math.sin(t * 0.8);
    P.beatTau = st.beatTau;
    P.t = t;
    return P;
  }

  function limb(A, B, w1, w2, col, hi, lo) {
    return `<path d="M${f(A[0])},${f(A[1])}L${f(B[0])},${f(B[1])}" stroke="${lo}" stroke-width="${w1 + 6}" stroke-linecap="round"/>` +
      `<path d="M${f(A[0] - 2)},${f(A[1] - 2)}L${f(B[0] - 2)},${f(B[1] - 2)}" stroke="${col}" stroke-width="${w1}" stroke-linecap="round"/>` +
      `<path d="M${f(A[0] - 8)},${f(A[1] - 6)}L${f(B[0] - 8)},${f(B[1] - 6)}" stroke="${hi}" stroke-width="${w2}" stroke-linecap="round" opacity="0.75"/>`;
  }

  function leg(hip, ankle, side, t, ground = 0) {
    const v = [ankle[0] - hip[0], ankle[1] - hip[1]];
    const L = Math.hypot(v[0], v[1]);
    const n = [-v[1] / L, v[0] / L];
    const at = (u, w) => [hip[0] + v[0] * u + n[0] * w, hip[1] + v[1] * u + n[1] * w];
    let s = '';
    // thigh (skin) – tapered
    const th = [at(0, 36), at(0.56, 27), at(0.56, -27), at(0, -36)];
    s += `<path d="${smoothPath([th[0], at(0.3, 33), th[1], th[2], at(0.3, -33), th[3]], true)}" fill="url(#gSkinLimb)"/>`;
    s += `<path d="M${f(at(0.05, -14)[0])},${f(at(0.05, -14)[1])}L${f(at(0.5, -10)[0])},${f(at(0.5, -10)[1])}" stroke="#fff1e6" stroke-width="9" stroke-linecap="round" opacity="0.55"/>`;
    // boot
    const top = 0.5;
    const bootPts = [at(top, 33), at(top + 0.02, 0), at(top, -33), at(0.8, -24), at(1, -22), at(1, 22), at(0.8, 24)];
    const footH = ground - ankle[1];
    const toe = side * 6;
    const foot = `M${f(ankle[0] - 22)},${f(ankle[1] - 4)} L${f(ankle[0] + 22)},${f(ankle[1] - 4)} Q${f(ankle[0] + 31 + toe)},${f(ankle[1] + footH * 0.7)} ${f(ankle[0] + 27 + toe)},${f(ground)} L${f(ankle[0] - 27 + toe)},${f(ground)} Q${f(ankle[0] - 31 + toe)},${f(ankle[1] + footH * 0.7)} ${f(ankle[0] - 22)},${f(ankle[1] - 4)}Z`;
    s += `<path d="${foot}" fill="url(#gGold)"/><path d="${foot}" fill="url(#glitter)"/>`;
    s += `<rect x="${f(ankle[0] - 29 + toe)}" y="${f(ground - 9)}" width="58" height="10" rx="5" fill="#8a5a10"/>`;
    s += `<path d="${smoothPath(bootPts, true)}" fill="url(#gGold)"/><path d="${smoothPath(bootPts, true)}" fill="url(#glitter)"/>`;
    // cuff
    s += `<path d="M${f(at(top, 35)[0])},${f(at(top, 35)[1])}Q${f(at(top + 0.03, 0)[0])},${f(at(top + 0.03, 0)[1] + 6)} ${f(at(top, -35)[0])},${f(at(top, -35)[1])}" stroke="${HC().cuff}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${f(at(0.55, -14)[0])},${f(at(0.55, -14)[1])}L${f(at(0.96, -10)[0])},${f(at(0.96, -10)[1])}" stroke="#fffbe8" stroke-width="8" stroke-linecap="round" opacity="0.7"/>`;
    // boot sparkles
    for (const b of bootSeeds) if (b.side === side) {
      const tw = Math.pow(Math.max(0, Math.sin(t * 4.2 + b.ph)), 8);
      if (tw > 0.05) { const p = at(b.u, b.off); s += `<g fill="#ffffff">${sparkle(p[0], p[1], 6 + 14 * tw, 15)}</g>`; }
    }
    return s;
  }

  function draw(P) {
    const t = P.t;
    let s = '';
    const hipY = -470 + P.dip;
    // aura glow
    const flash = impulse(P.beatTau, 5);
    s += `<ellipse cx="0" cy="-560" rx="${f(430 + 60 * flash)}" ry="${f(640 + 60 * flash)}" fill="url(#gAura)" opacity="${f((0.55 + 0.45 * flash) * 100) / 100}"/>`;
    const torsoT = `translate(${f(P.hx)},${f(P.dip)}) rotate(${f(P.torso)},0,-545)`;
    // --- back hair (behind everything) ---
    const hs = P.hairSway;
    const backHair = [
      [0, -1006], [-118, -978], [-160, -880], [-176, -770], [-182 + hs * 0.25, -660], [-178 + hs * 0.55, -560], [-160 + hs * 0.85, -480],
      [-118 + hs, -440], [-70 + hs * 0.9, -470], [-30 + hs, -452], [30 + hs, -452], [70 + hs * 0.9, -470], [118 + hs, -440],
      [160 + hs * 0.85, -480], [178 + hs * 0.55, -560], [182 + hs * 0.25, -660], [176, -770], [160, -880], [118, -978],
    ];
    s += `<g transform="${torsoT}"><g transform="rotate(${f(P.head * 0.5)},0,-712)"><path d="${smoothPath(backHair, true)}" fill="url(#gHairBack)"/>`;
    s += `<path d="${smoothPath([[-150, -800], [-162 + hs * 0.2, -680], [-150 + hs * 0.6, -540], [-128 + hs * 0.9, -470]], false)}" stroke="#ffe58a" stroke-width="10" fill="none" opacity="0.5" stroke-linecap="round"/>`;
    s += `<path d="${smoothPath([[150, -800], [162 + hs * 0.2, -680], [150 + hs * 0.6, -540], [128 + hs * 0.9, -470]], false)}" stroke="#c98a26" stroke-width="10" fill="none" opacity="0.5" stroke-linecap="round"/>`;
    s += `</g></g>`;

    // --- legs ---
    const hipL = [P.hx - 38, hipY + 12], hipR = [P.hx + 38, hipY + 12];
    const ankL = [-52 + 10 * (P.stepL / 78), -36 - P.heelL - P.stepL], ankR = [52 - 10 * (P.stepR / 78), -36 - P.heelR - P.stepR];
    s += leg(hipL, ankL, -1, t, -P.stepL) + leg(hipR, ankR, 1, t, -P.stepR);

    // --- skirt (hip frame) ---
    const sw = P.skirtSway;
    const skirt = `M-54,-562 L54,-562 C72,-520 100,-468 ${f(124 + sw)},-416 Q${f(62 + sw * 0.6)},-402 ${f(sw * 0.5)},-408 Q${f(-62 + sw * 0.6)},-402 ${f(-124 + sw)},-416 C-100,-468 -72,-520 -54,-562Z`;
    s += `<g transform="translate(${f(P.hx)},${f(P.dip)})">`;
    s += `<path d="${skirt}" fill="url(#gDress)"/><path d="${skirt}" fill="url(#sequin)"/><path d="${skirt}" fill="url(#gDressShade)"/>`;
    // fringe beads on hem
    let fr = '';
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = lerp(-120 + sw, 120 + sw, u);
      const y = -414 + 12 * Math.sin(u * Math.PI);
      const ang = sw * 0.6 + 6 * Math.sin(t * 6 + i);
      const ex = x - Math.sin((ang * Math.PI) / 180) * 30, ey = y + 30;
      fr += `M${f(x)},${f(y)}L${f(ex)},${f(ey)}`;
    }
    s += `<path d="${fr}" stroke="${HC().fringe}" stroke-width="6" stroke-linecap="round"/>`;
    s += `</g>`;

    // --- torso / head / arms ---
    s += `<g transform="${torsoT}">`;
    // skin torso + neck
    s += `<path d="M-23,-736 L23,-736 L25,-702 Q60,-700 82,-690 Q98,-680 93,-656 L74,-632 L-74,-632 L-93,-656 Q-98,-680 -82,-690 Q-60,-700 -25,-702 Z" fill="url(#gSkinBody)"/>`;
    s += `<ellipse cx="0" cy="-712" rx="30" ry="10" fill="#e39c84" opacity="0.55"/>`;
    s += `<path d="M-40,-694 Q0,-684 40,-694" stroke="#e8a58c" stroke-width="3" fill="none" opacity="0.6"/>`;
    // bodice
    const bod = 'M-74,-636 C-68,-670 -30,-680 0,-648 C30,-680 68,-670 74,-636 C68,-600 58,-578 54,-552 L-54,-552 C-58,-578 -68,-600 -74,-636Z';
    s += `<path d="${bod}" fill="url(#gDress)"/><path d="${bod}" fill="url(#sequin)"/><path d="${bod}" fill="url(#gDressShade)"/>`;
    s += `<path d="M-74,-636 C-68,-670 -30,-680 0,-648 C30,-680 68,-670 74,-636" stroke="${HC().trim}" stroke-width="5" fill="none"/>`;
    s += `<path d="M-56,-664 L-70,-692 M56,-664 L70,-692" stroke="${HC().fringe}" stroke-width="6" stroke-linecap="round"/>`;
    // dress sparkles
    let sp = '';
    for (const d of dressSeeds) {
      const tw = Math.pow(Math.max(0, Math.sin(t * d.sp + d.ph)), 10);
      if (tw > 0.05) sp += sparkle(d.x * 0.5, d.y - 40, 6 + 16 * tw, 12);
    }
    s += `<g fill="#ffffff">${sp}</g>`;
    // star belt
    s += `<path d="M-56,-584 Q0,-574 56,-584 L55,-558 Q0,-548 -55,-558Z" fill="${HC().belt}"/>`;
    s += `<path d="M-54,-580 Q0,-571 54,-580" stroke="${HC().beltHi}" stroke-width="4" fill="none"/>`;
    for (const x of [-42, -24, 24, 42]) s += `<path transform="translate(${x},${-568 + Math.abs(x) * -0.08})${HC().buckle === 'heart' ? ' scale(0.62)' : ''}" d="${HC().buckle === 'heart' ? HEART : starPath(8)}" fill="${HC().beltStars}"/>`;
    if (HC().buckle === 'heart') s += `<path transform="translate(0,-566) rotate(${f(4 * Math.sin(t * 3))}) scale(1.9)" d="${HEART}" fill="url(#gGold)" stroke="${HC().buckleStroke}" stroke-width="1.6" stroke-linejoin="round"/>`;
    else s += `<path transform="translate(0,-566) rotate(${f(4 * Math.sin(t * 3))})" d="${starPath(27, 0.48)}" fill="url(#gGold)" stroke="${HC().buckleStroke}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<path transform="translate(-6,-574)" d="${starPath(8, 0.45)}" fill="#fffbe0" opacity="0.8"/>`;

    // head
    s += `<g transform="rotate(${f(P.head)},0,-712)">`;
    s += `<ellipse cx="0" cy="-838" rx="118" ry="124" fill="url(#gSkinFace)"/>`;
    s += `<ellipse cx="-70" cy="-790" rx="22" ry="12" fill="#ff8fa3" opacity="0.5"/><ellipse cx="70" cy="-790" rx="22" ry="12" fill="#ff8fa3" opacity="0.5"/>`;
    // eyes
    for (const ex of [-45, 45]) {
      if (P.eyesClosed) {
        s += `<path d="M${ex - 24},-838 Q${ex},-862 ${ex + 24},-838" stroke="#2a1a14" stroke-width="7" fill="none" stroke-linecap="round"/>`;
        s += `<path d="M${ex + (ex > 0 ? 22 : -22)},-842 l${ex > 0 ? 10 : -10},-8" stroke="#2a1a14" stroke-width="5" stroke-linecap="round"/>`;
      } else {
        const lx = ex + P.look;
        s += `<path d="M${ex - 26},-848 Q${ex},-886 ${ex + 26},-848" fill="#f2c14e" opacity="0.45"/>`;
        s += `<ellipse cx="${ex}" cy="-842" rx="25" ry="30" fill="#ffffff"/>`;
        s += `<ellipse cx="${f(lx)}" cy="-838" rx="19" ry="23" fill="url(#gIris)"/>`;
        s += `<ellipse cx="${f(lx)}" cy="-836" rx="9" ry="11" fill="#0b1530"/>`;
        s += `<circle cx="${f(lx - 7)}" cy="-848" r="6.5" fill="#fff"/><circle cx="${f(lx + 6)}" cy="-828" r="3" fill="#fff"/>`;
        s += `<path d="M${ex - 27},-846 Q${ex},-880 ${ex + 27},-846" stroke="#2a1a14" stroke-width="6.5" fill="none" stroke-linecap="round"/>`;
        const sgn = ex > 0 ? 1 : -1;
        s += `<path d="M${ex + sgn * 25},-850 q${sgn * 9},-4 ${sgn * 13},-14" stroke="#2a1a14" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      }
    }
    const browLift = 6 * P.belt;
    s += `<path d="M-70,${f(-894 - browLift)} Q-45,${f(-906 - browLift)} -22,${f(-896 - browLift)}" stroke="#b77a33" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M70,${f(-894 - browLift)} Q45,${f(-906 - browLift)} 22,${f(-896 - browLift)}" stroke="#b77a33" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-5,-801 Q0,-795 6,-801" stroke="#de9478" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    // mouth (singing)
    const o = P.mouth, ry = 3 + 19 * o, rx = 18 + 3 * (1 - o) - 2 * P.belt;
    const my = -772;
    const mouth = `M${f(-rx)},${my} Q0,${my - 6} ${f(rx)},${my} Q${f(rx * 0.8)},${f(my + ry * 1.9)} 0,${f(my + ry * 2.05)} Q${f(-rx * 0.8)},${f(my + ry * 1.9)} ${f(-rx)},${my}Z`;
    s += `<path d="${mouth}" fill="#7a1533" stroke="#ff4f86" stroke-width="5" stroke-linejoin="round"/>`;
    if (o > 0.25) {
      s += `<path d="M${f(-rx * 0.72)},${my + 1} Q0,${my - 3} ${f(rx * 0.72)},${my + 1} L${f(rx * 0.6)},${my + 6} Q0,${my + 3} ${f(-rx * 0.6)},${my + 6}Z" fill="#ffffff"/>`;
      s += `<ellipse cx="0" cy="${f(my + ry * 1.6)}" rx="${f(rx * 0.5)}" ry="${f(ry * 0.35)}" fill="#ff7aa0"/>`;
    }
    s += `<ellipse cx="6" cy="${f(my + ry * 2 + 9)}" rx="9" ry="3" fill="#fff" opacity="0.35"/>`;
    // front hair: bangs + side locks
    const lock = 0.25 * hs;
    s += `<path d="M-132,-870 C-150,-790 -142,-730 ${f(-132 + lock * 0.4)},-680 C${f(-124 + lock * 0.6)},-640 ${f(-128 + lock)},-614 ${f(-110 + lock)},-588 C${f(-98 + lock)},-622 -96,-660 -100,-700 C-104,-760 -108,-820 -100,-872Z" fill="url(#gHair)"/>`;
    s += `<path d="M132,-870 C150,-790 142,-730 ${f(132 + lock * 0.4)},-680 C${f(124 + lock * 0.6)},-640 ${f(128 + lock)},-614 ${f(110 + lock)},-588 C${f(98 + lock)},-622 96,-660 100,-700 C104,-760 108,-820 100,-872Z" fill="url(#gHair)"/>`;
    s += `<path d="M-130,-818 C-146,-934 -78,-1008 0,-1006 C86,-1004 146,-940 130,-818 C122,-862 108,-892 88,-904 C70,-884 46,-886 30,-892 C6,-900 -22,-916 -42,-930 C-56,-906 -84,-884 -100,-858 C-112,-850 -122,-838 -130,-818Z" fill="url(#gHair)"/>`;
    s += `<path d="M-84,-952 Q-20,-1000 54,-972" stroke="#fffbe0" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.7"/>`;
    s += `<path d="M-40,-930 C-20,-960 20,-978 70,-976" stroke="#e0a83a" stroke-width="4" fill="none" opacity="0.6"/>`;
    s += `<path transform="translate(92,-944) rotate(${f(-12 + 8 * Math.sin(t * 2))})" d="${starPath(22, 0.46)}" fill="url(#gGold)" stroke="#b07a00" stroke-width="3"/>`;
    s += `</g>`; // head

    // --- arms ---
    const SH_L = [-80, -676], SH_R = [80, -676];
    // mic: anchored relative to the mouth (follows head rotation)
    const th = (P.head * Math.PI) / 180;
    const rot = (x, y) => [x * Math.cos(th) - (y + 712) * Math.sin(th), x * Math.sin(th) + (y + 712) * Math.cos(th) - 712];
    const grille = rot(-40 - 10 * P.belt, -728 + 14 * P.belt);
    const ua = -1.08 + th;
    const u = [Math.cos(ua), Math.sin(ua)];
    const hand = [grille[0] - u[0] * 46, grille[1] - u[1] * 46];
    const mic = ik(SH_L, hand, 138, 128, (a, b) => a[1] > b[1]);
    s += limb(SH_L, mic.E, 38, 12, '#ffd3bc', '#fff1e6', '#e9a68c');
    s += limb(mic.E, mic.H, 33, 10, '#ffd3bc', '#fff1e6', '#e9a68c');
    // mic handle + head
    const tail = [hand[0] - u[0] * 62, hand[1] - u[1] * 62];
    s += `<path d="M${f(tail[0])},${f(tail[1])}L${f(grille[0] - u[0] * 18)},${f(grille[1] - u[1] * 18)}" stroke="#1f2029" stroke-width="20" stroke-linecap="round"/>`;
    s += `<path d="M${f(tail[0] - 5)},${f(tail[1] - 3)}L${f(hand[0] - 4)},${f(hand[1] - 3)}" stroke="#5a5d70" stroke-width="5" stroke-linecap="round"/>`;
    s += `<circle cx="${f(grille[0])}" cy="${f(grille[1])}" r="23" fill="url(#gMic)"/><circle cx="${f(grille[0])}" cy="${f(grille[1])}" r="23" fill="url(#mesh)"/>`;
    s += `<circle cx="${f(grille[0] - 8)}" cy="${f(grille[1] - 9)}" r="6" fill="#ffffff" opacity="0.85"/>`;
    s += `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="22" fill="url(#gSkinHand)"/>`;
    s += `<path d="M${f(hand[0] - 14)},${f(hand[1] - 8)} q14,-8 26,2" stroke="#e9a68c" stroke-width="4" fill="none" stroke-linecap="round"/>`;

    // free arm
    const fa = ik(SH_R, P.free, 138, 128, (a, b) => a[0] > b[0]);
    s += limb(SH_R, fa.E, 38, 12, '#ffd3bc', '#fff1e6', '#e9a68c');
    s += limb(fa.E, fa.H, 33, 10, '#ffd3bc', '#fff1e6', '#e9a68c');
    const fd = [fa.H[0] - fa.E[0], fa.H[1] - fa.E[1]], fl = Math.hypot(fd[0], fd[1]);
    const fu = [fd[0] / fl, fd[1] / fl], fnv = [-fu[1], fu[0]];
    const br = [fa.H[0] - fu[0] * 30, fa.H[1] - fu[1] * 30];
    s += `<path d="M${f(br[0] - fnv[0] * 19)},${f(br[1] - fnv[1] * 19)}L${f(br[0] + fnv[0] * 19)},${f(br[1] + fnv[1] * 19)}" stroke="${HC().bracelet}" stroke-width="12" stroke-linecap="round"/>`;
    if (P.freeName === 'point') {
      s += `<path d="M${f(fa.H[0])},${f(fa.H[1])}L${f(fa.H[0] + fu[0] * 40)},${f(fa.H[1] + fu[1] * 40)}" stroke="#ffd3bc" stroke-width="11" stroke-linecap="round"/>`;
    } else if (P.freeName === 'wave' || P.freeName === 'up' || P.freeName === 'out') {
      for (let k = -2; k <= 1; k++) {
        const ang = Math.atan2(fu[1], fu[0]) + k * 0.28 + 0.12;
        s += `<path d="M${f(fa.H[0])},${f(fa.H[1])}L${f(fa.H[0] + Math.cos(ang) * 34)},${f(fa.H[1] + Math.sin(ang) * 34)}" stroke="#ffd3bc" stroke-width="10" stroke-linecap="round"/>`;
      }
    }
    s += `<circle cx="${f(fa.H[0])}" cy="${f(fa.H[1])}" r="21" fill="url(#gSkinHand)"/>`;
    s += `</g>`; // torso

    // beat burst sparkles
    const bt = P.beatTau;
    if (bt < 0.9) {
      const e = E.easeOutCubic(bt / 0.9);
      let b = '';
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + 0.3;
        const rr = 200 + 560 * e * (0.7 + 0.3 * ((i * 7) % 3) / 2);
        b += sparkle(Math.cos(ang) * rr * 0.8, -560 + Math.sin(ang) * rr, 22 * (1 - e) + 6, i * 20);
      }
      s += `<g fill="${HC().burst}" opacity="${f((1 - e) * 100) / 100}">${b}</g>`;
    }
    return s;
  }

  window.Popstar = { pose, draw };
})();
