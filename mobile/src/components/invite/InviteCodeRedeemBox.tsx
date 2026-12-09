import * as Clipboard from "expo-clipboard";
import {
  CheckCircle2,
  ClipboardPaste,
  QrCode,
  ShieldCheck,
} from "lucide-react-native";
import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import {
  redeemInviteCode,
  RedeemInviteResult,
} from "../../services/invite-service";
import { extractInviteCodeFromInput } from "../../utils/invite-code";
import { AppButton } from "../ui/AppButton";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";
import { QrScannerModal } from "./QrScannerModal";

interface InviteCodeRedeemBoxProps {
  /** Thu gọn giao diện cho trang cuối Onboarding */
  compact?: boolean;
  /** Callback khi đổi mã thành công để cập nhật kho Khiên trên màn hình cha */
  onRedeemed?: (result: Extract<RedeemInviteResult, { ok: true }>) => void;
}

/**
 * Hộp nhập hoặc quét QR mã mời tùy chọn (100% offline).
 * Dùng chung ở bước cuối WelcomeSplashGuide và trong mục Cá nhân.
 */
export function InviteCodeRedeemBox({
  compact = false,
  onRedeemed,
}: InviteCodeRedeemBoxProps) {
  const { theme } = useTheme();
  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const handleRedeem = async (rawOverride?: string) => {
    const candidate = (rawOverride ?? input).trim();
    if (!candidate) {
      setFeedback({
        kind: "error",
        text: "Hãy nhập hoặc dán mã mời (hoặc bỏ qua nếu bạn không có mã).",
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await redeemInviteCode(candidate);
      if (result.ok) {
        setInput(result.code);
        setFeedback({ kind: "success", text: result.message });
        onRedeemed?.(result);
      } else {
        setFeedback({ kind: "error", text: result.message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (!text.trim()) {
        setFeedback({
          kind: "error",
          text: "Bộ nhớ tạm đang trống.",
        });
        return;
      }
      const extracted = extractInviteCodeFromInput(text) ?? text.trim();
      setInput(extracted);
      setFeedback(null);
    } catch {
      setFeedback({
        kind: "error",
        text: "Không thể đọc bộ nhớ tạm lúc này. Bạn hãy nhập mã trực tiếp.",
      });
    }
  };

  const handleScannedCode = (code: string) => {
    setInput(code);
    setFeedback(null);
    void handleRedeem(code);
  };

  if (feedback?.kind === "success") {
    return (
      <View
        style={[
          styles.successBox,
          {
            backgroundColor: theme.secondarySoft,
            borderColor: theme.secondary,
          },
        ]}
      >
        <CheckCircle2 size={20} color={theme.secondary} />
        <Text style={[styles.successText, { color: theme.primary }]}>
          {feedback.text}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        compact ? styles.containerCompact : undefined,
        {
          backgroundColor: theme.surfaceLow,
          borderColor: theme.borderSubtle,
        },
      ]}
    >
      <View style={styles.topHeader}>
        <ShieldCheck size={16} color={theme.secondary} />
        <Text style={[styles.heading, { color: theme.primary }]}>
          Bạn có mã mời?{" "}
          <Text style={[styles.optionalTag, { color: theme.textSubtle }]}>
            (Không bắt buộc)
          </Text>
        </Text>
      </View>

      <Text style={[styles.desc, { color: theme.textMuted }]}>
        Nhập mã hoặc quét QR từ bạn bè để nhận ngay{" "}
        <Text style={{ fontFamily: FONT_FAMILY.sansBold, color: theme.secondary }}>
          +1 Khiên Ân Điển dự phòng
        </Text>
        . Không có mã vẫn có thể bỏ qua.
      </Text>

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={(val) => {
            setInput(val);
            if (feedback) setFeedback(null);
          }}
          placeholder="TT-XXXX-YY"
          placeholderTextColor={theme.textSubtle}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => void handleRedeem()}
          accessibilityLabel="Ô nhập mã mời không bắt buộc"
          style={[
            styles.input,
            {
              backgroundColor: theme.card,
              borderColor:
                feedback?.kind === "error"
                  ? theme.destructive
                  : theme.borderSubtle,
              color: theme.primary,
            },
          ]}
        />

        <AppPressable
          onPress={() => void handlePaste()}
          haptic="selection"
          accessibilityRole="button"
          accessibilityLabel="Dán mã mời từ bộ nhớ tạm"
          style={[
            styles.iconActionBtn,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <ClipboardPaste size={16} color={theme.primary} />
        </AppPressable>

        <AppPressable
          onPress={() => setScannerOpen(true)}
          haptic="selection"
          accessibilityRole="button"
          accessibilityLabel="Quét mã QR mời bạn bè"
          style={[
            styles.iconActionBtn,
            {
              backgroundColor: theme.secondarySoft,
              borderColor: theme.secondary,
            },
          ]}
        >
          <QrCode size={16} color={theme.secondary} />
        </AppPressable>
      </View>

      {feedback?.kind === "error" ? (
        <Text style={[styles.errorText, { color: theme.destructive }]}>
          {feedback.text}
        </Text>
      ) : null}

      <AppButton
        label="Nhận +1 Khiên dự phòng"
        size="sm"
        variant={input.trim().length > 0 ? "primary" : "soft"}
        loading={submitting}
        disabled={submitting || input.trim().length === 0}
        onPress={() => void handleRedeem()}
      />

      <QrScannerModal
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanned={handleScannedCode}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  containerCompact: {
    maxWidth: 360,
    marginTop: 4,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  heading: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
  },
  optionalTag: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
  },
  desc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
    letterSpacing: 1.2,
  },
  iconActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
    lineHeight: 17,
  },
  successBox: {
    width: "100%",
    maxWidth: 360,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  successText: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
    lineHeight: 19,
  },
});
