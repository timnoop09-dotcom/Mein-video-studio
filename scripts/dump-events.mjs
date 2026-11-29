import { writeFileSync } from 'node:fs';
import { soundEvents, NARRATION, SLOW_IN, SLOW_OUT } from '../src/timeline.js';
writeFileSync(new URL('../out/events.json', import.meta.url), JSON.stringify({ events: soundEvents(), narration: NARRATION, slowIn: SLOW_IN, slowOut: SLOW_OUT }, null, 1));
