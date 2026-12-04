import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Button} from '../art/Button';
import {Hand} from '../art/Hand';
import {Phone} from '../art/Phone';
import {Profile} from '../art/Profile';
import {Desk, Lamp, Wall} from '../art/Room';
import {CalloutLabel} from '../components/CalloutLabel';
import {easeInOut, easeOut, flicker, noise1, prog} from '../anim';
import {SceneDef} from '../scenes';
import {FONT, INK, acc, ink} from '../theme';
import {Stage} from './Stage';

type P = {sc: SceneDef};

/** 1 — Ten million euros, tax-free, in your account… */
export const MoneyScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const b = sc.beats;
  return (
    <Stage p="money" cam={sc.cam}>
      <Wall p="money" />
      <Lamp p="money" />
      <Desk p="money" />
      <Phone p="money" x={150} y={1290} s={0.92} rot={-8} notifAt={b.notif} countStart={b.notif + 4} countEnd={b.taxfree} flash={0.4 * prog(f, b.account, b.account + 10)} />
      <Button p="money" x={680} y={1470} s={0.95} glow={0.15 + 0.1 * Math.sin(f / 8)} />
      <CalloutLabel x={318} y={1590} lx={520} ly={1650} text="TAX-FREE" sub="NO QUESTIONS ASKED" at={b.taxfree} accent size={30} />
    </Stage>
  );
};

/** 5 — And no one will ever find out. */
export const NoOneScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const look = interpolate(f, [sc.beats.lookAway - 4, sc.beats.lookAway + 6, sc.beats.lookBack - 4, sc.beats.lookBack + 6], [0, -1.6, -1.6, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  return (
    <Stage p="noone" cam={sc.cam} origin="58% 52%">
      <Wall p="noone" lamp={0.5} />
      {/* phone glow from below, out of frame */}
      <ellipse cx={780} cy={1500} rx={520} ry={420} fill="url(#noone-warm)" opacity={0.7 * flicker('ph', f, 0.1)} />
      <Profile p="noone" x={-90} y={40} look={look} blink={[Math.round(sc.dur * 0.55)]} />
      <CalloutLabel x={575} y={1090} lx={640} ly={1420} text="WITNESSES: 0" at={sc.keyF + 4} accent size={32} />
    </Stage>
  );
};

/** 6 — On the screen, the money flashes. */
export const ScreenScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const k = sc.keyF;
  const flash = f < k ? 0.1 : 0.55 + 0.45 * Math.sin(((f - k) / 7) * Math.PI);
  return (
    <Stage p="screen" cam={sc.cam} origin="50% 45%">
      <Desk p="screen" top={-100} />
      <Phone p="screen" x={225} y={560} s={2.05} rot={-4} notifAt={-60} countStart={-60} countEnd={-30} flash={flash} />
      {/* screen light washing over the frame */}
      <rect x={0} y={0} width={1080} height={1920} fill={acc(0.06 * Math.max(0, flash - 0.5))} />
    </Stage>
  );
};

const BTN = {x: 540, y: 1510, s: 1.35};
const capTop = BTN.y + (-34 - 45) * BTN.s;

/** 7 — Under your finger lies the button. */
export const FingerScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const tipY = capTop - 120 + Math.sin(f / 12) * 6;
  const tipX = 560 + noise1('fx', f / 6) * 2;
  return (
    <Stage p="finger" cam={sc.cam}>
      <rect width={1080} height={1920} fill="#07090D" />
      <Desk p="finger" top={700} />
      <ellipse cx={540} cy={capTop - 200} rx={500} ry={500} fill="url(#finger-warm)" opacity={0.35} />
      <Button p="finger" {...BTN} glow={0.25 * prog(f, sc.keyF - 4, sc.keyF + 10)} />
      <Hand p="finger" x={tipX} y={tipY} s={1.05} rot={-6} />
      {/* gap measurement */}
      <g opacity={prog(f, sc.keyF, sc.keyF + 10)}>
        <line x1={720} y1={tipY + 4} x2={720} y2={capTop + 10} stroke={INK} strokeWidth={3} />
        <line x1={700} y1={tipY + 4} x2={740} y2={tipY + 4} stroke={INK} strokeWidth={3} />
        <line x1={700} y1={capTop + 10} x2={740} y2={capTop + 10} stroke={INK} strokeWidth={3} />
        <line x1={600} y1={tipY + 4} x2={700} y2={tipY + 4} stroke={ink(0.4)} strokeWidth={2} strokeDasharray="6 8" />
        <text x={762} y={(tipY + capTop) / 2 + 18} fill={INK} fontFamily={FONT} fontWeight={800} fontSize={50} letterSpacing="0.04em">3 CM</text>
      </g>
    </Stage>
  );
};

/** 8 — One single press — and your life is changed forever. */
export const PressScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const k = sc.keyF;
  const tension = prog(f, 0, k, easeInOut);
  const surge = prog(f, k - 2, k + 6, easeOut) * (1 - prog(f, k + 10, sc.dur + 8));
  const tipY = capTop - 95 + 40 * tension + noise1('ty', f / 1.4) * (2 + 3 * tension);
  const tipX = 560 + noise1('tx', f / 1.6) * (2 + 4 * tension);
  const fl = flicker('pl', f, 0.18 + 0.2 * tension);
  const beat = Math.pow(Math.max(0, Math.sin(f / 5.2)), 8);
  return (
    <Stage
      p="press"
      cam={sc.cam}
      shake={(fr) => 1.5 + 6 * prog(fr, 0, k, easeInOut) + 8 * prog(fr, k - 2, k + 4) * (1 - prog(fr, k + 6, k + 30))}
      after={<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 70%, rgba(0,0,0,0) 30%, ${acc(0.35 * surge)} 100%)`}} />}
    >
      <rect width={1080} height={1920} fill="#07090D" />
      <Desk p="press" top={700} />
      <ellipse cx={540} cy={capTop - 200} rx={500} ry={500} fill="url(#press-warm)" opacity={0.4 * fl} />
      <Button p="press" {...BTN} glow={0.3 + 0.35 * beat * tension + 0.6 * surge} />
      <Hand p="press" x={tipX} y={tipY} s={1.05} rot={-6} light={fl} />
      {/* subtle light flicker over everything */}
      <rect width={1080} height={1920} fill="#000" opacity={Math.max(0, 1 - fl) * 1.6} />
    </Stage>
  );
};

/** 10 — Do you press the button — or do you leave it alone? */
export const ChoiceScene: React.FC<P> = ({sc}) => {
  const f = useCurrentFrame();
  const k = sc.keyF;
  const lift = prog(f, sc.beats.leave, sc.beats.leave + 40, easeInOut);
  const glow = 0.25 + 0.55 * prog(f, k - 2, k + 8) * (1 - 0.4 * lift) + 0.1 * Math.sin(f / 9);
  const endDim = prog(f, sc.dur - 40, sc.dur - 6, easeInOut);
  return (
    <Stage p="choice" cam={sc.cam} origin="50% 70%">
      <Wall p="choice" />
      <ellipse cx={800} cy={980} rx={420} ry={360} fill="url(#choice-warm)" opacity={0.45 * (1 - 0.6 * endDim)} />
      <Desk p="choice" />
      <Phone p="choice" x={120} y={1300} s={0.78} rot={-12} notifAt={-60} countStart={-60} countEnd={-30} flash={0.3 + 0.3 * Math.sin(f / 6)} />
      <Button p="choice" x={600} y={1500} s={1.0} glow={glow} />
      <Hand p="choice" x={612} y={1310 - 70 * lift + Math.sin(f / 14) * 5} s={0.82} rot={-6} />
      <rect width={1080} height={1920} fill="#000" opacity={0.55 * endDim} />
    </Stage>
  );
};
