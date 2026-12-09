import jsQR from "jsqr";
import { ImageUp, QrCode, X } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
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
 * Phiên bản quét mã QR trên trình duyệt Web (`/m`):
 * - Dùng `getUserMedia` + `jsQR` để quét trực tiếp từ camera trình duyệt.
 * - Kèm tùy chọn chọn ảnh chụp mã QR từ máy nếu thiết bị không có camera.
 */
export function QrScannerModal({
  visible,
  onClose,
  onScanned,
}: QrScannerModalProps) {
  const { theme } = useTheme();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [statusMsg, setStatusMsg] = useState(
    "Đưa mã QR lời mời vào khung camera hoặc chọn ảnh mã QR từ thiết bị."
  );

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;
    let stream: MediaStream | null = null;
    let timerId: ReturnType<typeof setInterval> | null = null;

    const startCamera = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setCameraActive(false);
        setStatusMsg(
          "Trình duyệt này không hỗ trợ camera trực tiếp. Bạn có thể chọn ảnh chụp mã QR từ máy bên dưới."
        );
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
          setCameraActive(true);
          setStatusMsg("Đang quét… Đưa mã QR lời mời vào khung hình.");

          timerId = setInterval(() => {
            const v = videoRef.current;
            const c = canvasRef.current;
            if (!v || !c || v.readyState < 2 || v.videoWidth === 0) return;
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext("2d", { willReadFrequently: true });
            if (!ctx) return;
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const decoded = jsQR(imgData.data, imgData.width, imgData.height);
            if (decoded?.data) {
              const extracted = extractInviteCodeFromInput(decoded.data);
              if (extracted && isValidInviteCode(extracted)) {
                onScanned(extracted);
                onClose();
              } else {
                setStatusMsg(
                  "Mã QR này chưa phải mã mời Trung Tín (TT-XXXX-YY)."
                );
              }
            }
          }, 260);
        }
      } catch {
        setCameraActive(false);
        setStatusMsg(
          "Không thể mở camera trình duyệt. Bạn có thể chọn ảnh mã QR từ thiết bị bên dưới."
        );
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      if (timerId) clearInterval(timerId);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      setCameraActive(false);
    };
  }, [visible, onClose, onScanned]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imgData.data, imgData.width, imgData.height);
        if (!decoded?.data) {
          setStatusMsg("Không tìm thấy mã QR rõ nét trong hình ảnh này.");
          return;
        }
        const extracted = extractInviteCodeFromInput(decoded.data);
        if (extracted && isValidInviteCode(extracted)) {
          onScanned(extracted);
          onClose();
        } else {
          setStatusMsg("Hình ảnh không chứa mã mời Trung Tín hợp lệ (TT-XXXX-YY).");
        }
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <QrCode size={18} color={theme.secondary} />
              <Text style={[styles.title, { color: theme.primary }]}>
                Quét mã QR mời bạn bè
              </Text>
            </View>
            <AppPressable
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng hộp thoại quét QR"
            >
              <X size={20} color={theme.textMuted} />
            </AppPressable>
          </View>

          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: "#0a0e24",
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: cameraActive ? "block" : "none",
              }}
            />
            <canvas ref={canvasRef} style={{ display: "none" }} />
            {!cameraActive ? (
              <View style={styles.fallbackCenter}>
                <QrCode size={36} color="#e9c176" />
                <Text style={styles.fallbackCaption}>
                  Chọn ảnh mã QR hoặc bật quyền camera
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.statusText, { color: theme.textMuted }]}>
            {statusMsg}
          </Text>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          <View style={styles.actionsRow}>
            <AppButton
              label="Chọn ảnh QR"
              variant="soft"
              icon={<ImageUp size={16} color={theme.primary} />}
              onPress={() => fileInputRef.current?.click()}
              style={styles.flexBtn}
            />
            <AppButton label="Đóng" onPress={onClose} style={styles.closeActionBtn} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  dialog: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  previewBox: {
    width: "100%",
    height: 220,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackCenter: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
  },
  fallbackCaption: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    color: "#e2e4f0",
    textAlign: "center",
  },
  statusText: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
  closeActionBtn: {
    minWidth: 96,
  },
});
