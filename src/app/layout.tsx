import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const BRAND = "JustCodeThat";

export const metadata: Metadata = {
  title: {
    default: BRAND,
    template: `%s · ${BRAND}`,
  },
  description: `${BRAND} — ship it.`,
  applicationName: BRAND,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="font-mono text-lg font-semibold tracking-tight"
            >
              <span className="text-neutral-400">{"{"}</span>
              {BRAND}
              <span className="text-neutral-400">{"}"}</span>
            </Link>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-neutral-200 px-6 py-4 text-sm text-neutral-500 dark:border-neutral-800">
          <div className="mx-auto max-w-6xl">© {new Date().getFullYear()} {BRAND}</div>
        </footer>
      </body>
    </html>
  );
}
