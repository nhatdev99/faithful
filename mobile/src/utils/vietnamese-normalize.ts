/**
 * Chuẩn hóa chuỗi tiếng Việt để tìm kiếm không dấu & nhận diện trích dẫn.
 */
export function normalizeVietnamese(input: string): string {
  if (!input) return "";
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[-_.,;:!?()[\]"'“”‘’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Tạo chuỗi truy vấn an toàn cho SQLite FTS5 MATCH (tránh lỗi cú pháp ký tự đặc biệt).
 */
export function buildFtsQuery(rawInput: string): string {
  const cleaned = normalizeVietnamese(rawInput)
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";

  const tokens = cleaned
    .split(" ")
    .filter((token) => token.length > 0)
    .slice(0, 8);

  if (tokens.length === 0) return "";

  // Prefix match trên từng từ giúp gõ tiếng Việt không dấu hoặc gõ dở vẫn tìm chính xác
  return tokens.map((token) => `"${token}"*`).join(" AND ");
}
