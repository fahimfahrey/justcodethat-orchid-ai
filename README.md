# Epiphytica — AI-Powered Orchid Care Tracker

A quiet, opinionated journal for the people who keep epiphytic orchids alive. Built on Next.js 16 with React 19, AI-powered care analysis via Server Actions, and offline-first storage in IndexedDB.

> **Branding note:** The user-facing product name is **Epiphytica**. The repository, IndexedDB namespace, and internal tooling are branded **JustCodeThat**. See [JustCodeThat Branding](#justcodethat-branding) below.

---

## Table of Contents

- [Stack](#stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Server Actions](#server-actions)
- [IndexedDB Usage](#indexeddb-usage)
- [JustCodeThat Branding](#justcodethat-branding)
- [Scripts](#scripts)
- [Notes on Next.js 16](#notes-on-nextjs-16)

---

## Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js `16.2.6` (App Router) |
| Runtime | React `19.2.4` |
| Styling | Tailwind CSS `v4` (via `@tailwindcss/postcss`) |
| Local storage | IndexedDB through [`idb`](https://www.npmjs.com/package/idb) `^8.0.3` |
| Language | TypeScript `^5` |
| Lint | ESLint `^9` + `eslint-config-next` |

---

## Prerequisites

- Node.js `>=20`
- npm (project ships with `package-lock.json`)
- An OpenAI-compatible chat-completions endpoint for AI analysis (see [Environment Variables](#environment-variables))

---

## Getting Started

```bash
npm install
cp .env.local.example .env.local   # then fill in AI_* values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`.

---

## Environment Variables

The AI Botanist server action calls an OpenAI-compatible `chat/completions` endpoint. All three variables are required — the action returns `"AI-Powered analysis is not configured."` if any are missing.

| Variable | Example | Purpose |
|----------|---------|---------|
| `AI_API_URL` | `https://api.openai.com/v1/chat/completions` | Endpoint URL (POST, JSON) |
| `AI_API_KEY` | `sk-...` | Sent as `Authorization: Bearer <key>` |
| `AI_MODEL`   | `gpt-4o-mini` | Model identifier passed in the request body |

These are read **server-side only** in `src/app/actions/ai-botanist.ts`. Never prefix with `NEXT_PUBLIC_`.

---

## Project Structure

```
src/
├── app/
│   ├── actions/
│   │   └── ai-botanist.ts        # 'use server' — AI analysis Server Action
│   ├── ai-botanist/page.tsx      # AI analysis route
│   ├── dashboard/page.tsx        # Plant log + analyses dashboard
│   ├── settings/page.tsx
│   ├── layout.tsx                # Root layout, fonts, AppShell, theme init
│   ├── page.tsx                  # Redirects to /dashboard
│   └── globals.css
├── components/
│   ├── ai-botanist-form.tsx      # Client form, calls Server Action via useActionState
│   ├── app-shell.tsx             # Sidebar + top bar wrapper
│   ├── plant-log-list.tsx        # Reads/mutates IndexedDB
│   ├── sidebar.tsx
│   ├── theme-provider.tsx
│   └── top-bar.tsx
└── lib/
    └── db.ts                     # IndexedDB schema and CRUD helpers
```

---

## Server Actions

AI analysis runs as a Next.js [Server Action](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations). The file is marked with `'use server'` at the top, so every exported async function becomes a callable server action.

**Location:** `src/app/actions/ai-botanist.ts`

**Exports:**

- `analyzePlantLog(log: string): Promise<PlantAnalysis>` — direct call; throws on validation or upstream failure.
- `analyzePlantLogAction(prev, formData): Promise<AnalysisFormState>` — `useActionState`-compatible wrapper that returns `{ status, log?, analysis?, error?, submittedAt? }`.
- `initialAnalysisState` — the `{ status: 'idle' }` seed for `useActionState`.

**Validation guarantees (server-side):**

- Log length: `8 <= len <= 4000` characters.
- AI response is parsed as JSON (handles bare JSON, fenced ```json blocks, and embedded `{...}` substrings).
- `healthScore`: integer `0–100`.
- `nextWateringDays`: integer `0–21`.
- `advice`: non-empty trimmed string.

**Calling from a client component:**

```tsx
'use client';
import { useActionState } from 'react';
import {
  analyzePlantLogAction,
  initialAnalysisState,
} from '@/app/actions/ai-botanist';

export function Form() {
  const [state, formAction, pending] = useActionState(
    analyzePlantLogAction,
    initialAnalysisState,
  );
  return (
    <form action={formAction}>
      <textarea name="log" required />
      <button disabled={pending}>Analyze</button>
      {state.status === 'ok' && <pre>{JSON.stringify(state.analysis, null, 2)}</pre>}
      {state.status === 'error' && <p>{state.error}</p>}
    </form>
  );
}
```

The form component (`src/components/ai-botanist-form.tsx`) also persists successful analyses to IndexedDB on submit success — see below.

---

## IndexedDB Usage

All local persistence lives in **`src/lib/db.ts`**, wrapped around [`idb`](https://github.com/jakearchibald/idb). The database is browser-only; calling any helper from a Server Component or Server Action throws `"IndexedDB is only available in the browser"`.

### Schema

| Constant | Value |
|----------|-------|
| `DB_NAME` | `JustCodeThat_OrchidDB` |
| `DB_VERSION` | `2` |

**Object stores:**

| Store | Key | Indexes | Shape |
|-------|-----|---------|-------|
| `plantLogs` | autoincrement `id` | `by-date`, `by-plant` | `{ id?, plantName, date, type, notes? }` |
| `aiAnalyses` | autoincrement `id` | `by-created` | `{ id?, log, healthScore, nextWateringDays, advice, createdAt }` |

### Migration history

- **v1** — created `plantLogs` store + `by-date`, `by-plant` indexes.
- **v2** — added `aiAnalyses` store + `by-created` index.

When adding a new store or index, bump `DB_VERSION` and add a new `if (oldVersion < N)` branch inside `upgrade()` — do **not** mutate existing branches, since users already on v2 must still upgrade cleanly through every later branch.

### Public API

```ts
import {
  savePlantLog, getAllPlantLogs, deletePlantLog,
  saveAiAnalysis, getAllAiAnalyses, deleteAiAnalysis,
  type PlantLog, type AiAnalysisRecord,
} from '@/lib/db';
```

All helpers `await openDB(...)` lazily on first call and reuse a singleton `dbPromise` thereafter. Always call them from `'use client'` components (typically inside `useEffect` or event handlers).

```tsx
'use client';
import { useEffect, useState } from 'react';
import { getAllPlantLogs, type PlantLog } from '@/lib/db';

export function LogList() {
  const [logs, setLogs] = useState<PlantLog[]>([]);
  useEffect(() => {
    getAllPlantLogs().then(setLogs);
  }, []);
  return <ul>{logs.map(l => <li key={l.id}>{l.plantName}</li>)}</ul>;
}
```

---

## JustCodeThat Branding

This project ships under a split-brand convention:

| Surface | Brand | Where |
|---------|-------|-------|
| Product name (UI, metadata, copy) | **Epiphytica** | `src/app/layout.tsx` `BRAND` constant, page titles, marketing copy |
| Internal / infra (repo, DB, namespaces) | **JustCodeThat** | GitHub repo `justcodethat-orchid-ai`, IndexedDB `JustCodeThat_OrchidDB`, internal store prefixes |

**Rules:**

1. **Do not rename the IndexedDB.** `DB_NAME = 'JustCodeThat_OrchidDB'` is load-bearing — renaming it orphans every existing user's local data. If the brand really must change, write a migration that opens the old DB, copies stores, then deletes it.
2. **User-visible strings use `Epiphytica`.** Update the `BRAND` constant in `src/app/layout.tsx`; never hard-code the name elsewhere.
3. **GitHub remote and CI artifacts use `justcodethat-*`.** The canonical repo is `justcodethat-orchid-ai`. Workflow names, Docker images, and deploy targets follow the same prefix.
4. **Commit messages and PR titles** follow Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`...). Do not include AI co-author trailers.
5. **Favicon / og-image** live under `public/` and use the Epiphytica mark, not the JustCodeThat wordmark.

---

## Scripts

| Command | Action |
|---------|--------|
| `npm run dev` | Start Next.js dev server on `:3000` |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

---

## Notes on Next.js 16

This project tracks Next.js `16.2.6`. APIs, conventions, and file structure differ from earlier Next.js versions in non-trivial ways. Before adding routes, layouts, middleware, or caching behavior:

- Consult `node_modules/next/dist/docs/` for the canonical reference shipped with the installed version.
- Heed any deprecation warnings emitted at build time — they reflect the upgrade path for the next minor release.
- Do not assume training-data knowledge of Next.js 13/14/15 APIs still applies. Verify against the installed docs first.
