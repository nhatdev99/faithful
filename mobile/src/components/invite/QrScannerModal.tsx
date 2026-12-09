import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import * as Haptics from "expo-haptics";
import { Camera, QrCode, X } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONT_FAMILY } from "../../constants/theme";
import {
  extractInviteCodeFromInput,
  isValidInviteCode,
} from "../../utils/invite-code";
import { AppButton } from "../ui/AppButton";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

interface QrScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScanned: (inviteCode: string) => void;
}

/**
 * Màn hình quét mã QR mời bạn bè dùng camera native (`expo-camera` CameraView) cho iOS & Android.
 */
export function QrScannerModal({
  visible,
  onClose,
  onScanned,
}: QrScannerModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const DEFAULT_HINT = "Đưa khung hình vào mã QR lời mời trên máy bạn bè";
  const [scanHint, setScanHint] = useState<string>(DEFAULT_HINT);
  const handledRef = useRef(false);

  useEffect(() => {
    if (visible) {
      handledRef.current = false;
    }
  }, [visible]);

  const handleClose = () => {
    handledRef.current = false;
    setScanHint(DEFAULT_HINT);
    onClose();
  };

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (handledRef.current) return;
    const raw = result.data ?? "";
    const extracted = extractInviteCodeFromInput(raw);

    if (extracted && isValidInviteCode(extracted)) {
      handledRef.current = true;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onScanned(extracted);
      handleClose();
      return;
    }

    setScanHint("Mã QR này không chứa mã mời Trung Tín (TT-XXXX-YY). Hãy thử lại.");
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <View style={[styles.root, { backgroundColor: "#060919" }]}>
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top, 16) + 8 },
          ]}
        >
          <View style={styles.headerTitleRow}>
            <QrCode size={18} color="#e9c176" />
            <Text style={styles.headerTitle}>Quét mã QR mời bạn bè</Text>
          </View>
          <AppPressable
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Đóng camera quét mã QR"
            style={styles.closeBtn}
          >
            <X size={20} color="#ffffff" />
          </AppPressable>
        </View>

        {!permission ? (
          <View style={styles.centerCard}>
            <Text style={styles.permissionText}>Đang kiểm tra quyền camera…</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.centerCard}>
            <View
              style={[
                styles.permissionBox,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: theme.secondarySoft },
                ]}
              >
                <Camera size={26} color={theme.secondary} />
              </View>
              <Text style={[styles.permTitle, { color: theme.primary }]}>
                Cho phép truy cập Camera
              </Text>
              <Text style={[styles.permDesc, { color: theme.textMuted }]}>
                Trung Tín chỉ dùng camera để quét mã QR mời từ bạn bè, hoàn toàn
                offline và không lưu hay gửi hình ảnh đi đâu.
              </Text>
              <AppButton
                label="Cấp quyền Camera"
                onPress={() => void requestPermission()}
              />
              <AppButton label="Để sau" variant="soft" onPress={handleClose} />
            </View>
          </View>
        ) : (
          <View style={styles.cameraWrap}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={handleBarcodeScanned}
            />

            {/* Viewfinder Overlay */}
            <View pointerEvents="none" style={styles.overlayWrap}>
              <View style={styles.reticle}>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
              </View>
              <View style={styles.hintPill}>
                <Text style={styles.hintText}>{scanHint}</Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 10,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
    color: "#ffffff",
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  centerCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  permissionText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 14,
    color: "#e2e4f0",
  },
  permissionBox: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    gap: 12,
    alignItems: "center",
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  permTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 19,
    textAlign: "center",
  },
  permDesc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 4,
  },
  cameraWrap: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  overlayWrap: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 24,
  },
  reticle: {
    width: 240,
    height: 240,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(233, 193, 118, 0.35)",
    backgroundColor: "rgba(0, 0, 0, 0.08)",
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: "#e9c176",
  },
  cornerTL: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 16,
  },
  cornerTR: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 16,
  },
  cornerBL: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 16,
  },
  cornerBR: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 16,
  },
  hintPill: {
    backgroundColor: "rgba(6, 9, 25, 0.78)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(233, 193, 118, 0.35)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: 320,
  },
  hintText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
    lineHeight: 19,
    color: "#f6f6ea",
    textAlign: "center",
  },
});
