"use client";

import { useEffect, useState } from "react";
import { getAllPlantLogs, type PlantLog } from "@/lib/db";

const TONE_BY_TYPE: Record<string, string> = {
  water: "water",
  feed: "bloom",
  mist: "water",
  repot: "log",
  prune: "log",
  bloom: "bloom",
  warn: "warn",
};

function toneFor(type: string): string {
  return TONE_BY_TYPE[type.toLowerCase()] ?? "log";
}

function toneColor(tone: string): string {
  switch (tone) {
    case "water":
      return "var(--moss)";
    case "bloom":
      return "var(--orchid)";
    case "warn":
      return "var(--warn)";
    default:
      return "var(--ink-3)";
  }
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
  });
}

export function PlantLogList() {
  const [logs, setLogs] = useState<PlantLog[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getAllPlantLogs()
      .then((rows) => {
        if (!alive) return;
        rows.sort((a, b) => (a.date < b.date ? 1 : -1));
        setLogs(rows);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Failed to load logs");
        setLogs([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (logs === null) {
    return (
      <p
        style={{
          margin: "16px 0 0",
          padding: "18px 20px",
          border: "1px dashed var(--rule)",
          borderRadius: 12,
          color: "var(--ink-3)",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          letterSpacing: "0.04em",
        }}
      >
        Loading the ledger…
      </p>
    );
  }

  if (error) {
    return (
      <p
        style={{
          margin: "16px 0 0",
          padding: "18px 20px",
          border: "1px solid var(--rule)",
          borderRadius: 12,
          color: "var(--danger)",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
        }}
      >
        {error}
      </p>
    );
  }

  if (logs.length === 0) {
    return (
      <div
        style={{
          marginTop: 16,
          padding: "28px 22px",
          border: "1px dashed var(--rule-strong)",
          borderRadius: 16,
          background: "color-mix(in oklab, var(--paper-2) 40%, transparent)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: 18,
            color: "var(--ink-2)",
          }}
        >
          No entries yet.
        </p>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: 13,
            color: "var(--ink-3)",
            lineHeight: 1.6,
          }}
        >
          Log a watering, a feeding, a mist, or a bloom and it will appear
          here — quietly, and in order.
        </p>
      </div>
    );
  }

  return (
    <ul
      style={{
        listStyle: "none",
        margin: "16px 0 0",
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      {logs.map((log) => {
        const tone = toneFor(log.type);
        return (
          <li
            key={log.id}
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
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                letterSpacing: "0.1em",
                color: "var(--ink-3)",
              }}
            >
              {formatDate(log.date)}
            </span>
            <div>
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontSize: 18,
                  fontStyle: "italic",
                  letterSpacing: "-0.01em",
                }}
              >
                {log.plantName}
              </p>
              {log.notes ? (
                <p
                  style={{
                    margin: "2px 0 0",
                    fontSize: 12,
                    color: "var(--ink-2)",
                  }}
                >
                  {log.notes}
                </p>
              ) : null}
            </div>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: toneColor(tone),
              }}
            >
              {log.type}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
