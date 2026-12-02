import timings from './timings-ep1.json';
import {buildEpisode} from './EpisodeBuilder';
import {makeEndCard} from './components/EndCard';
import {IntroRise, IntroCrane} from './scenes/intro';
import {SceneLA, SceneAndre, SceneRide} from './scenes/clip1';
import {SceneRankTitle, SceneHandoff, SceneBag} from './scenes/clip2';
import {SceneWalk, ScenePyramid, SceneFence, ScenePistol} from './scenes/clip3';
import {SceneMoney, SceneCompare, SceneEasy} from './scenes/clip4';
import {ScenePager, SceneHigherUp, SceneDoor} from './scenes/clip5';

export const EP1 = buildEpisode(timings, [
  [IntroRise, IntroCrane],
  [SceneLA, SceneAndre, SceneRide],
  [SceneRankTitle, SceneHandoff, SceneBag],
  [SceneWalk, ScenePyramid, SceneFence, ScenePistol],
  [SceneMoney, SceneCompare, SceneEasy],
  [ScenePager, SceneHigherUp, SceneDoor],
], 'ep1', makeEndCard(1, 'WOULD YOU TAKE', 'THE MEETING?'));
