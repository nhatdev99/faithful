import { useFocusEffect, useRouter } from "expo-router";
import { Download, Upload, X } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/ui/AppButton";
import { AppPressable } from "../components/ui/AppPressable";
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
  const bumpAllDomains = useBibleReaderStore((s) => s.bumpAllDomains);
  const loadStreak = useBibleReaderStore((s) => s.loadStreak);

  const [stats, setStats] = useState({
    verses: 0,
    notes: 0,
    sermons: 0,
    highlights: 0,
    checkins: 0,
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
      checkins: payload.data.devotionCheckins?.length ?? 0,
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
      await loadStreak();
      bumpAllDomains();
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
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="Sao lưu & Khôi phục"
        showDivider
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

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Summary Grid */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: theme.primary }]}>
            Dữ liệu hiện có trên máy
          </Text>

          <View style={styles.rowsGap}>
            {[
              { label: "Câu gốc đã lưu", value: stats.verses },
              { label: "Ghi chú", value: stats.notes },
              { label: "Bài giảng cá nhân", value: stats.sermons },
              { label: "Câu đánh dấu màu", value: stats.highlights },
              { label: "Check-in & Nhật ký", value: stats.checkins },
              { label: "Tổng số ngày đọc", value: stats.readDays },
            ].map((row) => (
              <View
                key={row.label}
                style={[
                  styles.statRow,
                  { borderBottomColor: theme.borderSubtle },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                  {row.label}
                </Text>
                <Text style={[styles.statValue, { color: theme.primary }]}>
                  {row.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actionsStack}>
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
          style={[styles.modalBackdrop, { backgroundColor: theme.scrim }]}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[styles.modalCard, { backgroundColor: theme.card }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.primary }]}>
                Xác nhận khôi phục
              </Text>
              <AppPressable
                onPress={() => setPendingRestore(null)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={theme.textMuted} />
              </AppPressable>
            </View>

            {pendingRestore ? (
              <View
                style={[
                  styles.fileInfoBox,
                  { backgroundColor: theme.surfaceLow },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.fileName, { color: theme.primary }]}
                >
                  {pendingRestore.fileName}
                </Text>
                <Text style={[styles.fileDate, { color: theme.textMuted }]}>
                  Ngày tạo:{" "}
                  {formatShortDateVi(pendingRestore.payload.exportedAt)}
                </Text>
                <Text style={[styles.fileMeta, { color: theme.textMuted }]}>
                  {pendingRestore.payload.data.verseCollections.length} câu gốc
                  {" • "}
                  {pendingRestore.payload.data.notes.length} ghi chú{" • "}
                  {pendingRestore.payload.data.sermons.length} bài giảng
                  {pendingRestore.payload.data.devotionCheckins?.length
                    ? ` • ${pendingRestore.payload.data.devotionCheckins.length} check-in`
                    : ""}
                </Text>
              </View>
            ) : null}

            <View style={styles.modalActions}>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 18,
  },
  summaryCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
  },
  rowsGap: {
    gap: 10,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  statLabel: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 14,
  },
  statValue: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  actionsStack: {
    gap: 12,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    padding: 22,
    gap: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
  },
  fileInfoBox: {
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  fileName: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
  },
  fileDate: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
  },
  fileMeta: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13,
  },
  modalActions: {
    gap: 10,
  },
});
