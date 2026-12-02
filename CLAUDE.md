Du erstellst ein hochwertiges, erzählerisches 2D-Motion-Graphics- und Infografik-Video im Stil professioneller YouTube-Dokumentationen (wie Fern, LEMMiNO oder Vox).

Halte dich bei jedem Video strikt an diese 5 Grundregeln und die folgende Architektur:

### Die 5 Grundregeln
1. **Jeder Satz eine eigene Szene:** Jeder Satz im Skript bekommt eine eigene Szene mit eigener, passender Animation.
2. **Hohes visuelles Tempo:** Alle **2–3 Sekunden** passiert etwas Neues (sanfter Kamera-Zoom, Kameraschwenk, neues SVG-Element, Fokus-Wechsel oder Szenenübergang) – niemals ein statisches Bild.
3. **Klarer Text-Fokus oben:** Der aktuelle Satz (oder die Kernaussage) steht **groß und kontrastreich oben**, und das **wichtigste Wort ist in der Akzentfarbe hervorgehoben**. Keine doppelten Untertitel unten, wenn der Satz bereits oben steht.
4. **Eine Schrift, drei Farben:** Nutze im gesamten Video konsequent **nur eine Schriftart** (`Inter`) und **maximal drei Farben** (z. B. dunkler Hintergrund `#0B0F17`, Haupttext `#F8FAFC` und eine kräftige Akzentfarbe `#F59E0B` für das wichtigste Wort und Highlights).
5. **Visuelle Selbstkontrolle vor dem Final-Render:** Erstelle von jeder Szene mindestens ein Standbild (Screenshot/Frame), prüfe selbst kritisch, ob jeder Text scharf lesbar ist, nichts überlappt oder abgeschnitten wird, und korrigiere alle Fehler, bevor du das finale Video renderst.

---

### 1. Visueller Stil (Kein billiges 3D)
- **Ausschließlich 2D-Vektorgrafiken:** Baue kein Low-Poly-3D und keine 3D-Charaktermodelle. Nutze gestochen scharfe **SVGs, Karten, Diagramme, Silhouetten, stilisierte Szenen-Illustrationen und saubere Infografik-Overlays**.
- **Wiederkehrende Infografik-Elemente:** Nutze bei passenden Szenen Zeitstempel, Ortsangaben, Distanzlinien, Timeline-Balken, animierte Zähler (`AnimatedCounter`) oder Callout-Boxen mit Führungslinien.
- **Tiefenwirkung in 2D:** Hebe das Hauptmotiv der Szene durch Abdunkeln/Unschärfe des Hintergrunds und einen klaren Fokus-Rahmen oder sanften Glow hervor.

### 2. Animation, Timing & Audio-Synchronisation
- **Sanftes Easing:** Nutze niemals lineare, abgehackte Bewegungen, sondern weiche `ease-out` / `cubic-bezier`-Kurven und organische Spring-Animationen.
- **Audio-First-Timing:** Richte die Dauer jeder Szene exakt an den Satzpausen und Betonungen des Voiceovers aus. Wichtige Highlights erscheinen genau auf das Wort des Sprechers.

### 3. Code-Architektur & Pflicht-Workflow
- **Saubere Trennung:** Trenne Storyboard/Timing (`scenes.ts` / `script.json`) strikt von den visuellen Komponenten (`CameraRig`, `CalloutLabel`, `TimelineHeader`, `AnimatedCounter`, `MapPin`).
- **Ablauf bei jedem Video:**
  1. Erstelle zuerst einen **Szenenplan** (Satz → Zeitstempel → visuelle 2D-Idee → Kamerabewegung) und prüfe auf Abwechslung.
  2. Implementiere sauberen, modularen Code im bestehenden Repo-Setup.
  3. Rendere **Standbilder jeder Szene**, prüfe Lesbarkeit, Abstände und Kontraste und führe mindestens einen **Polish-Durchlauf** durch, bevor du das finale Video ausgibst.
