export const FPS = 30;
// Szenenlängen (s) – identisch mit scripts/make_audio.sh
export const DURATIONS = [6, 10, 7, 7, 6.5, 8, 8, 7.5];
// gemessene Voice-over-Längen (s), VO startet 0.4 s nach Szenenbeginn
export const VO_LEN = [4.29, 9.32, 5.97, 5.54, 4.95, 7.02, 6.69, 5.84];
export const VO_OFFSET = 0.4;
export const LINES = [
  'Das ist Franklin Saint. Er hatte alles. Und er hat alles verloren.',
  'Los Angeles, Sommer 1983. Ein Junge aus South Central, schlauer als alle anderen. Alle sagten ihm eine große Zukunft voraus.',
  'Aber Franklin wollte nicht warten. Er wollte Geld. Und er war sicher, dass er schlauer ist als das System.',
  'Dann traf er einen Mann von der Regierung. Einen Agenten mit unbegrenztem Nachschub.',
  'Sein Imperium wuchs. Und mit jedem Dollar ging seine Nachbarschaft ein Stück mehr kaputt.',
  'Häuser. Autos. Ein Privatjet. Franklin war der König. Aber ein König hat keine Freunde.',
  'Dann nahm sich das Spiel alles zurück. Das Geld. Die Familie. Die Menschen, die er geliebt hat.',
  'Am Ende stand er wieder auf derselben Straße. Er wollte nie wie sein Vater werden. Genau das ist er geworden.',
];
export const STARTS = DURATIONS.reduce<number[]>((a, d, i) => [...a, i === 0 ? 0 : a[i - 1] + DURATIONS[i - 1]], []);
export const TOTAL_FRAMES = Math.round(DURATIONS.reduce((a, b) => a + b, 0) * FPS);
