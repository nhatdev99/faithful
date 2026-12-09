import QRCode from "qrcode";

interface QrCodeSvgProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  className?: string;
}

/**
 * Sinh mã QR vector (SVG) 100% offline/SSR không phụ thuộc canvas hay dịch vụ ngoài.
 */
export function QrCodeSvg({
  value,
  size = 176,
  fgColor = "#00003c",
  bgColor = "#ffffff",
  className,
}: QrCodeSvgProps) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const moduleCount = qr.modules.size;
  const margin = 2;
  const totalSize = moduleCount + margin * 2;

  const pathParts: string[] = [];
  for (let row = 0; row < moduleCount; row += 1) {
    for (let col = 0; col < moduleCount; col += 1) {
      if (qr.modules.get(row, col)) {
        const x = col + margin;
        const y = row + margin;
        pathParts.push(`M${x},${y}h1v1h-1z`);
      }
    }
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`0 0 ${totalSize} ${totalSize}`}
      role="img"
      aria-label={`Mã QR lời mời ${value}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={totalSize} height={totalSize} fill={bgColor} rx="1.5" />
      <path d={pathParts.join("")} fill={fgColor} />
    </svg>
  );
}
