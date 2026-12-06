import { useFocusEffect, useRouter } from "expo-router";
import { Download, Upload, X } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { AppButton } from "../components/ui/AppButton";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { useTheme } from "../components/ui/ThemeContext";
import { useToast } from "../components/ui/ToastContext";
import { FONT_FAMILY } from "../constants/theme";
import {
  applyBackupPayload,
  buildBackupPayload,
  exportBackupFile,
  pickBackupFile,
  RestoreMode,
} from "../services/backup-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import { BackupPayload } from "../types";
import { formatShortDateVi } from "../utils/date-format";

export default function BackupScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const router = useRouter();
  const bumpDataRevision = useBibleReaderStore((s) => s.bumpDataRevision);

  const [stats, setStats] = useState({
    verses: 0,
    notes: 0,
    sermons: 0,
    highlights: 0,
    readDays: 0,
  });
  const [working, setWorking] = useState<"export" | "import" | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    fileName: string;
    payload: BackupPayload;
  } | null>(null);

  const loadStats = useCallback(async () => {
    const payload = await buildBackupPayload();
    setStats({
      verses: payload.data.verseCollections.length,
      notes: payload.data.notes.length,
      sermons: payload.data.sermons.length,
      highlights: payload.data.highlights.length,
      readDays: payload.data.streak?.totalReadDays ?? 0,
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadStats();
    }, [loadStats])
  );

  const handleExport = async () => {
    setWorking("export");
    try {
      await exportBackupFile();
      showToast("Đã tạo tệp sao lưu");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Không thể tạo bản sao lưu",
        "error"
      );
    } finally {
      setWorking(null);
    }
  };

  const handlePickImport = async () => {
    setWorking("import");
    try {
      const picked = await pickBackupFile();
      if (picked) {
        setPendingRestore(picked);
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Không thể đọc tệp sao lưu",
        "error"
      );
    } finally {
      setWorking(null);
    }
  };

  const handleApplyRestore = async (mode: RestoreMode) => {
    if (!pendingRestore) return;
    setWorking("import");
    try {
      await applyBackupPayload(pendingRestore.payload, mode);
      bumpDataRevision();
      setPendingRestore(null);
      await loadStats();
      showToast("Đã khôi phục dữ liệu thành công");
    } catch {
      showToast("Không thể khôi phục tệp này", "error");
    } finally {
      setWorking(null);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScreenHeader
        title="Sao lưu & Khôi phục"
        onBack={() => router.back()}
        helpTitle="Sao lưu & Khôi phục"
        helpItems={[
          {
            label: "Lưu bản sao",
            description:
              "Đóng gói toàn bộ câu gốc, ghi chú, bài giảng, đánh dấu và chuỗi ngày đọc thành một tệp để lưu vào điện thoại hoặc gửi cất giữ.",
          },
          {
            label: "Khôi phục từ tệp",
            description:
              "Chọn tệp sao lưu đã cất trước đó để lấy lại dữ liệu. Bạn có thể chọn Gộp thêm vào dữ liệu hiện có hoặc Thay thế toàn bộ.",
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 6,
          paddingBottom: 32,
          gap: 18,
        }}
      >
        {/* Summary Grid */}
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 20,
            padding: 20,
            gap: 14,
          }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY.serifBold,
              fontSize: 18,
              color: theme.primary,
            }}
          >
            Dữ liệu hiện có trên máy
          </Text>

          <View style={{ gap: 10 }}>
            {[
              { label: "Câu gốc đã lưu", value: stats.verses },
              { label: "Ghi chú", value: stats.notes },
              { label: "Bài giảng cá nhân", value: stats.sermons },
              { label: "Câu đánh dấu màu", value: stats.highlights },
              { label: "Tổng số ngày đọc", value: stats.readDays },
            ].map((row) => (
              <View
                key={row.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 6,
                  borderBottomWidth: 1,
                  borderBottomColor: theme.borderSubtle,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 14,
                    color: theme.textMuted,
                  }}
                >
                  {row.label}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 17,
                    color: theme.primary,
                  }}
                >
                  {row.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Clean 2-Button Actions (zero clutter below buttons) */}
        <View style={{ gap: 12 }}>
          <AppButton
            label="Lưu bản sao"
            icon={<Download size={18} color={theme.onPrimary} />}
            loading={working === "export"}
            disabled={working !== null}
            onPress={() => void handleExport()}
          />
          <AppButton
            label="Khôi phục từ tệp"
            variant="soft"
            icon={<Upload size={18} color={theme.primary} />}
            loading={working === "import"}
            disabled={working !== null}
            onPress={() => void handlePickImport()}
          />
        </View>
      </ScrollView>

      {/* Restore Mode Confirmation Modal */}
      <Modal
        visible={Boolean(pendingRestore)}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingRestore(null)}
      >
        <Pressable
          onPress={() => setPendingRestore(null)}
          style={{
            flex: 1,
            backgroundColor: theme.scrim,
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 380,
              backgroundColor: theme.card,
              borderRadius: 20,
              padding: 22,
              gap: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 18,
                  color: theme.primary,
                }}
              >
                Xác nhận khôi phục
              </Text>
              <Pressable
                onPress={() => setPendingRestore(null)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={theme.textMuted} />
              </Pressable>
            </View>

            {pendingRestore ? (
              <View
                style={{
                  backgroundColor: theme.surfaceLow,
                  borderRadius: 14,
                  padding: 14,
                  gap: 6,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 14,
                    color: theme.primary,
                  }}
                >
                  {pendingRestore.fileName}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 13,
                    color: theme.textMuted,
                  }}
                >
                  Ngày tạo: {formatShortDateVi(pendingRestore.payload.exportedAt)}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansRegular,
                    fontSize: 13,
                    color: theme.textMuted,
                  }}
                >
                  {pendingRestore.payload.data.verseCollections.length} câu gốc •{" "}
                  {pendingRestore.payload.data.notes.length} ghi chú •{" "}
                  {pendingRestore.payload.data.sermons.length} bài giảng
                </Text>
              </View>
            ) : null}

            <View style={{ gap: 10 }}>
              <AppButton
                label="Gộp thêm vào dữ liệu hiện có"
                onPress={() => void handleApplyRestore("merge")}
                loading={working === "import"}
              />
              <AppButton
                label="Thay thế toàn bộ dữ liệu"
                variant="danger"
                onPress={() => void handleApplyRestore("replace")}
                disabled={working !== null}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
