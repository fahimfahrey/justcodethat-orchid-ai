export const metadata = { title: "Dashboard" };

const STATS = [
  { eyebrow: "Plants under care", value: "27", sub: "across 12 species" },
  { eyebrow: "Due this week", value: "06", sub: "water · feed · mist" },
  { eyebrow: "Bloom spikes", value: "03", sub: "Cattleya · Vanda · Phal" },
  { eyebrow: "Journal entries", value: "184", sub: "since Aug '24" },
];

const SCHEDULE = [
  { time: "07:00", plant: "Phalaenopsis 'Aria'", task: "Soak 15 min · drain", tone: "water" },
  { time: "08:30", plant: "Vanda 'Kobalt'", task: "Mist roots · check humidity", tone: "warn" },
  { time: "12:00", plant: "Cattleya 'Iolana'", task: "Bloom feed 1/4 strength", tone: "bloom" },
  { time: "18:00", plant: "Dendrobium 'Hibiki'", task: "Rotate quarter turn", tone: "log" },
];

export default function DashboardPage() {
  return (
    <div className="page">
      <p className="page__lede">
        Good morning, Muhammad. Three plants are about to open. Six want a sip
        of water before the room warms.
      </p>

      <div className="card-row">
        {STATS.map((s) => (
          <div key={s.eyebrow} className="card">
            <span className="card__eyebrow">{s.eyebrow}</span>
            <span className="card__value">{s.value}</span>
            <span className="card__sub">{s.sub}</span>
          </div>
        ))}
      </div>

      <section>
        <div className="section-title">
          <h2>Today&rsquo;s schedule</h2>
          <small>24 May &middot; Sunday</small>
        </div>
        <ul style={{ listStyle: "none", margin: "16px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {SCHEDULE.map((s) => (
            <li
              key={s.time}
              style={{
                display: "grid",
                gridTemplateColumns: "72px 1fr auto",
                alignItems: "baseline",
                gap: 16,
                padding: "14px 18px",
                border: "1px solid var(--rule)",
                borderRadius: 12,
                background: "color-mix(in oklab, var(--paper-2) 50%, transparent)",
              }}
            >
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.1em", color: "var(--ink-3)" }}>
                {s.time}
              </span>
              <div>
                <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 18, fontStyle: "italic", letterSpacing: "-0.01em" }}>
                  {s.plant}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--ink-2)" }}>{s.task}</p>
              </div>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color:
                    s.tone === "water" ? "var(--moss)" :
                    s.tone === "bloom" ? "var(--orchid)" :
                    s.tone === "warn"  ? "var(--warn)" : "var(--ink-3)",
                }}
              >
                {s.tone}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
