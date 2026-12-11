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

## 7. Story Rules (Pflicht für jedes Video)
Videos mit langweiliger, vorhersehbarer Story gehen nicht viral (Beispiel-Flop: „Nobody wanted the broken robot“ – trauriger Anfang, Held am Ende, nach 5 Sekunden klar, wie es ausgeht).
- **Hook = Frage, Schock oder Widerspruch (Sekunde 0–2):** z. B. „This robot was built to destroy… so why is it crying?“, „He had 24 hours to live. He spent it doing THIS.“ Nie nur eine Stimmung beschreiben („Nobody wanted…“).
- **Konflikt sofort:** Die Hauptfigur will etwas und wird aktiv daran gehindert (Gegner, Zeitdruck, Gefahr, Geheimnis). Jede Szene erhöht den Einsatz.
- **Echter Twist am Ende:** Das Ende muss überraschen und den Anfang in neuem Licht zeigen (Rolle vertauscht, Geheimnis gelüftet, unerwarteter Gewinner). Kein „und dann wurde alles gut“.
- **Zeigen statt erzählen:** Der Erzähler sagt nur, was man nicht sieht. Kurze, harte Sätze. Handlung und Mimik tragen die Story.
- **Kommentar-Auslöser:** Am Ende eine Frage oder ein offener Punkt, über den Leute streiten wollen („Was hättest du gemacht?“, „Wer war wirklich schuld?“).
- **Selbsttest vor der Produktion (und bevor fal.ai Geld kostet):** Schreibe die Story in 3 Sätzen auf und prüfe: (1) Will man nach Sekunde 2 wissen, wie es weitergeht? (2) Ist das Ende überraschend? (3) Würde jemand das Video an einen Freund schicken? Wenn eine Antwort „nein“ ist: neue Story schreiben.


## 8. Viral-Workflow (Pflicht vor jeder Produktion)
1. **Vorbilder genau analysieren:** Mindestens 3 aktuell virale Vergleichsvideos (Aufrufe deutlich über dem Kanal-Durchschnitt) finden und für jedes notieren: Hook-Satz/erstes Bild, Länge, Story-Aufbau, Twist, warum Leute kommentieren. Nur Muster übernehmen, nie kopieren.
2. **3 Story-Ideen schreiben, nicht nur eine:** Jede Idee in 3 Sätzen (Hook – Konflikt – Twist). Jede mit 1–10 bewerten bei: Hook-Stärke, Spannung, Überraschung am Ende, Teilbarkeit, Kommentar-Potenzial. Nur die beste Idee wird produziert, und nur wenn sie im Schnitt mindestens 8 hat – sonst neue Ideen schreiben.
3. **Erstes Bild = Thumbnail:** Das allererste Bild (Sekunde 0) muss allein schon neugierig machen: Figur mit starker Emotion + großer Hook-Text oben. Kein langsames Einblenden.
4. **Retention:** Spätestens alle 5 Sekunden eine neue Wendung oder Frage. Das Ende führt nahtlos zurück zum Anfang (Loop), damit das Video öfter angesehen wird.
5. **Serien statt Einzelvideos:** Wenn ein Format/eine Figur gut läuft, daraus eine Serie mit wiederkehrender Figur machen („Part 2“ im Titel, Ende mit offener Frage „Follow for Part 2“).
6. **Caption & Hashtags:** Erste Zeile der Caption = neugieriger Satz oder Frage (nicht der Titel wiederholen). 3–5 passende Hashtags statt vieler allgemeiner.
7. **Lieber weglassen als schwach posten:** Wenn das fertige Video den Selbsttest aus Abschnitt 7 nicht klar besteht, lieber nicht posten und mir sagen warum.
8. **Nur sehr spannend ODER sehr lehrreich:** Jedes Thema muss eins von beidem klar erfüllen – sonst wird es nicht produziert.
   - *Sehr spannend:* echtes Geheimnis, Gefahr oder Rätsel, Verfolgung, Countdown, unerwarteter Täter/Twist (z. B. eine geheimnisvolle Stimme, die sich als der Hund entpuppt).
   - *Sehr lehrreich:* ein überraschender, wenig bekannter Fakt, den man sofort weitererzählen will („What if the Moon disappeared?“, „How a single typo cost $125 million“) – mit echtem Aha-Moment, nicht Allgemeinwissen.
   - Langweilig und damit verboten: vorhersehbare Wohlfühl-Storys ohne Spannung, Alltagsbeobachtungen ohne Twist, Fakten, die jeder schon kennt.
9. **Das Thema steht im Bild im Mittelpunkt, nicht eine Person:** Bei What-if- und Wissensvideos ist das Thema selbst der Hauptdarsteller (z. B. bei „What if the Sun disappeared?“ die Sonne, die Erde, der Himmel, die gefrierenden Ozeane). Es füllt groß die Bildmitte und wird in jeder Szene gezeigt, wie es sich verändert. Menschen erscheinen nur klein als Reaktion oder Größenvergleich (Silhouetten, Menschenmengen, Stadt), nie als großes Porträt im Vordergrund.
   - Für fal.ai: Den Style-Anchor dann auf das Thema und den Look ausrichten (z. B. „cinematic 3D animation, giant glowing Sun dominating the sky over Earth …“), keine Hauptfigur-Beschreibung. Szenen-Prompts zuerst das Thema nennen, Personen höchstens als „tiny silhouettes looking up“.
   - Eine Hauptfigur gibt es nur bei echten Storys (KI-Pixar-Story, gezeichnete Cartoon-Storys, True Crime).

