import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_DOMAIN, SITE_NAME } from "@/lib/site-config";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_IMAGE_CONTENT_TYPE = "image/png";

interface OgAssets {
  notoSerifBold: Buffer;
  manropeSemiBold: Buffer;
  manropeBold: Buffer;
  logoDataUri: string;
}

let cachedAssetsPromise: Promise<OgAssets> | null = null;

function loadOgAssets(): Promise<OgAssets> {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = Promise.all([
      readFile(join(process.cwd(), "src/assets/fonts/NotoSerif_700Bold.ttf")),
      readFile(join(process.cwd(), "src/assets/fonts/Manrope_600SemiBold.ttf")),
      readFile(join(process.cwd(), "src/assets/fonts/Manrope_700Bold.ttf")),
      readFile(join(process.cwd(), "public/faithful.png"), "base64"),
    ]).then(([notoSerifBold, manropeSemiBold, manropeBold, logoBase64]) => ({
      notoSerifBold,
      manropeSemiBold,
      manropeBold,
      logoDataUri: `data:image/png;base64,${logoBase64}`,
    }));
  }
  return cachedAssetsPromise;
}

export interface FaithfulOgCardOptions {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: string;
  highlights?: string[];
  pathSuffix?: string;
}

export async function renderFaithfulOgImage({
  eyebrow,
  title,
  subtitle,
  badge = "PHI THƯƠNG MẠI · MIỄN PHÍ 100%",
  highlights = ["100% Offline", "Không quảng cáo", "66 sách Kinh Thánh 1925"],
  pathSuffix = "",
}: FaithfulOgCardOptions) {
  const { notoSerifBold, manropeSemiBold, manropeBold, logoDataUri } =
    await loadOgAssets();

  const footerUrl = pathSuffix ? `${SITE_DOMAIN}${pathSuffix}` : SITE_DOMAIN;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background:
            "linear-gradient(135deg, #050924 0%, #0a1242 52%, #131f63 100%)",
          padding: 28,
          fontFamily: "Manrope",
          color: "#f6f6ea",
        }}
      >
        {/* Warm sanctuary sunrise glow (top-right) */}
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -90,
            width: 540,
            height: 540,
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(233, 193, 118, 0.25) 0%, rgba(233, 193, 118, 0.08) 46%, rgba(10, 18, 66, 0) 72%)",
            display: "flex",
          }}
        />

        {/* Soft bottom-left parchment glow */}
        <div
          style={{
            position: "absolute",
            bottom: -160,
            left: -120,
            width: 460,
            height: 460,
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(168, 129, 47, 0.16) 0%, rgba(10, 18, 66, 0) 70%)",
            display: "flex",
          }}
        />

        {/* Inner framed card */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRadius: 26,
            border: "1.5px solid rgba(233, 193, 118, 0.34)",
            background: "rgba(7, 13, 46, 0.42)",
            padding: "42px 50px",
          }}
        >
          {/* Top Row: Brand Lockup + Non-Commercial Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoDataUri}
                alt={SITE_NAME}
                width={76}
                height={76}
                style={{
                  borderRadius: 20,
                  border: "1.5px solid rgba(233, 193, 118, 0.45)",
                }}
              />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div
                  style={{
                    fontFamily: "Noto Serif",
                    fontWeight: 700,
                    fontSize: 30,
                    color: "#ffffff",
                    letterSpacing: "-0.01em",
                    display: "flex",
                  }}
                >
                  {SITE_NAME}
                </div>
                <div
                  style={{
                    fontFamily: "Manrope",
                    fontWeight: 700,
                    fontSize: 13,
                    letterSpacing: "0.18em",
                    color: "#e9c176",
                    display: "flex",
                  }}
                >
                  DỰ ÁN CƠ ĐỐC PHI THƯƠNG MẠI
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 20px",
                borderRadius: 999,
                border: "1.5px solid rgba(233, 193, 118, 0.55)",
                background: "rgba(233, 193, 118, 0.14)",
                color: "#fae2aa",
                fontFamily: "Manrope",
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: "0.08em",
              }}
            >
              {badge}
            </div>
          </div>

          {/* Center Main Content */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              marginTop: 10,
              marginBottom: 10,
            }}
          >
            <div
              style={{
                fontFamily: "Manrope",
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: "0.18em",
                color: "#e9c176",
                display: "flex",
              }}
            >
              {eyebrow}
            </div>

            <div
              style={{
                fontFamily: "Noto Serif",
                fontWeight: 700,
                fontSize: 48,
                lineHeight: 1.2,
                color: "#ffffff",
                letterSpacing: "-0.015em",
                maxWidth: 980,
                display: "flex",
              }}
            >
              {title}
            </div>

            <div
              style={{
                fontFamily: "Manrope",
                fontWeight: 600,
                fontSize: 22,
                lineHeight: 1.48,
                color: "#d4d7ec",
                maxWidth: 960,
                display: "flex",
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* Bottom Trust Strip & Canonical URL */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingTop: 22,
              borderTop: "1px solid rgba(233, 193, 118, 0.24)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              {highlights.map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "7px 15px",
                    borderRadius: 999,
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    color: "#f6f6ea",
                    fontFamily: "Manrope",
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  {item}
                </div>
              ))}
            </div>

            <div
              style={{
                fontFamily: "Manrope",
                fontWeight: 700,
                fontSize: 20,
                color: "#e9c176",
                letterSpacing: "0.02em",
                display: "flex",
              }}
            >
              {footerUrl}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        {
          name: "Noto Serif",
          data: notoSerifBold,
          style: "normal",
          weight: 700,
        },
        {
          name: "Manrope",
          data: manropeSemiBold,
          style: "normal",
          weight: 600,
        },
        {
          name: "Manrope",
          data: manropeBold,
          style: "normal",
          weight: 700,
        },
      ],
    }
  );
}
