import timings from './timings-ep2.json';
import {buildEpisode} from './EpisodeBuilder';
import {makeEndCard} from './components/EndCard';
import {IntroClimb} from './scenes/intro';
import {ScenePager} from './scenes/clip5';
import {makeRankTitle} from './scenes/clip2';
import {SceneMarcusCar, SceneMarcusClose, SceneBikeDown, SceneCorner, SceneHandToHand, SceneWatched} from './scenes/ep2a';
import {SceneTenTimes, SceneNeverSleeps, SceneCarSlows, SceneTerritory, SceneCrew, SceneScared, SceneTailLights, SceneKeys, SceneMarcusSmile} from './scenes/ep2b';

export const EP2 = buildEpisode(timings, [
  [ScenePager, IntroClimb],
  [SceneMarcusCar, SceneMarcusClose, SceneBikeDown, SceneCorner],
  [makeRankTitle(2, 'boy', 'stand'), SceneHandToHand, SceneWatched],
  [SceneTenTimes, SceneNeverSleeps, SceneCarSlows],
  [SceneTerritory, SceneCrew, SceneScared],
  [SceneTailLights, SceneKeys, SceneMarcusSmile],
], 'ep2', makeEndCard(2, 'WOULD YOU', 'HOLD THE CORNER?'));
