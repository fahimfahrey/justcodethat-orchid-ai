import { PlantLogList } from "@/components/plant-log-list";

export const metadata = { title: "Dashboard" };

const STATS = [
  { eyebrow: "Plants under care", value: "27", sub: "across 12 species" },
  { eyebrow: "Due this week", value: "06", sub: "water · feed · mist" },
  { eyebrow: "Bloom spikes", value: "03", sub: "Cattleya · Vanda · Phal" },
  { eyebrow: "Journal entries", value: "184", sub: "since Aug '24" },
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
          <h2>Care ledger</h2>
          <small>Saved entries · newest first</small>
        </div>
        <PlantLogList />
      </section>
    </div>
  );
}
