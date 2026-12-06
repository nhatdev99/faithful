import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Appearance, AppState, Platform } from "react-native";
import {
  ActiveLiturgicalResolution,
  resolveActiveLiturgicalSeason,
} from "../../constants/liturgical-calendar";
import {
  SEASONAL_THEMES,
  SeasonalThemeDefinition,
} from "../../constants/seasonal-themes";
import {
  resolveThemePalette,
  THEME_PALETTES,
  ThemePalette,
} from "../../constants/theme";
import { useSettingsStore } from "../../store/settings-store";
import {
  SeasonalThemeId,
  SeasonalThemePreference,
  SeasonEffectIntensity,
  ThemeMode,
} from "../../types";

interface ThemeContextValue {
  theme: ThemePalette;
  mode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  seasonPreference: SeasonalThemePreference;
  activeSeason: SeasonalThemeId;
  liturgicalResolution: ActiveLiturgicalResolution;
  seasonMeta: SeasonalThemeDefinition;
  seasonEffectsEnabled: boolean;
  seasonEffectIntensity: SeasonEffectIntensity;
  setSeasonThemeMode: (mode: SeasonalThemePreference) => void;
  setSeasonEffectsEnabled: (enabled: boolean) => void;
  setSeasonEffectIntensity: (intensity: SeasonEffectIntensity) => void;
}

const DEFAULT_RESOLUTION = resolveActiveLiturgicalSeason(new Date());

const ThemeContext = createContext<ThemeContextValue>({
  theme: THEME_PALETTES.light,
  mode: "light",
  setThemeMode: () => {},
  seasonPreference: "auto",
  activeSeason: "default",
  liturgicalResolution: DEFAULT_RESOLUTION,
  seasonMeta: SEASONAL_THEMES.default,
  seasonEffectsEnabled: true,
  seasonEffectIntensity: "festive",
  setSeasonThemeMode: () => {},
  setSeasonEffectsEnabled: () => {},
  setSeasonEffectIntensity: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const seasonPreference = useSettingsStore((s) => s.seasonThemeMode);
  const setSeasonThemeMode = useSettingsStore((s) => s.setSeasonThemeMode);
  const seasonEffectsEnabled = useSettingsStore((s) => s.seasonEffectsEnabled);
  const setSeasonEffectsEnabled = useSettingsStore(
    (s) => s.setSeasonEffectsEnabled
  );
  const seasonEffectIntensity = useSettingsStore(
    (s) => s.seasonEffectIntensity
  );
  const setSeasonEffectIntensity = useSettingsStore(
    (s) => s.setSeasonEffectIntensity
  );

  // Tự tính lại ngày lễ khi ứng dụng quay lại foreground sang ngày mới
  const [dateTick, setDateTick] = useState(() => new Date().toDateString());

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        const todayStr = new Date().toDateString();
        setDateTick((prev) => (prev === todayStr ? prev : todayStr));
      }
    });
    return () => sub.remove();
  }, []);

  const liturgicalResolution = useMemo(() => {
    void dateTick;
    return resolveActiveLiturgicalSeason(new Date());
  }, [dateTick]);

  const activeSeason: SeasonalThemeId =
    seasonPreference === "auto"
      ? liturgicalResolution.seasonId
      : seasonPreference;

  const theme = useMemo(
    () => resolveThemePalette(mode, activeSeason),
    [mode, activeSeason]
  );

  const seasonMeta = SEASONAL_THEMES[activeSeason] ?? SEASONAL_THEMES.default;

  // Đồng bộ native UIWindow overrideUserInterfaceStyle để StatusBar, bàn phím, Alert luôn khớp nền app
  useEffect(() => {
    if (Platform.OS !== "web" && typeof Appearance.setColorScheme === "function") {
      try {
        Appearance.setColorScheme(theme.isDark ? "dark" : "light");
      } catch {
        // An toàn trên môi trường không hỗ trợ setColorScheme
      }
    }
  }, [theme.isDark]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,
      setThemeMode,
      seasonPreference,
      activeSeason,
      liturgicalResolution,
      seasonMeta,
      seasonEffectsEnabled,
      seasonEffectIntensity,
      setSeasonThemeMode,
      setSeasonEffectsEnabled,
      setSeasonEffectIntensity,
    }),
    [
      theme,
      mode,
      setThemeMode,
      seasonPreference,
      activeSeason,
      liturgicalResolution,
      seasonMeta,
      seasonEffectsEnabled,
      seasonEffectIntensity,
      setSeasonThemeMode,
      setSeasonEffectsEnabled,
      setSeasonEffectIntensity,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
