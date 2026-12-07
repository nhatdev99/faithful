import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { Verse, VerseReference } from "../../types";
import { AppButton } from "../ui/AppButton";
import { useTheme } from "../ui/ThemeContext";

export interface VerseRangePopupData {
  ref: VerseReference;
  label: string;
  verses: Verse[];
}

interface VerseRangePopupModalProps {
  data: VerseRangePopupData | null;
  onClose: () => void;
  onOpenChapter: (ref: VerseReference) => void;
}

/**
 * Hộp thoại đọc nhanh 1 câu hoặc nhiều câu Kinh Thánh liên tiếp (vd: Thi Thiên 4:1–4)
 * hoàn toàn offline ngay trong trình soạn hoặc trang đọc Blog bài giảng.
 */
export function VerseRangePopupModal({
  data,
  onClose,
  onOpenChapter,
}: VerseRangePopupModalProps) {
  const { theme } = useTheme();
  const isMulti = (data?.verses.length ?? 0) > 1;

  return (
    <Modal
      visible={Boolean(data)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        onPress={onClose}
        style={[styles.backdrop, { backgroundColor: theme.scrim }]}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[styles.card, { backgroundColor: theme.card }]}
        >
          <Text style={[styles.refLabel, { color: theme.secondary }]}>
            {data?.label}
          </Text>

          <ScrollView
            style={styles.versesScroll}
            contentContainerStyle={styles.versesContent}
          >
            {data && data.verses.length > 0 ? (
              data.verses.map((v) => (
                <Text
                  key={v.verse}
                  style={[styles.verseText, { color: theme.primary }]}
                >
                  {isMulti ? (
                    <Text
                      style={[styles.verseNum, { color: theme.secondary }]}
                    >
                      {v.verse}{" "}
                    </Text>
                  ) : null}
                  {isMulti
                    ? v.text.replace(/\s+/g, " ").trim()
                    : `“${v.text.replace(/\s+/g, " ").trim()}”`}
                </Text>
              ))
            ) : (
              <Text style={[styles.verseText, { color: theme.textMuted }]}>
                Không tìm thấy nội dung phân đoạn này.
              </Text>
            )}
          </ScrollView>

          <View style={styles.actions}>
            <AppButton
              label="Đóng"
              variant="soft"
              size="sm"
              onPress={onClose}
              style={styles.flex1}
            />
            <AppButton
              label="Mở chương"
              size="sm"
              onPress={() => {
                if (!data) return;
                onOpenChapter(data.ref);
              }}
              style={styles.flex1}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "72%",
    borderRadius: 22,
    padding: 22,
    gap: 14,
  },
  refLabel: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
    letterSpacing: 0.2,
  },
  versesScroll: {
    maxHeight: 320,
  },
  versesContent: {
    gap: 10,
  },
  verseNum: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
  },
  verseText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 17,
    lineHeight: 28,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
  flex1: {
    flex: 1,
  },
});
