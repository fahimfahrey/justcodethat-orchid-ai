"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ThemeId = "moss-light" | "moss-dark" | "sepia";

export const THEMES: { id: ThemeId; label: string; tagline: string; swatch: string[] }[] = [
  {
    id: "moss-light",
    label: "Bone & Moss",
    tagline: "Conservatory daylight. High contrast.",
    swatch: ["#f5efe6", "#3b5d44", "#d99ec8"],
  },
  {
    id: "moss-dark",
    label: "Midnight Greenhouse",
    tagline: "Petrichor dark. Phalaenopsis under moonlight.",
    swatch: ["#0f1a14", "#7fb88a", "#d99ec8"],
  },
  {
    id: "sepia",
    label: "Pressed Herbarium",
    tagline: "Aged paper. Iron gall ink. 1903.",
    swatch: ["#ece1c8", "#5b4a2a", "#a13a3a"],
  },
];

const STORAGE_KEY = "orchid-theme";
const DEFAULT_THEME: ThemeId = "moss-dark";

function isThemeId(value: string | undefined | null): value is ThemeId {
  return !!value && THEMES.some((t) => t.id === value);
}

function readInitialTheme(): ThemeId {
  if (typeof document === "undefined") return DEFAULT_THEME;
  const fromDom = document.documentElement.dataset.theme;
  if (isThemeId(fromDom)) return fromDom;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isThemeId(stored)) return stored;
  } catch {}
  return DEFAULT_THEME;
}

type ThemeContextValue = {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((id: ThemeId) => {
    setThemeState(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {}
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be inside ThemeProvider");
  return ctx;
}

export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('${STORAGE_KEY}');if(s&&['moss-light','moss-dark','sepia'].indexOf(s)>-1){document.documentElement.dataset.theme=s;}}catch(e){}})();`;
