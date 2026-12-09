import QRCode from "qrcode";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

interface InviteQrCodeProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
}

/**
 * Hiển thị mã QR vector sắc nét 100% offline bằng react-native-svg + qrcode (chạy mượt trên iOS, Android & Web).
 */
export function InviteQrCode({
  value,
  size = 136,
  fgColor = "#00003c",
  bgColor = "#ffffff",
}: InviteQrCodeProps) {
  const { pathD, totalSize } = useMemo(() => {
    const safeValue = value || "https://faithful.rondev.io.vn/invite";
    const qr = QRCode.create(safeValue, { errorCorrectionLevel: "M" });
    const count = qr.modules.size;
    const margin = 2;
    const parts: string[] = [];

    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (qr.modules.get(row, col)) {
          parts.push(`M${col + margin},${row + margin}h1v1h-1z`);
        }
      }
    }

    return {
      pathD: parts.join(""),
      totalSize: count + margin * 2,
    };
  }, [value]);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Mã QR mời bạn bè: ${value}`}
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          backgroundColor: bgColor,
        },
      ]}
    >
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${totalSize} ${totalSize}`}
      >
        <Rect
          x={0}
          y={0}
          width={totalSize}
          height={totalSize}
          rx={1.5}
          fill={bgColor}
        />
        <Path d={pathD} fill={fgColor} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
});
