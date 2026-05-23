"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { THEMES, useTheme } from "./theme-provider";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  time: string;
  tone: "water" | "bloom" | "warn" | "log";
  unread: boolean;
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "Phalaenopsis 'Aria' — water today",
    body: "Bark mix dried 2 days ago. Soak 15 min, drain fully.",
    time: "07:14",
    tone: "water",
    unread: true,
  },
  {
    id: "n2",
    title: "Cattleya 'Iolana' began spiking",
    body: "New inflorescence detected in last photo. Begin bloom feed schedule.",
    time: "Yesterday",
    tone: "bloom",
    unread: true,
  },
  {
    id: "n3",
    title: "Vanda 'Kobalt' — humidity low",
    body: "Sensor reading 41% over 6h. Suggest misting + tray.",
    time: "Yesterday",
    tone: "warn",
    unread: true,
  },
  {
    id: "n4",
    title: "Weekly log saved",
    body: "12 plants reviewed · 3 fertilized · 1 repotted.",
    time: "Mon",
    tone: "log",
    unread: false,
  },
];

const ROUTE_TITLES: Record<string, { eyebrow: string; title: string }> = {
  "/dashboard": { eyebrow: "Vol. 01", title: "The Greenhouse Ledger" },
  "/ai-botanist": { eyebrow: "Vol. 02", title: "Counsel of the Botanist" },
  "/settings": { eyebrow: "Vol. 03", title: "House Preferences" },
};

export function TopBar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const [openMenu, setOpenMenu] = useState<"profile" | "notifications" | null>(null);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const route =
    ROUTE_TITLES[pathname] ??
    Object.entries(ROUTE_TITLES).find(([k]) => pathname.startsWith(k + "/"))?.[1] ??
    { eyebrow: "Vol. 00", title: "Epiphytica" };

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Close dropdowns on outside click
  useEffect(() => {
    function onDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        openMenu === "profile" &&
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
      if (
        openMenu === "notifications" &&
        notifRef.current &&
        !notifRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openMenu]);

  // Esc closes modal + menus
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setThemeModalOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Inbound notifications from elsewhere in the app (e.g. AI Botanist results)
  useEffect(() => {
    function onNotif(e: Event) {
      const detail = (e as CustomEvent<NotificationItem>).detail;
      if (!detail || typeof detail.id !== "string") return;
      setNotifications((prev) => {
        if (prev.some((n) => n.id === detail.id)) return prev;
        return [detail, ...prev];
      });
    }
    window.addEventListener("orchid:notification", onNotif);
    return () => window.removeEventListener("orchid:notification", onNotif);
  }, []);

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));

  const dismiss = (id: string) =>
    setNotifications((prev) => prev.filter((n) => n.id !== id));

  return (
    <>
      <header className="topbar">
        <div className="topbar__left">
          <div className="topbar__eyebrow">
            <span>{route.eyebrow}</span>
            <span className="topbar__eyebrow-rule" />
            <span className="topbar__date">
              {new Date().toLocaleDateString("en-GB", {
                weekday: "long",
                day: "2-digit",
                month: "long",
              })}
            </span>
          </div>
          <h1 className="topbar__title">{route.title}</h1>
        </div>

        <div className="topbar__right">
          {/* Search */}
          <div className="topbar__search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <circle cx="11" cy="11" r="6" />
              <path d="m20 20-4-4" />
            </svg>
            <input placeholder="Search collection · genus · note" />
            <kbd>⌘K</kbd>
          </div>

          {/* Notifications */}
          <div className="topbar__menu" ref={notifRef}>
            <button
              className="topbar__icon-btn"
              aria-label="Notifications"
              aria-expanded={openMenu === "notifications"}
              onClick={() =>
                setOpenMenu((m) => (m === "notifications" ? null : "notifications"))
              }
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
                <path d="M10 19a2 2 0 0 0 4 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="topbar__badge">{unreadCount}</span>
              )}
            </button>

            {openMenu === "notifications" && (
              <div className="dropdown dropdown--wide" role="menu">
                <header className="dropdown__head">
                  <div>
                    <p className="dropdown__eyebrow">Field notes</p>
                    <p className="dropdown__title">Notifications</p>
                  </div>
                  <button className="dropdown__link" onClick={markAllRead}>
                    Mark all read
                  </button>
                </header>
                <ul className="dropdown__list">
                  {notifications.length === 0 && (
                    <li className="dropdown__empty">
                      <em>Calm in the greenhouse. No notes.</em>
                    </li>
                  )}
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={`notif notif--${n.tone}${n.unread ? " is-unread" : ""}`}
                    >
                      <span className="notif__dot" aria-hidden />
                      <div className="notif__body">
                        <div className="notif__row">
                          <span className="notif__title">{n.title}</span>
                          <span className="notif__time">{n.time}</span>
                        </div>
                        <p className="notif__text">{n.body}</p>
                      </div>
                      <button
                        className="notif__dismiss"
                        aria-label="Dismiss"
                        onClick={() => dismiss(n.id)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
                <footer className="dropdown__foot">
                  <Link href="/dashboard" onClick={() => setOpenMenu(null)}>
                    Open all activity →
                  </Link>
                </footer>
              </div>
            )}
          </div>

          {/* Settings — opens theme modal */}
          <button
            className="topbar__icon-btn"
            aria-label="Open theme settings"
            onClick={() => {
              setOpenMenu(null);
              setThemeModalOpen(true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.4 16.9l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7.1 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
            </svg>
          </button>

          {/* Profile */}
          <div className="topbar__menu" ref={profileRef}>
            <button
              className="topbar__profile"
              aria-expanded={openMenu === "profile"}
              onClick={() =>
                setOpenMenu((m) => (m === "profile" ? null : "profile"))
              }
            >
              <span className="topbar__avatar" aria-hidden>
                <span>MF</span>
              </span>
              <span className="topbar__profile-copy">
                <span className="topbar__profile-name">Muhammad Fahim</span>
                <span className="topbar__profile-role">Head Cultivator</span>
              </span>
              <svg className="topbar__chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <path d="m3 5 3 3 3-3" />
              </svg>
            </button>

            {openMenu === "profile" && (
              <div className="dropdown" role="menu">
                <header className="dropdown__head dropdown__head--profile">
                  <span className="topbar__avatar topbar__avatar--lg" aria-hidden>
                    <span>MF</span>
                  </span>
                  <div>
                    <p className="dropdown__title">Muhammad Fahim</p>
                    <p className="dropdown__eyebrow">
                      muhammad.fahim@epiphytica.house
                    </p>
                  </div>
                </header>
                <ul className="dropdown__list dropdown__list--menu">
                  <li>
                    <button>
                      <span>My collection</span>
                      <small>12 species · 27 plants</small>
                    </button>
                  </li>
                  <li>
                    <button>
                      <span>Care journal</span>
                      <small>184 entries</small>
                    </button>
                  </li>
                  <li>
                    <button>
                      <span>Achievements</span>
                      <small>Greenfinger · Lvl 4</small>
                    </button>
                  </li>
                  <li className="dropdown__divider" />
                  <li>
                    <Link href="/settings" onClick={() => setOpenMenu(null)}>
                      <span>Account & settings</span>
                      <small>Personalize</small>
                    </Link>
                  </li>
                  <li>
                    <button className="dropdown__danger">
                      <span>Sign out</span>
                      <small>End session</small>
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Theme modal */}
      {themeModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="theme-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setThemeModalOpen(false);
          }}
        >
          <div className="modal">
            <button
              className="modal__close"
              aria-label="Close"
              onClick={() => setThemeModalOpen(false)}
            >
              ×
            </button>
            <p className="modal__eyebrow">Settings · Appearance</p>
            <h2 id="theme-modal-title" className="modal__title">
              Choose the light of the room
            </h2>
            <p className="modal__lede">
              Each theme retunes contrast, paper, and ink. Pick what suits the
              hour you tend your orchids.
            </p>
            <div className="theme-grid">
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    className={`theme-card${active ? " is-active" : ""}`}
                    data-theme-preview={t.id}
                    onClick={() => setTheme(t.id)}
                  >
                    <div className="theme-card__preview">
                      <span style={{ background: t.swatch[0] }} />
                      <span style={{ background: t.swatch[1] }} />
                      <span style={{ background: t.swatch[2] }} />
                    </div>
                    <div className="theme-card__copy">
                      <p className="theme-card__name">{t.label}</p>
                      <p className="theme-card__tag">{t.tagline}</p>
                    </div>
                    {active && (
                      <span className="theme-card__active">In use</span>
                    )}
                  </button>
                );
              })}
            </div>
            <footer className="modal__foot">
              <span className="modal__hint">Press Esc to close.</span>
              <button
                className="modal__primary"
                onClick={() => setThemeModalOpen(false)}
              >
                Save & return
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}
