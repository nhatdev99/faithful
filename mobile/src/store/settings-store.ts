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
  autoHideReaderChrome: boolean;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  eveningReminderEnabled: boolean;
  eveningReminderHour: number;
  eveningReminderMinute: number;
  streakWarningEnabled: boolean;
  graceShieldEnabled: boolean;
  hasCompletedOnboarding: boolean;
  hasHydrated: boolean;

  setThemeMode: (mode: ThemeMode) => void;
  setSeasonThemeMode: (mode: SeasonalThemePreference) => void;
  setSeasonEffectsEnabled: (enabled: boolean) => void;
  setSeasonEffectIntensity: (intensity: SeasonEffectIntensity) => void;
  setFontSize: (size: number) => void;
  setLineHeightMultiplier: (multiplier: number) => void;
  setReadingLayout: (layout: ReadingLayoutMode) => void;
  setAutoHideReaderChrome: (enabled: boolean) => void;
  setReminder: (enabled: boolean, hour?: number, minute?: number) => void;
  setEveningReminder: (enabled: boolean, hour?: number, minute?: number) => void;
  setStreakWarningEnabled: (enabled: boolean) => void;
  setGraceShieldEnabled: (enabled: boolean) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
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
      autoHideReaderChrome: true,
      reminderEnabled: false,
      reminderHour: 7,
      reminderMinute: 0,
      eveningReminderEnabled: false,
      eveningReminderHour: 21,
      eveningReminderMinute: 0,
      streakWarningEnabled: true,
      graceShieldEnabled: true,
      hasCompletedOnboarding: false,
      hasHydrated: false,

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
      setAutoHideReaderChrome: (autoHideReaderChrome) =>
        set({ autoHideReaderChrome }),
      setReminder: (enabled, hour, minute) =>
        set((state) => ({
          reminderEnabled: enabled,
          reminderHour: hour ?? state.reminderHour,
          reminderMinute: minute ?? state.reminderMinute,
        })),
      setEveningReminder: (enabled, hour, minute) =>
        set((state) => ({
          eveningReminderEnabled: enabled,
          eveningReminderHour: hour ?? state.eveningReminderHour,
          eveningReminderMinute: minute ?? state.eveningReminderMinute,
        })),
      setStreakWarningEnabled: (streakWarningEnabled) =>
        set({ streakWarningEnabled }),
      setGraceShieldEnabled: (graceShieldEnabled) =>
        set({ graceShieldEnabled }),
      setHasCompletedOnboarding: (hasCompletedOnboarding) =>
        set({ hasCompletedOnboarding }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "trung-tin-settings-v1",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        themeMode: state.themeMode,
        seasonThemeMode: state.seasonThemeMode,
        seasonEffectsEnabled: state.seasonEffectsEnabled,
        seasonEffectIntensity: state.seasonEffectIntensity,
        fontSize: state.fontSize,
        lineHeightMultiplier: state.lineHeightMultiplier,
        readingLayout: state.readingLayout,
        autoHideReaderChrome: state.autoHideReaderChrome,
        reminderEnabled: state.reminderEnabled,
        reminderHour: state.reminderHour,
        reminderMinute: state.reminderMinute,
        eveningReminderEnabled: state.eveningReminderEnabled,
        eveningReminderHour: state.eveningReminderHour,
        eveningReminderMinute: state.eveningReminderMinute,
        streakWarningEnabled: state.streakWarningEnabled,
        graceShieldEnabled: state.graceShieldEnabled,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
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
        if (persisted.autoHideReaderChrome === undefined) {
          merged.autoHideReaderChrome = true;
        }
        return merged;
      },
    }
  )
);
