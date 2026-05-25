"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { analyzePlantLogAction } from "@/app/actions/ai-botanist";
import {
  initialAnalysisState,
  type AnalysisFormState,
  type PlantAnalysis,
} from "@/app/actions/ai-botanist.types";
import { saveAiAnalysis } from "@/lib/db";

const NOTIFICATION_EVENT = "orchid:notification";

export function AiBotanistForm() {
  const [state, formAction] = useActionState<AnalysisFormState, FormData>(
    analyzePlantLogAction,
    initialAnalysisState,
  );
  const [persistError, setPersistError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const lastHandledAt = useRef<number | null>(null);

  useEffect(() => {
    if (!state.submittedAt || state.submittedAt === lastHandledAt.current) {
      return;
    }
    lastHandledAt.current = state.submittedAt;

    if (state.status !== "ok" || !state.analysis || !state.log) {
      return;
    }

    const { analysis, log, submittedAt } = state;
    formRef.current?.reset();

    saveAiAnalysis({
      log,
      healthScore: analysis.healthScore,
      nextWateringDays: analysis.nextWateringDays,
      advice: analysis.advice,
      createdAt: new Date().toISOString(),
    })
      .then(() => {
        setPersistError(null);
        window.dispatchEvent(
          new CustomEvent(NOTIFICATION_EVENT, {
            detail: {
              id: `ai-${submittedAt}`,
              title: "Muhammad Fahim, your orchid care routine is updated!",
              body: analysis.advice,
              time: "Just now",
              tone: "bloom" as const,
              unread: true,
            },
          }),
        );
      })
      .catch((err: unknown) => {
        setPersistError(
          err instanceof Error
            ? err.message
            : "Could not save analysis locally.",
        );
      });
  }, [state]);

  return (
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
      <BotanistMessage>
        Your Cattleya &lsquo;Iolana&rsquo; is spiking &mdash; the new growth in
        your last photo has the bracts of a flower sheath, not a pseudobulb.
        Shift to a 1/4-strength bloom feed and slightly warmer nights.
      </BotanistMessage>

      <UserMessage>
        The lowest leaf on the Phal is yellowing — should I worry?
      </UserMessage>

      {state.log && state.status !== "idle" && (
        <UserMessage>{state.log}</UserMessage>
      )}

      <PendingSkeleton />

      {state.status === "ok" && state.analysis && (
        <BotanistMessage>
          <AnalysisBlock analysis={state.analysis} />
        </BotanistMessage>
      )}

      {state.status === "error" && state.error && (
        <p
          role="alert"
          style={{
            margin: 0,
            color: "var(--danger)",
            fontSize: 13,
            fontFamily: "var(--font-mono)",
          }}
        >
          {state.error}
        </p>
      )}

      {persistError && (
        <p
          role="alert"
          style={{
            margin: 0,
            color: "var(--warn)",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
          }}
        >
          Saved to memory failed: {persistError}
        </p>
      )}

      <form
        ref={formRef}
        action={formAction}
        style={{ marginTop: "auto", display: "flex", gap: 8 }}
      >
        <textarea
          name="log"
          required
          minLength={8}
          maxLength={4000}
          rows={2}
          placeholder="Describe a leaf, a smell, a slow change…"
          style={{
            flex: 1,
            padding: "12px 18px",
            borderRadius: 18,
            border: "1px solid var(--rule)",
            background: "var(--paper)",
            color: "var(--ink)",
            fontFamily: "var(--font-mono)",
            fontSize: 13,
            outline: "none",
            resize: "vertical",
            lineHeight: 1.5,
          }}
        />
        <SubmitButton />
      </form>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      style={{
        padding: "0 22px",
        borderRadius: 999,
        border: 0,
        background: pending ? "var(--ink-3)" : "var(--ink)",
        color: "var(--paper)",
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        cursor: pending ? "wait" : "pointer",
        alignSelf: "stretch",
      }}
    >
      {pending ? "Reading…" : "Send"}
    </button>
  );
}

function PendingSkeleton() {
  const { pending } = useFormStatus();
  if (!pending) return null;
  return (
    <div style={{ display: "flex", gap: 12 }} aria-live="polite">
      <Avatar tone="ai">B</Avatar>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <SkeletonLine width="42%" />
        <SkeletonLine width="92%" />
        <SkeletonLine width="78%" />
        <SkeletonLine width="64%" />
      </div>
    </div>
  );
}

function SkeletonLine({ width }: { width: string }) {
  return (
    <span
      aria-hidden
      style={{
        display: "block",
        height: 10,
        width,
        borderRadius: 6,
        background:
          "linear-gradient(90deg, color-mix(in oklab, var(--ink) 8%, transparent), color-mix(in oklab, var(--ink) 16%, transparent), color-mix(in oklab, var(--ink) 8%, transparent))",
        backgroundSize: "200% 100%",
        animation: "skeletonShimmer 1.4s ease-in-out infinite",
      }}
    />
  );
}

function BotanistMessage({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <Avatar tone="ai">B</Avatar>
      <div style={{ flex: 1 }}>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: 17,
          }}
        >
          Botanist
        </p>
        <div
          style={{
            margin: "6px 0 0",
            color: "var(--ink-2)",
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function UserMessage({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <Avatar tone="user">MF</Avatar>
      <div style={{ flex: 1 }}>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: 17,
          }}
        >
          Muhammad Fahim
        </p>
        <p
          style={{
            margin: "6px 0 0",
            color: "var(--ink-2)",
            fontSize: 13,
            lineHeight: 1.6,
            whiteSpace: "pre-wrap",
          }}
        >
          {children}
        </p>
      </div>
    </div>
  );
}

function Avatar({
  tone,
  children,
}: {
  tone: "ai" | "user";
  children: React.ReactNode;
}) {
  const base = {
    width: 36,
    height: 36,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontFamily: "var(--font-display)",
    fontStyle: "italic",
    fontSize: 14,
  } as const;
  if (tone === "ai") {
    return (
      <div
        style={{
          ...base,
          background:
            "linear-gradient(140deg, var(--moss-deep), var(--moss))",
          color: "var(--paper)",
        }}
      >
        {children}
      </div>
    );
  }
  return (
    <div
      style={{
        ...base,
        border: "1px solid var(--rule-strong)",
        color: "var(--ink-2)",
      }}
    >
      {children}
    </div>
  );
}

function AnalysisBlock({ analysis }: { analysis: PlantAnalysis }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ margin: 0 }}>{analysis.advice}</p>
      <div
        style={{
          display: "flex",
          gap: 16,
          flexWrap: "wrap",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "var(--ink-3)",
        }}
      >
        <span>Vigour · {analysis.healthScore}/100</span>
        <span>Next water · {analysis.nextWateringDays}d</span>
      </div>
    </div>
  );
}
