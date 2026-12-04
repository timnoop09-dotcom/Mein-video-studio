import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Caption} from './components/Caption';
import {BottomShade, Grain, TopShade, Vignette} from './components/Overlays';
import {TimelineHeader} from './components/TimelineHeader';
import {OVERLAP, SCENES, SceneDef, SceneId, TOTAL} from './scenes';
import {ChoiceScene, FingerScene, HowManyScene, MoneyScene, NoOneScene, OneMillionScene, PressScene, ScreenScene} from './scenes/RoomScenes';
import {EndsScene, NeverScene, StrangerScene, UnknownScene} from './scenes/StreetScenes';
import {BG} from './theme';

const VIEWS: Record<SceneId, React.FC<{sc: SceneDef}>> = {
  money: MoneyScene, stranger: StrangerScene, unknown: UnknownScene, never: NeverScene, noone: NoOneScene,
  screen: ScreenScene, finger: FingerScene, press: PressScene, ends: EndsScene, choice: ChoiceScene,
  onemillion: OneMillionScene, howmany: HowManyScene,
};

const Fade: React.FC<{cut: boolean; children: React.ReactNode}> = ({cut, children}) => {
  const f = useCurrentFrame();
  const o = cut ? 1 : interpolate(f, [0, OVERLAP], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

const Clock: React.FC = () => {
  const f = useCurrentFrame();
  const sc = [...SCENES].reverse().find((s) => f >= s.from) ?? SCENES[0];
  return <TimelineHeader place={sc.place} baseSeconds={23 * 3600 + 47 * 60 + 3} globalFrame={f} total={TOTAL} />;
};

export const TheButton: React.FC = () => {
  const f = useCurrentFrame();
  const endFade = interpolate(f, [TOTAL - 14, TOTAL - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      {SCENES.map((sc, i) => {
        const View = VIEWS[sc.id];
        const last = i === SCENES.length - 1;
        return (
          <Sequence key={sc.id} from={sc.from} durationInFrames={sc.dur + (last ? 0 : OVERLAP)} name={sc.id}>
            <Fade cut={sc.cut}>
              <View sc={sc} />
            </Fade>
          </Sequence>
        );
      })}
      <Vignette />
      <TopShade />
      <BottomShade />
      <Grain />
      {SCENES.map((sc) => (
        <Sequence key={`cap-${sc.id}`} from={sc.from} durationInFrames={sc.dur} name={`caption ${sc.id}`}>
          <Caption text={sc.text} keyWord={sc.key} keyF={sc.keyF} dur={sc.dur} />
        </Sequence>
      ))}
      <Clock />
      <AbsoluteFill style={{background: '#000', opacity: endFade}} />
      <Audio src={staticFile('voiceover.wav')} />
      <Audio src={staticFile('ambience.wav')} volume={0.8} />
    </AbsoluteFill>
  );
};
