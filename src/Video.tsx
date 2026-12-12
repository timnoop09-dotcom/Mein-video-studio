import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";

const PALETTE = {
  bgDark: "#070B16",
  bgNavy: "#0F172A",
  cardBg: "rgba(15, 23, 42, 0.75)",
  cardBorder: "rgba(56, 189, 248, 0.25)",
  textMain: "#F8FAFC",
  textMuted: "rgba(248, 250, 252, 0.65)",
  cyan: "#38BDF8",
  gold: "#FBBF24",
  coral: "#FB7185",
  green: "#34D399",
  purple: "#A855F7",
};

const TopCaption: React.FC<{
  sentence: string;
  keyword: string;
  keywordColor: string;
  stepLabel?: string;
}> = ({ sentence, keyword, keywordColor, stepLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, mass: 0.7, stiffness: 120 },
  });

  const parts = sentence.split(keyword);

  return (
    <div
      style={{
        position: "absolute",
        top: 90,
        left: 40,
        right: 40,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${interpolate(enter, [0, 1], [-40, 0])}px)`,
        opacity: enter,
      }}
    >
      {stepLabel && (
        <div
          style={{
            background: "rgba(56, 189, 248, 0.15)",
            border: `1px solid ${keywordColor}`,
            color: keywordColor,
            padding: "8px 24px",
            borderRadius: 999,
            fontSize: 22,
            fontFamily: "Inter, sans-serif",
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 20,
            boxShadow: `0 0 24px ${keywordColor}44`,
          }}
        >
          {stepLabel}
        </div>
      )}

      <div
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: 48,
          fontWeight: 900,
          color: PALETTE.textMain,
          textAlign: "center",
          lineHeight: 1.25,
          letterSpacing: -0.5,
          textShadow: "0 8px 30px rgba(0,0,0,0.8)",
          maxWidth: 960,
        }}
      >
        {parts[0]}
        <span
          style={{
            color: keywordColor,
            textShadow: `0 0 35px ${keywordColor}99`,
            padding: "0 6px",
            display: "inline-block",
            transform: `scale(${interpolate(
              Math.sin(frame * 0.15),
              [-1, 1],
              [0.98, 1.04]
            )})`,
          }}
        >
          {keyword}
        </span>
        {parts[1]}
      </div>
    </div>
  );
};

const AmbientBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame * 0.05) * 15;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, #172554 0%, ${PALETTE.bgNavy} 45%, ${PALETTE.bgDark} 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "20%",
          width: 650 + pulse,
          height: 650 + pulse,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.18) 0%, transparent 70%)",
          filter: "blur(70px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "15%",
          width: 550 - pulse,
          height: 550 - pulse,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(251,113,133,0.15) 0%, transparent 70%)",
          filter: "blur(80px)",
          pointerEvents: "none",
        }}
      />
      <svg
        width="1080"
        height="1920"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.12,
          pointerEvents: "none",
        }}
      >
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#grid)" />
      </svg>
    </AbsoluteFill>
  );
};

// BLOCK 1: HOOK (0 - 90)
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 130 },
  });

  const glitchShift = frame < 18 && frame % 4 < 2 ? 14 : 0;
  const dropY = interpolate(frame, [15, 60], [0, 240], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="99% aller Creator SCHEITERN in Sekunde eins!"
        keyword="SCHEITERN"
        keywordColor={PALETTE.coral}
      />

      <div
        style={{
          transform: `translateY(${glitchShift}px) scale(${pop})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
        }}
      >
        <div
          style={{
            background: "rgba(251, 113, 133, 0.12)",
            border: `2px solid ${PALETTE.coral}`,
            borderRadius: 36,
            padding: "40px 60px",
            boxShadow: `0 0 60px ${PALETTE.coral}55`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 120,
              fontWeight: 900,
              color: PALETTE.coral,
              letterSpacing: -2,
            }}
          >
            -87.4%
          </div>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 28,
              fontWeight: 700,
              color: PALETTE.textMain,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            Retention Drop (Sekunde 0–2)
          </div>
        </div>

        <svg width="600" height="260" viewBox="0 0 600 260">
          <path
            d="M 50 30 Q 200 40 280 180 T 550 230"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="8"
            strokeDasharray="8 8"
          />
          <path
            d="M 50 30 Q 200 40 280 180 T 550 230"
            fill="none"
            stroke={PALETTE.coral}
            strokeWidth="10"
            strokeDasharray="600"
            strokeDashoffset={interpolate(frame, [0, 50], [600, 0], {
              extrapolateRight: "clamp",
            })}
          />
          <circle
            cx={interpolate(frame, [0, 50], [50, 480], { extrapolateRight: "clamp" })}
            cy={interpolate(frame, [0, 50], [30, 215], { extrapolateRight: "clamp" })}
            r="16"
            fill={PALETTE.coral}
            filter="drop-shadow(0 0 16px #FB7185)"
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 2: LEAD (90 - 195)
const Scene2Lead: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardScale = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 110 },
  });

  const swipeX = interpolate(frame, [45, 80], [0, -500], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const swipeRot = interpolate(frame, [45, 80], [0, -18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const swipeAlpha = interpolate(frame, [45, 75], [1, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="Ohne Neugierde STIRBT dein Video sofort im Feed!"
        keyword="STIRBT"
        keywordColor={PALETTE.coral}
        stepLabel="Das Problem"
      />

      <div
        style={{
          transform: `translateX(${swipeX}px) rotate(${swipeRot}deg) scale(${cardScale})`,
          opacity: swipeAlpha,
          width: 520,
          height: 720,
          borderRadius: 40,
          background: "linear-gradient(180deg, #1E293B 0%, #0F172A 100%)",
          border: "4px solid rgba(255,255,255,0.15)",
          boxShadow: "0 25px 70px rgba(0,0,0,0.7)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 50,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: PALETTE.coral,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 900,
            }}
          >
            !
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 24, fontWeight: 700 }}>
            Nutzer wischt weiter...
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 38,
              fontWeight: 800,
              color: PALETTE.textMuted,
              marginBottom: 16,
            }}
          >
            Aufmerksamkeitsfenster:
          </div>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 84,
              fontWeight: 900,
              color: PALETTE.gold,
            }}
          >
            1.3 SEK
          </div>
        </div>

        <div
          style={{
            width: "100%",
            height: 18,
            borderRadius: 9,
            background: "rgba(255,255,255,0.1)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${interpolate(frame, [0, 45], [100, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}%`,
              height: "100%",
              background: PALETTE.coral,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 3: BODY 1 (195 - 315)
const Scene3Body1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 140 },
  });

  const shockRing = interpolate(frame, [15, 60], [0, 420]);
  const shockAlpha = interpolate(frame, [15, 60], [0.8, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="Trick 1: Nutze den visuellen PATTERN-INTERRUPT!"
        keyword="PATTERN-INTERRUPT"
        keywordColor={PALETTE.cyan}
        stepLabel="Psychotrick #1"
      />

      <div
        style={{
          position: "relative",
          transform: `scale(${pop})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: shockRing * 2,
            height: shockRing * 2,
            borderRadius: "50%",
            border: `4px solid ${PALETTE.cyan}`,
            opacity: shockAlpha,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            width: 480,
            padding: 40,
            borderRadius: 36,
            background: "rgba(15, 23, 42, 0.85)",
            border: `3px solid ${PALETTE.cyan}`,
            boxShadow: `0 0 50px ${PALETTE.cyan}44`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
            <path
              d="M13 2L3 14H12L11 22L21 10H12L13 2Z"
              stroke={PALETTE.cyan}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="rgba(56, 189, 248, 0.25)"
            />
          </svg>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 36,
              fontWeight: 900,
              color: PALETTE.textMain,
              textAlign: "center",
            }}
          >
            BRICH DIE ERWARTUNG
          </div>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 22,
              fontWeight: 600,
              color: PALETTE.textMuted,
              textAlign: "center",
              lineHeight: 1.4,
            }}
          >
            Plötzlicher Zoom, Farbumkehr oder lauter Kontrast stoppen den Daumen reflexartig.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 4: OPEN LOOP 1 (315 - 405)
const Scene4OpenLoop1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const glow = Math.sin(frame * 0.2) * 20 + 30;

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="Aber das reicht nicht: Der echte GEHEIMTRICK folgt..."
        keyword="GEHEIMTRICK"
        keywordColor={PALETTE.gold}
      />

      <div
        style={{
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
        }}
      >
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)",
            border: `3px dashed ${PALETTE.gold}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 0 ${glow}px ${PALETTE.gold}66`,
          }}
        >
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 100,
              fontWeight: 900,
              color: PALETTE.gold,
            }}
          >
            ?
          </div>
        </div>

        <div
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: 32,
            fontWeight: 800,
            color: PALETTE.textMain,
            background: "rgba(255,255,255,0.06)",
            padding: "16px 36px",
            borderRadius: 99,
          }}
        >
          Wie hältst du die Leute BIS ZUM ENDE?
        </div>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 5: BODY 2 (405 - 540)
const Scene5Body2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const loopProgress = (frame * 3.5) % 360;
  const retentionValue = interpolate(frame, [0, 80], [72, 148], {
    extrapolateRight: "clamp",
  });

  const enter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 120 },
  });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="Trick 2: MICRO-LOOPS verdoppeln deine Wiedergabezeit!"
        keyword="MICRO-LOOPS"
        keywordColor={PALETTE.green}
        stepLabel="Psychotrick #2"
      />

      <div
        style={{
          transform: `scale(${enter})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
        }}
      >
        <div style={{ position: "relative", width: 280, height: 280 }}>
          <svg width="280" height="280" viewBox="0 0 280 280">
            <circle
              cx="140"
              cy="140"
              r="110"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="16"
            />
            <circle
              cx="140"
              cy="140"
              r="110"
              fill="none"
              stroke={PALETTE.green}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray="690"
              strokeDashoffset={interpolate(frame, [0, 100], [690, 100], {
                extrapolateRight: "clamp",
              })}
              transform="rotate(-90 140 140)"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 54,
                fontWeight: 900,
                color: PALETTE.green,
              }}
            >
              {Math.round(retentionValue)}%
            </div>
            <div
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 18,
                fontWeight: 700,
                color: PALETTE.textMuted,
              }}
            >
              WATCHTIME
            </div>
          </div>
        </div>

        <div
          style={{
            background: "rgba(52, 211, 153, 0.12)",
            border: `2px solid ${PALETTE.green}`,
            borderRadius: 24,
            padding: "20px 40px",
            fontFamily: "Inter, sans-serif",
            fontSize: 26,
            fontWeight: 800,
            color: PALETTE.textMain,
          }}
        >
          Nahtloser Loop: Letzter Satz = Erster Satz
        </div>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 6: OPEN LOOP 2 (540 - 630)
const Scene6OpenLoop2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 120 },
  });

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="Doch der ALGORITHMUS liebt eine ganz andere Waffe..."
        keyword="ALGORITHMUS"
        keywordColor={PALETTE.purple}
      />

      <div
        style={{
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            padding: "36px 64px",
            borderRadius: 36,
            background: "linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(15,23,42,0.8) 100%)",
            border: `2px solid ${PALETTE.purple}`,
            boxShadow: `0 0 50px ${PALETTE.purple}44`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 88,
              fontWeight: 900,
              color: PALETTE.purple,
              letterSpacing: -1,
            }}
          >
            TRIGGER
          </div>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 26,
              fontWeight: 700,
              color: PALETTE.textMain,
              marginTop: 10,
            }}
          >
            Wie du 1.000+ Kommentare erzwingst:
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 7: BODY 3 (630 - 780)
const Scene7Body3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 110 },
  });

  const commentCount = Math.round(
    interpolate(frame, [0, 110], [14, 2840], {
      extrapolateRight: "clamp",
    })
  );

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="Trick 3: Ein OFFENER KONFLIKT explodiert in den Kommentaren!"
        keyword="OFFENER KONFLIKT"
        keywordColor={PALETTE.coral}
        stepLabel="Psychotrick #3"
      />

      <div
        style={{
          transform: `scale(${enter})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              padding: "24px 36px",
              borderRadius: 24,
              background: "rgba(251,113,133,0.2)",
              border: `2px solid ${PALETTE.coral}`,
              fontFamily: "Inter, sans-serif",
              fontSize: 32,
              fontWeight: 900,
              color: PALETTE.coral,
            }}
          >
            MEINUNG A
          </div>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 40,
              fontWeight: 900,
              color: PALETTE.gold,
            }}
          >
            VS
          </div>
          <div
            style={{
              padding: "24px 36px",
              borderRadius: 24,
              background: "rgba(56,189,248,0.2)",
              border: `2px solid ${PALETTE.cyan}`,
              fontFamily: "Inter, sans-serif",
              fontSize: 32,
              fontWeight: 900,
              color: PALETTE.cyan,
            }}
          >
            MEINUNG B
          </div>
        </div>

        <div
          style={{
            background: "rgba(15, 23, 42, 0.8)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 30,
            padding: "24px 50px",
            display: "flex",
            alignItems: "center",
            gap: 20,
            boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
          }}
        >
          <svg width="44" height="44" viewBox="0 0 24 24" fill={PALETTE.gold}>
            <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2Z" />
          </svg>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 50,
              fontWeight: 900,
              color: PALETTE.textMain,
            }}
          >
            {commentCount.toLocaleString()} Kommentare
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// BLOCK 8: CTA (780 - 900)
const Scene8CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 130 },
  });

  const pulse = Math.sin(frame * 0.25) * 8;

  return (
    <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <TopCaption
        sentence="SPEICHERE diese 3 Tricks für deinen nächsten viralen Hit!"
        keyword="SPEICHERE"
        keywordColor={PALETTE.gold}
      />

      <div
        style={{
          transform: `scale(${pop})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
        }}
      >
        <div
          style={{
            width: 520,
            background: "rgba(15, 23, 42, 0.9)",
            border: `3px solid ${PALETTE.gold}`,
            borderRadius: 36,
            padding: "40px 30px",
            boxShadow: `0 0 60px ${PALETTE.gold}55`,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {[
            { nr: "1", text: "Pattern Interrupt (Sek. 1)", color: PALETTE.cyan },
            { nr: "2", text: "Micro-Loop Watchtime", color: PALETTE.green },
            { nr: "3", text: "Offener Kommentar-Konflikt", color: PALETTE.coral },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                background: "rgba(255,255,255,0.05)",
                padding: "16px 24px",
                borderRadius: 20,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: item.color,
                  color: "#000",
                  fontFamily: "Inter, sans-serif",
                  fontSize: 24,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.nr}
              </div>
              <div
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: 24,
                  fontWeight: 700,
                  color: PALETTE.textMain,
                }}
              >
                {item.text}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            transform: `translateY(${pulse}px)`,
            background: PALETTE.gold,
            color: "#0A0F1D",
            padding: "22px 60px",
            borderRadius: 99,
            fontFamily: "Inter, sans-serif",
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 1,
            boxShadow: `0 10px 35px ${PALETTE.gold}66`,
          }}
        >
          JETZT SPEICHERN
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bgDark }}>
      <AmbientBackground />

      {/* 1. Hook (0 - 90 frames = 3.0s) */}
      <Sequence from={0} durationInFrames={90}>
        <Scene1Hook />
      </Sequence>

      {/* 2. Lead (90 - 195 frames = 3.5s) */}
      <Sequence from={90} durationInFrames={105}>
        <Scene2Lead />
      </Sequence>

      {/* 3. Body 1 (195 - 315 frames = 4.0s) */}
      <Sequence from={195} durationInFrames={120}>
        <Scene3Body1 />
      </Sequence>

      {/* 4. Open Loop 1 (315 - 405 frames = 3.0s) */}
      <Sequence from={315} durationInFrames={90}>
        <Scene4OpenLoop1 />
      </Sequence>

      {/* 5. Body 2 (405 - 540 frames = 4.5s) */}
      <Sequence from={405} durationInFrames={135}>
        <Scene5Body2 />
      </Sequence>

      {/* 6. Open Loop 2 (540 - 630 frames = 3.0s) */}
      <Sequence from={540} durationInFrames={90}>
        <Scene6OpenLoop2 />
      </Sequence>

      {/* 7. Body 3 (630 - 780 frames = 5.0s) */}
      <Sequence from={630} durationInFrames={150}>
        <Scene7Body3 />
      </Sequence>

      {/* 8. CTA (780 - 900 frames = 4.0s) */}
      <Sequence from={780} durationInFrames={120}>
        <Scene8CTA />
      </Sequence>
    </AbsoluteFill>
  );
};