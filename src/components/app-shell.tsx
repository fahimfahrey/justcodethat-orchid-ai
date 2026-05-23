"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "./theme-provider";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <div className="shell">
        <div className="shell__grain" aria-hidden />
        <Sidebar />
        <div className="shell__main">
          <TopBar />
          <main className="shell__canvas">{children}</main>
        </div>
      </div>
    </ThemeProvider>
  );
}
