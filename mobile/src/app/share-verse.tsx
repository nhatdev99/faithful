import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  AlignCenter,
  AlignLeft,
  CalendarClock,
  Check,
  Download,
  ImagePlus,
  Share2,
  Tag,
} from "lucide-react-native";
import React, { useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { VerseShareCard } from "../components/share/VerseShareCard";
import { AppButton } from "../components/ui/AppButton";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { useTheme } from "../components/ui/ThemeContext";
import { useToast } from "../components/ui/ToastContext";
import {
  SHARE_RATIO_OPTIONS,
  SHARE_TEMPLATES,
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
  ShareDateFormat,
  ShareFontScale,
  ShareRatio,
  ShareTemplateId,
  ShareTextAlign,
} from "../types";

export default function ShareVerseScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const shareDraft = useBibleReaderStore((s) => s.shareDraft);

  const [templateId, setTemplateId] = useState<ShareTemplateId>("ivory");
  const [customPhotoUri, setCustomPhotoUri] = useState<string | null>(null);
  const [ratio, setRatio] = useState<ShareRatio>("1:1");
  const [fontScale, setFontScale] = useState<ShareFontScale>("medium");
  const [textAlign, setTextAlign] = useState<ShareTextAlign>("left");
  const [dateFormat, setDateFormat] = useState<ShareDateFormat>("compact");
  const [showBrand, setShowBrand] = useState<boolean>(true);
  const [sharedAt] = useState<Date>(() => new Date());
  const [busyAction, setBusyAction] = useState<"share" | "save" | null>(null);

  const cardRef = useRef<React.ComponentRef<typeof View>>(null);

  const ratioMeta = useMemo(
    () =>
      SHARE_RATIO_OPTIONS.find((r) => r.id === ratio) ?? SHARE_RATIO_OPTIONS[0],
    [ratio]
  );

  // Giữ khung xem trước vừa vặn gọn gàng trên mọi cỡ màn hình (kể cả tỷ lệ cao 9:16)
  const previewCardWidth = useMemo(() => {
    const maxWidth = Math.min(screenWidth - 40, 360);
    const maxHeight = Math.min(screenHeight * 0.44, 380);
    const widthFromHeight = Math.floor(maxHeight * ratioMeta.aspectRatio);
    return Math.max(200, Math.min(maxWidth, widthFromHeight));
  }, [screenWidth, screenHeight, ratioMeta.aspectRatio]);

  if (!shareDraft || shareDraft.verses.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        <ScreenHeader title="Chia sẻ hình ảnh" onBack={() => router.back()} />
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            gap: 14,
          }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY.sansMedium,
              fontSize: 15,
              color: theme.textMuted,
              textAlign: "center",
            }}
          >
            Chưa có câu Kinh Thánh được chọn để tạo ảnh.
          </Text>
          <AppButton label="Quay lại" onPress={() => router.back()} size="sm" />
        </View>
      </View>
    );
  }

  const handleSelectPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast("Cần quyền thư viện ảnh để chọn nền từ máy", "error");
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.9,
    });

    if (!res.canceled && res.assets[0]?.uri) {
      setCustomPhotoUri(res.assets[0].uri);
      setTemplateId("photo");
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
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScreenHeader
        title="Chia sẻ hình ảnh"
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
            label: "Mẫu nền",
            description:
              "Chọn 1 trong 5 màu nền có sẵn hoặc chọn ảnh trực tiếp từ thư viện điện thoại.",
          },
          {
            label: "Khung ảnh",
            description:
              "Vuông 1:1 phù hợp gửi tin nhắn, 4:5 đẹp khi đăng bài, 9:16 vừa trọn màn hình dọc.",
          },
          {
            label: "Lưu ảnh & Chia sẻ",
            description:
              "Lưu trực tiếp vào thư viện ảnh hoặc gửi ngay sang ứng dụng nhắn tin và mạng xã hội.",
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 24,
          gap: 18,
        }}
      >
        {/* Live Preview Stage */}
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 14,
            backgroundColor: theme.surfaceLow,
            borderRadius: 20,
          }}
        >
          <View
            style={{
              shadowColor: "#1b1d0e",
              shadowOpacity: 0.16,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 10 },
              elevation: 8,
            }}
          >
            <VerseShareCard
              ref={cardRef}
              payload={shareDraft}
              templateId={templateId}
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

        {/* Controls Panel (clean, compact, zero explanatory clutter) */}
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 20,
            padding: 16,
            gap: 16,
          }}
        >
          {/* 1. Templates */}
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 13,
                color: theme.textMuted,
              }}
            >
              Mẫu nền
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 10, paddingVertical: 2 }}
            >
              {SHARE_TEMPLATES.map((tpl) => {
                const active = templateId === tpl.id;
                const isPhoto = tpl.id === "photo";
                return (
                  <Pressable
                    key={tpl.id}
                    onPress={() => {
                      if (isPhoto) {
                        void handleSelectPhoto();
                      } else {
                        setTemplateId(tpl.id);
                      }
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Mẫu nền ${tpl.label}`}
                    style={{ alignItems: "center", gap: 5 }}
                  >
                    <View
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 14,
                        backgroundColor: tpl.swatchColor,
                        borderWidth: 2,
                        borderColor: active ? theme.secondary : theme.border,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {isPhoto ? (
                        <ImagePlus size={18} color="#ffffff" />
                      ) : active ? (
                        <Check size={18} color={tpl.accentColor} />
                      ) : null}
                    </View>
                    <Text
                      style={{
                        fontFamily: active
                          ? FONT_FAMILY.sansBold
                          : FONT_FAMILY.sansMedium,
                        fontSize: 11,
                        color: active ? theme.primary : theme.textSubtle,
                      }}
                    >
                      {tpl.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* 2. Aspect Ratio */}
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 13,
                color: theme.textMuted,
              }}
            >
              Khung ảnh
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {SHARE_RATIO_OPTIONS.map((opt) => {
                const active = ratio === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => setRatio(opt.id)}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 10,
                      backgroundColor: active
                        ? theme.primary
                        : theme.surfaceContainer,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: FONT_FAMILY.sansSemiBold,
                        fontSize: 12,
                        color: active ? theme.onPrimary : theme.text,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 3. Font Size & Alignment */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                backgroundColor: theme.surfaceContainer,
                borderRadius: 10,
                padding: 3,
              }}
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
                  <Pressable
                    key={s.id}
                    onPress={() => setFontScale(s.id)}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      borderRadius: 8,
                      backgroundColor: active ? theme.card : "transparent",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: active
                          ? FONT_FAMILY.sansBold
                          : FONT_FAMILY.sansMedium,
                        fontSize: 12,
                        color: active ? theme.primary : theme.textMuted,
                      }}
                    >
                      {s.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={{
                flexDirection: "row",
                backgroundColor: theme.surfaceContainer,
                borderRadius: 10,
                padding: 3,
                gap: 2,
              }}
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
                  <Pressable
                    key={a.id}
                    onPress={() => setTextAlign(a.id)}
                    accessibilityRole="button"
                    accessibilityLabel={a.label}
                    style={{
                      width: 38,
                      height: 34,
                      borderRadius: 8,
                      backgroundColor: active ? theme.card : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon
                      size={16}
                      color={active ? theme.primary : theme.textMuted}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 4. Timestamp Format & Brand Toggle */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={() =>
                setDateFormat((prev) =>
                  prev === "compact" ? "full" : "compact"
                )
              }
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 10,
                paddingHorizontal: 10,
                borderRadius: 10,
                backgroundColor: theme.surfaceContainer,
              }}
            >
              <CalendarClock size={15} color={theme.secondary} />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 12,
                  color: theme.primary,
                }}
              >
                {dateFormat === "compact" ? "Ngày gọn" : "Có thứ"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowBrand((prev) => !prev)}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 10,
                paddingHorizontal: 10,
                borderRadius: 10,
                backgroundColor: showBrand
                  ? theme.secondarySoft
                  : theme.surfaceContainer,
              }}
            >
              <Tag
                size={15}
                color={showBrand ? theme.secondary : theme.textSubtle}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 12,
                  color: showBrand ? theme.primary : theme.textMuted,
                }}
              >
                Nhãn Trung Tín
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: Math.max(insets.bottom, 16),
          backgroundColor: theme.card,
          borderTopWidth: 1,
          borderTopColor: theme.borderSubtle,
          flexDirection: "row",
          gap: 12,
        }}
      >
        <AppButton
          label="Lưu ảnh"
          variant="soft"
          icon={<Download size={17} color={theme.primary} />}
          loading={busyAction === "save"}
          disabled={busyAction !== null}
          onPress={() => void handleExport("save")}
          style={{ flex: 1 }}
        />
        <AppButton
          label="Chia sẻ ngay"
          variant="primary"
          icon={<Share2 size={17} color={theme.onPrimary} />}
          loading={busyAction === "share"}
          disabled={busyAction !== null}
          onPress={() => void handleExport("share")}
          style={{ flex: 1.3 }}
        />
      </View>
    </View>
  );
}
