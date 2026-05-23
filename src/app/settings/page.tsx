export const metadata = { title: "Settings" };

const ROWS = [
  { label: "Display name", value: "Muhammad Fahim" },
  { label: "Email", value: "muhammad.fahim@epiphytica.house" },
  { label: "Timezone", value: "Asia/Dhaka · UTC+06" },
  { label: "Units", value: "Metric · °C · mm" },
  { label: "Notification cadence", value: "Twice daily · 07:00, 18:00" },
  { label: "Data export", value: "CSV · JSON · iCal" },
];

export default function SettingsPage() {
  return (
    <div className="page">
      <p className="page__lede">
        Quiet preferences. Change them once, then forget them. The theme picker
        lives in the gear icon, top right.
      </p>

      <section>
        <div className="section-title">
          <h2>Account</h2>
          <small>Personal · synced</small>
        </div>
        <div
          style={{
            marginTop: 16,
            border: "1px solid var(--rule)",
            borderRadius: 12,
            overflow: "hidden",
            background: "color-mix(in oklab, var(--paper-2) 50%, transparent)",
          }}
        >
          {ROWS.map((row, idx) => (
            <div
              key={row.label}
              style={{
                display: "grid",
                gridTemplateColumns: "220px 1fr auto",
                gap: 16,
                padding: "16px 20px",
                borderTop: idx === 0 ? "none" : "1px solid var(--rule)",
                alignItems: "baseline",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10.5,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--ink-3)",
                }}
              >
                {row.label}
              </span>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 16, fontStyle: "italic" }}>
                {row.value}
              </span>
              <button
                style={{
                  border: "1px solid var(--rule)",
                  background: "var(--paper)",
                  borderRadius: 999,
                  padding: "6px 14px",
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--ink-2)",
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
