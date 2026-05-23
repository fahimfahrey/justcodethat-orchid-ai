export const metadata = { title: "AI Botanist" };

export default function AIBotanistPage() {
  return (
    <div className="page">
      <p className="page__lede">
        Describe a leaf, a smell, a slow change. The botanist reads patterns
        across a million orchids and answers in plain language.
      </p>

      <div
        style={{
          border: "1px solid var(--rule)",
          borderRadius: 20,
          padding: 24,
          background: "color-mix(in oklab, var(--paper-2) 55%, transparent)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          minHeight: 360,
        }}
      >
        <div style={{ display: "flex", gap: 12 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "linear-gradient(140deg, var(--moss-deep), var(--moss))",
              color: "var(--paper)", display: "grid", placeItems: "center",
              fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 14,
            }}
          >
            B
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 17 }}>
              Botanist
            </p>
            <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 13, lineHeight: 1.6 }}>
              Your Cattleya &lsquo;Iolana&rsquo; is spiking &mdash; the new growth in your last
              photo has the bracts of a flower sheath, not a pseudobulb. Shift
              to a 1/4-strength bloom feed and slightly warmer nights. I&rsquo;ve
              queued the schedule for you.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: "50%",
              border: "1px solid var(--rule-strong)",
              color: "var(--ink-2)", display: "grid", placeItems: "center",
              fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 14,
            }}
          >
            MF
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 17 }}>
              Muhammad Fahim
            </p>
            <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 13, lineHeight: 1.6 }}>
              The lowest leaf on the Phal is yellowing — should I worry?
            </p>
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
          <input
            placeholder="Ask the botanist…"
            style={{
              flex: 1,
              padding: "14px 18px",
              borderRadius: 999,
              border: "1px solid var(--rule)",
              background: "var(--paper)",
              color: "var(--ink)",
              fontFamily: "var(--font-mono)",
              fontSize: 13,
              outline: "none",
            }}
          />
          <button
            style={{
              padding: "0 22px",
              borderRadius: 999,
              border: 0,
              background: "var(--ink)",
              color: "var(--paper)",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
