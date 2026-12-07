import { renderFaithfulOgImage } from "@/lib/og-card";

export const alt =
  "Hướng dẫn cài đặt Faithful — Trung Tín trên iPhone / iPad (.ipa Unsigned)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function InstallOpenGraphImage() {
  return renderFaithfulOgImage({
    eyebrow: "HƯỚNG DẪN CÀI ĐẶT iOS PRE-RELEASE",
    title: "Hướng dẫn cài đặt Trung Tín (.ipa) cho iPhone & iPad",
    subtitle:
      "Hướng dẫn từng bước cài bản unsigned .ipa từ GitHub Releases bằng Sideloadly, SideStore, AltStore hoặc TrollStore — 100% offline, miễn phí.",
    badge: "iOS 15.1 – 26 · PHI THƯƠNG MẠI",
    highlights: ["Sideloadly / SideStore", "100% Offline", "Sao lưu JSON riêng tư"],
    pathSuffix: "/install",
  });
}
