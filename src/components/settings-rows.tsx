"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  getSettings,
  saveSettings,
  type Settings,
} from "@/lib/db";
import { SettingEditDialog } from "@/components/setting-edit-dialog";

type FieldKey = Exclude<keyof Settings, "id">;

const FIELDS: { key: FieldKey; label: string }[] = [
  { key: "displayName", label: "Display name" },
  { key: "email", label: "Email" },
  { key: "timezone", label: "Timezone" },
  { key: "units", label: "Units" },
  { key: "notificationCadence", label: "Notification cadence" },
  { key: "dataExport", label: "Data export" },
];

export function SettingsRows() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [editing, setEditing] = useState<FieldKey | null>(null);

  useEffect(() => {
    let cancelled = false;
    getSettings()
      .then((s) => {
        if (!cancelled) setSettings(s);
      })
      .catch(() => {
        if (!cancelled) setSettings(DEFAULT_SETTINGS);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const view = settings ?? DEFAULT_SETTINGS;
  const ready = settings !== null;

  return (
    <>
      <div
        style={{
          marginTop: 16,
          border: "1px solid var(--rule)",
          borderRadius: 12,
          overflow: "hidden",
          background: "color-mix(in oklab, var(--paper-2) 50%, transparent)",
        }}
      >
        {FIELDS.map((field, idx) => (
          <div
            key={field.key}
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
              {field.label}
            </span>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 16,
                fontStyle: "italic",
                opacity: ready ? 1 : 0.5,
              }}
            >
              {ready ? view[field.key] : "—"}
            </span>
            <button
              type="button"
              onClick={() => setEditing(field.key)}
              disabled={!ready}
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
                cursor: ready ? "pointer" : "not-allowed",
              }}
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      {editing && settings && (
        <SettingEditDialog
          label={FIELDS.find((f) => f.key === editing)!.label}
          value={settings[editing]}
          onSave={async (next) => {
            const updated = await saveSettings({ [editing]: next });
            setSettings(updated);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
