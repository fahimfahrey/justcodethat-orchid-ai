"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  {
    href: "/dashboard",
    label: "Dashboard",
    sub: "Today's care log",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c-3 4-6 6-6 10a6 6 0 0 0 12 0c0-4-3-6-6-10Z" />
        <path d="M12 13v8" />
      </svg>
    ),
  },
  {
    href: "/ai-botanist",
    label: "AI Botanist",
    sub: "Diagnose & advise",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v2" />
        <path d="M6 7c0 4 2 6 6 6s6-2 6-6" />
        <path d="M9 13c0 4-2 6-5 6" />
        <path d="M15 13c0 4 2 6 5 6" />
        <circle cx="12" cy="13" r="1.2" />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    sub: "Preferences & data",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.4 16.9l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7.1 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
      </svg>
    ),
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__mark" aria-hidden>
          <svg viewBox="0 0 32 32" fill="none">
            <path
              d="M16 4c-3 4-7 7-7 12a7 7 0 0 0 14 0c0-5-4-8-7-12Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path d="M16 16v12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="16" cy="13" r="1.6" fill="currentColor" />
          </svg>
        </div>
        <div className="sidebar__wordmark">
          <span className="sidebar__brandline">Epiphytica</span>
          <span className="sidebar__brandsub">Orchid Care · est. 2026</span>
        </div>
      </div>

      <div className="sidebar__section-label">
        <span>Cultivation</span>
        <span className="sidebar__rule" />
      </div>

      <nav className="sidebar__nav">
        {NAV.map((item, idx) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar__link${active ? " is-active" : ""}`}
              data-index={String(idx + 1).padStart(2, "0")}
            >
              <span className="sidebar__index">{String(idx + 1).padStart(2, "0")}</span>
              <span className="sidebar__icon">{item.icon}</span>
              <span className="sidebar__copy">
                <span className="sidebar__label">{item.label}</span>
                <span className="sidebar__sub">{item.sub}</span>
              </span>
              {active && <span className="sidebar__active-dot" aria-hidden />}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__weather">
          <div className="sidebar__weather-row">
            <span className="sidebar__weather-label">Humidity</span>
            <span className="sidebar__weather-val">68<small>%</small></span>
          </div>
          <div className="sidebar__weather-row">
            <span className="sidebar__weather-label">Temp</span>
            <span className="sidebar__weather-val">22<small>°C</small></span>
          </div>
          <div className="sidebar__weather-row">
            <span className="sidebar__weather-label">Light</span>
            <span className="sidebar__weather-val">filtered</span>
          </div>
        </div>
        <p className="sidebar__quote">
          <em>“Slow water, bright shade.”</em>
        </p>
      </div>
    </aside>
  );
}
