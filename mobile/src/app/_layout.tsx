import { Manrope_400Regular } from "@expo-google-fonts/manrope/400Regular";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { NotoSerif_400Regular } from "@expo-google-fonts/noto-serif/400Regular";
import { NotoSerif_400Regular_Italic } from "@expo-google-fonts/noto-serif/400Regular_Italic";
import { NotoSerif_700Bold } from "@expo-google-fonts/noto-serif/700Bold";
import { NotoSerif_700Bold_Italic } from "@expo-google-fonts/noto-serif/700Bold_Italic";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { WelcomeSplashGuide } from "../components/onboarding/WelcomeSplashGuide";
import { StreakCelebrationModal } from "../components/streak/StreakCelebrationModal";
import { AppButton } from "../components/ui/AppButton";
import { BrandLogo } from "../components/ui/BrandLogo";
import { ThemeProvider, useTheme } from "../components/ui/ThemeContext";
import { ToastProvider } from "../components/ui/ToastContext";
import { FONT_FAMILY } from "../constants/theme";
import { getContentDb } from "../db/content-db";
import { getUserDb } from "../db/user-db";
import { configureNotificationsHandler } from "../services/notification-service";
import { useSettingsStore } from "../store/settings-store";

void SplashScreen.preventAutoHideAsync();

function AppNavigator() {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const hasHydrated = useSettingsStore((s) => s.hasHydrated);
  const hasCompletedOnboarding = useSettingsStore(
    (s) => s.hasCompletedOnboarding
  );
  const setHasCompletedOnboarding = useSettingsStore(
    (s) => s.setHasCompletedOnboarding
  );

  const isWideWeb = Platform.OS === "web" && width >= 640;

  return (
    <View
      style={[
        styles.shellOuter,
        isWideWeb
          ? { backgroundColor: theme.surfaceContainer }
          : { backgroundColor: theme.background },
      ]}
    >
      <View
        style={[
          styles.shellInner,
          { backgroundColor: theme.background },
          isWideWeb
            ? [
                styles.shellInnerDesktop,
                { borderColor: theme.borderSubtle },
              ]
            : undefined,
        ]}
      >
        <StatusBar style={theme.statusBarStyle} animated />
        <Stack
          screenOptions={{
            headerShown: false,
            statusBarStyle: theme.statusBarStyle,
            contentStyle: { backgroundColor: theme.background },
            animation: "slide_from_right",
          }}
        >
          <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
          <Stack.Screen
            name="share-verse"
            options={{ presentation: "modal", animation: "slide_from_bottom" }}
          />
          <Stack.Screen
            name="note-editor"
            options={{ presentation: "modal", animation: "slide_from_bottom" }}
          />
          <Stack.Screen
            name="sermon/[id]"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="sermon/edit"
            options={{
              presentation: "card",
              animation: "slide_from_right",
              gestureEnabled: false,
            }}
          />
          <Stack.Screen name="sermon-editor" options={{ animation: "none" }} />
          <Stack.Screen name="backup" />
          <Stack.Screen name="journey" />
          <Stack.Screen name="bible-progress" />
        </Stack>
        <StreakCelebrationModal />
        <WelcomeSplashGuide
          visible={hasHydrated && !hasCompletedOnboarding}
          onComplete={() => setHasCompletedOnboarding(true)}
        />
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NotoSerif_400Regular,
    NotoSerif_400Regular_Italic,
    NotoSerif_700Bold,
    NotoSerif_700Bold_Italic,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  const [dbReady, setDbReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    configureNotificationsHandler();
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([getContentDb(), getUserDb()])
      .then(() => {
        if (active) setDbReady(true);
      })
      .catch((error: unknown) => {
        console.error("DB init failed:", error);
        if (active) {
          setInitError("Không thể mở dữ liệu Kinh Thánh trên thiết bị.");
        }
      });

    return () => {
      active = false;
    };
  }, [retryTick]);

  const appReady = (fontsLoaded || Boolean(fontError)) && dbReady;

  useEffect(() => {
    if (appReady || initError) {
      void SplashScreen.hideAsync();
    }
  }, [appReady, initError]);

  if (initError) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <ThemeProvider>
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{initError}</Text>
              <AppButton
                label="Thử lại"
                onPress={() => {
                  setInitError(null);
                  setRetryTick((n) => n + 1);
                }}
              />
            </View>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  if (!appReady) {
    return (
      <View style={styles.splashContainer}>
        <BrandLogo size={108} variant="medallion" />
        <Text
          style={[
            styles.splashTitle,
            fontsLoaded ? { fontFamily: FONT_FAMILY.serifBold } : undefined,
          ]}
        >
          Trung Tín
        </Text>
        <Text style={styles.splashMotto}>
          Mỗi buổi sáng sự thành tín Ngài lại mới luôn
        </Text>
        <ActivityIndicator
          size="small"
          color="#a8812f"
          style={styles.splashSpinner}
        />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ToastProvider>
            <AppNavigator />
          </ToastProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  shellOuter: {
    flex: 1,
    alignItems: "center",
  },
  shellInner: {
    flex: 1,
    width: "100%",
  },
  shellInnerDesktop: {
    maxWidth: 520,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#f6f6ea",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 16,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#00003c",
    textAlign: "center",
  },
  splashContainer: {
    flex: 1,
    backgroundColor: "#f6f6ea",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 12,
  },
  splashTitle: {
    fontSize: 24,
    color: "#00003c",
    marginTop: 4,
  },
  splashMotto: {
    fontSize: 13.5,
    color: "#7d5912",
    textAlign: "center",
  },
  splashSpinner: {
    marginTop: 8,
  },
});
