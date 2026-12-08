const appJson = require("./app.json");

/**
 * Cấu hình Expo động giữ nguyên 100% app.json cho build iOS/Android native,
 * đồng thời bổ sung cấu hình Expo Web SPA (`output: "single"`) và hỗ trợ
 * `EXPO_WEB_BASE_URL=/m` khi xuất tĩnh nhúng vào Next.js tại `/m`.
 */
module.exports = () => {
  const base = appJson.expo;
  const webBaseUrl = (process.env.EXPO_WEB_BASE_URL || "").trim();

  return {
    ...base,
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
