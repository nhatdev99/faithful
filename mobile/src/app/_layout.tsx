import "../../global.css";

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
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StreakCelebrationModal } from "../components/streak/StreakCelebrationModal";
import { ThemeProvider, useTheme } from "../components/ui/ThemeContext";
import { ToastProvider } from "../components/ui/ToastContext";
import { FONT_FAMILY } from "../constants/theme";
import { getContentDb } from "../db/content-db";
import { getUserDb } from "../db/user-db";
import { configureNotificationsHandler } from "../services/notification-service";

void SplashScreen.preventAutoHideAsync();

function AppNavigator() {
  const { theme } = useTheme();

  return (
    <>
      <StatusBar style={theme.statusBarStyle} />
      <Stack
        screenOptions={{
          headerShown: false,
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
          name="sermon-editor"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen name="backup" />
      </Stack>
      <StreakCelebrationModal />
    </>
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
      <View
        style={{
          flex: 1,
          backgroundColor: "#f6f6ea",
          alignItems: "center",
          justifyContent: "center",
          padding: 28,
          gap: 16,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: "#00003c",
            textAlign: "center",
          }}
        >
          {initError}
        </Text>
        <Pressable
          onPress={() => {
            setInitError(null);
            setRetryTick((n) => n + 1);
          }}
          style={{
            backgroundColor: "#00003c",
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: "#ffffff", fontWeight: "600" }}>Thử lại</Text>
        </Pressable>
      </View>
    );
  }

  if (!appReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#f6f6ea",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <ActivityIndicator size="large" color="#00003c" />
        <Text
          style={{
            fontFamily: fontsLoaded ? FONT_FAMILY.serifBold : undefined,
            fontSize: 18,
            color: "#00003c",
          }}
        >
          Trung Tín
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
