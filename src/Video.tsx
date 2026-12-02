import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EV, H, LINES, SCENES, SceneId, TITLES, offsetOf} from './data/scenes';
import {Headline, PunchTitle} from './components/Text';
import {Atmosphere} from './components/Effects';
import {prog} from './lib/anim';
import {C} from './theme';
import {S1Outcast} from './scenes/S1Outcast';
import {S2Disrespect} from './scenes/S2Disrespect';
import {S2Fist} from './scenes/S2Fist';
import {S2Streets} from './scenes/S2Streets';
import {S3Strike} from './scenes/S3Strike';
import {S3Reveal} from './scenes/S3Reveal';
import {S4Convoy, S4Fear, S4OTS} from './scenes/S4Takeover';
import {S5Warning} from './scenes/S5Warning';
import {HookCity, HookEyes, HookTrain} from './scenes/S0Hook';

const REGISTRY: Partial<Record<SceneId, React.FC<{t: number}>>> = {
  outcast: S1Outcast,
  disrespect: S2Disrespect,
  fist: S2Fist,
  streets: S2Streets,
  strike: S3Strike,
  reveal: S3Reveal,
  ots: S4OTS,
  convoy: S4Convoy,
  fear: S4Fear,
  warning: S5Warning,
  hookCity: HookCity,
  hookEyes: HookEyes,
  hookTrain: HookTrain,
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // hook first, then the story with its own local clock
  const part = t < H ? 'hook' : 'story';
  const local = t - offsetOf(part);
  const scene = SCENES.find((s) => s.part === part && local >= s.from && local < s.to) ?? SCENES[SCENES.length - 1];
  const Comp = REGISTRY[scene.id];

  // Headline: current spoken sentence, stays until the next sentence starts (or a scene cut takes over).
  const idx = LINES.findIndex((l, i) => t >= l.start - 0.25 && (i === LINES.length - 1 || t < LINES[i + 1].start - 0.25));
  const line = idx >= 0 ? LINES[idx] : null;
  const hideAt = line ? Math.min(line.hideBy, idx < LINES.length - 1 ? LINES[idx + 1].start - 0.25 : line.hideBy) : 0;

  // global flash at the drop and fade to black at the end
  const flash = Math.max(0, 1 - Math.abs(t - H - EV.lightning - 0.03) * 12) * 0.6;
  const black = prog(t, H + EV.silence, H + EV.silence + 0.75);

  return (
    <AbsoluteFill style={{background: C.dark}}>
      {Comp ? <Comp t={local} /> : null}
      <Atmosphere frame={frame} flash={flash} black={black} />
      {line && <Headline line={line} t={t} hideAt={hideAt} />}
      {TITLES.map((ti) => (
        <PunchTitle key={ti.text} text={ti.text} t={t} start={ti.start} end={ti.end} slam={ti.slam} />
      ))}
      <Audio src={staticFile('audio/soundtrack.wav')} />
    </AbsoluteFill>
  );
};
