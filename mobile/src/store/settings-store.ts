import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  ReadingLayoutMode,
  SeasonalThemePreference,
  ThemeMode,
} from "../types";

export interface SettingsState {
  themeMode: ThemeMode;
  seasonThemeMode: SeasonalThemePreference;
  seasonEffectsEnabled: boolean;
  fontSize: number;
  lineHeightMultiplier: number;
  readingLayout: ReadingLayoutMode;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;

  setThemeMode: (mode: ThemeMode) => void;
  setSeasonThemeMode: (mode: SeasonalThemePreference) => void;
  setSeasonEffectsEnabled: (enabled: boolean) => void;
  setFontSize: (size: number) => void;
  setLineHeightMultiplier: (multiplier: number) => void;
  setReadingLayout: (layout: ReadingLayoutMode) => void;
  setReminder: (enabled: boolean, hour?: number, minute?: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: "light",
      seasonThemeMode: "auto",
      seasonEffectsEnabled: true,
      fontSize: 19,
      lineHeightMultiplier: 1.7,
      readingLayout: "continuous",
      reminderEnabled: false,
      reminderHour: 7,
      reminderMinute: 0,

      setThemeMode: (themeMode) => set({ themeMode }),
      setSeasonThemeMode: (seasonThemeMode) => set({ seasonThemeMode }),
      setSeasonEffectsEnabled: (seasonEffectsEnabled) =>
        set({ seasonEffectsEnabled }),
      setFontSize: (size) =>
        set({ fontSize: Math.max(14, Math.min(26, Math.round(size))) }),
      setLineHeightMultiplier: (multiplier) =>
        set({
          lineHeightMultiplier: Math.max(
            1.45,
            Math.min(2.0, Number(multiplier.toFixed(2)))
          ),
        }),
      setReadingLayout: (readingLayout) => set({ readingLayout }),
      setReminder: (enabled, hour, minute) =>
        set((state) => ({
          reminderEnabled: enabled,
          reminderHour: hour ?? state.reminderHour,
          reminderMinute: minute ?? state.reminderMinute,
        })),
    }),
    {
      name: "trung-tin-settings-v1",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
