import { HelpCircle, Info, X } from "lucide-react-native";
import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { AppButton } from "./AppButton";
import { AppPressable } from "./AppPressable";
import { useTheme } from "./ThemeContext";

export interface HelpItem {
  label?: string;
  description: string;
}

interface HelpIconButtonProps {
  title: string;
  items: HelpItem[];
  variant?: "info" | "question";
  size?: number;
  accessibilityLabel?: string;
}

/**
 * Nút biểu tượng "?" hoặc "i" gọn gàng giúp gộp toàn bộ hướng dẫn thao tác vào một hộp thoại sạch sẽ,
 * tránh đặt chữ mô tả dài bên dưới các nút gây rối mắt giao diện.
 */
export function HelpIconButton({
  title,
  items,
  variant = "info",
  size = 18,
  accessibilityLabel,
}: HelpIconButtonProps) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);

  const Icon = variant === "question" ? HelpCircle : Info;

  return (
    <>
      <AppPressable
        onPress={() => setOpen(true)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? `Hướng dẫn ${title}`}
        style={styles.trigger}
      >
        <Icon size={size} color={theme.textSubtle} strokeWidth={1.9} />
      </AppPressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          onPress={() => setOpen(false)}
          style={[styles.backdrop, { backgroundColor: theme.scrim }]}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.card,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Icon size={20} color={theme.secondary} strokeWidth={2} />
                <Text style={[styles.headerTitle, { color: theme.primary }]}>
                  {title}
                </Text>
              </View>
              <AppPressable
                onPress={() => setOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Đóng hướng dẫn"
                style={styles.closeBtn}
              >
                <X size={18} color={theme.textMuted} />
              </AppPressable>
            </View>

            <ScrollView
              style={styles.scroll}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.itemsList}>
                {items.map((item, idx) => (
                  <View key={idx} style={styles.itemRow}>
                    <View
                      style={[
                        styles.bullet,
                        { backgroundColor: theme.secondary },
                      ]}
                    />
                    <Text style={[styles.itemText, { color: theme.textMuted }]}>
                      {item.label ? (
                        <Text
                          style={[styles.itemLabel, { color: theme.text }]}
                        >
                          {item.label}:{" "}
                        </Text>
                      ) : null}
                      {item.description}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            <AppButton
              label="Đã hiểu"
              onPress={() => setOpen(false)}
              size="md"
              style={styles.confirmBtn}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    shadowColor: "#1b1d0e",
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
    flexShrink: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    maxHeight: 340,
  },
  itemsList: {
    gap: 12,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  itemText: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 14,
    lineHeight: 22,
  },
  itemLabel: {
    fontFamily: FONT_FAMILY.sansBold,
  },
  confirmBtn: {
    marginTop: 20,
  },
});
