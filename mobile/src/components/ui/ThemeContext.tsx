import React, { createContext, useContext, useMemo } from "react";
import { THEME_PALETTES, ThemePalette } from "../../constants/theme";
import { useSettingsStore } from "../../store/settings-store";
import { ThemeMode } from "../../types";

interface ThemeContextValue {
  theme: ThemePalette;
  mode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: THEME_PALETTES.light,
  mode: "light",
  setThemeMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);

  const value = useMemo(
    () => ({
      theme: THEME_PALETTES[mode] ?? THEME_PALETTES.light,
      mode,
      setThemeMode,
    }),
    [mode, setThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
