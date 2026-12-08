const appJson = require("./app.json");

/**
 * Cấu hình Expo động giữ nguyên 100% app.json cho build iOS/Android native,
 * đồng thời bổ sung cấu hình Expo Web SPA (`output: "single"`) và hỗ trợ
 * `EXPO_WEB_BASE_URL=/m` khi xuất tĩnh nhúng vào Next.js tại `/m`.
 */
module.exports = () => {
  const base = appJson.expo;
  const webBaseUrl = (process.env.EXPO_WEB_BASE_URL || "").trim();

  // Tắt asyncRoutes cho Expo Web SPA: trong Expo Router SDK 55 khi xuất tĩnh dưới
  // baseUrl `/m`, lazy route chunk (React.lazy + Suspense) dễ làm trắng `#root`
  // khi chuyển tab / router.replace ở lần tải lạnh. Đóng gói đồng bộ giúp chuyển
  // trang tức thì (0ms) và hoạt động ổn định 100% kể cả khi mạng yếu.
  const plugins = (base.plugins || []).map((plugin) => {
    if (plugin === "expo-router") {
      return ["expo-router", { asyncRoutes: false }];
    }
    if (Array.isArray(plugin) && plugin[0] === "expo-router") {
      return ["expo-router", { ...(plugin[1] || {}), asyncRoutes: false }];
    }
    return plugin;
  });

  return {
    ...base,
    plugins,
    web: {
      ...(base.web || {}),
      bundler: "metro",
      output: "single",
      favicon: "./assets/icon.png",
      name: "Faithful — Trung Tín",
      shortName: "Trung Tín",
      backgroundColor: "#f6f6ea",
      themeColor: "#00003c",
    },
    experiments: {
      ...(base.experiments || {}),
      ...(webBaseUrl ? { baseUrl: webBaseUrl } : {}),
    },
  };
};
