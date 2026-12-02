Regeln:
1. Jeder Satz im Skript bekommt eine eigene Szene mit eigener Animation.
 2. Alle 2-3 Sekunden passiert etwas Neues.
3. Der Satz steht groß oben, das wichtigste Wort ist farbig.
 4. Eine Schrift, drei Farben.
5. Mach von jeder Szene ein Standbild, prüf selbst, ob alles lesbar ist, und korrigier Fehler, bevor du renderst.
Du erstellst ein hochwertiges, erzählerisches 2D-Motion-Graphics- und Infografik-Video im Stil professioneller YouTube-Dokumentationen (wie Fern, LEMMiNO oder Vox).

Halte dich bei jedem Video strikt an diese Architektur- und Design-Regeln:

### 1. Visueller Stil & Verbot von billigem 3D
- **Kein Low-Poly-3D** oder komplexe 3D-Charaktermodelle bauen – nutze ausschließlich gestochen scharfe **2D-Vektorgrafiken, SVGs, Karten, Diagramme, Silhouetten, stilisierte Szenen-Illustrationen und UI-Overlays**.
- **Farbpalette:** Dunkler, filmischer Hintergrund (`#0B0F17` oder `#111827`) kombiniert mit maximal 2–3 gezielten Akzentfarben (z. B. warmes Gold/Bernstein `#F59E0B`, kühles Cyan `#38BDF8` und Signalrot `#EF4444` für wichtige Markierungen).
- **Typografie:** Große, kontrastreiche Sans-Serif-Schriften (z. B. Inter, Montserrat oder JetBrains Mono für Zahlen/Zeitstempel). Keine kleinen, überladenen Textblöcke – maximal 3–6 Wörter pro On-Screen-Einblendung.

### 2. Aufbau & Szenen-Struktur (Dokumentar-Look)
- **Kein statischer Bildschirm:** Alle 3–5 Sekunden muss visuell etwas passieren (sanfter Kamera-Zoom, Kameraschwenk, Einblenden neuer Datenpunkte, Fokus-Wechsel oder Szenenübergang).
- **Wiederkehrende HUD- & Infografik-Elemente:**
  - Nutze feste UI-Anker wie Zeitstempel, Ortsangaben, Distanzlinien, Timeline-Balken, Zähler (animierte Zahlen) oder Callout-Boxen mit Führungslinien.
  - Hebe das Hauptmotiv der Szene durch Abdunkeln/Unschärfe des Hintergrunds und einen klaren Fokus-Rahmen oder Glow hervor.
- **Szenen-Architektur im Code:**
  - Trenne Storyboard/Timing (`scenes.ts` / `script.json`) strikt von den visuellen Komponenten.
  - Baue wiederverwendbare Komponenten (`CameraRig`, `CalloutLabel`, `TimelineHeader`, `AnimatedCounter`, `MapPin`, `SubtitleOverlay`).

### 3. Animation, Timing & Audio-Synchronisation
- **Sanftes Easing:** Nutze niemals lineare, abgehackte Bewegungen. Verwende weiche `ease-out` / `cubic-bezier` Kurven und organische Spring-Animationen.
- **Audio-First-Timing:** Richte die Dauer jeder Szene exakt an den Satzpausen und Betonungen des Voiceovers aus. Wichtige visuelle Highlights (Zahlen, Namen, Wendepunkte) erscheinen genau auf das Wort des Sprechers.
- **Untertitel:** Zentriert im unteren Drittel, gut lesbar mit dunklem Hintergrund-Pill oder starkem Drop-Shadow, maximal 1–2 Zeilen, Wort- oder Phrasen-Highlighting.

### 4. Pflicht-Workflow vor dem Final-Render
1. Erstelle zuerst einen **Szenenplan** mit Zeitstempeln, visuellem Inhalt und Kamerabewegung und prüfe, ob jede Szene abwechslungsreich ist.
2. Implementiere sauberen, modularen Code im bestehenden Repo-Setup.
3. Prüfe nach dem ersten Build gezielt **Lesbarkeit, Abstände, Kontraste, Überlappungen und Übergänge** und führe mindestens einen **Polish-Durchlauf** durch, bevor du fertig meldest.

---
**Thema / Skript für dieses Video:**
