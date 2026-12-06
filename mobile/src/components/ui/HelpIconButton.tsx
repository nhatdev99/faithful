import { HelpCircle, Info, X } from "lucide-react-native";
import React, { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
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
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? `Hướng dẫn ${title}`}
        style={({ pressed }) => ({
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: pressed ? theme.surfaceHigh : "transparent",
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icon size={size} color={theme.textSubtle} strokeWidth={1.9} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          onPress={() => setOpen(false)}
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
              maxWidth: 400,
              backgroundColor: theme.card,
              borderRadius: 20,
              padding: 22,
              shadowColor: "#1b1d0e",
              shadowOpacity: 0.16,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 10 },
              elevation: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
                <Icon size={20} color={theme.secondary} strokeWidth={2} />
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 18,
                    color: theme.primary,
                    flexShrink: 1,
                  }}
                >
                  {title}
                </Text>
              </View>
              <Pressable
                onPress={() => setOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Đóng hướng dẫn"
                style={({ pressed }) => ({
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: pressed ? theme.surfaceContainer : "transparent",
                })}
              >
                <X size={18} color={theme.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              style={{ maxHeight: 340 }}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ gap: 12 }}>
                {items.map((item, idx) => (
                  <View
                    key={idx}
                    style={{
                      flexDirection: "row",
                      alignItems: "flex-start",
                      gap: 10,
                    }}
                  >
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: theme.secondary,
                        marginTop: 8,
                      }}
                    />
                    <Text
                      style={{
                        flex: 1,
                        fontFamily: FONT_FAMILY.sansRegular,
                        fontSize: 14,
                        lineHeight: 22,
                        color: theme.textMuted,
                      }}
                    >
                      {item.label ? (
                        <Text
                          style={{
                            fontFamily: FONT_FAMILY.sansBold,
                            color: theme.text,
                          }}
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

            <Pressable
              onPress={() => setOpen(false)}
              accessibilityRole="button"
              style={({ pressed }) => ({
                marginTop: 20,
                backgroundColor: theme.primary,
                borderRadius: 12,
                paddingVertical: 12,
                alignItems: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 14,
                  color: theme.onPrimary,
                }}
              >
                Đã hiểu
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
