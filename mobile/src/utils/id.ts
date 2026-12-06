/**
 * Sinh mã định danh cục bộ duy nhất, hoạt động 100% offline trên mọi engine JS (Hermes/V8).
 */
export function generateLocalId(prefix = "id"): string {
  const timePart = Date.now().toString(36);
  const randA = Math.random().toString(36).slice(2, 8);
  const randB = Math.random().toString(36).slice(2, 6);
  return `${prefix}_${timePart}_${randA}${randB}`;
}
