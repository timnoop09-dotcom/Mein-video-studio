import script from '../../../episodes/snooze/script.json';
import {makeTimeline} from '../../timeline';
import timing from './timing.json';

export const TL = makeTimeline(script, timing);
export const {E, Wd, TOTAL} = TL;
