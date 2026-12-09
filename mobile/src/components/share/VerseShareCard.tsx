import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import {
  CloudRain,
  Compass,
  Heart,
  Sun,
  Wind,
} from "lucide-react-native";
import React, { forwardRef } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { DEVOTION_MOODS } from "../../constants/mood-scriptures";
import { SEASONAL_THEMES } from "../../constants/seasonal-themes";
import {
  computeShareTypography,
  getShareTemplatesForSeason,
  SHARE_RATIO_OPTIONS,
} from "../../constants/share-templates";
import { FONT_FAMILY } from "../../constants/theme";
import {
  DevotionMoodId,
  SeasonalThemeId,
  ShareDateFormat,
  ShareFontScale,
  ShareRatio,
  ShareTemplateId,
  ShareTextAlign,
  ShareVersePayload,
} from "../../types";
import { formatShareTimestamp } from "../../utils/date-format";
import { formatBibleReference } from "../../utils/reference-formatter";
import { SeasonalGlyph } from "../seasonal/SeasonalMotif";

const MOOD_ICONS: Record<DevotionMoodId, typeof Sun> = {
  peaceful: Sun,
  grateful: Heart,
  tired: CloudRain,
  anxious: Wind,
  seeking: Compass,
};

interface VerseShareCardProps {
  payload: ShareVersePayload;
  templateId: ShareTemplateId;
  seasonId?: SeasonalThemeId;
  customPhotoUri: string | null;
  unsplashPhotoUri?: string | null;
  devotionMood?: DevotionMoodId | null;
  onBackgroundLoadEnd?: () => void;
  onBackgroundLoadError?: () => void;
  ratio: ShareRatio;
  fontScale: ShareFontScale;
  textAlign: ShareTextAlign;
  dateFormat: ShareDateFormat;
  showBrand: boolean;
  sharedAt: Date;
  cardWidth: number;
}

/**
 * Thẻ hiển thị và xuất ảnh câu Kinh Thánh 100% offline (kèm tùy chọn ảnh nền Unsplash ngẫu nhiên
 * và huy hiệu trạng thái "Hôm nay với Chúa").
 * Tự động co tỷ lệ padding & cỡ chữ theo cardWidth thực tế để tỷ lệ 9:16, 4:5, 1:1 luôn cân đối, không bị cắt chữ.
 */
export type ShareCardRef = React.ComponentRef<typeof View>;

export const VerseShareCard = forwardRef<ShareCardRef, VerseShareCardProps>(
  function VerseShareCard(
    {
      payload,
      templateId,
      seasonId = "default",
      customPhotoUri,
      unsplashPhotoUri = null,
      devotionMood = null,
      onBackgroundLoadEnd,
      onBackgroundLoadError,
      ratio,
      fontScale,
      textAlign,
      dateFormat,
      showBrand,
      sharedAt,
      cardWidth,
    },
    ref
  ) {
    const templates = getShareTemplatesForSeason(seasonId);
    const template =
      templates.find((t) => t.id === templateId) ?? templates[0];
    const ratioMeta =
      SHARE_RATIO_OPTIONS.find((r) => r.id === ratio) ?? SHARE_RATIO_OPTIONS[0];
    const seasonMeta = SEASONAL_THEMES[seasonId];
    const isSeasonalTemplate =
      templateId === "seasonal" && seasonId !== "default" && Boolean(seasonMeta);

    const activePhotoUri =
      templateId === "photo"
        ? customPhotoUri
        : templateId === "unsplash"
          ? unsplashPhotoUri
          : null;
    const isLightTemplate = templateId === "ivory" || templateId === "gold";
    const moodMeta = devotionMood ? DEVOTION_MOODS[devotionMood] : null;
    const MoodIcon = devotionMood ? MOOD_ICONS[devotionMood] : null;

    const cardHeight = Math.round(cardWidth / ratioMeta.aspectRatio);
    const scaleFactor = Math.max(0.62, Math.min(1.05, cardWidth / 320));

    const verses = payload.verses;
    const isMultiVerse = verses.length > 1;
    const totalChars = verses.reduce((sum, v) => sum + v.text.length + 4, 0);
    const { fontSize, lineHeight } = computeShareTypography(
      totalChars,
      ratio,
      fontScale,
      cardWidth
    );

    const reference = formatBibleReference(
      payload.bookId,
      payload.chapter,
      verses.map((v) => v.verse)
    );
    const timestampText = formatShareTimestamp(sharedAt, dateFormat);
    const alignItems = textAlign === "center" ? "center" : "flex-start";

    const padX = Math.round(
      (template.hasLeftAccentBar ? 26 : 24) * scaleFactor
    );
    const padY = Math.round((ratio === "9:16" ? 28 : 22) * scaleFactor);
    const frameInset = Math.round(12 * scaleFactor);
    const quoteSize = Math.round(30 * scaleFactor);
    const refSize = Math.max(11.5, Math.round(14.5 * scaleFactor * 2) / 2);
    const metaSize = Math.max(9, Math.round(10.5 * scaleFactor * 2) / 2);

    return (
      <View
        ref={ref}
        collapsable={false}
        style={[
          styles.card,
          {
            width: cardWidth,
            height: cardHeight,
            backgroundColor: template.gradientColors[0],
          },
        ]}
      >
        {/* Base Sacred Grace Gradient (always underneath as graceful fallback while remote photo loads) */}
        <LinearGradient
          colors={template.gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Background Photo (Device Photo or Random Unsplash Photo) + Legibility Scrim */}
        {activePhotoUri ? (
          <>
            {Platform.OS === "web" && templateId === "unsplash" ? (
              <img
                src={activePhotoUri}
                alt="Hình nền Unsplash"
                crossOrigin="anonymous"
                onLoad={onBackgroundLoadEnd}
                onError={onBackgroundLoadError}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  pointerEvents: "none",
                }}
              />
            ) : (
              <Image
                source={{ uri: activePhotoUri }}
                contentFit="cover"
                transition={220}
                onLoad={onBackgroundLoadEnd}
                onError={onBackgroundLoadError}
                style={StyleSheet.absoluteFill}
              />
            )}
            <LinearGradient
              colors={
                templateId === "unsplash"
                  ? ["rgba(8,12,24,0.44)", "rgba(8,12,24,0.34)", "rgba(8,12,24,0.72)"]
                  : ["rgba(12,14,18,0.42)", "rgba(12,14,18,0.68)"]
              }
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </>
        ) : null}

        {/* Left sacred accent bar (for light parchment & warm gold cards) */}
        {template.hasLeftAccentBar ? (
          <View
            style={[
              styles.leftBar,
              { backgroundColor: template.accentColor },
            ]}
          />
        ) : null}

        {/* Subtle editorial inner frame */}
        {template.hasInnerFrame ? (
          <View
            pointerEvents="none"
            style={[
              styles.innerFrame,
              {
                top: frameInset,
                left: frameInset,
                right: frameInset,
                bottom: frameInset,
                borderColor: template.borderColor,
              },
            ]}
          />
        ) : null}

        {/* Content layout */}
        <View
          style={[
            styles.content,
            {
              paddingHorizontal: padX,
              paddingVertical: padY,
            },
          ]}
        >
          {/* Top decorative quote mark + optional Devotion Mood & Seasonal Tag */}
          <View style={styles.topRow}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: quoteSize,
                lineHeight: quoteSize,
                color: template.accentColor,
                opacity: 0.78,
              }}
            >
              “
            </Text>

            <View style={styles.topBadgesCol}>
              {moodMeta && MoodIcon ? (
                <View
                  testID="share-card-mood-badge"
                  style={[
                    styles.moodPill,
                    {
                      backgroundColor: isLightTemplate
                        ? "rgba(125, 89, 18, 0.11)"
                        : "rgba(255, 255, 255, 0.13)",
                      borderColor: template.borderColor,
                      paddingHorizontal: Math.round(9 * scaleFactor),
                      paddingVertical: Math.round(4 * scaleFactor),
                    },
                  ]}
                >
                  <MoodIcon
                    size={Math.max(10, Math.round(11.5 * scaleFactor))}
                    color={template.accentColor}
                  />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                    style={{
                      fontFamily: FONT_FAMILY.sansSemiBold,
                      fontSize:
                        ratio === "9:16"
                          ? 8.5
                          : Math.max(8.5, Math.round(9.5 * scaleFactor * 2) / 2),
                      color: template.textColor,
                      flexShrink: 1,
                    }}
                  >
                    {ratio === "9:16"
                      ? `${moodMeta.label} · Với Chúa`
                      : `Hôm nay với Chúa · ${moodMeta.label}`}
                  </Text>
                </View>
              ) : null}

              {isSeasonalTemplate ? (
                <View style={styles.seasonTag}>
                  <SeasonalGlyph
                    motif={seasonMeta.motif}
                    size={Math.round(13 * scaleFactor + 2)}
                    color={template.accentColor}
                  />
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: Math.max(8, Math.round(9 * scaleFactor * 2) / 2),
                      letterSpacing: 0.8,
                      textTransform: "uppercase",
                      color: template.accentColor,
                    }}
                  >
                    {seasonMeta.shortName}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Center: Verse Text + Bible Reference */}
          <View
            style={{
              alignItems,
              gap: Math.round(12 * scaleFactor),
              flexShrink: 1,
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifRegular,
                fontSize,
                lineHeight,
                color: template.textColor,
                textAlign,
              }}
            >
              {verses.map((item, idx) => (
                <React.Fragment key={item.verse}>
                  {isMultiVerse ? (
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: Math.max(9.5, fontSize * 0.62),
                        color: template.accentColor,
                      }}
                    >
                      {item.verse}{" "}
                    </Text>
                  ) : null}
                  {item.text}
                  {idx < verses.length - 1 ? " " : ""}
                </React.Fragment>
              ))}
            </Text>

            {/* Accent divider + canonical Bible reference */}
            <View style={{ alignItems, gap: Math.round(6 * scaleFactor) }}>
              <View
                style={{
                  width: Math.round(30 * scaleFactor),
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: template.accentColor,
                }}
              />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: refSize,
                  letterSpacing: 0.3,
                  color: template.accentColor,
                  textAlign,
                }}
              >
                {reference}
              </Text>
            </View>
          </View>

          {/* Bottom Footer: Share Timestamp & Optional Brand */}
          <View
            style={[
              styles.footer,
              {
                justifyContent: showBrand ? "space-between" : "center",
                paddingTop: Math.round(9 * scaleFactor),
                borderTopColor: template.borderColor,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
              style={{
                fontFamily: FONT_FAMILY.sansMedium,
                fontSize: ratio === "9:16" ? 8.5 : metaSize,
                color: template.metaColor,
                flexShrink: 1,
              }}
            >
              {timestampText}
            </Text>

            {showBrand ? (
              <Text
                testID="share-card-brand"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.78}
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize:
                    ratio === "9:16"
                      ? 8.5
                      : Math.max(9, Math.round(10 * scaleFactor * 2) / 2),
                  letterSpacing: ratio === "9:16" ? 0.2 : 0.4,
                  color: template.accentColor,
                  flexShrink: 0,
                }}
              >
                Chia sẻ từ Trung Tín
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    overflow: "hidden",
  },
  leftBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  innerFrame: {
    position: "absolute",
    borderRadius: 12,
    borderWidth: 1,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  topBadgesCol: {
    alignItems: "flex-end",
    gap: 5,
    flexShrink: 1,
  },
  moodPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "100%",
  },
  seasonTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    opacity: 0.9,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    gap: 8,
  },
});
