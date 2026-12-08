import * as Haptics from "expo-haptics";
import { Tabs } from "expo-router";
import { Bookmark, BookOpen, Home, User } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ReaderChromeProvider,
  useReaderChrome,
} from "../../components/ui/ReaderChromeContext";
import { useTheme } from "../../components/ui/ThemeContext";
import { FONT_FAMILY } from "../../constants/theme";
import {
  computeTabHairlineBounds,
  SANCTUARY_SPRING,
} from "../../utils/sanctuary-motion";

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];

interface AnimatedTabBarItemProps {
  label: string;
  accessibilityLabel: string;
  isFocused: boolean;
  color: string;
  icon: React.ReactNode;
  onPress: () => void;
  onLongPress: () => void;
}

function AnimatedTabBarItem({
  label,
  accessibilityLabel,
  isFocused,
  color,
  icon,
  onPress,
  onLongPress,
}: AnimatedTabBarItemProps) {
  const reducedMotion = useReducedMotion();
  const iconScale = useSharedValue(1);
  const wasFocusedRef = useRef(isFocused);

  useEffect(() => {
    const justFocused = isFocused && !wasFocusedRef.current;
    wasFocusedRef.current = isFocused;
    if (!justFocused || reducedMotion) return;

    iconScale.set(
      withSequence(
        withTiming(1.11, {
          duration: 110,
          easing: Easing.out(Easing.cubic),
        }),
        withSpring(1, SANCTUARY_SPRING)
      )
    );
  }, [isFocused, reducedMotion, iconScale]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.get() }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabItem}
    >
      <Animated.View style={[styles.tabIconWrap, iconAnimatedStyle]}>
        {icon}
      </Animated.View>
      <Text numberOfLines={1} style={[styles.tabLabel, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
}

function AutoHideTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: TabBarProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { tabBarProgress, tabBarHidden, tabBarHeight, resetChrome } =
    useReaderChrome();

  const currentRouteName = state.routes[state.index]?.name ?? "";
  const isBibleTab = currentRouteName === "bible";
  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === "ios" ? 16 : 8
  );

  // Đo chiều rộng thanh tab để trượt vạch vàng mảnh sát mép trên chuẩn xác
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const hasMeasuredBarRef = useRef(false);
  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);

  const hairline = computeTabHairlineBounds(
    tabBarWidth,
    state.routes.length,
    state.index
  );

  useEffect(() => {
    if (hairline.width <= 0) return;
    indicatorW.set(hairline.width);
    if (!hasMeasuredBarRef.current || reducedMotion) {
      hasMeasuredBarRef.current = true;
      indicatorX.set(hairline.translateX);
      return;
    }
    indicatorX.set(withSpring(hairline.translateX, SANCTUARY_SPRING));
  }, [
    hairline.width,
    hairline.translateX,
    indicatorW,
    indicatorX,
    reducedMotion,
  ]);

  const handleBarLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && Math.abs(w - tabBarWidth) > 1) {
      setTabBarWidth(w);
    }
  };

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
    const p = tabBarProgress.get();
    return {
      transform: [{ translateY: p * (tabBarHeight + 10) }],
      opacity: 1 - p * 0.15,
    };
  }, [isBibleTab, tabBarHeight]);

  const hairlineAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: indicatorW.get(),
      transform: [{ translateX: indicatorX.get() }],
      opacity: indicatorW.get() > 0 ? 1 : 0,
    };
  });

  return (
    <Animated.View
      testID="bottom-tab-bar"
      onLayout={handleBarLayout}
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
      {/* Vạch vàng mảnh sát mép trên trượt mượt theo tab đang chọn */}
      <Animated.View
        testID="tab-bar-gold-indicator"
        pointerEvents="none"
        style={[
          styles.topGoldIndicator,
          { backgroundColor: theme.secondary },
          hairlineAnimatedStyle,
        ]}
      />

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
          <AnimatedTabBarItem
            key={route.key}
            label={label}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            isFocused={isFocused}
            color={color}
            icon={options.tabBarIcon?.({ focused: isFocused, color, size: 22 })}
            onPress={onPress}
            onLongPress={onLongPress}
          />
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
    position: "relative",
  },
  topGoldIndicator: {
    position: "absolute",
    top: 0,
    left: 0,
    height: 2.5,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    zIndex: 2,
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
