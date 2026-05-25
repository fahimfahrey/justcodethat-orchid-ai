"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  label: string;
  value: string;
  onSave: (next: string) => Promise<void> | void;
  onClose: () => void;
};

export function SettingEditDialog({ label, value, onSave, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handler = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", handler);
    return () => dialog.removeEventListener("cancel", handler);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(draft.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        margin: 0,
        border: "1px solid var(--rule)",
        borderRadius: 16,
        padding: 0,
        background: "var(--paper)",
        color: "var(--ink)",
        width: "min(480px, calc(100vw - 32px))",
        maxHeight: "calc(100vh - 32px)",
        overflow: "auto",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10.5,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--ink-3)",
            }}
          >
            Edit
          </div>
          <h3
            style={{
              margin: "4px 0 0",
              fontFamily: "var(--font-display)",
              fontSize: 22,
              fontStyle: "italic",
            }}
          >
            {label}
          </h3>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={saving}
          style={{
            border: "1px solid var(--rule)",
            borderRadius: 8,
            padding: "10px 12px",
            background: "var(--paper-2)",
            color: "var(--ink)",
            fontFamily: "var(--font-display)",
            fontSize: 16,
            fontStyle: "italic",
          }}
        />

        {error && (
          <div
            role="alert"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--danger, #b00)",
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            style={pillStyle("var(--paper)", "var(--ink-2)")}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || draft.trim().length === 0}
            style={pillStyle("var(--ink)", "var(--paper)")}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function pillStyle(bg: string, color: string): React.CSSProperties {
  return {
    border: "1px solid var(--rule)",
    background: bg,
    borderRadius: 999,
    padding: "8px 16px",
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    color,
    cursor: "pointer",
  };
}
