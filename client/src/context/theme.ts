import { createContext, useContext } from "react";
import {
  DEFAULT_THEME_PRESET_ID,
  HERO_UI_THEME_PRESETS,
} from "../data/herouiThemaPresets";
import type { ThemeMode, ThemePresetId } from "../types/chat";

export interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  themePreset: ThemePresetId;
  setThemePreset: (
    next: ThemePresetId | ((prev: ThemePresetId) => ThemePresetId),
  ) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

const PRESET_IDS = new Set<string>(HERO_UI_THEME_PRESETS.map((p) => p.id));

export function isValidThemePreset(presetId: string): presetId is ThemePresetId {
  return PRESET_IDS.has(presetId);
}

/** Apply preset to `<html>` immediately so `--accent` updates before paint. */
export function applyThemePresetToDocument(presetId: string): void {
  const id = isValidThemePreset(presetId) ? presetId : DEFAULT_THEME_PRESET_ID;
  document.documentElement.setAttribute("data-theme-preset", id);
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
