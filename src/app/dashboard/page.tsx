"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  deleteAiAnalysis,
  getAllAiAnalyses,
  type AiAnalysisRecord,
} from "@/lib/db";

type LoadState = "loading" | "ready" | "error";

const GAUGE_RADIUS = 38;
const GAUGE_CIRCUM = 2 * Math.PI * GAUGE_RADIUS;

export default function DashboardPage() {
  const [records, setRecords] = useState<AiAnalysisRecord[]>([]);
  const [status, setStatus] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    getAllAiAnalyses()
      .then((rows) => {
        if (!alive) return;
        rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        setRecords(rows);
        setStatus("ready");
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Failed to load records");
        setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, []);

  const handleDelete = useCallback(async (id: number) => {
    setDeletingId(id);
    try {
      await deleteAiAnalysis(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete record");
    } finally {
      setDeletingId(null);
    }
  }, []);

  const stats = useMemo(() => buildStats(records), [records]);

  return (
    <div className="page">
      <p className="page__lede">
        Good morning, Muhammad. {stats.lede}
      </p>

      <div className="card-row">
        {stats.tiles.map((s) => (
          <div key={s.eyebrow} className="card">
            <span className="card__eyebrow">{s.eyebrow}</span>
            <span className="card__value">{s.value}</span>
            <span className="card__sub">{s.sub}</span>
          </div>
        ))}
      </div>

      <section style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="section-title">
          <h2>Bloom ledger</h2>
          <small>
            {status === "ready"
              ? `${records.length} saved · newest first`
              : "Reading the herbarium…"}
          </small>
        </div>

        {error && (
          <p
            role="alert"
            style={{
              margin: 0,
              padding: "14px 18px",
              border: "1px solid color-mix(in oklab, var(--danger) 40%, var(--rule-strong))",
              borderRadius: 12,
              background: "color-mix(in oklab, var(--danger) 10%, transparent)",
              color: "var(--danger)",
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              letterSpacing: "0.04em",
            }}
          >
            {error}
          </p>
        )}

        {status === "loading" ? (
          <div className="bloom-grid">
            <div className="bloom-skel" />
            <div className="bloom-skel" />
            <div className="bloom-skel" />
          </div>
        ) : records.length === 0 ? (
          <EmptyState />
        ) : (
          <ul
            className="bloom-grid"
            style={{ listStyle: "none", margin: 0, padding: 0 }}
          >
            {records.map((r, i) => (
              <li
                key={r.id}
                style={
                  {
                    listStyle: "none",
                    ["--bloom-delay" as string]: `${i * 60}ms`,
                  } as React.CSSProperties
                }
              >
                <BloomCard
                  record={r}
                  onDelete={handleDelete}
                  deleting={deletingId === r.id}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function BloomCard({
  record,
  onDelete,
  deleting,
}: {
  record: AiAnalysisRecord;
  onDelete: (id: number) => void;
  deleting: boolean;
}) {
  const id = record.id;
  const score = clamp(record.healthScore, 0, 100);
  const tone = score >= 70 ? "moss" : score >= 40 ? "warn" : "danger";
  const offset = GAUGE_CIRCUM - (score / 100) * GAUGE_CIRCUM;
  const waterFill = clamp(100 - record.nextWateringDays * 12, 6, 100);

  return (
    <article className="bloom-card">
      <header className="bloom-card__head">
        <div className="bloom-card__stamp">
          <b>{formatRelative(record.createdAt)}</b>
          <span>{formatStamp(record.createdAt)}</span>
        </div>
        <button
          type="button"
          className="bloom-card__delete"
          onClick={() => id !== undefined && onDelete(id)}
          disabled={deleting || id === undefined}
          aria-label="Delete this record"
          title="Delete"
        >
          {deleting ? (
            <svg viewBox="0 0 24 24" aria-hidden>
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="14 28"
                strokeLinecap="round"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 12 12"
                  to="360 12 12"
                  dur="0.9s"
                  repeatCount="indefinite"
                />
              </circle>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden>
              <path
                d="M7 7l10 10M17 7L7 17"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </header>

      <p className="bloom-card__status">{record.log}</p>

      <div className="bloom-card__meters">
        <div className="bloom-gauge" data-tone={tone}>
          <svg viewBox="0 0 88 88">
            <circle
              className="bloom-gauge__track"
              cx="44"
              cy="44"
              r={GAUGE_RADIUS}
              fill="none"
              strokeWidth="6"
            />
            <circle
              className="bloom-gauge__fill"
              cx="44"
              cy="44"
              r={GAUGE_RADIUS}
              fill="none"
              strokeWidth="6"
              strokeDasharray={GAUGE_CIRCUM}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="bloom-gauge__inner">
            <div>
              <span className="bloom-gauge__value">{score}</span>
              <span className="bloom-gauge__label">Vigour</span>
            </div>
          </div>
        </div>

        <div className="bloom-water">
          <span className="bloom-water__eyebrow">Next water</span>
          <span className="bloom-water__value">
            {record.nextWateringDays}
            <span className="bloom-water__unit">
              {record.nextWateringDays === 1 ? "day" : "days"}
            </span>
          </span>
          <div
            className="bloom-water__bar"
            style={
              { ["--bloom-water-fill" as string]: `${waterFill}%` } as React.CSSProperties
            }
          >
            <span />
          </div>
        </div>
      </div>

      <p className="bloom-card__advice">{record.advice}</p>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="bloom-empty">
      <p className="bloom-empty__title">The herbarium is bare.</p>
      <p className="bloom-empty__lede">
        Ask the AI Botanist about a leaf, a smell, a slow change — each reading
        is filed here, with a vigour score and a watering interval, ready to be
        revisited.
      </p>
    </div>
  );
}

function buildStats(records: AiAnalysisRecord[]) {
  if (records.length === 0) {
    return {
      lede:
        "No readings yet — the AI Botanist is waiting at the bench. Send the first observation and the ledger fills.",
      tiles: [
        { eyebrow: "Readings filed", value: "00", sub: "ledger is empty" },
        { eyebrow: "Median vigour", value: "—", sub: "awaiting first reading" },
        { eyebrow: "Next watering", value: "—", sub: "no schedule" },
        { eyebrow: "Last update", value: "—", sub: "never" },
      ],
    };
  }
  const scores = records.map((r) => r.healthScore);
  const median = Math.round(scores.sort((a, b) => a - b)[Math.floor(scores.length / 2)]);
  const soonest = Math.min(...records.map((r) => r.nextWateringDays));
  const newest = records.reduce((a, b) => (a.createdAt > b.createdAt ? a : b));
  const dueSoon = records.filter((r) => r.nextWateringDays <= 2).length;

  return {
    lede: `${records.length} reading${
      records.length === 1 ? "" : "s"
    } in the ledger. ${
      dueSoon > 0
        ? `${dueSoon} plant${dueSoon === 1 ? " is" : "s are"} thirsty — the soonest within ${soonest}d.`
        : `The soonest pour is in ${soonest} days.`
    }`,
    tiles: [
      {
        eyebrow: "Readings filed",
        value: String(records.length).padStart(2, "0"),
        sub: "since the first entry",
      },
      {
        eyebrow: "Median vigour",
        value: `${median}`,
        sub: "out of one hundred",
      },
      {
        eyebrow: "Next watering",
        value: `${soonest}d`,
        sub: dueSoon > 0 ? `${dueSoon} due in 48h` : "all hydrated",
      },
      {
        eyebrow: "Last update",
        value: formatRelative(newest.createdAt),
        sub: formatStamp(newest.createdAt),
      },
    ],
  };
}

function clamp(n: number, min: number, max: number): number {
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function formatStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelative(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "2-digit" });
}
