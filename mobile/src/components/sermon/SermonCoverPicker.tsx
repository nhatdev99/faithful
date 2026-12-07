import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import {
  Check,
  Crop,
  ImagePlus,
  Palette,
  Sparkles,
  Trash2,
} from "lucide-react-native";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SERMON_COVER_PRESETS } from "../../constants/sermon-presets";
import { FONT_FAMILY } from "../../constants/theme";
import { persistSermonCoverImage } from "../../services/sermon-media-service";
import { SermonCoverPresetId } from "../../types";
import { PhotoCropModal, PhotoCropResult } from "../share/PhotoCropModal";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";
import { useToast } from "../ui/ToastContext";
import { SermonCoverBanner } from "./SermonCoverBanner";

interface SermonCoverPickerProps {
  coverImageUri: string | null;
  coverPreset: SermonCoverPresetId | null;
  onChangeCover: (next: {
    coverImageUri: string | null;
    coverPreset: SermonCoverPresetId | null;
  }) => void;
}

/**
 * Trình chọn & cắt ảnh bìa bài giảng:
 * - Chọn ảnh từ máy -> mở PhotoCropModal (mặc định tỷ lệ ngang 16:9 chuẩn blog) -> lưu bền vững.
 * - Hoặc chọn nhanh 1 trong 6 mẫu ảnh bìa nghệ thuật Sacred Grace tích hợp sẵn.
 */
export function SermonCoverPicker({
  coverImageUri,
  coverPreset,
  onChangeCover,
}: SermonCoverPickerProps) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [showPresets, setShowPresets] = useState(false);
  const [cropState, setCropState] = useState<{
    visible: boolean;
    uri: string | null;
    width?: number;
    height?: number;
  }>({ visible: false, uri: null });

  const hasCover = Boolean(coverImageUri || coverPreset);

  const handlePickFromLibrary = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast(
          "Vui lòng cấp quyền thư viện ảnh trong Cài đặt để chọn ảnh bìa.",
          "error"
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      setCropState({
        visible: true,
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
      });
    } catch {
      showToast("Không thể mở thư viện ảnh.", "error");
    }
  };

  const handleConfirmCrop = async (result: PhotoCropResult) => {
    setCropState({ visible: false, uri: null });
    const persisted = await persistSermonCoverImage(result.uri);
    onChangeCover({ coverImageUri: persisted, coverPreset: null });
    setShowPresets(false);
    showToast("Đã gắn ảnh bìa bài giảng");
  };

  const handleSelectPreset = (id: SermonCoverPresetId) => {
    onChangeCover({ coverImageUri: null, coverPreset: id });
  };

  const handleRemoveCover = () => {
    onChangeCover({ coverImageUri: null, coverPreset: null });
    setShowPresets(false);
  };

  return (
    <View style={styles.wrap}>
      {hasCover ? (
        <SermonCoverBanner
          coverImageUri={coverImageUri}
          coverPreset={coverPreset}
          height={186}
          borderRadius={16}
          showPresetLabel={!coverImageUri}
          bottomScrim
        >
          <View style={styles.floatingBar}>
            <AppPressable
              onPress={() => void handlePickFromLibrary()}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Đổi ảnh bìa từ máy"
              style={styles.floatingPill}
            >
              <ImagePlus size={14} color="#ffffff" />
              <Text style={styles.floatingPillText}>Đổi ảnh</Text>
            </AppPressable>

            {coverImageUri ? (
              <AppPressable
                onPress={() =>
                  setCropState({ visible: true, uri: coverImageUri })
                }
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Cắt lại ảnh bìa"
                style={styles.floatingPill}
              >
                <Crop size={14} color="#ffffff" />
                <Text style={styles.floatingPillText}>Cắt lại</Text>
              </AppPressable>
            ) : null}

            <AppPressable
              onPress={() => setShowPresets((p) => !p)}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Chọn bìa gợi ý"
              style={styles.floatingPill}
            >
              <Palette size={14} color="#ffffff" />
              <Text style={styles.floatingPillText}>Bìa mẫu</Text>
            </AppPressable>

            <AppPressable
              onPress={handleRemoveCover}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Gỡ ảnh bìa"
              style={[styles.floatingPill, styles.floatingDanger]}
            >
              <Trash2 size={14} color="#ffd6d6" />
            </AppPressable>
          </View>
        </SermonCoverBanner>
      ) : (
        <View
          style={[
            styles.emptyBar,
            {
              backgroundColor: theme.surfaceLow,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.emptyLeft}>
            <ImagePlus size={17} color={theme.secondary} />
            <Text style={[styles.emptyTitle, { color: theme.primary }]}>
              Ảnh bìa bài giảng
            </Text>
          </View>
          <View style={styles.emptyActions}>
            <AppPressable
              onPress={() => void handlePickFromLibrary()}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Chọn ảnh từ máy"
              style={[
                styles.emptyBtn,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.emptyBtnText, { color: theme.primary }]}>
                Chọn từ máy
              </Text>
            </AppPressable>

            <AppPressable
              onPress={() => setShowPresets((p) => !p)}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Chọn bìa gợi ý"
              style={[
                styles.emptyBtn,
                {
                  backgroundColor: showPresets
                    ? theme.primary
                    : theme.secondarySoft,
                  borderColor: showPresets
                    ? theme.primary
                    : theme.borderSubtle,
                },
              ]}
            >
              <Sparkles
                size={13}
                color={showPresets ? theme.onPrimary : theme.secondary}
              />
              <Text
                style={[
                  styles.emptyBtnText,
                  { color: showPresets ? theme.onPrimary : theme.secondary },
                ]}
              >
                Bìa gợi ý
              </Text>
            </AppPressable>
          </View>
        </View>
      )}

      {showPresets ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsScroll}
        >
          {SERMON_COVER_PRESETS.map((preset) => {
            const active = !coverImageUri && coverPreset === preset.id;
            return (
              <AppPressable
                key={preset.id}
                onPress={() => handleSelectPreset(preset.id)}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel={`Chọn bìa ${preset.name}`}
                style={[
                  styles.presetCard,
                  {
                    borderColor: active ? theme.secondary : "transparent",
                    borderWidth: active ? 2.5 : 1,
                  },
                ]}
              >
                <LinearGradient
                  colors={[...preset.colors]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.presetGradient}
                >
                  {active ? (
                    <View style={styles.presetCheck}>
                      <Check size={12} color="#00003c" strokeWidth={2.8} />
                    </View>
                  ) : null}
                  <Text
                    numberOfLines={1}
                    style={[styles.presetChipText, { color: preset.textColor }]}
                  >
                    {preset.name}
                  </Text>
                </LinearGradient>
              </AppPressable>
            );
          })}
        </ScrollView>
      ) : null}

      <PhotoCropModal
        visible={cropState.visible}
        sourceUri={cropState.uri}
        sourceWidth={cropState.width}
        sourceHeight={cropState.height}
        initialMode="16:9"
        onCancel={() => setCropState({ visible: false, uri: null })}
        onConfirm={(res) => void handleConfirmCrop(res)}
        onError={(msg) => showToast(msg, "error")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  emptyBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
    flexWrap: "wrap",
  },
  emptyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13.5,
  },
  emptyActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  emptyBtnText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  floatingBar: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  floatingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(10, 14, 38, 0.62)",
  },
  floatingDanger: {
    paddingHorizontal: 8,
  },
  floatingPillText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11.5,
    color: "#ffffff",
  },
  presetsScroll: {
    gap: 10,
    paddingVertical: 2,
  },
  presetCard: {
    width: 122,
    height: 68,
    borderRadius: 12,
    overflow: "hidden",
  },
  presetGradient: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 8,
  },
  presetCheck: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#f2d28b",
    alignItems: "center",
    justifyContent: "center",
  },
  presetChipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11,
  },
});
