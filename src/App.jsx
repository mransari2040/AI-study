import { useState, useEffect, useRef, useCallback } from "react";

const LECTURE_SEGMENTS = [
  { time: 0,   text: "Welcome to today's lesson on Cell Division and Mitosis. We'll explore how cells reproduce and the critical stages involved in this fascinating biological process." },
  { time: 12,  text: "Mitosis is a type of cell division where one cell divides into two genetically identical daughter cells. This process is essential for growth, repair, and asexual reproduction." },
  { time: 24,  text: "The cell cycle has two main phases: Interphase and the Mitotic phase. During Interphase, the cell grows, carries out its normal functions, and replicates its DNA in preparation for division." },
  { time: 36,  text: "The four stages of mitosis are Prophase, Metaphase, Anaphase, and Telophase — easily remembered with the acronym PMAT." },
  { time: 48,  text: "In Prophase, chromosomes condense and become visible under a microscope. The nuclear envelope breaks down and spindle fibers begin to form from the centrioles." },
  { time: 60,  text: "During Metaphase, chromosomes line up along the cell's equator — called the metaphase plate. This alignment ensures each daughter cell receives the correct chromosomes." },
  { time: 72,  text: "Anaphase begins when sister chromatids are pulled apart to opposite poles of the cell by the spindle fibers. The cell visibly elongates during this phase." },
  { time: 84,  text: "In Telophase, nuclear envelopes reform around each set of chromosomes, and the chromosomes begin to decondense. Cytokinesis — the physical division of the cell — usually begins here." },
  { time: 96,  text: "Cytokinesis completes the process. In animal cells, a cleavage furrow pinches the cell in two. In plant cells, a cell plate forms down the middle to separate the daughter cells." },
  { time: 108, text: "Errors in mitosis can lead to conditions like cancer, where cells divide uncontrollably. Understanding mitosis is foundational to many areas of medicine and biology." },
];

const FLASHCARDS = [
  { front: "What is mitosis?", back: "Cell division producing two genetically identical daughter cells. Used for growth, repair, and asexual reproduction." },
  { front: "What are the 4 stages of mitosis? (PMAT)", back: "Prophase → Metaphase → Anaphase → Telophase" },
  { front: "What happens in Prophase?", back: "Chromosomes condense, the nuclear envelope breaks down, and spindle fibers form." },
  { front: "What is the metaphase plate?", back: "The equatorial plane where chromosomes align during Metaphase, ensuring equal distribution to daughter cells." },
  { front: "What happens in Anaphase?", back: "Sister chromatids are pulled to opposite poles of the cell by spindle fibers. The cell elongates." },
  { front: "What is cytokinesis?", back: "The physical division of the cytoplasm following nuclear division. In animals: cleavage furrow. In plants: cell plate." },
  { front: "Mitosis vs Meiosis?", back: "Mitosis → 2 identical cells (growth/repair). Meiosis → 4 unique cells (sexual reproduction, gametes)." },
];

const QUIZ = [
  { q: "During which phase of mitosis do chromosomes align along the equatorial plate?", opts: ["Prophase", "Metaphase", "Anaphase", "Telophase"], a: 1 },
  { q: "How many genetically identical daughter cells does mitosis produce?", opts: ["1", "2", "4", "8"], a: 1 },
  { q: "What happens to the nuclear envelope during Prophase?", opts: ["It duplicates", "It breaks down", "It moves to the poles", "Nothing changes"], a: 1 },
  { q: "Which acronym helps remember the order of mitosis stages?", opts: ["MCAT", "PMAT", "ATPM", "CAMP"], a: 1 },
  { q: "What structure do plant cells form during cytokinesis?", opts: ["Cleavage furrow", "Spindle fiber", "Cell plate", "Nuclear envelope"], a: 2 },
  { q: "What is the primary purpose of mitosis in multicellular organisms?", opts: ["Sexual reproduction", "Creating gametes", "Growth and repair", "Genetic variation"], a: 2 },
];

const SUGGESTED = [
  "What is PMAT?",
  "Explain Anaphase in simple terms",
  "How is mitosis different from meiosis?",
  "What are spindle fibers?",
];

const TOTAL_LECTURE = 120;
const QUIZ_SECONDS = 300;

const css = {
  app: { display: "flex", height: "100vh", background: "#070d1a", color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif", overflow: "hidden" },
  sidebar: { width: 230, background: "#0b1120", borderRight: "1px solid #1a2540", display: "flex", flexDirection: "column", flexShrink: 0 },
  logo: { padding: "24px 20px 20px", borderBottom: "1px solid #1a2540" },
  logoMark: { fontFamily: "'Sora', sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f5f9", display: "flex", alignItems: "center", gap: 8 },
  logoSub: { fontSize: 11, color: "#3d5a80", marginTop: 3, letterSpacing: 1, textTransform: "uppercase" },
  nav: { padding: "12px 0", flex: 1 },
  navSection: { fontSize: 10, color: "#2d4060", fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", padding: "16px 20px 6px" },
  navItem: (active) => ({
    display: "flex", alignItems: "center", gap: 10, padding: "9px 20px", cursor: "pointer",
    marginRight: 12, borderRadius: "0 10px 10px 0",
    background: active ? "#0f2040" : "transparent",
    color: active ? "#38bdf8" : "#4a6080",
    fontSize: 14, fontWeight: active ? 600 : 400,
    borderLeft: `3px solid ${active ? "#38bdf8" : "transparent"}`,
    transition: "all 0.15s",
  }),
  main: { flex: 1, overflowY: "auto", padding: "32px 36px" },
  pageTitle: { fontFamily: "'Sora', sans-serif", fontSize: 26, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 },
  pageSub: { fontSize: 14, color: "#3d5a80", marginBottom: 28 },
  card: (extra = {}) => ({ background: "#0d1829", border: "1px solid #1a2540", borderRadius: 14, ...extra }),
  badge: (color) => ({ background: color + "22", color, borderRadius: 6, fontSize: 11, fontWeight: 700, padding: "3px 8px", letterSpacing: 0.5 }),
  btn: (bg = "#0ea5e9", color = "#fff") => ({
    background: bg, color, border: "none", borderRadius: 9, padding: "9px 18px",
    cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14, transition: "opacity 0.15s",
  }),
  input: { flex: 1, background: "#111e35", border: "1px solid #1a2540", borderRadius: 9, padding: "10px 14px", color: "#e2e8f0", fontSize: 13, outline: "none", fontFamily: "'DM Sans', sans-serif" },
};

function SidebarNav({ view, setView }) {
  const items = [
    { id: "dashboard", icon: "⊞", label: "Dashboard" },
    { id: "lecture", icon: "▶", label: "Lecture player" },
    { id: "flashcards", icon: "⬜", label: "Flashcards" },
    { id: "quiz", icon: "✎", label: "Practice quiz" },
  ];
  return (
    <div style={css.sidebar}>
      <div style={css.logo}>
        <div style={css.logoMark}>
          <span style={{ background: "#0ea5e9", borderRadius: 8, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>S</span>
          StudyAI
        </div>
        <div style={css.logoSub}>Your personal tutor</div>
      </div>
      <div style={css.nav}>
        <div style={css.navSection}>Main</div>
        {items.map(({ id, icon, label }) => (
          <div key={id} style={css.navItem(view === id)} onClick={() => setView(id)}>
            <span style={{ fontSize: 13 }}>{icon}</span>
            <span>{label}</span>
          </div>
        ))}
        <div style={{ margin: "20px 12px 0", background: "#0f2040", borderRadius: 10, padding: "14px 14px" }}>
          <div style={{ fontSize: 12, color: "#38bdf8", fontWeight: 600, marginBottom: 4 }}>AP Biology</div>
          <div style={{ fontSize: 11, color: "#3d5a80" }}>Cell Division</div>
          <div style={{ background: "#1a2540", borderRadius: 6, height: 4, marginTop: 10, marginBottom: 4 }}>
            <div style={{ width: "35%", height: "100%", background: "#0ea5e9", borderRadius: 6 }} />
          </div>
          <div style={{ fontSize: 11, color: "#3d5a80" }}>35% complete</div>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ setView }) {
  const courses = [
    { title: "AP Biology", topic: "Cell Division & Mitosis", pct: 35, accent: "#0ea5e9", icon: "🧬" },
    { title: "AP Chemistry", topic: "Thermodynamics", pct: 62, accent: "#a78bfa", icon: "⚗️" },
    { title: "Calculus AB", topic: "Derivatives & Integration", pct: 20, accent: "#f59e0b", icon: "∫" },
  ];
  return (
    <div>
      <div style={css.pageTitle}>Good morning 👋</div>
      <div style={css.pageSub}>Pick up where you left off.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        {courses.map(c => (
          <div key={c.title} onClick={() => setView("lecture")} style={{ ...css.card({ padding: 22, cursor: "pointer", transition: "border-color 0.2s, transform 0.15s" }), }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = c.accent; e.currentTarget.style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#1a2540"; e.currentTarget.style.transform = "none"; }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{c.icon}</div>
            <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 16, color: "#f1f5f9", marginBottom: 4 }}>{c.title}</div>
            <div style={{ fontSize: 12, color: "#3d5a80", marginBottom: 16 }}>{c.topic}</div>
            <div style={{ background: "#1a2540", borderRadius: 6, height: 5 }}>
              <div style={{ width: `${c.pct}%`, height: "100%", background: c.accent, borderRadius: 6 }} />
            </div>
            <div style={{ fontSize: 11, color: "#3d5a80", marginTop: 6 }}>{c.pct}% complete</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={css.card({ padding: 22 })}>
          <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 15, color: "#f1f5f9", marginBottom: 14 }}>Quick actions</div>
          {[
            { label: "Resume lecture", color: "#0ea5e9", view: "lecture", icon: "▶" },
            { label: "Study flashcards", color: "#a78bfa", view: "flashcards", icon: "⬜" },
            { label: "Take practice quiz", color: "#f59e0b", view: "quiz", icon: "✎" },
          ].map(a => (
            <div key={a.label} onClick={() => setView(a.view)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", background: "#111e35", borderRadius: 9, marginBottom: 8, cursor: "pointer", fontSize: 13, color: a.color, fontWeight: 500 }}>
              <span>{a.icon}</span>{a.label}
            </div>
          ))}
        </div>
        <div style={css.card({ padding: 22 })}>
          <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 15, color: "#f1f5f9", marginBottom: 14 }}>Today's activity</div>
          {[
            { label: "Study time", val: "42 min" },
            { label: "Cards reviewed", val: "18" },
            { label: "Quiz accuracy", val: "80%" },
            { label: "AI questions asked", val: "5" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #111e35", fontSize: 13 }}>
              <span style={{ color: "#3d5a80" }}>{s.label}</span>
              <span style={{ color: "#f1f5f9", fontWeight: 600 }}>{s.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Lecture() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef(null);
  const chatRef = useRef(null);
  const transcriptRef = useRef(null);

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setTime(t => {
          if (t >= TOTAL_LECTURE) { clearInterval(timerRef.current); setPlaying(false); return TOTAL_LECTURE; }
          return t + (0.25 * speed);
        });
      }, 250);
    } else clearInterval(timerRef.current);
    return () => clearInterval(timerRef.current);
  }, [playing, speed]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [msgs, loading]);

  const visibleSegs = LECTURE_SEGMENTS.filter(s => s.time <= time);
  const currentSeg = visibleSegs[visibleSegs.length - 1];

  const askAI = useCallback(async (q = input) => {
    if (!q.trim() || loading) return;
    setInput("");
    setPlaying(false);
    const userMsg = q;
    setMsgs(prev => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);
    const context = visibleSegs.map(s => s.text).join(" ");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are a warm, patient AP Biology tutor. The student is watching a lecture on Cell Division and Mitosis. They have heard up to this point: "${context}". Answer their question clearly, using simple language. Keep answers under 120 words. Use a friendly, encouraging tone.`,
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't answer that right now.";
      setMsgs(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMsgs(prev => [...prev, { role: "assistant", content: "Something went wrong. Please try again!" }]);
    }
    setLoading(false);
  }, [input, loading, visibleSegs]);

  const pct = (time / TOTAL_LECTURE) * 100;
  const displayMin = Math.floor((time / TOTAL_LECTURE) * 12);
  const displaySec = Math.floor(((time / TOTAL_LECTURE) * 720) % 60);

  return (
    <div>
      <div style={css.pageTitle}>Cell Division & Mitosis</div>
      <div style={css.pageSub}>AP Biology — Chapter 12 · Pause anytime and ask your AI tutor below.</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 20, alignItems: "start" }}>
        <div>
          <div style={css.card({ overflow: "hidden" })}>
            <div style={{ background: "linear-gradient(160deg, #0a1f40 0%, #0c2a55 100%)", height: 240, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <div style={{ fontSize: 52 }}>🧬</div>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginTop: 12 }}>Cell Division & Mitosis</div>
              <div style={{ fontSize: 12, color: "#38bdf8", marginTop: 6 }}>AP Biology — Chapter 12</div>
              {playing && (
                <div style={{ position: "absolute", top: 14, right: 14, background: "#ef4444", color: "#fff", borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ width: 6, height: 6, background: "#fff", borderRadius: "50%", display: "inline-block" }} /> LIVE
                </div>
              )}
            </div>
            <div style={{ padding: "16px 20px 0" }}>
              <div style={{ background: "#1a2540", borderRadius: 8, height: 4, cursor: "pointer" }}
                onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setTime(Math.floor((e.clientX - r.left) / r.width * TOTAL_LECTURE)); }}>
                <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg, #0ea5e9, #818cf8)", borderRadius: 8, transition: "width 0.2s" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#3d5a80", marginTop: 5 }}>
                <span>{displayMin}:{String(displaySec).padStart(2, "0")}</span>
                <span>12:00</span>
              </div>
            </div>
            <div style={{ padding: "12px 20px 20px", display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => setPlaying(p => !p)} style={{ background: "#0ea5e9", border: "none", borderRadius: "50%", width: 42, height: 42, fontSize: 15, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {playing ? "⏸" : "▶"}
              </button>
              <button onClick={() => { setTime(0); setPlaying(false); }} style={{ background: "transparent", border: "1px solid #1a2540", borderRadius: 7, padding: "5px 12px", color: "#3d5a80", cursor: "pointer", fontSize: 12 }}>⏮ Restart</button>
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#3d5a80" }}>
                Speed:
                {[0.5, 1, 2].map(s => (
                  <button key={s} onClick={() => setSpeed(s)} style={{ background: speed === s ? "#0ea5e9" : "#111e35", border: "none", borderRadius: 6, padding: "3px 9px", color: speed === s ? "#fff" : "#3d5a80", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>{s}×</button>
                ))}
              </div>
            </div>
          </div>

          <div style={css.card({ padding: 20, marginTop: 16, maxHeight: 220, overflowY: "auto" })} ref={transcriptRef}>
            <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 14, color: "#f1f5f9", marginBottom: 12 }}>Live transcript</div>
            {time === 0 && <div style={{ color: "#2d4060", fontSize: 13 }}>Press play to begin the lecture...</div>}
            {visibleSegs.map((seg, i) => {
              const isCurrent = i === visibleSegs.length - 1;
              return (
                <div key={i} style={{ padding: "8px 12px", borderRadius: 8, background: isCurrent ? "#0f2040" : "transparent", borderLeft: `3px solid ${isCurrent ? "#0ea5e9" : "transparent"}`, marginBottom: 6, fontSize: 13, color: isCurrent ? "#e2e8f0" : "#3d5a80", lineHeight: 1.5 }}>
                  {seg.text}
                </div>
              );
            })}
          </div>
        </div>

        <div style={css.card({ padding: 20, display: "flex", flexDirection: "column" })}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0ea5e9", display: "inline-block" }} />
            <span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 15, color: "#f1f5f9" }}>AI tutor</span>
          </div>
          <div style={{ fontSize: 12, color: "#3d5a80", marginBottom: 14 }}>Ask anything — the lecture will pause automatically.</div>

          <div ref={chatRef} style={{ flex: 1, overflowY: "auto", minHeight: 320, maxHeight: 380, marginBottom: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {msgs.length === 0 && (
              <div style={{ textAlign: "center", color: "#1e3050", fontSize: 13, marginTop: 60 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>💬</div>
                No questions yet. Ask anything about the lecture!
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  background: m.role === "user" ? "#0f2a50" : "#111e35",
                  border: m.role === "assistant" ? "1px solid #1a2540" : "none",
                  borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                  padding: "10px 13px", fontSize: 13, color: "#e2e8f0", maxWidth: "90%", lineHeight: 1.5,
                }}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", alignItems: "flex-start" }}>
                <div style={{ background: "#111e35", border: "1px solid #1a2540", borderRadius: "14px 14px 14px 4px", padding: "10px 14px", fontSize: 13, color: "#3d5a80" }}>
                  Thinking...
                </div>
              </div>
            )}
          </div>

          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: "#2d4060", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>Suggested</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {SUGGESTED.map(q => (
                <button key={q} onClick={() => askAI(q)} style={{ background: "#0f2040", border: "1px solid #1a2540", borderRadius: 20, padding: "4px 11px", fontSize: 11, color: "#38bdf8", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>{q}</button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && askAI()} placeholder="Type a question..." style={css.input} />
            <button onClick={() => askAI()} disabled={loading} style={{ ...css.btn(), padding: "10px 16px", opacity: loading ? 0.5 : 1 }}>→</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Flashcards() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(new Set());

  const go = (dir) => { setIdx(i => Math.max(0, Math.min(FLASHCARDS.length - 1, i + dir))); setFlipped(false); };
  const markKnown = () => { setKnown(s => { const n = new Set(s); n.add(idx); return n; }); go(1); };

  return (
    <div>
      <div style={css.pageTitle}>Flashcards</div>
      <div style={css.pageSub}>AP Biology — Cell Division · {FLASHCARDS.length} cards · {known.size} mastered</div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 500, marginBottom: 10, display: "flex", justifyContent: "space-between", fontSize: 12, color: "#3d5a80" }}>
          <span>Card {idx + 1} of {FLASHCARDS.length}</span>
          <span style={{ color: "#10b981" }}>✓ {known.size} mastered</span>
        </div>

        <div onClick={() => setFlipped(f => !f)} style={{ width: 500, height: 280, perspective: 1200, cursor: "pointer", marginBottom: 24 }}>
          <div style={{ width: "100%", height: "100%", position: "relative", transformStyle: "preserve-3d", transition: "transform 0.55s cubic-bezier(0.4,0,0.2,1)", transform: flipped ? "rotateY(180deg)" : "none" }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", background: "#0d1829", border: `2px solid ${known.has(idx) ? "#10b981" : "#1a2540"}`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 36 }}>
              <span style={css.badge("#0ea5e9")}>QUESTION</span>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 20, fontWeight: 600, color: "#f1f5f9", textAlign: "center", marginTop: 20, lineHeight: 1.4 }}>{FLASHCARDS[idx].front}</div>
              <div style={{ fontSize: 11, color: "#2d4060", marginTop: 20 }}>Click to reveal answer</div>
            </div>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: "#0a1f10", border: "2px solid #10b981", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 36 }}>
              <span style={css.badge("#10b981")}>ANSWER</span>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 17, color: "#d1fae5", textAlign: "center", marginTop: 20, lineHeight: 1.6 }}>{FLASHCARDS[idx].back}</div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
          <button onClick={() => go(-1)} disabled={idx === 0} style={{ ...css.btn("#1a2540", "#4a6080"), opacity: idx === 0 ? 0.4 : 1 }}>← Prev</button>
          <button onClick={() => setFlipped(f => !f)} style={css.btn()}>Flip</button>
          <button onClick={markKnown} style={css.btn("#10b981")}>✓ Got it</button>
          <button onClick={() => go(1)} disabled={idx === FLASHCARDS.length - 1} style={{ ...css.btn("#1a2540", "#4a6080"), opacity: idx === FLASHCARDS.length - 1 ? 0.4 : 1 }}>Next →</button>
        </div>

        <div style={{ display: "flex", gap: 7 }}>
          {FLASHCARDS.map((_, i) => (
            <div key={i} onClick={() => { setIdx(i); setFlipped(false); }} style={{ width: 10, height: 10, borderRadius: "50%", background: known.has(i) ? "#10b981" : i === idx ? "#0ea5e9" : "#1a2540", cursor: "pointer", transition: "background 0.2s" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Quiz() {
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(QUIZ_SECONDS);
  const timerRef = useRef(null);

  useEffect(() => {
    if (started && !finished) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); setFinished(true); return 0; } return t - 1; });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [started, finished]);

  const reset = () => { setStarted(false); setFinished(false); setQIdx(0); setAnswers({}); setTimeLeft(QUIZ_SECONDS); };
  const submit = () => { clearInterval(timerRef.current); setFinished(true); };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const score = Object.entries(answers).filter(([i, a]) => QUIZ[+i].a === a).length;

  if (!started) return (
    <div style={{ maxWidth: 460, margin: "0 auto", textAlign: "center", paddingTop: 40 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
      <div style={{ ...css.pageTitle, textAlign: "center" }}>Practice quiz</div>
      <div style={{ color: "#3d5a80", marginBottom: 32, lineHeight: 1.6 }}>AP Biology — Cell Division<br />{QUIZ.length} questions · 5 minute timer<br />You can retake as many times as you want.</div>
      <button onClick={() => setStarted(true)} style={{ ...css.btn(), padding: "13px 36px", fontSize: 16 }}>Start quiz</button>
    </div>
  );

  if (finished) {
    const pct = Math.round((score / QUIZ.length) * 100);
    return (
      <div style={{ maxWidth: 520, margin: "0 auto", paddingTop: 20 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>{pct >= 80 ? "🎉" : pct >= 60 ? "👍" : "📚"}</div>
          <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 26, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>Quiz complete!</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444", marginBottom: 4 }}>{score}/{QUIZ.length}</div>
          <div style={{ color: "#3d5a80", fontSize: 14 }}>{pct}% — {pct >= 80 ? "Great job! 🌟" : pct >= 60 ? "Good effort, keep reviewing." : "Head back to the lecture and flashcards!"}</div>
        </div>
        <div style={css.card({ padding: 20, marginBottom: 20 })}>
          {QUIZ.map((q, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid #111e35" }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{answers[i] === q.a ? "✅" : "❌"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: "#e2e8f0", marginBottom: 3 }}>{q.q}</div>
                {answers[i] !== q.a && <div style={{ fontSize: 12, color: "#10b981" }}>Correct: {q.opts[q.a]}</div>}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={reset} style={css.btn()}>Retake quiz</button>
        </div>
      </div>
    );
  }

  const q = QUIZ[qIdx];
  const urgent = timeLeft < 60;

  return (
    <div style={{ maxWidth: 580, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 15, color: "#f1f5f9" }}>Question {qIdx + 1} / {QUIZ.length}</div>
        <div style={{ background: urgent ? "#3a0a0a" : "#0f2040", border: `1px solid ${urgent ? "#ef4444" : "#1a2540"}`, borderRadius: 9, padding: "6px 16px", fontFamily: "monospace", fontSize: 17, fontWeight: 700, color: urgent ? "#ef4444" : "#f59e0b" }}>
          ⏱ {fmt(timeLeft)}
        </div>
      </div>

      <div style={{ background: "#1a2540", borderRadius: 8, height: 4, marginBottom: 24 }}>
        <div style={{ width: `${(qIdx / QUIZ.length) * 100}%`, height: "100%", background: "#0ea5e9", borderRadius: 8, transition: "width 0.3s" }} />
      </div>

      <div style={css.card({ padding: 22, marginBottom: 16 })}>
        <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 17, fontWeight: 600, color: "#f1f5f9", lineHeight: 1.4 }}>{q.q}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {q.opts.map((opt, i) => {
          const selected = answers[qIdx] === i;
          return (
            <div key={i} onClick={() => setAnswers(a => ({ ...a, [qIdx]: i }))} style={{
              padding: "14px 18px", borderRadius: 11, border: `2px solid ${selected ? "#0ea5e9" : "#1a2540"}`,
              background: selected ? "#0a2040" : "#0d1829", cursor: "pointer", fontSize: 14,
              color: selected ? "#38bdf8" : "#64748b", fontWeight: selected ? 600 : 400, transition: "all 0.12s",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", border: `2px solid ${selected ? "#0ea5e9" : "#2d4060"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0, background: selected ? "#0ea5e9" : "transparent", color: selected ? "#fff" : "#3d5a80" }}>
                {["A", "B", "C", "D"][i]}
              </span>
              {opt}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        {qIdx > 0 && <button onClick={() => setQIdx(q => q - 1)} style={css.btn("#1a2540", "#4a6080")}>← Back</button>}
        {qIdx < QUIZ.length - 1
          ? <button onClick={() => setQIdx(q => q + 1)} disabled={answers[qIdx] === undefined} style={{ ...css.btn(), opacity: answers[qIdx] === undefined ? 0.4 : 1 }}>Next →</button>
          : <button onClick={submit} style={css.btn("#10b981")}>Submit ✓</button>
        }
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&family=DM+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  return (
    <div style={css.app}>
      <SidebarNav view={view} setView={setView} />
      <div style={css.main}>
        {view === "dashboard"  && <Dashboard setView={setView} />}
        {view === "lecture"    && <Lecture />}
        {view === "flashcards" && <Flashcards />}
        {view === "quiz"       && <Quiz />}
      </div>
    </div>
  );
}
