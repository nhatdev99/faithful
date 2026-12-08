import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import {
  Easing,
  SharedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HIDE_DURATION_MS = 220;
const SHOW_DURATION_MS = 200;
const CHROME_EASING = Easing.out(Easing.cubic);

interface ReaderChromeContextValue {
  /** 0 = Header hiện đầy đủ, 1 = Header ẩn gọn trên mép màn hình */
  headerProgress: SharedValue<number>;
  /** 0 = Bottom Tabs hiện đầy đủ, 1 = Bottom Tabs ẩn gọn dưới mép màn hình */
  tabBarProgress: SharedValue<number>;
  headerHidden: boolean;
  tabBarHidden: boolean;
  tabBarHeight: number;
  setScrollHidden: (hidden: boolean) => void;
  setSelectionBarActive: (active: boolean) => void;
  resetChrome: () => void;
}

const ReaderChromeContext = createContext<ReaderChromeContextValue | null>(
  null
);

export function ReaderChromeProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === "ios" ? 16 : 8
  );
  const tabBarHeight = 66 + bottomPadding;

  const headerProgress = useSharedValue(0);
  const tabBarProgress = useSharedValue(0);

  const scrollHiddenRef = useRef(false);
  const selectionActiveRef = useRef(false);

  const [headerHidden, setHeaderHidden] = useState(false);
  const [tabBarHidden, setTabBarHidden] = useState(false);

  const syncAnimations = useCallback(() => {
    const nextHeaderHidden = scrollHiddenRef.current;
    const nextTabBarHidden =
      scrollHiddenRef.current || selectionActiveRef.current;

    headerProgress.set(
      withTiming(nextHeaderHidden ? 1 : 0, {
        duration: nextHeaderHidden ? HIDE_DURATION_MS : SHOW_DURATION_MS,
        easing: CHROME_EASING,
      })
    );
    tabBarProgress.set(
      withTiming(nextTabBarHidden ? 1 : 0, {
        duration: nextTabBarHidden ? HIDE_DURATION_MS : SHOW_DURATION_MS,
        easing: CHROME_EASING,
      })
    );

    setHeaderHidden(nextHeaderHidden);
    setTabBarHidden(nextTabBarHidden);
  }, [headerProgress, tabBarProgress]);

  const setScrollHidden = useCallback(
    (hidden: boolean) => {
      if (scrollHiddenRef.current === hidden) return;
      scrollHiddenRef.current = hidden;
      syncAnimations();
    },
    [syncAnimations]
  );

  const setSelectionBarActive = useCallback(
    (active: boolean) => {
      if (selectionActiveRef.current === active) return;
      selectionActiveRef.current = active;
      syncAnimations();
    },
    [syncAnimations]
  );

  const resetChrome = useCallback(() => {
    scrollHiddenRef.current = false;
    selectionActiveRef.current = false;
    headerProgress.set(
      withTiming(0, {
        duration: SHOW_DURATION_MS,
        easing: CHROME_EASING,
      })
    );
    tabBarProgress.set(
      withTiming(0, {
        duration: SHOW_DURATION_MS,
        easing: CHROME_EASING,
      })
    );
    setHeaderHidden(false);
    setTabBarHidden(false);
  }, [headerProgress, tabBarProgress]);

  const value = useMemo<ReaderChromeContextValue>(
    () => ({
      headerProgress,
      tabBarProgress,
      headerHidden,
      tabBarHidden,
      tabBarHeight,
      setScrollHidden,
      setSelectionBarActive,
      resetChrome,
    }),
    [
      headerProgress,
      tabBarProgress,
      headerHidden,
      tabBarHidden,
      tabBarHeight,
      setScrollHidden,
      setSelectionBarActive,
      resetChrome,
    ]
  );

  return (
    <ReaderChromeContext.Provider value={value}>
      {children}
    </ReaderChromeContext.Provider>
  );
}

export function useReaderChrome(): ReaderChromeContextValue {
  const ctx = useContext(ReaderChromeContext);
  if (!ctx) {
    throw new Error("useReaderChrome must be used within ReaderChromeProvider");
  }
  return ctx;
}
