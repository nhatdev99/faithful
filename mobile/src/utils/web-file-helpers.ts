/**
 * Tiện ích xử lý tệp & hình ảnh thuần trình duyệt cho Expo Web
 * (không import react-native để các service vẫn test trực tiếp được trên Node Vitest).
 */

export function isWebBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

export function downloadBrowserFile(
  content: string | Blob,
  fileName: string,
  mimeType: string
): void {
  if (typeof document === "undefined" || typeof URL === "undefined") {
    throw new Error("Trình duyệt không hỗ trợ tải tệp.");
  }

  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = fileName;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }
}

export function pickBrowserTextFile(
  accept: string
): Promise<{ fileName: string; content: string } | null> {
  if (typeof document === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.style.display = "none";

    let settled = false;
    const cleanup = () => {
      window.removeEventListener("focus", handleWindowFocus);
      if (input.parentNode) {
        input.parentNode.removeChild(input);
      }
    };

    const finish = (value: { fileName: string; content: string } | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    };

    const handleWindowFocus = () => {
      setTimeout(() => {
        if (!settled && (!input.files || input.files.length === 0)) {
          finish(null);
        }
      }, 400);
    };

    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) {
        finish(null);
        return;
      }
      try {
        const content = await file.text();
        finish({ fileName: file.name, content });
      } catch (err) {
        if (!settled) {
          settled = true;
          cleanup();
          reject(err);
        }
      }
    });

    input.addEventListener("cancel", () => finish(null));
    window.addEventListener("focus", handleWindowFocus, { once: true });

    document.body.appendChild(input);
    input.click();
  });
}

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không thể tải ảnh trên trình duyệt."));
    img.src = src;
  });
}

/**
 * Thu gọn và mã hóa ảnh (blob: / data:) sang JPEG data URI gọn nhẹ để lưu bền trong SQLite IndexedDB trên Web.
 */
export async function persistWebImageAsDataUri(
  sourceUri: string,
  options?: { maxEdge?: number; quality?: number }
): Promise<{ uri: string; width: number; height: number }> {
  if (typeof document === "undefined" || !sourceUri) {
    return { uri: sourceUri, width: 900, height: 600 };
  }

  const maxEdge = options?.maxEdge ?? 1200;
  const quality = options?.quality ?? 0.82;

  try {
    const img = await loadHtmlImage(sourceUri);
    const natW = img.naturalWidth || img.width || 900;
    const natH = img.naturalHeight || img.height || 600;

    const scale = Math.min(1, maxEdge / Math.max(natW, natH));
    const outW = Math.max(1, Math.round(natW * scale));
    const outH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { uri: sourceUri, width: natW, height: natH };
    }

    ctx.drawImage(img, 0, 0, outW, outH);
    const dataUri = canvas.toDataURL("image/jpeg", quality);
    return { uri: dataUri, width: outW, height: outH };
  } catch {
    return { uri: sourceUri, width: 900, height: 600 };
  }
}
