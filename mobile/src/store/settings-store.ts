import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  ReadingLayoutMode,
  SeasonalThemePreference,
  SeasonEffectIntensity,
  ThemeMode,
} from "../types";

export interface SettingsState {
  themeMode: ThemeMode;
  seasonThemeMode: SeasonalThemePreference;
  seasonEffectsEnabled: boolean;
  seasonEffectIntensity: SeasonEffectIntensity;
  fontSize: number;
  lineHeightMultiplier: number;
  readingLayout: ReadingLayoutMode;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;

  setThemeMode: (mode: ThemeMode) => void;
  setSeasonThemeMode: (mode: SeasonalThemePreference) => void;
  setSeasonEffectsEnabled: (enabled: boolean) => void;
  setSeasonEffectIntensity: (intensity: SeasonEffectIntensity) => void;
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
      seasonEffectIntensity: "festive",
      fontSize: 19,
      lineHeightMultiplier: 1.7,
      readingLayout: "continuous",
      reminderEnabled: false,
      reminderHour: 7,
      reminderMinute: 0,

      setThemeMode: (themeMode) => set({ themeMode }),
      setSeasonThemeMode: (seasonThemeMode) => set({ seasonThemeMode }),
      setSeasonEffectsEnabled: (seasonEffectsEnabled) =>
        set({
          seasonEffectsEnabled,
          seasonEffectIntensity: seasonEffectsEnabled ? "festive" : "off",
        }),
      setSeasonEffectIntensity: (seasonEffectIntensity) =>
        set({
          seasonEffectIntensity,
          seasonEffectsEnabled: seasonEffectIntensity !== "off",
        }),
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
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<SettingsState>;
        const merged: SettingsState = {
          ...currentState,
          ...persisted,
        };
        // Giữ tương thích ngược nếu người dùng từng tắt seasonEffectsEnabled ở bản trước
        if (
          persisted.seasonEffectIntensity === undefined &&
          persisted.seasonEffectsEnabled === false
        ) {
          merged.seasonEffectIntensity = "off";
        }
        return merged;
      },
    }
  )
);
