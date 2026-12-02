import timings from './timings-ep3.json';
import {buildEpisode} from './EpisodeBuilder';
import {makeEndCard} from './components/EndCard';
import {makeIntroClimb} from './scenes/intro';
import {makeRankTitle} from './scenes/clip2';
import {SceneRecapKeys, SceneRunsIt, SceneFiveBoys, SceneRay, SceneCollect, SceneCounts, SceneLifestyle, SceneDominoes, SceneInterrogation} from './scenes/ep3a';
import {SceneShort, SceneGone, SceneFriendship, SceneCount, SceneOwnPocket, SceneTalk, SceneRooftop} from './scenes/ep3b';

export const EP3 = buildEpisode(timings, [
  [SceneRecapKeys, makeIntroClimb(3, 'steps', 'rank')],
  [makeRankTitle(3, 'lieutenant', 'cross'), SceneRunsIt, SceneFiveBoys],
  [SceneRay, SceneCollect, SceneCounts],
  [SceneLifestyle, SceneDominoes, SceneInterrogation],
  [SceneShort, SceneGone, SceneFriendship, SceneCount],
  [SceneOwnPocket, SceneTalk, SceneRooftop],
], 'ep3', makeEndCard(3, 'WOULD YOU', 'COVER FOR YOUR FRIEND?'));
