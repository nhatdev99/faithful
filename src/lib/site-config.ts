export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://faithful.rondev.io.vn"
).replace(/\/+$/, "");

export const SITE_DOMAIN = (() => {
  try {
    return new URL(SITE_URL).host;
  } catch {
    return "faithful.rondev.io.vn";
  }
})();

export const SITE_NAME = "Faithful — Trung Tín";
export const SITE_SHORT_NAME = "Trung Tín";
export const SITE_TAGLINE =
  "Ứng dụng Kinh Thánh & Nhật ký thuộc linh 100% offline, phi thương mại";
export const SITE_DESCRIPTION =
  "Ứng dụng Kinh Thánh và Nhật ký thuộc linh 100% offline, phi thương mại — đồng hành cùng bạn sống trung tín, bền đỗ, trông cậy và nương tựa nơi Chúa mỗi ngày.";

export const CONTACT_EMAIL = "thanhnhattnn@gmail.com";
export const GITHUB_REPO_URL = "https://github.com/nhatdev99/faithful";
export const GITHUB_RELEASES_URL =
  "https://github.com/nhatdev99/faithful/releases";
export const GITHUB_ISSUES_URL =
  "https://github.com/nhatdev99/faithful/issues";

export const POLICY_LAST_UPDATED = "07/12/2026";

/**
 * Schema.org JSON-LD graph for the landing page.
 * Explicitly declares the non-commercial, free-forever nature of Faithful — Trung Tín.
 */
export function buildLandingJsonLd() {
  const organizationId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;
  const softwareId = `${SITE_URL}/#software`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/faithful.png`,
          width: 500,
          height: 500,
        },
        description:
          "Dự án cộng đồng Cơ Đốc phi thương mại, miễn phí trọn đời, phát triển ứng dụng Kinh Thánh và Nhật ký thuộc linh 100% offline cho tín hữu và Hội Thánh.",
        email: CONTACT_EMAIL,
        sameAs: [GITHUB_REPO_URL],
        publishingPrinciples: `${SITE_URL}/policies`,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: CONTACT_EMAIL,
            availableLanguage: ["Vietnamese", "English"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        url: SITE_URL,
        inLanguage: "vi-VN",
        description: SITE_DESCRIPTION,
        publisher: {
          "@id": organizationId,
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": softwareId,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "iOS, Web",
        inLanguage: "vi-VN",
        description: SITE_DESCRIPTION,
        url: SITE_URL,
        downloadUrl: GITHUB_RELEASES_URL,
        installUrl: `${SITE_URL}/install`,
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "VND",
          availability: "https://schema.org/InStock",
        },
        publisher: {
          "@id": organizationId,
        },
      },
    ],
  };
}
