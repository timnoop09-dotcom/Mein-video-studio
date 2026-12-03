import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {CameraRig} from '../../components/CameraRig';
import {HoodedFigureBack} from '../../components/HoodedFigure';
import {GroundSplashes, Rain} from '../../components/Rain';
import {TimelineHeader} from '../../components/TimelineHeader';
import {Revolver} from '../../components/Weapons';
import {easeInOut, gentle, tween, wobble} from '../../lib/anim';
import {C} from '../../lib/palette';
import {SHOTS} from '../scenes';

const S = SHOTS.alley;
const B = S.beats;

// --- tiny 3D camera -------------------------------------------------------
const VPX = 540;
const VPY = 860;
const F = 900;
const H = 1.6; // camera height (m)
const WALL = 2.6; // half alley width (m)
const P = (X: number, Y: number, z: number): [number, number] => {
  const zz = Math.max(z, 0.35);
  return [VPX + (F * X) / zz, VPY + (F * (H - Y)) / zz];
};
const pts = (arr: [number, number][]) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const RED = '#ff2f45';
const BLUE = '#3d86ff';

export const Shot2Alley: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const camZ = frame * 0.045;
  const near = 0.4;
  const far = 52 - camZ;

  // neon flicker for the red sign
  const [fa, fb] = B.neonFlicker;
  const redOn =
    frame >= fa && frame <= fb ? (random(`nf${frame}`) > 0.45 ? 1 : 0.15) : 1;

  // ---- camera: wide -> push into the revolver -> ease back -----------------
  const leadZ = 2.6;
  const leadX = 0.78;
  const [lfx, lfy] = P(leadX, 0, leadZ);
  const figScale = (F * 1.8) / leadZ / 200;
  const gunX = lfx + 34 * figScale;
  const gunY = lfy - 70 * figScale;
  const zoomIn = tween(frame, B.pushToGun as unknown as number[], [0, 1], gentle);
  const zoomOut = tween(frame, B.pullBack as unknown as number[], [0, 1], easeInOut);
  const k = zoomIn * (1 - zoomOut * 0.85);
  const scale = 1 + k * 1.5;
  const handheldX = wobble(t * 0.9, 4) * 6;
  const handheldY = Math.sin(t * Math.PI * 1.9) * 4 + wobble(t, 8) * 3;
  const camX = (540 - gunX) * k * 0.9 + handheldX;
  const camY = (1060 - gunY) * k * 0.9 + handheldY;

  // ---- walls --------------------------------------------------------------
  const wall = (side: -1 | 1) => {
    const X = side * WALL;
    return pts([P(X, 0, near), P(X, 0, far), P(X, 22, far), P(X, 22, near)]);
  };

  const mortar = (side: -1 | 1) =>
    Array.from({length: 34}).map((_, i) => {
      const Y = 0.35 + i * 0.35;
      const [x1, y1] = P(side * WALL, Y, near);
      const [x2, y2] = P(side * WALL, Y, far);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#06070a" strokeWidth={2} opacity={0.6} />;
    });

  // features fixed in the world, scrolling past the camera
  const winRows = [2.4, 5.8, 9.2];
  const windows: React.ReactNode[] = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 12; i++) {
      const Z = 3 + i * 4.2 + (side > 0 ? 2 : 0);
      const z1 = Z - camZ;
      const z2 = z1 + 1.3;
      if (z1 < near || z1 > far) continue;
      winRows.forEach((Y, r) => {
        const lit = random(`w${side}-${i}-${r}`);
        const X = side * WALL;
        const poly = pts([P(X, Y, z1), P(X, Y, z2), P(X, Y + 1.6, z2), P(X, Y + 1.6, z1)]);
        windows.push(
          <g key={`w${side}${i}${r}`}>
            <polygon points={poly} fill={lit > 0.82 ? '#6f86a6' : lit > 0.7 ? '#3d2b30' : '#06080c'} opacity={lit > 0.7 ? 0.7 : 1} />
            <polygon points={poly} fill="none" stroke="#151a22" strokeWidth={Math.max(1, 18 / z1)} />
          </g>,
        );
      });
      // drainpipe
      if (i % 3 === 1) {
        const [x1, y1] = P(side * (WALL - 0.05), 0, z1 + 2.3);
        const [x2, y2] = P(side * (WALL - 0.05), 14, z1 + 2.3);
        windows.push(
          <line key={`p${side}${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1c232c" strokeWidth={Math.max(2, 120 / (z1 + 2.3))} />,
        );
      }
    }
  });

  // fire escape on the right wall
  const fireEscape = (() => {
    const z1 = 15 - camZ;
    const z2 = 21 - camZ;
    if (z2 < near) return null;
    const lines: React.ReactNode[] = [];
    [4.4, 7.8].forEach((Y, j) => {
      const a = P(WALL, Y, z1);
      const b = P(WALL, Y, z2);
      const c = P(WALL - 1, Y, z2);
      const d = P(WALL - 1, Y, z1);
      lines.push(<polygon key={`fp${j}`} points={pts([a, b, c, d])} fill="#07090c" stroke="#2a3542" strokeWidth={2} />);
      const ra = P(WALL - 1, Y + 1, z1);
      const rb = P(WALL - 1, Y + 1, z2);
      lines.push(<line key={`fr${j}`} x1={ra[0]} y1={ra[1]} x2={rb[0]} y2={rb[1]} stroke="#1f2833" strokeWidth={3} />);
      for (let q = 0; q <= 6; q++) {
        const zq = z1 + ((z2 - z1) * q) / 6;
        const u = P(WALL - 1, Y, zq);
        const v = P(WALL - 1, Y + 1, zq);
        lines.push(<line key={`fb${j}${q}`} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke="#1a222c" strokeWidth={2} />);
      }
      const l1 = P(WALL - 0.5, Y, z1 + 0.5);
      const l2 = P(WALL - 0.5, Y - 3.4, z1 + 3);
      lines.push(<line key={`fl${j}`} x1={l1[0]} y1={l1[1]} x2={l2[0]} y2={l2[1]} stroke="#1a222c" strokeWidth={3} />);
    });
    return <g>{lines}</g>;
  })();

  // dumpster (left wall) + trash bags
  const dumpster = (() => {
    const z1 = 8.5 - camZ;
    const z2 = 10.5 - camZ;
    if (z2 < near) return null;
    const X1 = -WALL;
    const X2 = -WALL + 1.2;
    const front = pts([P(X2, 0, z1), P(X2, 0, z2), P(X2, 1.3, z2), P(X2, 1.3, z1)]);
    const top = pts([P(X1, 1.3, z1), P(X1, 1.3, z2), P(X2, 1.4, z2), P(X2, 1.4, z1)]);
    const end = pts([P(X1, 0, z1), P(X2, 0, z1), P(X2, 1.3, z1), P(X1, 1.3, z1)]);
    return (
      <g>
        <polygon points={front} fill="#121a1c" />
        <polygon points={end} fill="#0c1213" />
        <polygon points={top} fill="#1c272b" stroke="#5b6f88" strokeWidth={1.5} strokeOpacity={0.5} />
      </g>
    );
  })();

  // door + caged lamp (right wall)
  const doorLamp = (() => {
    const z1 = 26 - camZ;
    if (z1 < near) return null;
    const door = pts([P(WALL, 0, z1), P(WALL, 0, z1 + 1.1), P(WALL, 2.3, z1 + 1.1), P(WALL, 2.3, z1)]);
    const [lx, ly] = P(WALL - 0.15, 2.8, z1 + 0.55);
    const r = 2600 / z1;
    return (
      <g>
        <polygon points={door} fill="#05070a" stroke="#1f2833" strokeWidth={2} />
        <circle cx={lx} cy={ly} r={r * 0.12} fill="#e7eef7" />
        <circle cx={lx} cy={ly} r={r} fill="url(#s2-lamp)" />
      </g>
    );
  })();

  // ---- neon signs ---------------------------------------------------------
  const neon = (side: -1 | 1, Z: number, Y0: number, word: string, color: string, on: number) => {
    const z = Z - camZ;
    const X0 = side * WALL;
    const X1 = side * (WALL - 0.9);
    const box = pts([P(X0, Y0, z), P(X1, Y0, z), P(X1, Y0 + 3.4, z), P(X0, Y0 + 3.4, z)]);
    const [cx, cy0] = P((X0 + X1) / 2, Y0 + 3.1, z);
    const step = (F * 0.62) / z;
    const fs = (F * 0.52) / z;
    return (
      <g>
        <polygon points={box} fill="#06070a" stroke="#141a22" strokeWidth={2} />
        <g filter="url(#s2-glow)" opacity={on}>
          {word.split('').map((ch, i) => (
            <text key={i} x={cx} y={cy0 + step * (i + 0.85)} fill={color} fontFamily="Inter" fontWeight={800} fontSize={fs} textAnchor="middle">
              {ch}
            </text>
          ))}
        </g>
        {word.split('').map((ch, i) => (
          <text key={i} x={cx} y={cy0 + step * (i + 0.85)} fill="#ffe9ee" fontFamily="Inter" fontWeight={800} fontSize={fs} textAnchor="middle" opacity={on * 0.85}>
            {ch}
          </text>
        ))}
        <circle cx={cx} cy={cy0 + step * 2.5} r={(F * 3) / z} fill={color} opacity={0.18 * on} filter="url(#s2-blur30)" />
      </g>
    );
  };
  const [rsx] = P(-WALL + 0.45, 0, 33 - camZ);
  const [bsx] = P(WALL - 0.45, 0, 24 - camZ);

  // ---- puddles -------------------------------------------------------------
  const puddles = [
    [-0.6, 5, 0.9, 0.6],
    [0.9, 9, 1.0, 0.9],
    [-1.4, 13, 0.7, 1.2],
    [0.3, 17, 1.4, 1.5],
    [1.4, 22, 0.8, 1.2],
    [-0.8, 27, 1.2, 1.8],
  ].map(([X, Z, rx, rz], i) => {
    const z = Z - camZ;
    if (z < 0.8) return null;
    const [cx, cy] = P(X, 0, z);
    const sx = (F * rx) / z;
    const sy = (F * H * rz) / (z * z);
    return (
      <g key={i}>
        <ellipse cx={cx} cy={cy} rx={sx} ry={sy} fill="url(#s2-puddle)" opacity={0.9} />
        <ellipse cx={cx} cy={cy} rx={sx} ry={sy} fill="none" stroke="#7d93b0" strokeWidth={1.2} opacity={0.35} />
        {Array.from({length: 3}).map((_, j) => {
          const life = ((frame + j * 9 + i * 5) % 26) / 26;
          const ox = (random(`pr${i}${j}${Math.floor((frame + j * 9 + i * 5) / 26)}`) - 0.5) * sx * 1.2;
          return (
            <ellipse key={j} cx={cx + ox} cy={cy} rx={sx * 0.15 * life + 2} ry={sy * 0.15 * life + 1} fill="none" stroke="#c7d6e8" strokeWidth={1} opacity={(1 - life) * 0.6} />
          );
        })}
      </g>
    );
  });

  // ---- steam from manholes -----------------------------------------------
  const steam = [
    [-0.5, 11.5],
    [1.0, 21],
    [-0.2, 33],
  ].map(([X, Z], i) => {
    const z = Z - camZ;
    if (z < 0.6) return null;
    const [mx, my] = P(X, 0, z);
    const mr = (F * 0.45) / z;
    return (
      <g key={i}>
        <ellipse cx={mx} cy={my} rx={mr} ry={(mr * H * 0.9) / z} fill="#05070a" stroke="#4a5a70" strokeWidth={1.5} />
        <g filter="url(#s2-blur18)">
          {Array.from({length: 9}).map((_, j) => {
            const life = ((frame * 0.9 + j * 11 + i * 7) % 100) / 100;
            const Y = life * 3.2;
            const drift = Math.sin(life * 4 + j) * 0.35 + life * 0.5;
            const [sx, sy] = P(X + drift, Y, z);
            const r = (F * (0.25 + life * 0.8)) / z;
            return <circle key={j} cx={sx} cy={sy} r={r} fill="#aab9cc" opacity={Math.sin(life * Math.PI) * 0.32} />;
          })}
        </g>
      </g>
    );
  });

  // ---- figures --------------------------------------------------------------
  const figures = [
    {X: -0.72, z: 3.5, ph: 1.7, lead: false},
    {X: 0.08, z: 4.7, ph: 3.1, lead: false},
    {X: leadX, z: leadZ, ph: 0, lead: true},
  ];
  const step = (frame / 32) * Math.PI * 2;

  // car tail lights crossing the far street
  const carK = tween(frame, [96, 168], [0, 1], (x) => x);
  const [ex] = P(-WALL, 0, far);
  const [ex2] = P(WALL, 0, far);
  const carX = ex - 60 + (ex2 - ex + 120) * carK;
  const [, roadY] = P(0, 0.6, far);

  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <CameraRig scale={scale} x={camX} y={camY} originX={gunX} originY={gunY} filter="saturate(0.72)">
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" overflow="visible">
          <defs>
            <filter id="s2-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id="s2-blur30" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="30" />
            </filter>
            <filter id="s2-blur18" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <filter id="s2-blur6"><feGaussianBlur stdDeviation="6" /></filter>
            <linearGradient id="s2-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#05070c" />
              <stop offset="1" stopColor="#1d2a40" />
            </linearGradient>
            <radialGradient id="s2-end" cx="0.5" cy="0.6" r="0.7">
              <stop offset="0" stopColor="#34465f" />
              <stop offset="1" stopColor="#141c2a" />
            </radialGradient>
            <linearGradient id="s2-wallL" x1="0" y1="0" x2="540" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#07080b" />
              <stop offset="0.75" stopColor="#1a1b22" />
              <stop offset="1" stopColor="#3a2a33" />
            </linearGradient>
            <linearGradient id="s2-wallR" x1="1080" y1="0" x2="540" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#06080b" />
              <stop offset="0.75" stopColor="#151b26" />
              <stop offset="1" stopColor="#25344d" />
            </linearGradient>
            <linearGradient id="s2-ground" x1="0" y1="860" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#2a3346" />
              <stop offset="0.3" stopColor="#10141c" />
              <stop offset="1" stopColor="#050608" />
            </linearGradient>
            <linearGradient id="s2-puddle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a6f8f" />
              <stop offset="0.5" stopColor="#1b2434" />
              <stop offset="1" stopColor="#3b2430" />
            </linearGradient>
            <radialGradient id="s2-lamp" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#c9d8ea" stopOpacity="0.5" />
              <stop offset="1" stopColor="#c9d8ea" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* sky wedge + far street */}
          <rect width="1080" height="1920" fill="url(#s2-sky)" />
          <polygon points={pts([P(-WALL, 0, far), P(WALL, 0, far), P(WALL, 14, far), P(-WALL, 14, far)])} fill="url(#s2-end)" />
          {/* building across the street */}
          {Array.from({length: 18}).map((_, i) => {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const [wx, wy] = P(-WALL + 0.5 + col * 0.8, 3 + row * 2.6, far + 6);
            const lit = random(`fw${i}`) > 0.55;
            return <rect key={i} x={wx} y={wy} width={10} height={14} fill={lit ? '#9fb3cf' : '#0d121a'} opacity={0.8} />;
          })}
          {/* horizontal neon across the street */}
          {(() => {
            const [nx, ny] = P(0, 3.2, far + 5);
            return (
              <g>
                <text x={nx} y={ny} fill={RED} fontFamily="Inter" fontWeight={800} fontSize={26} textAnchor="middle" letterSpacing={4} filter="url(#s2-glow)">
                  LIQUORS
                </text>
                <text x={nx} y={ny} fill="#ffdfe4" fontFamily="Inter" fontWeight={800} fontSize={26} textAnchor="middle" letterSpacing={4} opacity={0.9}>
                  LIQUORS
                </text>
              </g>
            );
          })()}
          {/* passing car */}
          <g opacity={carK > 0 && carK < 1 ? 1 : 0}>
            <circle cx={carX} cy={roadY} r={5} fill={RED} />
            <circle cx={carX - 40} cy={roadY} r={5} fill={RED} />
            <ellipse cx={carX - 20} cy={roadY} rx={70} ry={16} fill={RED} opacity={0.35} filter="url(#s2-blur6)" />
          </g>

          {/* ground */}
          <polygon points={pts([P(-WALL, 0, near), P(-WALL, 0, far), P(WALL, 0, far), P(WALL, 0, near)])} fill="url(#s2-ground)" />
          {/* wet reflections of the far glow and the neon */}
          <g filter="url(#s2-blur18)">
            <polygon points={`${VPX - 30},${P(0, 0, far)[1]} ${VPX + 30},${P(0, 0, far)[1]} ${VPX + 160},1920 ${VPX - 160},1920`} fill="#6d84a8" opacity={0.22} />
            <polygon points={`${rsx - 6},${P(0, 0, 33 - camZ)[1]} ${rsx + 6},${P(0, 0, 33 - camZ)[1]} ${rsx + 70},1920 ${rsx - 40},1920`} fill={RED} opacity={0.28 * redOn} />
            <polygon points={`${bsx - 6},${P(0, 0, 24 - camZ)[1]} ${bsx + 6},${P(0, 0, 24 - camZ)[1]} ${bsx + 40},1920 ${bsx - 70},1920`} fill={BLUE} opacity={0.26} />
          </g>
          {puddles}

          {/* walls */}
          <polygon points={wall(-1)} fill="url(#s2-wallL)" />
          <polygon points={wall(1)} fill="url(#s2-wallR)" />
          {mortar(-1)}
          {mortar(1)}
          {windows}
          {dumpster}
          {fireEscape}
          {doorLamp}
          {neon(-1, 33, 3.2, 'HOTEL', RED, redOn)}
          {neon(1, 24, 2.8, 'BAR', BLUE, 1)}

          {steam}

          {/* far rain (behind figures) */}
          <Rain frame={frame} seed="s2far" count={220} speed={34} length={50} width={1.2} opacity={0.32} angle={6} color="#9fb4cc" />
          <GroundSplashes frame={frame} seed="s2sp" count={70} area={{x: 60, y: 1000, w: 960, h: 900}} size={20} />

          {/* figures */}
          {figures
            .slice()
            .sort((a, b) => b.z - a.z)
            .map((fg, i) => {
              const [fx, fy] = P(fg.X, 0, fg.z);
              const sc = (F * 1.8) / fg.z / 200;
              const ph = step + fg.ph;
              const bob = -Math.abs(Math.sin(ph)) * 3;
              return (
                <g key={i} transform={`translate(${fx} ${fy + bob * sc}) scale(${sc})`}>
                  <ellipse cx={0} cy={2} rx={34} ry={5} fill="#000" opacity={0.6} />
                  <HoodedFigureBack pose={{phase: ph, holdRight: fg.lead}} rimLeft={RED} rimRight={BLUE} rim={0.42}>
                    {fg.lead ? (
                      <>
                      <g transform="translate(33 -96) rotate(82) scale(0.15)">
                        <Revolver id="s2rev" wet={1} light="#d8e4f2" />
                      </g>
                      <ellipse cx={31} cy={-95} rx={6.5} ry={7.5} fill="#0b0e13" />
                      <path d="M 26 -100 Q 31 -103 36 -100" stroke="#3d86ff" strokeWidth={0.8} fill="none" opacity={0.6} />
                      </>
                    ) : null}
                  </HoodedFigureBack>
                  {fg.lead
                    ? Array.from({length: 5}).map((_, j) => {
                        const per = 7;
                        const life = ((frame + j * 3) % per) / per;
                        const cyc = Math.floor((frame + j * 3) / per);
                        const along = random(`rv${j}-${cyc}`) * 26;
                        const cx = 36 - 2 + random(`rvx${j}-${cyc}`) * 3;
                        const cy = -84 + along * 1.4;
                        return (
                          <g key={j} opacity={(1 - life) * 0.9}>
                            <line x1={cx} y1={cy} x2={cx - 0.8 - life} y2={cy - 0.6 - life * 1.4} stroke="#e6eef8" strokeWidth={0.25} />
                            <line x1={cx} y1={cy} x2={cx + 0.8 + life} y2={cy - 0.6 - life * 1.4} stroke="#e6eef8" strokeWidth={0.25} />
                            <circle cx={cx} cy={cy - life * 3} r={0.35} fill="#f2f6fb" />
                          </g>
                        );
                      })
                    : null}
                </g>
              );
            })}

          {/* near rain (in front) */}
          <Rain frame={frame} seed="s2near" count={70} speed={60} length={120} width={2.6} opacity={0.35} angle={8} color="#c4d3e4" blur={1.5} />
          {/* low haze */}
          <rect x={-400} y={1250} width={1880} height={900} fill="#8ea2bd" opacity={0.05} />
        </svg>
      </CameraRig>
      <TimelineHeader frame={frame} place={S.caption.place} time={S.caption.time} start={8} end={S.duration - 6} />
    </AbsoluteFill>
  );
};
