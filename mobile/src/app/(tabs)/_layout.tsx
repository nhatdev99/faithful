import * as Haptics from "expo-haptics";
import { Tabs } from "expo-router";
import { Bookmark, BookOpen, Home, User } from "lucide-react-native";
import React, { useEffect } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ReaderChromeProvider,
  useReaderChrome,
} from "../../components/ui/ReaderChromeContext";
import { useTheme } from "../../components/ui/ThemeContext";
import { FONT_FAMILY } from "../../constants/theme";

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];

function AutoHideTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: TabBarProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { tabBarProgress, tabBarHidden, tabBarHeight, resetChrome } =
    useReaderChrome();

  const currentRouteName = state.routes[state.index]?.name ?? "";
  const isBibleTab = currentRouteName === "bible";
  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === "ios" ? 16 : 8
  );

  // Tự hiện lại thanh điều hướng ngay khi chuyển sang các tab cố định (Trang chủ, Học Lời Chúa, Cá nhân)
  useEffect(() => {
    if (!isBibleTab) {
      resetChrome();
    }
  }, [isBibleTab, resetChrome]);

  const animatedStyle = useAnimatedStyle(() => {
    if (!isBibleTab) {
      return {
        transform: [{ translateY: 0 }],
        opacity: 1,
      };
    }
    const p = tabBarProgress.value;
    return {
      transform: [{ translateY: p * (tabBarHeight + 10) }],
      opacity: 1 - p * 0.15,
    };
  }, [isBibleTab, tabBarHeight]);

  return (
    <Animated.View
      testID="bottom-tab-bar"
      pointerEvents={isBibleTab && tabBarHidden ? "none" : "auto"}
      style={[
        styles.tabBarBase,
        isBibleTab ? styles.tabBarFloating : undefined,
        {
          height: tabBarHeight,
          paddingBottom: Math.max(bottomPadding, 10),
          backgroundColor: theme.card,
          borderTopColor: theme.borderSubtle,
        },
        animatedStyle,
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const label =
          typeof options.title === "string" ? options.title : route.name;
        const color = isFocused ? theme.secondary : theme.textSubtle;

        const onPress = () => {
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            if (Platform.OS !== "web") {
              void Haptics.selectionAsync();
            }
            navigateToTab(route.key);
          }
        };

        const onLongPress = () => {
          emitter.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabItem}
          >
            <View style={styles.tabIconWrap}>
              {options.tabBarIcon?.({ focused: isFocused, color, size: 22 })}
            </View>
            <Text
              numberOfLines={1}
              style={[styles.tabLabel, { color }]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

export default function TabsLayout() {
  return (
    <ReaderChromeProvider>
      <Tabs
        tabBar={(props) => <AutoHideTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Trang chủ",
            tabBarIcon: ({ color, focused }) => (
              <Home size={22} color={color} strokeWidth={focused ? 2.4 : 1.9} />
            ),
          }}
        />
        <Tabs.Screen
          name="bible"
          options={{
            title: "Kinh Thánh",
            tabBarIcon: ({ color, focused }) => (
              <BookOpen
                size={22}
                color={color}
                strokeWidth={focused ? 2.4 : 1.9}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="study"
          options={{
            title: "Học Lời Chúa",
            tabBarIcon: ({ color, focused }) => (
              <Bookmark
                size={22}
                color={color}
                strokeWidth={focused ? 2.4 : 1.9}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Cá nhân",
            tabBarIcon: ({ color, focused }) => (
              <User size={22} color={color} strokeWidth={focused ? 2.4 : 1.9} />
            ),
          }}
        />
      </Tabs>
    </ReaderChromeProvider>
  );
}

const styles = StyleSheet.create({
  tabBarBase: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 6,
    elevation: 8,
    shadowColor: "#1b1d0e",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
  },
  tabBarFloating: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  tabIconWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  tabLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11,
    marginTop: 2,
    marginBottom: 2,
  },
});
