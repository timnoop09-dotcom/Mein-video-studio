# Motion & Animation House Rules (dynamics.md)

## 1. Core Animation Principles (MANDATORY)
- **Anticipation (Ausholen):** Every fast action (throw, jump, strike, camera whip) MUST start with a brief wind-up/anticipation pose (e.g. pulling back 6–12 frames) before the release.
- **Arcs & Curved Paths:** NEVER move projectiles, limbs, characters, or cameras in straight lines (`linear` interpolation). Always use curved Bezier/parabolic arcs and organic secondary motion.
- **Easing & Timing:** NEVER use `linear` easing for character motion. Use snappy `cubic-bezier` / spring curves (slow-in, fast-out for bursts; soft ease-out for settling).
- **Squash & Stretch + Smear:** Fast-moving objects stretch along their velocity vector (or use motion-smear frames) and squash slightly on impact.
- **Hit-Stop & Impact Frames:** On every collision, hit, or dramatic reveal, freeze/hold the impact frame for 3–5 frames (`hit-stop`) with a radial shockwave, flash, screen-shake, and particle burst before the reaction plays out.
- **Secondary Motion & Idle Life:** Characters are NEVER frozen statues. Even during idle beats, include subtle breathing/hovering, glowing/flickering aura/particles, blinking/eye tracking, and reactive facial expressions (surprise, anger, cheer).

## 2. Beat-Based Scene Structure (Frame-Accurate)
Every scene or clip must be planned in explicit frame beats (`30 fps`) before coding:
- `0–20%`: Establish & idle motion (hover, glance, ambient particles)
- `20–45%`: Anticipation / wind-up (charge energy, pull back, tension build)
- `45–65%`: Fast action along curved arc + smear
- `65–72%`: Impact + 4–5 frame hit-stop + flash/shockwave
- `72–100%`: Follow-through, reaction expression, and settle

## 3. Strict Avoid List
- NO straight-line projectile or camera paths
- NO unmotivated static poses or frozen characters
- NO flat linear tweens (`interpolate` without easing)
- NO generic fade-in/fade-out on impacts (use sharp flash + impact frames instead)

## 4. Mandatory Visual Review Loop
- Before rendering the final MP4, render keyframe stills / a contact sheet (`0%`, `25%`, `50%`, `68%`, `85%`) and inspect framing, contrast, character expressions, arcs, and readability. Fix any stiff motion before final output.
## 5. Readability, Contrast & Character Life
- **Subtitle Readability:** Never dim inactive words so heavily that they disappear on dark backgrounds (keep inactive words clearly legible, e.g. at least 55–65% opacity). Highlight the active keyword clearly with color/contrast and a subtle scale pop, and keep line breaks clean and concise.
- **Visual Contrast & Punch:** Avoid flat, low-contrast shapes or washed-out fills against light/dark backgrounds. Give moving objects, waves, wind/weather effects, and hazards crisp outlines/shadows, directional speedlines, and strong contrast.
- **Expressive Characters:** Characters must react to what happens in the scene (shock/bracing on sudden stops or impacts, leaning/holding on against strong wind, curious/questioning poses at endings) rather than moving stiffly as background props.
## 6. First 3–5 Seconds Hook Rules
- **Zero Slow Intro:** Start immediately in second 0–1 with a bold claim, surprising contrast, concrete number, or high-stakes "what if" question—no slow fade-ins or long throat-clearing intros.
- **Fast Early Pacing:** Keep opening sentences punchy and trigger a visual cut, camera push-in, or motion shift roughly every 1.5–2 seconds during the first 5 seconds.
- **Immediate Visual & Keyword Pop:** Highlight a high-impact keyword within the first 2 seconds using vibrant accent color (`#38BDF8`, `#FBBF24`, or `#FB7185`) and a crisp scale pop, while pairing it with an eye-catching central focal element.
- **Open Loop Past Second 5:** Set up tension or an unanswered payoff in the first 5 seconds that only resolves later in the video.
