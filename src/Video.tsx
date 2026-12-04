import {AbsoluteFill, Audio, Sequence, staticFile, continueRender, delayRender} from 'remotion';
import {useEffect, useState} from 'react';
import {BG} from './theme';
import {SCENES, sec} from './scenes';
import {CameraRig} from './components/CameraRig';
import {TimelineHeader} from './components/TimelineHeader';
import {Grain} from './components/World';
import {TrainScene, HookScene, SwitchScene, OfferScene, LeverScene, FriendScene, MemoryScene, ChoiceScene, CountdownScene, QuestionScene} from './scenes/Scenes';

const ART: Record<string, React.FC<{d: number; s: (typeof SCENES)[number]}>> = {
  train: TrainScene, hook: HookScene, switch: SwitchScene, offer: OfferScene, lever: LeverScene, friend: FriendScene,
  memory: MemoryScene, choice: ChoiceScene, countdown: CountdownScene, question: QuestionScene,
};

export const Video = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('800 80px Inter').then(() => document.fonts.ready).then(() => continueRender(h)); }, [h]);
  return (
    <AbsoluteFill style={{background: BG}}>
      {SCENES.map((s) => {
        const from = sec(s.start), d = sec(s.end) - from, Art = ART[s.id];
        return (
          <Sequence key={s.id} from={from} durationInFrames={d}>
            <CameraRig cam={s.cam} d={d}><Art d={d} s={s} /></CameraRig>
            <TimelineHeader text={s.display} accent={s.accent} chip={s.chip} d={d} speech={sec(s.headerSpeech)} />
          </Sequence>
        );
      })}
      <Grain />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
