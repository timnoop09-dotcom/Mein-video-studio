import {FPS, VO_OFFSET} from './theme';

export type Sentence = {text: string; start: number; end: number};
export type Word = {word: string; color: 'cream' | 'yellow' | 'red'; at: number};

/** Splits a marked sentence ("*yellow*", "~red~") into words with colour + spoken time (s). */
export const parseSentence = (s: Sentence): Word[] => {
  const words: {word: string; color: Word['color']}[] = [];
  s.text.split(/(\*[^*]+\*|~[^~]+~)/).forEach((seg) => {
    const color = seg.startsWith('*') ? 'yellow' : seg.startsWith('~') ? 'red' : 'cream';
    seg.replace(/[*~]/g, '').split(/\s+/).filter(Boolean).forEach((w) => words.push({word: w, color}));
  });
  // glue punctuation-only fragments to the previous word
  const merged = words.reduce<typeof words>((acc, w) => {
    if (/^[.,!?]+$/.test(w.word) && acc.length) acc[acc.length - 1].word += w.word;
    else acc.push(w);
    return acc;
  }, []);
  const weight = (w: string) => w.replace(/[^a-z0-9]/gi, '').length + 2 + (w.includes('...') ? 8 : 0) + (/[,.]$/.test(w) ? 3 : 0);
  const total = merged.reduce((a, w) => a + weight(w.word), 0);
  let acc = 0;
  return merged.map((w) => {
    const at = s.start + ((s.end - s.start) * acc) / total;
    acc += weight(w.word);
    return {...w, at};
  });
};

export type SceneProps = {
  len: number; // scene length in frames
  /** local frame at which `word` (first match, case-insensitive) is spoken */
  wf: (word: string) => number;
  speechStart: number; // local frame
  speechEnd: number;
};

export const makeSceneProps = (s: Sentence, sceneFrom: number, len: number): SceneProps => {
  const words = parseSentence(s);
  const toLocal = (t: number) => VO_OFFSET + t * FPS - sceneFrom;
  return {
    len,
    speechStart: toLocal(s.start),
    speechEnd: toLocal(s.end),
    wf: (w) => {
      const m = words.find((x) => x.word.toLowerCase().replace(/[^a-z0-9']/g, '') === w.toLowerCase());
      if (!m) throw new Error(`word "${w}" not in "${s.text}"`);
      return toLocal(m.at);
    },
  };
};
