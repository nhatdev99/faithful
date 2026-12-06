import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { forwardRef } from "react";
import { Text, View } from "react-native";
import {
  computeShareTypography,
  SHARE_RATIO_OPTIONS,
  SHARE_TEMPLATES,
} from "../../constants/share-templates";
import { FONT_FAMILY } from "../../constants/theme";
import {
  ShareDateFormat,
  ShareFontScale,
  ShareRatio,
  ShareTemplateId,
  ShareTextAlign,
  ShareVersePayload,
} from "../../types";
import { formatShareTimestamp } from "../../utils/date-format";
import { formatBibleReference } from "../../utils/reference-formatter";

interface VerseShareCardProps {
  payload: ShareVersePayload;
  templateId: ShareTemplateId;
  customPhotoUri: string | null;
  ratio: ShareRatio;
  fontScale: ShareFontScale;
  textAlign: ShareTextAlign;
  dateFormat: ShareDateFormat;
  showBrand: boolean;
  sharedAt: Date;
  cardWidth: number;
}

/**
 * Thẻ hiển thị và xuất ảnh câu Kinh Thánh 100% offline.
 * Luôn bao gồm đầy đủ: Câu gốc, Địa chỉ Kinh Thánh, Thời gian chia sẻ (và nhãn Trung Tín bật/tắt được).
 */
export type ShareCardRef = React.ComponentRef<typeof View>;

export const VerseShareCard = forwardRef<ShareCardRef, VerseShareCardProps>(
  function VerseShareCard(
    {
      payload,
      templateId,
      customPhotoUri,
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
    const template =
      SHARE_TEMPLATES.find((t) => t.id === templateId) ?? SHARE_TEMPLATES[0];
    const ratioMeta =
      SHARE_RATIO_OPTIONS.find((r) => r.id === ratio) ?? SHARE_RATIO_OPTIONS[0];

    const cardHeight = Math.round(cardWidth / ratioMeta.aspectRatio);

    const verses = payload.verses;
    const isMultiVerse = verses.length > 1;
    const totalChars = verses.reduce((sum, v) => sum + v.text.length + 4, 0);
    const { fontSize, lineHeight } = computeShareTypography(
      totalChars,
      ratio,
      fontScale
    );

    const reference = formatBibleReference(
      payload.bookId,
      payload.chapter,
      verses.map((v) => v.verse)
    );
    const timestampText = formatShareTimestamp(sharedAt, dateFormat);
    const alignItems = textAlign === "center" ? "center" : "flex-start";

    return (
      <View
        ref={ref}
        collapsable={false}
        style={{
          width: cardWidth,
          height: cardHeight,
          borderRadius: 18,
          overflow: "hidden",
          backgroundColor: template.gradientColors[0],
        }}
      >
        {/* Background: Photo + scrim OR Sacred Grace Gradient */}
        {templateId === "photo" && customPhotoUri ? (
          <>
            <Image
              source={{ uri: customPhotoUri }}
              contentFit="cover"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
            <LinearGradient
              colors={["rgba(12,14,18,0.42)", "rgba(12,14,18,0.68)"]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
          </>
        ) : (
          <LinearGradient
            colors={template.gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />
        )}

        {/* Left sacred accent bar (for light parchment & warm gold cards) */}
        {template.hasLeftAccentBar ? (
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 5,
              backgroundColor: template.accentColor,
            }}
          />
        ) : null}

        {/* Subtle editorial inner frame (for dark/navy/olive cards) */}
        {template.hasInnerFrame ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              right: 14,
              bottom: 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: template.borderColor,
            }}
          />
        ) : null}

        {/* Content layout */}
        <View
          style={{
            flex: 1,
            paddingHorizontal: template.hasLeftAccentBar ? 28 : 26,
            paddingVertical: ratio === "9:16" ? 40 : 26,
            justifyContent: "space-between",
          }}
        >
          {/* Top decorative quote mark */}
          <View style={{ alignItems }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 38,
                lineHeight: 38,
                color: template.accentColor,
                opacity: 0.72,
              }}
            >
              “
            </Text>
          </View>

          {/* Center: Verse Text + Bible Reference */}
          <View style={{ alignItems, gap: 16, paddingVertical: 6 }}>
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
                        fontSize: Math.max(10, fontSize * 0.62),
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
            <View
              style={{
                alignItems,
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: template.accentColor,
                }}
              />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 15,
                  letterSpacing: 0.4,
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
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: showBrand ? "space-between" : "center",
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: template.borderColor,
              gap: 8,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: FONT_FAMILY.sansMedium,
                fontSize: 11,
                color: template.metaColor,
                flexShrink: 1,
              }}
            >
              {timestampText}
            </Text>

            {showBrand ? (
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 10,
                  letterSpacing: 2.2,
                  textTransform: "uppercase",
                  color: template.accentColor,
                }}
              >
                TRUNG TÍN
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    );
  }
);
