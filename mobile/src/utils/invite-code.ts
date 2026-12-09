/**
 * Lõi sinh và xác thực mã mời 100% offline cho ứng dụng di động Trung Tín (dùng chung thuật toán với Landing Page).
 * Định dạng chuẩn: TT-XXXX-YY
 */

export const INVITE_CODE_PREFIX = "TT";
export const INVITE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const INVITE_LANDING_BASE_URL = "https://faithful.rondev.io.vn/invite";

const CHECKSUM_SALT = "TRUNGTIN-FAITHFUL-INVITE-V1::";
const ALPHABET_LEN = INVITE_ALPHABET.length;

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export function computeInviteChecksum(payload: string): string {
  const normalized = payload.toUpperCase();
  const h1 = fnv1a32(`${CHECKSUM_SALT}${normalized}`);
  const h2 = fnv1a32(`${normalized}::${CHECKSUM_SALT}${h1.toString(16)}`);
  const c1 = INVITE_ALPHABET[h1 % ALPHABET_LEN];
  const c2 = INVITE_ALPHABET[h2 % ALPHABET_LEN];
  return `${c1}${c2}`;
}

function isValidAlphabetSegment(segment: string, expectedLength: number): boolean {
  if (segment.length !== expectedLength) return false;
  for (let i = 0; i < segment.length; i += 1) {
    if (!INVITE_ALPHABET.includes(segment[i])) return false;
  }
  return true;
}

export function normalizeInviteCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const compact = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  if (compact.length !== 8 || !compact.startsWith(INVITE_CODE_PREFIX)) {
    return null;
  }

  const payload = compact.slice(2, 6);
  const checksum = compact.slice(6, 8);
  if (
    !isValidAlphabetSegment(payload, 4) ||
    !isValidAlphabetSegment(checksum, 2)
  ) {
    return null;
  }

  return `${INVITE_CODE_PREFIX}-${payload}-${checksum}`;
}

export function isValidInviteCode(raw: string | null | undefined): boolean {
  const normalized = normalizeInviteCode(raw);
  if (!normalized) return false;
  const payload = normalized.slice(3, 7);
  const checksum = normalized.slice(8, 10);
  return computeInviteChecksum(payload) === checksum;
}

export function generateInviteCode(seed?: string): string {
  let payload = "";

  if (seed && seed.trim().length > 0) {
    let state = fnv1a32(`SEED::${seed.trim()}`);
    for (let i = 0; i < 4; i += 1) {
      payload += INVITE_ALPHABET[state % ALPHABET_LEN];
      state = fnv1a32(`${state}:${i}:${seed}`);
    }
  } else {
    const bytes = new Uint32Array(4);
    if (
      typeof globalThis.crypto !== "undefined" &&
      typeof globalThis.crypto.getRandomValues === "function"
    ) {
      globalThis.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 4; i += 1) {
        bytes[i] = Math.floor(Math.random() * 0xffffffff);
      }
    }
    for (let i = 0; i < 4; i += 1) {
      payload += INVITE_ALPHABET[bytes[i] % ALPHABET_LEN];
    }
  }

  const checksum = computeInviteChecksum(payload);
  return `${INVITE_CODE_PREFIX}-${payload}-${checksum}`;
}

export function extractInviteCodeFromInput(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const direct = normalizeInviteCode(trimmed);
  if (direct) return direct;

  const urlMatch = trimmed.match(/\/invite\/([A-Za-z0-9-]{6,14})/i);
  if (urlMatch?.[1]) {
    const fromUrl = normalizeInviteCode(urlMatch[1]);
    if (fromUrl) return fromUrl;
  }

  const queryMatch = trimmed.match(/[?&](?:code|invite)=([A-Za-z0-9-]{6,14})/i);
  if (queryMatch?.[1]) {
    const fromQuery = normalizeInviteCode(queryMatch[1]);
    if (fromQuery) return fromQuery;
  }

  const tokenMatch = trimmed.match(
    /\bTT[\s-]?[2-9A-HJ-NP-Z]{4}[\s-]?[2-9A-HJ-NP-Z]{2}\b/i
  );
  if (tokenMatch?.[0]) {
    return normalizeInviteCode(tokenMatch[0]);
  }

  return null;
}

export function buildInviteShareUrl(
  code: string,
  baseUrl = INVITE_LANDING_BASE_URL
): string {
  const normalized = normalizeInviteCode(code) ?? code.trim().toUpperCase();
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return `${cleanBase}/${encodeURIComponent(normalized)}`;
}

export function buildInviteShareMessage(code: string): string {
  const normalized = normalizeInviteCode(code) ?? code.trim().toUpperCase();
  const url = buildInviteShareUrl(normalized);
  return [
    "Mời bạn cùng đọc Kinh Thánh & sống trung tín mỗi ngày với ứng dụng Trung Tín (100% offline, miễn phí).",
    `Tải ứng dụng tại: ${url}`,
    `Nhập mã mời ${normalized} khi cài xong để nhận ngay +1 Khiên Ân Điển dự phòng giữ chuỗi đọc Lời Chúa nhé!`,
  ].join("\n");
}
