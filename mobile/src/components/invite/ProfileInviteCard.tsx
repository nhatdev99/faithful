import * as Clipboard from "expo-clipboard";
import {
  CheckCircle2,
  Copy,
  Gift,
  Share2,
  ShieldCheck,
} from "lucide-react-native";
import React, { useMemo } from "react";
import { Platform, Share, StyleSheet, Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { InviteRewardState } from "../../types";
import {
  buildInviteShareMessage,
  buildInviteShareUrl,
} from "../../utils/invite-code";
import { AppButton } from "../ui/AppButton";
import { HelpIconButton } from "../ui/HelpIconButton";
import { useTheme } from "../ui/ThemeContext";
import { useToast } from "../ui/ToastContext";
import { InviteCodeRedeemBox } from "./InviteCodeRedeemBox";
import { InviteQrCode } from "./InviteQrCode";

interface ProfileInviteCardProps {
  inviteState: InviteRewardState;
  onRedeemed: () => void;
}

/**
 * Thẻ "Mời bạn bè đồng hành" trong mục Cá nhân:
 * - Hiển thị Mã mời + Mã QR vector (`https://faithful.rondev.io.vn/invite/TT-XXXX-YY`)
 * - Nút Chia sẻ link mời & Sao chép mã
 * - Hộp nhập / quét QR mã mời tùy chọn (1 lần duy nhất nếu người dùng đã bỏ qua khi mới cài app)
 */
export function ProfileInviteCard({
  inviteState,
  onRedeemed,
}: ProfileInviteCardProps) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const shareUrl = useMemo(
    () => buildInviteShareUrl(inviteState.myInviteCode),
    [inviteState.myInviteCode]
  );

  const handleCopyCode = async () => {
    try {
      await Clipboard.setStringAsync(inviteState.myInviteCode);
      showToast(`Đã sao chép mã mời ${inviteState.myInviteCode}`);
    } catch {
      showToast("Không thể sao chép lúc này.", "error");
    }
  };

  const handleShareInviteLink = async () => {
    const message = buildInviteShareMessage(inviteState.myInviteCode);
    try {
      if (Platform.OS === "web") {
        if (
          typeof navigator !== "undefined" &&
          typeof navigator.share === "function"
        ) {
          await navigator.share({
            title: "Lời mời đọc Kinh Thánh — Faithful Trung Tín",
            text: message,
            url: shareUrl,
          });
          return;
        }
        await Clipboard.setStringAsync(shareUrl);
        showToast("Đã sao chép link mời để gửi cho bạn bè");
        return;
      }

      await Share.share({
        title: "Lời mời cùng đọc Kinh Thánh — Trung Tín",
        message,
        url: shareUrl,
      });
    } catch {
      // Người dùng đóng bảng chia sẻ — bỏ qua nhẹ nhàng
    }
  };

  return (
    <View
      testID="profile-invite-card"
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.borderSubtle,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Gift size={18} color={theme.secondary} />
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            Mời bạn bè đồng hành
          </Text>
          <HelpIconButton
            title="Chia sẻ link mời & Khiên dự phòng"
            items={[
              {
                label: "100% Offline & Quét QR 1 chiều",
                description:
                  "Bạn chỉ cần đưa mã QR hoặc gửi link tải app cho bạn bè. Sau khi cài xong, họ quét QR hoặc nhập mã của bạn (không bắt buộc) để nhận ngay +1 Khiên Ân Điển dự phòng.",
              },
              {
                label: "Cách dùng Khiên dự phòng",
                description:
                  "Khiên tự hồi 14 ngày luôn được ưu tiên trước. Khi đang hồi chiêu hoặc chuỗi mới ở ngày 1–2, Khiên dự phòng sẽ tự kích hoạt nếu bạn lỡ bận đột xuất 1 ngày.",
              },
            ]}
          />
        </View>

        {inviteState.bonusShields > 0 ? (
          <View
            style={[
              styles.bonusBadge,
              {
                backgroundColor: theme.secondarySoft,
                borderColor: theme.secondary,
              },
            ]}
          >
            <ShieldCheck size={13} color={theme.secondary} />
            <Text style={[styles.bonusBadgeText, { color: theme.primary }]}>
              +{inviteState.bonusShields} Khiên
            </Text>
          </View>
        ) : null}
      </View>

      {/* Own Invite Code + Vector QR */}
      <View
        style={[
          styles.qrShowcase,
          {
            backgroundColor: theme.surfaceLow,
            borderColor: theme.borderSubtle,
          },
        ]}
      >
        <View
          style={[
            styles.qrFrame,
            { borderColor: theme.borderSubtle },
          ]}
        >
          <InviteQrCode value={shareUrl} size={120} />
        </View>

        <View style={styles.codeInfoCol}>
          <Text style={[styles.codeKicker, { color: theme.secondary }]}>
            MÃ MỜI CỦA BẠN
          </Text>
          <Text
            selectable
            testID="my-invite-code"
            style={[styles.codeValue, { color: theme.primary }]}
          >
            {inviteState.myInviteCode}
          </Text>
          <Text style={[styles.codeHint, { color: theme.textMuted }]}>
            Gửi link tải hoặc cho bạn bè quét mã QR này để tặng +1 Khiên Ân Điển
            dự phòng.
          </Text>
        </View>
      </View>

      <View style={styles.shareButtonsRow}>
        <AppButton
          label="Chia sẻ link mời"
          size="sm"
          icon={<Share2 size={15} color={theme.onPrimary} />}
          onPress={() => void handleShareInviteLink()}
          style={styles.sharePrimaryBtn}
        />
        <AppButton
          label="Sao chép mã"
          size="sm"
          variant="soft"
          icon={<Copy size={15} color={theme.primary} />}
          onPress={() => void handleCopyCode()}
          style={styles.copyBtn}
        />
      </View>

      <View
        style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
      />

      {/* Optional 1-Time Friend Code Entry */}
      {inviteState.redeemedInviteCode ? (
        <View
          style={[
            styles.redeemedRow,
            {
              backgroundColor: theme.secondarySoft,
              borderColor: theme.secondary,
            },
          ]}
        >
          <CheckCircle2 size={17} color={theme.secondary} />
          <Text style={[styles.redeemedText, { color: theme.primary }]}>
            Đã nhận thưởng +1 Khiên Ân Điển dự phòng từ mã{" "}
            <Text style={{ fontFamily: FONT_FAMILY.sansBold }}>
              {inviteState.redeemedInviteCode}
            </Text>
            .
          </Text>
        </View>
      ) : (
        <InviteCodeRedeemBox
          onRedeemed={(res) => {
            showToast(res.message);
            onRedeemed();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  bonusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  bonusBadgeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
  },
  qrShowcase: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  qrFrame: {
    padding: 6,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
  },
  codeInfoCol: {
    flex: 1,
    gap: 4,
  },
  codeKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.3,
  },
  codeValue: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 19,
    letterSpacing: 1.4,
  },
  codeHint: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  shareButtonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  sharePrimaryBtn: {
    flex: 1.2,
  },
  copyBtn: {
    flex: 1,
  },
  divider: {
    height: 1,
  },
  redeemedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  redeemedText: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
