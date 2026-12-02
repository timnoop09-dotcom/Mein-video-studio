import timings from './timings-ep4.json';
import {buildEpisode} from './EpisodeBuilder';
import {makeEndCard} from './components/EndCard';
import {makeIntroClimb, SceneStairsTop} from './scenes/intro';
import {makeRankTitle} from './scenes/clip2';
import {SceneRecapPay, SceneRaid, SceneTenYears, SceneEmptyChair, SceneAbove, SceneBigMoney, SceneWarehouse, SceneWatchingHands, SceneDisappear, SceneHouseMom, SceneNoQuestions, SceneEyes, SceneRumor, SceneDecide} from './scenes/ep4';

export const EP4 = buildEpisode(timings, [
  [SceneRecapPay, makeIntroClimb(4, 'climbs', 'four')],
  [SceneRaid, SceneTenYears, SceneEmptyChair],
  [makeRankTitle(4, 'connect', 'stand'), SceneAbove, SceneBigMoney],
  [SceneWarehouse, SceneWatchingHands, SceneDisappear],
  [SceneHouseMom, SceneNoQuestions, SceneEyes],
  [SceneRumor, SceneDecide, SceneStairsTop],
], 'ep4', makeEndCard(4, 'WOULD YOU', 'TRUST RAY?'));
