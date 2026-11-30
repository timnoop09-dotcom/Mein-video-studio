import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {Look} from '../three/cast';

export const ANTON = 'Anton, Impact, sans-serif';
export const OSWALD = 'Oswald, sans-serif';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------------------------------------------------------------- Title card
export const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const slam = interpolate(f, [6, 16], [1.6, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const op = interpolate(f, [6, 12, 108, 124], [0, 1, 1, 0], clamp);
  const blur = interpolate(f, [6, 16], [18, 0], clamp);
  const glitch = f > 6 && f < 22 && f % 3 === 0 ? (random(f) - 0.5) * 24 : 0;
  const ep = interpolate(f, [20, 30], [0, 1], clamp);
  const sweep = interpolate(f, [16, 60], [-120, 220], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 430, opacity: op}}>
      <div style={{transform: `scale(${slam}) translateX(${glitch}px)`, filter: `blur(${blur}px)`, textAlign: 'center', position: 'relative'}}>
        <div style={{fontFamily: OSWALD, fontWeight: 700, fontSize: 54, letterSpacing: 22, color: '#e8e2d6', marginBottom: -6, textShadow: '0 4px 20px #000'}}>THE NBA</div>
        <div
          style={{
            fontFamily: ANTON,
            fontSize: 210,
            lineHeight: 1,
            letterSpacing: 6,
            color: `hsl(220, 8%, ${78 + 16 * Math.max(0, Math.sin(((sweep + 120) / 340) * Math.PI))}%)`,
            textShadow: '0 2px 0 #5d626c, 0 5px 0 #3a3e46, 0 0 34px rgba(200,16,46,0.85), 0 10px 18px rgba(0,0,0,0.9)',
          }}
        >
          BETRAYAL
        </div>
        {glitch !== 0 && (
          <div style={{position: 'absolute', inset: 0, top: 48, fontFamily: ANTON, fontSize: 210, color: 'rgba(255,0,40,0.6)', transform: `translateX(${-glitch * 0.8}px)`, mixBlendMode: 'screen'}}>
            BETRAYAL
          </div>
        )}
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, marginTop: 18, opacity: ep, transform: `translateY(${(1 - ep) * 20}px)`}}>
          <div style={{height: 4, width: 120 * ep, background: '#c8102e'}} />
          <div style={{fontFamily: OSWALD, fontWeight: 700, fontSize: 52, color: '#fff', letterSpacing: 12, background: '#c8102e', padding: '6px 26px'}}>EPISODE 1</div>
          <div style={{height: 4, width: 120 * ep, background: '#c8102e'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------- Typewriter location stamp
export const Stamp: React.FC<{lines: string[]; top?: number; start?: number; end: number}> = ({lines, top = 250, start = 0, end}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [end - 8, end], [1, 0], clamp);
  let budget = Math.max(0, (f - start) * 1.4);
  return (
    <AbsoluteFill style={{paddingTop: top, paddingLeft: 70, opacity: op}}>
      {lines.map((l, i) => {
        const shown = l.slice(0, Math.floor(budget));
        budget -= l.length;
        return (
          <div key={i} style={{fontFamily: i === 0 ? ANTON : OSWALD, fontWeight: 500, fontSize: i === 0 ? 58 : 40, color: i === 0 ? '#ffffff' : '#ffcf5a', letterSpacing: i === 0 ? 4 : 6, textShadow: '0 3px 14px rgba(0,0,0,0.95)', minHeight: i === 0 ? 70 : 50}}>
            {shown}
            {shown.length < l.length && shown.length > 0 && <span style={{opacity: f % 10 < 5 ? 1 : 0}}>▌</span>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------- Series tag (top)
export const SeriesTag: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
    <div style={{fontFamily: OSWALD, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,0.85)', padding: '6px 18px', borderTop: '2px solid rgba(200,16,46,0.9)', borderBottom: '2px solid rgba(200,16,46,0.9)', textShadow: '0 2px 10px #000'}}>
      THE NBA BETRAYAL · EP.1
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------- Captions
export const Caption: React.FC<{text: string; dur: number; highlight?: string[]; top?: number; size?: number}> = ({text, dur, highlight = [], top = 1300, size = 64}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const total = dur * 30;
  const chars = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  const op = interpolate(f, [0, 3, total + 2, total + 7], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: top, opacity: op}}>
      <div style={{width: 900, textAlign: 'center', lineHeight: 1.18}}>
        {words.map((w, i) => {
          const at = (acc / chars) * total;
          acc += w.length + 1;
          const on = f >= at - 1;
          const pop = interpolate(f, [at - 1, at + 3], [0.6, 1], {...clamp, easing: Easing.out(Easing.back(2))});
          const hl = highlight.includes(w.replace(/[^A-Za-z']/g, '').toUpperCase());
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 10px',
                fontFamily: ANTON,
                fontSize: size,
                letterSpacing: 1.5,
                color: hl ? '#ff2d3d' : '#ffffff',
                visibility: on ? 'visible' : 'hidden',
                transform: on ? `scale(${pop})` : undefined,
                textShadow: '0 0 4px #000, 0 4px 0 #000, 0 6px 22px rgba(0,0,0,0.9)',
                WebkitTextStroke: '2px rgba(0,0,0,0.7)',
              }}
            >
              {w.toUpperCase()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// -------------------------------------------------- Laptop screen close-up
export const LaptopCloseup: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 72], [1.0, 1.18], clamp);
  const notif = interpolate(f, [10, 18], [-260, 0], {...clamp, easing: Easing.out(Easing.back(1.4))});
  const stamp = interpolate(f, [24, 30], [3.2, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const stampOp = interpolate(f, [24, 27], [0, 1], clamp);
  const shake = f >= 24 && f < 36 ? (random(`s${f}`) - 0.5) * 26 * (1 - (f - 24) / 12) : 0;
  const red = interpolate(f, [24, 28, 72], [0, 0.35, 0.18], clamp);
  const cursor = interpolate(f, [0, 22], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const sent = f > 18;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #10203a 0%, #04060b 70%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom}) translate(${shake}px, ${shake * 0.4}px)`, alignItems: 'center', justifyContent: 'center'}}>
        <div style={{perspective: 1600}}>
          <div
            style={{
              width: 980,
              height: 1240,
              borderRadius: 34,
              background: '#1c1f26',
              padding: 26,
              transform: 'rotateX(7deg) rotateY(-6deg)',
              boxShadow: '0 0 160px rgba(90,150,255,0.35), 0 60px 120px rgba(0,0,0,0.9)',
            }}
          >
            <div style={{width: '100%', height: '100%', borderRadius: 14, background: '#0b1324', overflow: 'hidden', position: 'relative', fontFamily: OSWALD}}>
              {/* window bar */}
              <div style={{height: 64, background: '#1b2540', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12}}>
                {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
                  <div key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />
                ))}
                <div style={{color: '#b9c6e4', fontSize: 28, marginLeft: 18, fontWeight: 500}}>TITANS_FINALS_GAMEPLAN.png</div>
              </div>
              {/* the play diagram */}
              <div style={{margin: 30, height: 640, background: '#e9edf3', borderRadius: 10, position: 'relative'}}>
                <svg width="868" height="640" viewBox="0 0 868 640">
                  <rect x="20" y="20" width="828" height="600" fill="none" stroke="#1d4ed8" strokeWidth="6" />
                  <rect x="294" y="20" width="280" height="250" fill="rgba(200,16,46,0.12)" stroke="#1d4ed8" strokeWidth="5" />
                  <circle cx="434" cy="270" r="90" fill="none" stroke="#1d4ed8" strokeWidth="5" />
                  <path d="M 90 20 L 90 160 A 360 360 0 0 0 778 160 L 778 20" fill="none" stroke="#1d4ed8" strokeWidth="5" />
                  <circle cx="434" cy="70" r="20" fill="none" stroke="#ff5a14" strokeWidth="5" />
                  {[
                    [240, 390, 'X1'],
                    [434, 470, 'X2'],
                    [640, 380, 'X3'],
                    [330, 210, 'X4'],
                    [560, 200, 'X5'],
                  ].map(([x, y, l]) => (
                    <text key={l as string} x={x as number} y={y as number} fontSize="54" fontFamily={ANTON} fill="#c8102e" textAnchor="middle">
                      {l}
                    </text>
                  ))}
                  <path d="M 250 370 Q 300 260 400 230" stroke="#111" strokeWidth="5" fill="none" strokeDasharray="14 10" markerEnd="url(#a)" />
                  <path d="M 630 360 Q 560 300 470 120" stroke="#111" strokeWidth="5" fill="none" markerEnd="url(#a)" />
                  <path d="M 434 450 L 434 330" stroke="#111" strokeWidth="5" fill="none" markerEnd="url(#a)" />
                  <defs>
                    <marker id="a" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
                      <path d="M0,0 L10,5 L0,10 z" fill="#111" />
                    </marker>
                  </defs>
                  <text x="40" y="600" fontSize="40" fontFamily={ANTON} fill="#111">
                    PLAY "BLACKOUT" — FINALS GAME 1
                  </text>
                </svg>
                <div style={{position: 'absolute', top: 30, right: 30, border: '5px solid #c8102e', color: '#c8102e', fontFamily: ANTON, fontSize: 40, padding: '2px 14px', transform: 'rotate(8deg)'}}>
                  TOP SECRET
                </div>
              </div>
              {/* chat notification */}
              <div
                style={{
                  position: 'absolute',
                  left: 40,
                  right: 40,
                  bottom: 40,
                  transform: `translateY(${-notif}px)`,
                  background: 'rgba(28,36,58,0.96)',
                  border: '2px solid #2f3c62',
                  borderRadius: 22,
                  padding: '22px 28px',
                  display: 'flex',
                  gap: 22,
                  alignItems: 'center',
                }}
              >
                <div style={{width: 92, height: 92, borderRadius: 46, background: 'linear-gradient(135deg,#2f9e44,#0b3d1c)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 42, color: '#d9ffdd'}}>V</div>
                <div style={{flex: 1}}>
                  <div style={{color: '#fff', fontSize: 36, fontWeight: 700}}>Screenshot sent → VIPERS HQ</div>
                  <div style={{color: '#93a3c7', fontSize: 28}}>from: Unknown device · 11:41 PM</div>
                </div>
                <div style={{color: sent ? '#4cc3ff' : '#93a3c7', fontSize: 34, fontWeight: 700}}>{sent ? '✓✓ SEEN' : '…'}</div>
              </div>
              {/* cursor */}
              <svg width="48" height="60" viewBox="0 0 24 30" style={{position: 'absolute', left: 700 - cursor * 300, top: 980 - cursor * 120}}>
                <path d="M1 1 L1 23 L7 17 L11 27 L15 25 L11 16 L19 16 Z" fill="#fff" stroke="#000" strokeWidth="1.5" />
              </svg>
              <AbsoluteFill style={{background: `rgba(200,16,46,${red})`, mixBlendMode: 'multiply'}} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {/* LEAKED stamp */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: stampOp}}>
        <div
          style={{
            transform: `rotate(-12deg) scale(${stamp})`,
            fontFamily: ANTON,
            fontSize: 230,
            color: '#ff1f35',
            border: '16px solid #ff1f35',
            padding: '0 40px',
            borderRadius: 20,
            letterSpacing: 10,
            textShadow: '0 0 40px rgba(255,0,30,0.8)',
            boxShadow: '0 0 60px rgba(255,0,30,0.6), inset 0 0 40px rgba(255,0,30,0.4)',
            background: 'rgba(20,0,4,0.35)',
          }}
        >
          LEAKED
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------- Name tag (close-ups)
export const NameTag: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 5], [-500, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', paddingTop: 1120}}>
      <div style={{transform: `translateX(${x}px)`, display: 'flex', alignItems: 'stretch', marginLeft: 60}}>
        <div style={{background: look.jersey, border: look.jersey === '#f4f4f2' ? '3px solid #1d4ed8' : look.id === 'anthony' ? `3px solid ${look.trim}` : 'none', color: look.jersey === '#f4f4f2' ? '#1d2a4a' : '#fff', fontFamily: ANTON, fontSize: 84, width: 120, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {look.letter}
        </div>
        <div style={{background: 'rgba(6,8,12,0.88)', padding: '6px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontFamily: ANTON, fontSize: 70, color: '#fff', letterSpacing: 4, lineHeight: 1.05}}>{look.name}</div>
          <div style={{fontFamily: OSWALD, fontWeight: 700, fontSize: 28, color: '#ffcf5a', letterSpacing: 5}}>#{look.number} · SUSPECT</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------- Film look (every frame)
export const FilmLook: React.FC<{vignette?: number}> = ({vignette = 0.75}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f % 8);
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)`, pointerEvents: 'none'}} />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
        <svg width="1080" height="1920">
          <filter id={`g${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          </filter>
          <rect width="1080" height="1920" filter={`url(#g${seed})`} />
        </svg>
      </AbsoluteFill>
    </>
  );
};

export const Flash: React.FC<{color?: string; len?: number; peak?: number}> = ({color = '#ffffff', len = 6, peak = 0.85}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 1, len], [peak, peak, 0], clamp);
  return <AbsoluteFill style={{background: color, opacity: op}} />;
};

// ------------------------------------------- Spoken alibi (player colour)
export const Quote: React.FC<{text: string; dur: number; look: Look}> = ({text, dur, look}) => {
  const f = useCurrentFrame();
  const total = dur * 30;
  const words = text.split(' ');
  const chars = words.reduce((a, w) => a + w.length + 1, 0);
  const op = interpolate(f, [0, 3, total + 2, total + 9], [0, 1, 1, 0], clamp);
  const accent = look.id === 'anthony' ? look.trim : look.id === 'chris' ? '#ffffff' : look.jersey;
  let acc = 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 1290, opacity: op}}>
      <div style={{width: 920, textAlign: 'center', lineHeight: 1.16, background: 'rgba(5,6,10,0.55)', borderLeft: `10px solid ${accent}`, borderRadius: 12, padding: '14px 22px'}}>
        {words.map((w, i) => {
          const at = (acc / chars) * total;
          acc += w.length + 1;
          const on = f >= at - 1;
          return (
            <span key={i} style={{display: 'inline-block', margin: '0 8px', fontFamily: ANTON, fontSize: 60, color: '#ffffff', visibility: on ? 'visible' : 'hidden', textShadow: '0 3px 0 #000, 0 6px 18px rgba(0,0,0,0.9)'}}>
              {i === 0 ? '“' : ''}
              {w.toUpperCase()}
              {i === words.length - 1 ? '”' : ''}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
