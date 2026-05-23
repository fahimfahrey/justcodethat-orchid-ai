import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { THEME_INIT_SCRIPT } from "@/components/theme-provider";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const BRAND = "Epiphytica";

export const metadata: Metadata = {
  title: {
    default: `${BRAND} · An orchid ledger`,
    template: `%s · ${BRAND}`,
  },
  description:
    "Epiphytica — a quiet, opinionated journal for the people who keep orchids alive.",
  applicationName: BRAND,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="moss-dark"
      className={`${fraunces.variable} ${mono.variable}`}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
