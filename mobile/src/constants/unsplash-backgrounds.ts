/**
 * Thư viện ảnh nền thiên nhiên tĩnh nguyện chọn lọc từ Unsplash CDN (`images.unsplash.com`).
 * Mỗi URL đều hỗ trợ HTTPS + CORS chính thức để hiển thị mượt trên iOS native lẫn xuất ảnh PNG trên Web `/m`.
 */

export interface UnsplashBackgroundPhoto {
  id: string;
  labelVi: string;
  photographer: string;
  url: string;
}

export const UNSPLASH_SANCTUARY_PHOTOS: readonly UnsplashBackgroundPhoto[] = [
  {
    id: "dawn-mountains",
    labelVi: "Bình minh trên đỉnh núi",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "golden-meadow",
    labelVi: "Nắng sớm đồng cỏ",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "quiet-forest-rays",
    labelVi: "Tia nắng xuyên rừng",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "calm-ocean-horizon",
    labelVi: "Biển lặng chân trời",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "starry-sanctuary-sky",
    labelVi: "Trời sao đêm tĩnh lặng",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "misty-valley-sunrise",
    labelVi: "Sương sớm thung lũng",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "golden-clouds-heaven",
    labelVi: "Mây vàng hoàng hôn",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "still-lake-reflection",
    labelVi: "Mặt hồ phẳng lặng",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "olive-hills-sunset",
    labelVi: "Đồi chiều bình an",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "autumn-path-light",
    labelVi: "Con đường ánh sáng",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "soft-morning-clouds",
    labelVi: "Bầu trời sớm mai",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1517483000871-1dbf64a6e1c6?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "wheat-harvest-field",
    labelVi: "Cánh đồng lúa chín",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1499529112087-3cb3b73cec95?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "alpine-dawn-glow",
    labelVi: "Rạng đông non cao",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "evening-sea-peace",
    labelVi: "Hoàng hôn mặt biển",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "snow-peaks-serenity",
    labelVi: "Đỉnh tuyết tinh khôi",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1080&q=85",
  },
  {
    id: "warm-desert-dusk",
    labelVi: "Chiều tà sa mạc",
    photographer: "Unsplash",
    url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1080&q=85",
  },
];

/**
 * Chọn ngẫu nhiên một ảnh nền Unsplash khác với ảnh hiện tại và bỏ qua các ảnh bị lỗi tải (nếu có).
 */
export function pickRandomUnsplashPhoto(
  excludeIds: readonly string[] = [],
  randomFn: () => number = Math.random
): UnsplashBackgroundPhoto {
  const excluded = new Set(excludeIds);
  const candidates = UNSPLASH_SANCTUARY_PHOTOS.filter(
    (item) => !excluded.has(item.id)
  );
  const pool =
    candidates.length > 0 ? candidates : UNSPLASH_SANCTUARY_PHOTOS;
  const raw = randomFn();
  const safeRandom =
    Number.isFinite(raw) && raw >= 0 && raw < 1 ? raw : 0;
  const index = Math.floor(safeRandom * pool.length);
  return pool[index] ?? pool[0];
}
