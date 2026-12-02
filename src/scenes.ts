export const FPS = 30;
// Szenenlängen (s) – identisch mit scripts/make_audio.sh
export const DURATIONS = [6, 11, 7, 9, 6, 9.5, 6.5, 8, 7, 8.5];
// gemessene Voice-over-Längen (s), VO startet 0.4 s nach Szenenbeginn
export const VO_LEN = [4.73, 10.13, 6.2, 7.92, 4.54, 8.42, 5.46, 7.19, 5.79, 7.01];
export const VO_OFFSET = 0.4;
export const LINES = [
  "This is Franklin Saint. He had everything. And he lost it all.",
  "Los Angeles, summer of 1983. A kid from South Central, smarter than everyone else. Everybody said he had a big future ahead of him.",
  "But Franklin didn't want to wait. He wanted money. And he was sure he was smarter than the system.",
  "He built a crew. Leon. Kevin. Boys from his own block. Day and night, they worked every corner.",
  "Then he met a man from the government. An agent with an endless supply.",
  "The money came in faster than they could count it. Duffel bags full of cash. Before he turned twenty-five, Franklin was worth millions.",
  "His empire grew. And with every dollar, his neighborhood fell apart a little more.",
  "Houses. Cars. A private jet. Franklin was the king. But a king has no friends.",
  "Then the game took it all back. The money. The family. The people he loved.",
  "In the end, he was back on the same street. He never wanted to become his father. That's exactly what he became.",
];
export const STARTS = DURATIONS.reduce<number[]>((a, d, i) => [...a, i === 0 ? 0 : a[i - 1] + DURATIONS[i - 1]], []);
export const TOTAL_FRAMES = Math.round(DURATIONS.reduce((a, b) => a + b, 0) * FPS);
