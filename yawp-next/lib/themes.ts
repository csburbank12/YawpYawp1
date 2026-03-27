// ============================================
// YAWP — Theme System
// ============================================

export type ThemeKey = "terminal" | "ocean" | "sunset" | "vapor" | "forest" | "myspace";

export interface Theme {
  bg: string;
  card: string;
  border: string;
  accent: string;
  text: string;
  muted: string;
  name: string;
}

export const THEMES: Record<ThemeKey, Theme> = {
  terminal: {
    bg: "#0d0d0d",
    card: "#111111",
    border: "#2a2a2a",
    accent: "#a3e635",
    text: "#e8e6e1",
    muted: "#555555",
    name: "Terminal",
  },
  ocean: {
    bg: "#0a1628",
    card: "#0f1f3a",
    border: "#1a3355",
    accent: "#38bdf8",
    text: "#e0f2fe",
    muted: "#4a7a9b",
    name: "Ocean",
  },
  sunset: {
    bg: "#1a0a0a",
    card: "#241010",
    border: "#3a1a1a",
    accent: "#fb923c",
    text: "#fef3e2",
    muted: "#8a5a3a",
    name: "Sunset",
  },
  vapor: {
    bg: "#0f0a1a",
    card: "#1a1028",
    border: "#2a1a3a",
    accent: "#e879f9",
    text: "#f5e6ff",
    muted: "#7a4a8a",
    name: "Vaporwave",
  },
  forest: {
    bg: "#0a120a",
    card: "#101a10",
    border: "#1a2a1a",
    accent: "#4ade80",
    text: "#e6f5e6",
    muted: "#3a6a3a",
    name: "Forest",
  },
  myspace: {
    bg: "#000033",
    card: "#000055",
    border: "#0000aa",
    accent: "#ff00ff",
    text: "#ffffff",
    muted: "#8888ff",
    name: "MySpace OG",
  },
};

export function getThemeCSSVars(theme: Theme): Record<string, string> {
  return {
    "--yawp-bg": theme.bg,
    "--yawp-card": theme.card,
    "--yawp-border": theme.border,
    "--yawp-accent": theme.accent,
    "--yawp-text": theme.text,
    "--yawp-muted": theme.muted,
  };
}
