import { describe, expect, it } from "vitest";
import {
  buildInviteShareMessage,
  buildInviteShareUrl,
  extractInviteCodeFromInput,
  generateInviteCode,
  isValidInviteCode,
  normalizeInviteCode,
} from "../invite-code";

describe("Landing invite-code.ts (100% offline parity)", () => {
  it("generates checksum-valid invite codes and validates them accurately", () => {
    const code = generateInviteCode("landing-test-seed");
    expect(code).toMatch(/^TT-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{2}$/);
    expect(isValidInviteCode(code)).toBe(true);
    expect(isValidInviteCode("TT-AAAA-22")).toBe(false);
    expect(normalizeInviteCode("tt-0o1i-ll")).toBeNull();
  });

  it("builds canonical https://faithful.rondev.io.vn/invite/<CODE> links and extracts them back", () => {
    const code = generateInviteCode("share-link-seed");
    const url = buildInviteShareUrl(code);
    expect(url).toBe(`https://faithful.rondev.io.vn/invite/${code}`);
    expect(extractInviteCodeFromInput(url)).toBe(code);

    const msg = buildInviteShareMessage(code);
    expect(msg).toContain(url);
    expect(msg).toContain(code);
    expect(extractInviteCodeFromInput(msg)).toBe(code);
  });
});
