import timings from './timings-ep5.json';
import {buildEpisode} from './EpisodeBuilder';
import {makeFinalCard} from './components/EndCard';
import {makeIntroClimb} from './scenes/intro';
import {makeRankTitle} from './scenes/clip2';
import {SceneRecapRumor, SceneControl, SceneEnemies, SceneSchoolyard, SceneFlashback, SceneFollowed, SceneHeadlights, SceneShooting, SceneTrigger, SceneKneel, ScenePistolDrop, SceneRunAway, SceneLie, SceneMansion, SceneTopAlone, SceneCost, SceneEverything} from './scenes/ep5';

export const EP5 = buildEpisode(timings, [
  [SceneRecapRumor, makeIntroClimb(5, 'reaches', 'five')],
  [makeRankTitle(5, 'boss', 'cross'), SceneControl, SceneEnemies],
  [SceneSchoolyard, SceneFlashback, SceneFollowed],
  [SceneHeadlights, SceneShooting, SceneTrigger],
  [SceneKneel, ScenePistolDrop, SceneRunAway],
  [SceneLie, SceneMansion, SceneTopAlone, SceneCost, SceneEverything],
], 'ep5', makeFinalCard('WAS IT', 'WORTH IT?'));
