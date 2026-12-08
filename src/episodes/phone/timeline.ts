import script from '../../../episodes/phone/script.json';
import {makeTimeline} from '../../timeline';
import timing from './timing.json';

export const TL = makeTimeline(script, timing);
export const {E, Wd, TOTAL} = TL;
