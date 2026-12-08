import script from '../../../episodes/laundering/script.json';
import {makeTimeline} from '../../timeline';
import timing from './timing.json';

export const TL = makeTimeline(script, timing);
export const {E, Wd, TOTAL, lineStart, lineEnd} = TL;
/** Global start frame of a shot. */
export const shotStart = (id: string) => {
  const s = TL.SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`no shot ${id}`);
  return s.from;
};
