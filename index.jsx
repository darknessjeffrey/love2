import { useState, useEffect, useRef } from "react";

// ── Inject global styles & Arabic font ────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes heartbeat {
    0%, 100% { transform: scale(1); }
    50%       { transform: scale(1.18); }
  }
  @keyframes floatUp {
    0%   { transform: translateY(0px)   scale(1);    opacity: 0.15; }
    50%  { transform: translateY(-28px) scale(1.1);  opacity: 0.45; }
    100% { transform: translateY(0px)   scale(1);    opacity: 0.15; }
  }
  @keyframes shimmer {
    0%   { background-position: -400px 0; }
    100% { background-position:  400px 0; }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes popIn {
    0%   { opacity: 0; transform: scale(0.4) rotate(-8deg); }
    70%  { transform: scale(1.12) rotate(2deg); }
    100% { opacity: 1; transform: scale(1) rotate(0deg); }
  }
  @keyframes glowPulse {
    0%, 100% { box-shadow: 0 0 30px var(--glow); }
    50%       { box-shadow: 0 0 70px var(--glow), 0 0 120px var(--glow2); }
  }
  @keyframes confettiFall {
    0%   { transform: translateY(-10px) rotate(0deg);   opacity: 1; }
    100% { transform: translateY(120vh) rotate(720deg); opacity: 0; }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }

  html, body { height: 100%; overflow-x: hidden; }
  body { background: #0a0005; }
`;

if (!document.getElementById("lp-styles")) {
  const el = document.createElement("style");
  el.id = "lp-styles";
  el.textContent = GLOBAL_CSS;
  document.head.appendChild(el);
}

// ── Chapter data ───────────────────────────────────────────────────────────────
const CHAPTERS = [
  {
    id: 1,
    label: "الفصل الأول",
    puzzleTitle: "اللحظة اللي غيّرت كل حاجة",
    artGradient:
      "radial-gradient(ellipse at 35% 35%, #FFB3C6 0%, #FF4D6D 30%, #C9184A 58%, #800F3F 80%, #370617 100%)",
    revealIcon: "✨",
    revealTitle: "من أول نظرة",
    revealText:
      "من أول ما وقعت عيني عليكِ...\nحاجة اتغيرت جوايا مش قادر أوصفها.\nزي ما حد يشعل نور في أوضة\nكانت داكنة من زمان.",
    bg: "#0d0208",
    accent: "#FF4D6D",
    glow: "rgba(255,77,109,0.5)",
    glow2: "rgba(255,77,109,0.15)",
  },
  {
    id: 2,
    label: "الفصل التاني",
    puzzleTitle: "في ابتسامتك سرّ",
    artGradient:
      "radial-gradient(ellipse at 65% 35%, #ADE8F4 0%, #48CAE4 25%, #00B4D8 55%, #0077B6 78%, #03045E 100%)",
    revealIcon: "🌙",
    revealTitle: "ابتسامتك",
    revealText:
      "لما بتضحكي...\nالدنيا كلها بتبان خفيفة.\nوبنسى إن في حاجات\nكانت بتوجع.",
    bg: "#01080f",
    accent: "#00B4D8",
    glow: "rgba(0,180,216,0.5)",
    glow2: "rgba(0,180,216,0.15)",
  },
  {
    id: 3,
    label: "الفصل التالت",
    puzzleTitle: "اسمك بيدق في دماغي",
    artGradient:
      "radial-gradient(ellipse at 50% 65%, #FFF9C4 0%, #FFE500 22%, #FFC300 48%, #E9A820 70%, #6B3500 100%)",
    revealIcon: "🌟",
    revealTitle: "مريم",
    revealText:
      "مريم...\nمش بس اسم.\nده حاجة بتحس بيها في صدرك\nقبل ما تقدر تشرحها بكلام.",
    bg: "#0f0900",
    accent: "#FFD60A",
    glow: "rgba(255,214,10,0.5)",
    glow2: "rgba(255,214,10,0.15)",
  },
];

// ── Puzzle piece component ─────────────────────────────────────────────────────
const S = 128; // piece size px

function Piece({ pieceVal, art, selected, onClick, solved }) {
  const bgPos = [
    `0 0`,
    `-${S}px 0`,
    `0 -${S}px`,
    `-${S}px -${S}px`,
  ];
  const radii = [
    "22px 5px 5px 5px",
    "5px 22px 5px 5px",
    "5px 5px 5px 22px",
    "5px 5px 22px 5px",
  ];

  return (
    <div
      onClick={onClick}
      style={{
        width: S,
        height: S,
        backgroundImage: art,
        backgroundSize: `${S * 2}px ${S * 2}px`,
        backgroundPosition: bgPos[pieceVal],
        borderRadius: radii[pieceVal],
        cursor: "pointer",
        border: selected
          ? "3px solid #FFD700"
          : solved
          ? "2px solid rgba(255,255,255,0.25)"
          : "2px solid rgba(255,255,255,0.08)",
        boxShadow: selected
          ? "0 0 0 6px rgba(255,215,0,0.25), 0 0 40px rgba(255,215,0,0.8)"
          : "0 8px 28px rgba(0,0,0,0.6)",
        transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        transform: selected ? "scale(1.1) rotate(3deg)" : "scale(1)",
        userSelect: "none",
        flexShrink: 0,
      }}
    />
  );
}

// ── Puzzle screen ──────────────────────────────────────────────────────────────
function PuzzleScreen({ chapter, onSolved }) {
  const [pieces, setPieces] = useState(() => {
    const a = [0, 1, 2, 3];
    do {
      for (let i = 3; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
    } while (a.every((v, i) => v === i));
    return a;
  });
  const [sel, setSel] = useState(null);
  const [solved, setSolved] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => { setTimeout(() => setEntered(true), 80); }, []);

  const handleClick = (pos) => {
    if (solved) return;
    if (sel === null) { setSel(pos); return; }
    if (sel === pos)  { setSel(null); return; }

    const next = [...pieces];
    [next[sel], next[pos]] = [next[pos], next[sel]];
    setPieces(next);
    setSel(null);

    if (next.every((v, i) => v === i)) {
      setSolved(true);
      setTimeout(onSolved, 2200);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: chapter.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Amiri, serif",
        direction: "rtl",
        padding: "28px 20px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* bg blob */}
      <div style={{
        position: "absolute", width: 400, height: 400,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${chapter.glow} 0%, transparent 70%)`,
        top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        opacity: 0.35, pointerEvents: "none",
      }} />

      {/* chapter label */}
      <div style={{
        color: chapter.accent, fontSize: 12, letterSpacing: 5,
        marginBottom: 14, opacity: 0.6, fontStyle: "italic",
        opacity: entered ? 0.6 : 0,
        transition: "opacity 0.6s ease",
      }}>
        {chapter.label}
      </div>

      {/* title */}
      <h2 style={{
        color: "#fff", fontSize: 24, fontWeight: 700,
        textAlign: "center", marginBottom: 40,
        textShadow: `0 0 40px ${chapter.accent}90`,
        maxWidth: 300, lineHeight: 1.9,
        opacity: entered ? 1 : 0,
        transform: entered ? "translateY(0)" : "translateY(16px)",
        transition: "all 0.7s ease 0.1s",
      }}>
        {chapter.puzzleTitle}
      </h2>

      {/* puzzle grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: `${S}px ${S}px`,
        gap: 10,
        padding: 18,
        background: solved ? `${chapter.accent}12` : "rgba(255,255,255,0.03)",
        borderRadius: 28,
        border: solved
          ? `1px solid ${chapter.accent}60`
          : "1px solid rgba(255,255,255,0.06)",
        transition: "all 0.7s ease",
        "--glow": chapter.glow,
        "--glow2": chapter.glow2,
        animation: solved ? "glowPulse 1.5s ease-in-out infinite" : "none",
        opacity: entered ? 1 : 0,
        transform: entered ? "scale(1)" : "scale(0.92)",
        transition: "opacity 0.6s ease 0.2s, transform 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.2s, background 0.7s, border 0.7s, box-shadow 0.7s",
      }}>
        {pieces.map((pv, pos) => (
          <Piece
            key={pos}
            pieceVal={pv}
            art={chapter.artGradient}
            selected={sel === pos}
            onClick={() => handleClick(pos)}
            solved={solved}
          />
        ))}
      </div>

      {/* hint */}
      <p style={{
        marginTop: 28,
        color: solved ? chapter.accent : "rgba(255,255,255,0.2)",
        fontSize: 14,
        textAlign: "center",
        fontStyle: "italic",
        transition: "color 0.6s",
        opacity: entered ? 1 : 0,
        transition: "color 0.6s, opacity 0.6s ease 0.3s",
      }}>
        {solved
          ? "✨ كشفتِ السرّ! جاهزة؟"
          : "اضغطي على قطعتين عشان تبادليهم"}
      </p>

      {/* move counter */}
      {!solved && (
        <div style={{
          marginTop: 12, color: "rgba(255,255,255,0.12)",
          fontSize: 12, letterSpacing: 2,
        }}>
          {sel !== null ? "اختاري القطعة التانية ↑" : "اختاري قطعة ↑"}
        </div>
      )}
    </div>
  );
}

// ── Confetti ──────────────────────────────────────────────────────────────────
function Confetti({ accent }) {
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 1.5}s`,
    dur: `${Math.random() * 2 + 2.5}s`,
    size: Math.random() * 8 + 5,
    color: [accent, "#FFD700", "#fff", "#FF9AB2"][Math.floor(Math.random() * 4)],
    rotate: Math.random() * 360,
  }));

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 10 }}>
      {pieces.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: -20,
            left: p.left,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            opacity: 0,
            animation: `confettiFall ${p.dur} ${p.delay} forwards ease-in`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

// ── Reveal screen ─────────────────────────────────────────────────────────────
function RevealScreen({ chapter, onNext, isLast }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 200);
    const t2 = setTimeout(() => setStep(2), 900);
    const t3 = setTimeout(() => setStep(3), 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: chapter.bg,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Amiri, serif",
      direction: "rtl",
      padding: "36px 28px",
      textAlign: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      <Confetti accent={chapter.accent} />

      {/* bg glow */}
      <div style={{
        position: "absolute", width: 500, height: 500,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${chapter.glow} 0%, transparent 70%)`,
        top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        opacity: 0.3, pointerEvents: "none",
      }} />

      {/* icon */}
      <div style={{
        fontSize: 78,
        marginBottom: 20,
        opacity: step >= 1 ? 1 : 0,
        animation: step >= 1 ? "popIn 0.6s cubic-bezier(0.34,1.56,0.64,1) both, heartbeat 2s 0.6s ease-in-out infinite" : "none",
        display: "inline-block",
        position: "relative", zIndex: 1,
      }}>
        {chapter.revealIcon}
      </div>

      {/* title */}
      <h2 style={{
        color: chapter.accent,
        fontSize: 44,
        fontWeight: 700,
        marginBottom: 32,
        textShadow: `0 0 60px ${chapter.accent}`,
        opacity: step >= 1 ? 1 : 0,
        transform: step >= 1 ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.7s ease 0.3s",
        position: "relative", zIndex: 1,
      }}>
        {chapter.revealTitle}
      </h2>

      {/* text card */}
      <div style={{
        maxWidth: 380,
        opacity: step >= 2 ? 1 : 0,
        transform: step >= 2 ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.7s ease",
        position: "relative", zIndex: 1,
      }}>
        <div style={{
          background: `linear-gradient(135deg, ${chapter.accent}0D, ${chapter.accent}18)`,
          border: `1px solid ${chapter.accent}35`,
          borderRadius: 26,
          padding: "32px 36px",
          marginBottom: 36,
        }}>
          <p style={{
            color: "rgba(255,255,255,0.82)",
            fontSize: 21,
            lineHeight: 2.8,
            whiteSpace: "pre-line",
            fontStyle: "italic",
          }}>
            {chapter.revealText}
          </p>
        </div>

        {/* next button */}
        <div style={{
          opacity: step >= 3 ? 1 : 0,
          transform: step >= 3 ? "scale(1)" : "scale(0.8)",
          transition: "all 0.5s cubic-bezier(0.34,1.56,0.64,1)",
        }}>
          <button
            onClick={onNext}
            style={{
              padding: "16px 52px",
              background: `linear-gradient(135deg, ${chapter.accent}BB, ${chapter.accent})`,
              color: "#fff",
              border: "none",
              borderRadius: 60,
              fontSize: 21,
              fontFamily: "Amiri, serif",
              cursor: "pointer",
              boxShadow: `0 0 50px ${chapter.glow}, 0 16px 40px rgba(0,0,0,0.3)`,
              letterSpacing: 1,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.07)"; e.currentTarget.style.transition = "transform 0.2s"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            {isLast ? "💌 الاعتراف" : "الفصل الجاي →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Floating particles helper ──────────────────────────────────────────────────
function Particles({ count = 25, color = "#FF4D6D", color2 = "#FFD700" }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    top:  `${Math.random() * 100}%`,
    size: Math.random() * 5 + 2,
    delay: `${Math.random() * 8}s`,
    dur:   `${Math.random() * 6 + 8}s`,
    col: Math.random() > 0.5 ? color : color2,
  }));
  return (
    <>
      {particles.map((p, i) => (
        <div key={i} style={{
          position: "absolute",
          left: p.left, top: p.top,
          width: p.size, height: p.size,
          borderRadius: "50%",
          background: p.col,
          animation: `floatUp ${p.dur} ${p.delay} infinite ease-in-out`,
          pointerEvents: "none",
        }} />
      ))}
    </>
  );
}

// ── Intro screen ───────────────────────────────────────────────────────────────
function IntroScreen({ onStart }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { setTimeout(() => setReady(true), 250); }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 50% 45%, #3a0a1c 0%, #0d0208 70%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Amiri, serif",
      direction: "rtl",
      padding: "36px 28px",
      textAlign: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      <Particles count={30} color="#FF4D6D" color2="#FFD700" />

      {/* Decorative ring */}
      <div style={{
        position: "absolute",
        width: 380, height: 380,
        borderRadius: "50%",
        border: "1px solid rgba(255,77,109,0.12)",
        top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute",
        width: 520, height: 520,
        borderRadius: "50%",
        border: "1px solid rgba(255,77,109,0.06)",
        top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        pointerEvents: "none",
      }} />

      <div style={{
        opacity: ready ? 1 : 0,
        transform: ready ? "translateY(0) scale(1)" : "translateY(24px) scale(0.96)",
        transition: "all 1s cubic-bezier(0.34,1.56,0.64,1)",
        position: "relative", zIndex: 1,
      }}>
        {/* envelope icon */}
        <div style={{
          fontSize: 80,
          marginBottom: 10,
          display: "inline-block",
          animation: "heartbeat 1.8s ease-in-out infinite",
        }}>
          💌
        </div>

        {/* from */}
        <div style={{
          color: "rgba(255,77,109,0.45)",
          fontSize: 13,
          letterSpacing: 5,
          marginBottom: 18,
          fontStyle: "italic",
        }}>
          من إبراهيم
        </div>

        {/* name */}
        <h1 style={{
          color: "#fff",
          fontSize: 72,
          fontWeight: 700,
          lineHeight: 1.1,
          marginBottom: 14,
          textShadow:
            "0 0 80px rgba(255,77,109,0.65), 0 0 40px rgba(255,77,109,0.3)",
        }}>
          مريم
        </h1>

        {/* shimmer line */}
        <div style={{
          width: 120, height: 2, margin: "0 auto 28px",
          background: "linear-gradient(90deg, transparent, #FF4D6D, transparent)",
          backgroundSize: "400px 100%",
          animation: "shimmer 2s linear infinite",
        }} />

        {/* description */}
        <p style={{
          color: "rgba(255,255,255,0.48)",
          fontSize: 19,
          lineHeight: 2.4,
          maxWidth: 340,
          margin: "0 auto 50px",
        }}>
          في القلب دا حاجات مخبّاها من زمان
          <br />
          وجيت النهارده أقولهالك
          <br />
          بطريقة مختلفة...
        </p>

        {/* CTA button */}
        <button
          onClick={onStart}
          style={{
            padding: "18px 60px",
            background:
              "linear-gradient(135deg, #800F3F 0%, #C9184A 50%, #FF4D6D 100%)",
            color: "#fff",
            border: "none",
            borderRadius: 60,
            fontSize: 22,
            fontFamily: "Amiri, serif",
            cursor: "pointer",
            boxShadow:
              "0 0 60px rgba(255,77,109,0.55), 0 20px 50px rgba(0,0,0,0.35)",
            letterSpacing: 1,
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.06)"; e.currentTarget.style.transition = "transform 0.2s"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
        >
          افتحي القلب ✨
        </button>

        {/* tiny note */}
        <p style={{
          marginTop: 20,
          color: "rgba(255,255,255,0.14)",
          fontSize: 12,
          fontStyle: "italic",
        }}>
          ٣ أحاجي • ٣ أسرار • اعتراف واحد
        </p>
      </div>
    </div>
  );
}

// ── Confession (final) screen ─────────────────────────────────────────────────
function ConfessionScreen() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 300);
    const t2 = setTimeout(() => setStep(2), 1100);
    const t3 = setTimeout(() => setStep(3), 2000);
    const t4 = setTimeout(() => setStep(4), 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 50% 35%, #5c0022 0%, #0d0208 68%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Amiri, serif",
      direction: "rtl",
      padding: "36px 28px",
      textAlign: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      <Confetti accent="#FF4D6D" />
      <Particles count={20} color="#FF4D6D" color2="#FFD700" />

      {/* large bg glow */}
      <div style={{
        position: "absolute", width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,77,109,0.18) 0%, transparent 70%)",
        top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        pointerEvents: "none",
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* heart */}
        <div style={{
          fontSize: 96,
          marginBottom: 20,
          display: "inline-block",
          opacity: step >= 1 ? 1 : 0,
          animation: step >= 1
            ? "popIn 0.7s cubic-bezier(0.34,1.56,0.64,1) both, heartbeat 1.1s 0.7s ease-in-out infinite"
            : "none",
        }}>
          ❤️
        </div>

        {/* "بحبك" */}
        <h1 style={{
          color: "#FF4D6D",
          fontSize: 80,
          fontWeight: 700,
          marginBottom: 6,
          letterSpacing: 6,
          textShadow: "0 0 90px rgba(255,77,109,0.9)",
          opacity: step >= 1 ? 1 : 0,
          transform: step >= 1 ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.8s ease 0.3s",
        }}>
          بحبك
        </h1>

        {/* sig */}
        <div style={{
          color: "rgba(255,255,255,0.28)",
          fontSize: 15,
          marginBottom: 50,
          fontStyle: "italic",
          opacity: step >= 1 ? 1 : 0,
          transition: "opacity 0.8s ease 0.6s",
        }}>
          — إبراهيم
        </div>

        {/* letter card */}
        <div style={{
          maxWidth: 440,
          opacity: step >= 2 ? 1 : 0,
          transform: step >= 2 ? "translateY(0)" : "translateY(22px)",
          transition: "all 0.8s ease",
        }}>
          <div style={{
            background: "linear-gradient(160deg, rgba(255,77,109,0.08), rgba(255,77,109,0.04))",
            border: "1px solid rgba(255,77,109,0.22)",
            borderRadius: 30,
            padding: "38px 42px",
            marginBottom: 30,
          }}>
            <p style={{
              color: "rgba(255,255,255,0.78)",
              fontSize: 21,
              lineHeight: 3,
              fontStyle: "italic",
            }}>
              مريم...<br />
              الكلام ده مش سهل يطلع.<br />
              بس أصعب منه إني أفضل ساكت.<br />
              <br />
              من أول ما شوفتك<br />
              حاجة بدأت توجعني بطريقة كويسة.<br />
              <br />
              أنا بحبك.<br />
              من الأول وللآخر.<br />
              من غير شرط ولا حسابات.
            </p>
          </div>

          {/* names banner */}
          <div style={{
            opacity: step >= 4 ? 1 : 0,
            transform: step >= 4 ? "scale(1)" : "scale(0.85)",
            transition: "all 0.6s cubic-bezier(0.34,1.56,0.64,1)",
          }}>
            <div style={{
              background: "linear-gradient(135deg, rgba(255,77,109,0.15), rgba(255,215,0,0.08))",
              border: "1px solid rgba(255,215,0,0.25)",
              borderRadius: 60,
              padding: "16px 36px",
              display: "inline-block",
            }}>
              <span style={{
                color: "#FFD700",
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 4,
                textShadow: "0 0 30px rgba(255,215,0,0.7)",
              }}>
                إبراهيم ❤️ مريم
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Root app ───────────────────────────────────────────────────────────────────
export default function LovePortfolio() {
  const [screen, setScreen] = useState("intro");
  const [chIdx, setChIdx] = useState(0);

  const advance = () => {
    if (screen === "intro") { setScreen("puzzle"); return; }
    if (screen === "puzzle") { setScreen("reveal"); return; }
    if (screen === "reveal") {
      if (chIdx < CHAPTERS.length - 1) {
        setChIdx(i => i + 1);
        setScreen("puzzle");
      } else {
        setScreen("confession");
      }
    }
  };

  return (
    <div style={{ fontFamily: "Amiri, serif" }}>
      {screen === "intro" && <IntroScreen onStart={advance} />}
      {screen === "puzzle" && (
        <PuzzleScreen
          key={`puz-${chIdx}`}
          chapter={CHAPTERS[chIdx]}
          onSolved={advance}
        />
      )}
      {screen === "reveal" && (
        <RevealScreen
          key={`rev-${chIdx}`}
          chapter={CHAPTERS[chIdx]}
          onNext={advance}
          isLast={chIdx === CHAPTERS.length - 1}
        />
      )}
      {screen === "confession" && <ConfessionScreen />}
    </div>
  );
}
