import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  AlignCenter,
  AlignLeft,
  CalendarClock,
  Check,
  Crop,
  Download,
  ImagePlus,
  Share2,
  Sparkles,
  Tag,
} from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  PhotoCropModal,
  PhotoCropResult,
} from "../components/share/PhotoCropModal";
import { VerseShareCard } from "../components/share/VerseShareCard";
import { AppButton } from "../components/ui/AppButton";
import { AppPressable } from "../components/ui/AppPressable";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { useTheme } from "../components/ui/ThemeContext";
import { useToast } from "../components/ui/ToastContext";
import {
  getShareTemplatesForSeason,
  SHARE_RATIO_OPTIONS,
} from "../constants/share-templates";
import { FONT_FAMILY } from "../constants/theme";
import {
  captureVerseCardImage,
  cleanupTempImage,
  saveCapturedImageToGallery,
  shareCapturedImage,
} from "../services/share-image-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import {
  SeasonalThemeId,
  ShareDateFormat,
  ShareFontScale,
  ShareRatio,
  ShareTemplateId,
  ShareTextAlign,
} from "../types";
import { CropModeId } from "../utils/image-crop-math";
import { formatBibleReference } from "../utils/reference-formatter";

interface SelectedSourcePhoto {
  uri: string;
  width?: number;
  height?: number;
}

export default function ShareVerseScreen() {
  const { theme, activeSeason } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const shareDraft = useBibleReaderStore((s) => s.shareDraft);

  const hasActiveSeason = activeSeason !== "default";
  const [useSeasonalTheme, setUseSeasonalTheme] =
    useState<boolean>(hasActiveSeason);

  const effectiveSeasonId: SeasonalThemeId =
    hasActiveSeason && useSeasonalTheme ? activeSeason : "default";

  const templates = useMemo(
    () => getShareTemplatesForSeason(effectiveSeasonId),
    [effectiveSeasonId]
  );

  // Nếu đang trong kỳ lễ Tin Lành và đang bật mùa lễ, ưu tiên chọn mẫu mùa lễ ở vị trí đầu tiên
  const [templateId, setTemplateId] = useState<ShareTemplateId>(
    hasActiveSeason ? "seasonal" : "ivory"
  );
  const [sourcePhoto, setSourcePhoto] = useState<SelectedSourcePhoto | null>(
    null
  );
  const [customPhotoUri, setCustomPhotoUri] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropInitialMode, setCropInitialMode] = useState<CropModeId>("1:1");
  const [lastCropMode, setLastCropMode] = useState<CropModeId | null>(null);
  const [ratio, setRatio] = useState<ShareRatio>("1:1");
  const [fontScale, setFontScale] = useState<ShareFontScale>("medium");
  const [textAlign, setTextAlign] = useState<ShareTextAlign>("left");
  const [dateFormat, setDateFormat] = useState<ShareDateFormat>("compact");
  const [showBrand, setShowBrand] = useState<boolean>(true);
  const [sharedAt] = useState<Date>(() => new Date());
  const [busyAction, setBusyAction] = useState<"share" | "save" | null>(null);

  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const croppedTempUriRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      cleanupTempImage(croppedTempUriRef.current);
      croppedTempUriRef.current = null;
    };
  }, []);

  const ratioMeta = useMemo(
    () =>
      SHARE_RATIO_OPTIONS.find((r) => r.id === ratio) ?? SHARE_RATIO_OPTIONS[0],
    [ratio]
  );

  // Giữ khung xem trước vừa gọn trên mọi iPhone (kể cả tỷ lệ cao 9:16 không bị tràn/cắt đầu)
  const previewCardWidth = useMemo(() => {
    const maxWidth = Math.min(screenWidth - 56, 336);
    const maxHeight = Math.min(screenHeight * 0.38, 326);
    const widthFromHeight = Math.floor(maxHeight * ratioMeta.aspectRatio);
    return Math.max(176, Math.min(maxWidth, widthFromHeight));
  }, [screenWidth, screenHeight, ratioMeta.aspectRatio]);

  if (!shareDraft || shareDraft.verses.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        <ScreenHeader
          title="Chia sẻ hình ảnh"
          presentation="modal"
          showDivider
          onBack={() => router.back()}
        />
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            Chưa có câu Kinh Thánh được chọn để tạo ảnh.
          </Text>
          <AppButton label="Quay lại" onPress={() => router.back()} size="sm" />
        </View>
      </View>
    );
  }

  const previewVerseText = shareDraft.verses.map((v) => v.text).join(" ");
  const previewReference = formatBibleReference(
    shareDraft.bookId,
    shareDraft.chapter,
    shareDraft.verses.map((v) => v.verse)
  );

  const handleSelectPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast("Cần quyền thư viện ảnh để chọn nền từ máy", "error");
      return;
    }

    // Không dùng allowsEditing của hệ thống (iOS ép cắt vuông 1:1) — mở module cắt ảnh riêng hỗ trợ mọi tỷ lệ
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 1,
    });

    if (!res.canceled && res.assets[0]?.uri) {
      const asset = res.assets[0];
      setSourcePhoto({
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
      });
      setCropInitialMode(ratio);
      setCropModalOpen(true);
    }
  };

  const handleOpenRecrop = (modeOverride?: CropModeId) => {
    if (!sourcePhoto) {
      void handleSelectPhoto();
      return;
    }
    setCropInitialMode(modeOverride ?? ratio);
    setCropModalOpen(true);
  };

  const handleConfirmCrop = (result: PhotoCropResult) => {
    if (
      croppedTempUriRef.current &&
      croppedTempUriRef.current !== result.uri
    ) {
      cleanupTempImage(croppedTempUriRef.current);
    }
    croppedTempUriRef.current = result.uri;
    setCustomPhotoUri(result.uri);
    setLastCropMode(result.cropMode);
    setTemplateId("photo");
    if (result.syncedShareRatio) {
      setRatio(result.syncedShareRatio);
    }
    setCropModalOpen(false);
  };

  const handleToggleSeasonalTheme = () => {
    const next = !useSeasonalTheme;
    setUseSeasonalTheme(next);
    if (!next && templateId === "seasonal") {
      setTemplateId("ivory");
    } else if (next) {
      setTemplateId("seasonal");
    }
  };

  const handleExport = async (mode: "share" | "save") => {
    if (busyAction) return;
    setBusyAction(mode);
    let tempUri: string | null = null;

    try {
      tempUri = await captureVerseCardImage(cardRef, {
        width: ratioMeta.exportWidth,
        height: ratioMeta.exportHeight,
      });

      if (mode === "share") {
        await shareCapturedImage(tempUri);
      } else {
        await saveCapturedImageToGallery(tempUri);
        showToast("Đã lưu hình ảnh vào thư viện");
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Không thể tạo hình ảnh lúc này.";
      showToast(msg, "error");
    } finally {
      cleanupTempImage(tempUri);
      setBusyAction(null);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="Chia sẻ hình ảnh"
        presentation="modal"
        showDivider
        onBack={() => router.back()}
        helpVariant="question"
        helpTitle="Tùy chỉnh hình ảnh"
        helpItems={[
          {
            label: "Nội dung trên ảnh",
            description:
              "Mỗi ảnh luôn tự động đi kèm câu gốc, địa chỉ Kinh Thánh tiếng Việt chuẩn và thời gian chia sẻ.",
          },
          {
            label: "Mẫu nền & Bật/tắt Mùa lễ",
            description:
              "Bạn có thể bật hoặc tắt nút Mùa lễ ngay tại đây để tạo thiệp trung tính dùng quanh năm mà không thay đổi giao diện chung của ứng dụng.",
          },
          {
            label: "Cắt ảnh riêng từ máy",
            description:
              "Chọn ảnh từ thư viện rồi cắt bằng trình cắt riêng theo tỷ lệ 1:1, 4:5, 9:16, 3:4, 16:9 hoặc Tự do (kèm xoay, lật và xem trước khung chữ).",
          },
          {
            label: "Khung ảnh",
            description:
              "Vuông 1:1 phù hợp gửi tin nhắn, 4:5 đẹp khi đăng bài, 9:16 vừa trọn màn hình dọc.",
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Live Preview Stage */}
        <View
          style={[
            styles.previewStage,
            {
              backgroundColor: theme.surfaceLow,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.cardShadow}>
            <VerseShareCard
              ref={cardRef}
              payload={shareDraft}
              templateId={templateId}
              seasonId={effectiveSeasonId}
              customPhotoUri={customPhotoUri}
              ratio={ratio}
              fontScale={fontScale}
              textAlign={textAlign}
              dateFormat={dateFormat}
              showBrand={showBrand}
              sharedAt={sharedAt}
              cardWidth={previewCardWidth}
            />
          </View>
        </View>

        {/* Controls Panel */}
        <View
          style={[
            styles.controlsCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          {/* 1. Templates */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
              Mẫu nền
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.templateScroll}
            >
              {templates.map((tpl) => {
                const active = templateId === tpl.id;
                const isPhoto = tpl.id === "photo";
                return (
                  <AppPressable
                    key={tpl.id}
                    onPress={() => {
                      if (isPhoto) {
                        if (customPhotoUri && templateId !== "photo") {
                          setTemplateId("photo");
                        } else {
                          void handleSelectPhoto();
                        }
                      } else {
                        setTemplateId(tpl.id);
                      }
                    }}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityLabel={`Mẫu nền ${tpl.label}`}
                    style={styles.templateItem}
                  >
                    <View
                      style={[
                        styles.templateSwatch,
                        {
                          backgroundColor: tpl.swatchColor,
                          borderColor: active ? theme.secondary : theme.border,
                        },
                      ]}
                    >
                      {isPhoto ? (
                        <ImagePlus size={18} color="#ffffff" />
                      ) : active ? (
                        <Check size={18} color={tpl.accentColor} />
                      ) : null}
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.templateLabel,
                        {
                          fontFamily: active
                            ? FONT_FAMILY.sansBold
                            : FONT_FAMILY.sansMedium,
                          color: active ? theme.primary : theme.textSubtle,
                        },
                      ]}
                    >
                      {tpl.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </ScrollView>

            {/* Thanh cắt lại / đổi ảnh khi đang dùng nền Ảnh từ máy */}
            {templateId === "photo" && sourcePhoto ? (
              <View style={styles.photoToolsRow}>
                <AppPressable
                  onPress={() => handleOpenRecrop(ratio)}
                  haptic="selection"
                  accessibilityRole="button"
                  accessibilityLabel="Mở trình cắt ảnh riêng để căn lại khung ảnh nền"
                  style={[
                    styles.photoToolBtn,
                    {
                      backgroundColor:
                        lastCropMode && lastCropMode !== ratio
                          ? theme.secondarySoft
                          : theme.surfaceContainer,
                      borderColor:
                        lastCropMode && lastCropMode !== ratio
                          ? theme.secondary
                          : theme.borderSubtle,
                    },
                  ]}
                >
                  <Crop
                    size={15}
                    color={
                      lastCropMode && lastCropMode !== ratio
                        ? theme.secondary
                        : theme.primary
                    }
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.photoToolLabel,
                      { color: theme.primary },
                    ]}
                  >
                    {lastCropMode && lastCropMode !== ratio
                      ? `Cắt lại theo ${ratio}`
                      : "Cắt lại ảnh"}
                  </Text>
                </AppPressable>

                <AppPressable
                  onPress={() => void handleSelectPhoto()}
                  haptic="selection"
                  accessibilityRole="button"
                  accessibilityLabel="Chọn ảnh khác từ thư viện"
                  style={[
                    styles.photoToolBtn,
                    {
                      backgroundColor: theme.surfaceContainer,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <ImagePlus size={15} color={theme.primary} />
                  <Text
                    numberOfLines={1}
                    style={[styles.photoToolLabel, { color: theme.primary }]}
                  >
                    Đổi ảnh khác
                  </Text>
                </AppPressable>
              </View>
            ) : null}
          </View>

          {/* 2. Aspect Ratio */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
              Khung ảnh
            </Text>
            <View style={styles.rowGap8}>
              {SHARE_RATIO_OPTIONS.map((opt) => {
                const active = ratio === opt.id;
                return (
                  <AppPressable
                    key={opt.id}
                    onPress={() => setRatio(opt.id)}
                    haptic="selection"
                    style={[
                      styles.ratioBtn,
                      {
                        backgroundColor: active
                          ? theme.primary
                          : theme.surfaceContainer,
                      },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.85}
                      style={[
                        styles.ratioLabel,
                        { color: active ? theme.onPrimary : theme.text },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </View>
          </View>

          {/* 3. Font Size & Alignment */}
          <View style={styles.fontAlignRow}>
            <View
              style={[
                styles.segmentedTrack,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              {(
                [
                  { id: "small", label: "Nhỏ" },
                  { id: "medium", label: "Vừa" },
                  { id: "large", label: "Lớn" },
                ] as const
              ).map((s) => {
                const active = fontScale === s.id;
                return (
                  <AppPressable
                    key={s.id}
                    onPress={() => setFontScale(s.id)}
                    haptic="selection"
                    style={[
                      styles.segmentBtn,
                      {
                        backgroundColor: active ? theme.card : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          fontFamily: active
                            ? FONT_FAMILY.sansBold
                            : FONT_FAMILY.sansMedium,
                          color: active ? theme.primary : theme.textMuted,
                        },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </View>

            <View
              style={[
                styles.alignTrack,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              {(
                [
                  { id: "left", icon: AlignLeft, label: "Căn trái" },
                  { id: "center", icon: AlignCenter, label: "Căn giữa" },
                ] as const
              ).map((a) => {
                const Icon = a.icon;
                const active = textAlign === a.id;
                return (
                  <AppPressable
                    key={a.id}
                    onPress={() => setTextAlign(a.id)}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityLabel={a.label}
                    style={[
                      styles.alignBtn,
                      {
                        backgroundColor: active ? theme.card : "transparent",
                      },
                    ]}
                  >
                    <Icon
                      size={16}
                      color={active ? theme.primary : theme.textMuted}
                    />
                  </AppPressable>
                );
              })}
            </View>
          </View>

          {/* 4. Timestamp Format, Brand & Seasonal Toggle */}
          <View style={styles.toggleRow}>
            <AppPressable
              onPress={() =>
                setDateFormat((prev) =>
                  prev === "compact" ? "full" : "compact"
                )
              }
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Đổi định dạng thời gian chia sẻ"
              style={[
                styles.toggleChip,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              <CalendarClock size={15} color={theme.secondary} />
              <Text
                numberOfLines={1}
                style={[styles.toggleLabel, { color: theme.primary }]}
              >
                {dateFormat === "compact" ? "Ngày gọn" : "Có thứ"}
              </Text>
            </AppPressable>

            <AppPressable
              onPress={() => setShowBrand((prev) => !prev)}
              haptic="selection"
              accessibilityRole="button"
              accessibilityState={{ selected: showBrand }}
              accessibilityLabel="Bật hoặc tắt nhãn Trung Tín trên ảnh"
              style={[
                styles.toggleChip,
                {
                  backgroundColor: showBrand
                    ? theme.secondarySoft
                    : theme.surfaceContainer,
                },
              ]}
            >
              <Tag
                size={15}
                color={showBrand ? theme.secondary : theme.textSubtle}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.toggleLabel,
                  { color: showBrand ? theme.primary : theme.textMuted },
                ]}
              >
                Nhãn Trung Tín
              </Text>
            </AppPressable>

            {hasActiveSeason ? (
              <AppPressable
                onPress={handleToggleSeasonalTheme}
                haptic="selection"
                accessibilityRole="button"
                accessibilityState={{ selected: useSeasonalTheme }}
                accessibilityLabel="Bật hoặc tắt giao diện mùa lễ trên ảnh chia sẻ"
                style={[
                  styles.toggleChip,
                  {
                    backgroundColor: useSeasonalTheme
                      ? theme.secondarySoft
                      : theme.surfaceContainer,
                  },
                ]}
              >
                <Sparkles
                  size={15}
                  color={useSeasonalTheme ? theme.secondary : theme.textSubtle}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.toggleLabel,
                    {
                      color: useSeasonalTheme
                        ? theme.primary
                        : theme.textMuted,
                    },
                  ]}
                >
                  Mùa lễ
                </Text>
              </AppPressable>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: Math.max(insets.bottom, 16),
            backgroundColor: theme.card,
            borderTopColor: theme.borderSubtle,
          },
        ]}
      >
        <AppButton
          label="Lưu ảnh"
          variant="soft"
          icon={<Download size={17} color={theme.primary} />}
          loading={busyAction === "save"}
          disabled={busyAction !== null}
          onPress={() => void handleExport("save")}
          style={styles.saveBtn}
        />
        <AppButton
          label="Chia sẻ ngay"
          variant="primary"
          icon={<Share2 size={17} color={theme.onPrimary} />}
          loading={busyAction === "share"}
          disabled={busyAction !== null}
          onPress={() => void handleExport("share")}
          style={styles.shareBtn}
        />
      </View>

      <PhotoCropModal
        visible={cropModalOpen}
        sourceUri={sourcePhoto?.uri ?? null}
        sourceWidth={sourcePhoto?.width}
        sourceHeight={sourcePhoto?.height}
        initialMode={cropInitialMode}
        previewVerseText={previewVerseText}
        previewReference={previewReference}
        onCancel={() => setCropModalOpen(false)}
        onConfirm={handleConfirmCrop}
        onError={(msg) => showToast(msg, "error")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  photoToolsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  photoToolBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 10,
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
  },
  photoToolLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },
  emptyText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 15,
    textAlign: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    gap: 16,
  },
  previewStage: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  cardShadow: {
    shadowColor: "#1b1d0e",
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  controlsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 16,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  templateScroll: {
    gap: 10,
    paddingVertical: 2,
  },
  templateItem: {
    alignItems: "center",
    gap: 5,
    width: 70,
  },
  templateSwatch: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  templateLabel: {
    fontSize: 11,
    textAlign: "center",
  },
  rowGap8: {
    flexDirection: "row",
    gap: 8,
  },
  ratioBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  ratioLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  fontAlignRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  segmentedTrack: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  segmentText: {
    fontSize: 12,
  },
  alignTrack: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  alignBtn: {
    width: 38,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  toggleChip: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  toggleLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 12,
  },
  saveBtn: {
    flex: 1,
  },
  shareBtn: {
    flex: 1.3,
  },
});
