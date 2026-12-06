import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import {
  Check,
  FlipHorizontal2,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Type,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  LayoutChangeEvent,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { FONT_FAMILY } from "../../constants/theme";
import {
  cropPhotoWithTransform,
  resolveImageDimensions,
} from "../../services/image-crop-service";
import { ShareRatio } from "../../types";
import {
  clampFreeCropBox,
  clampPanOffset,
  computeNormalizedCropFromFixedMode,
  computeNormalizedCropFromFreeMode,
  computeStageLayout,
  CROP_MODE_OPTIONS,
  CropCorner,
  CropModeId,
  CropRotation,
  getCropModeOption,
  getOrientedDimensions,
  nextClockwiseRotation,
  RectBox,
  resizeFreeCropBoxByCorner,
} from "../../utils/image-crop-math";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

export interface PhotoCropResult {
  uri: string;
  width: number;
  height: number;
  cropMode: CropModeId;
  syncedShareRatio: ShareRatio | null;
}

export interface PhotoCropModalProps {
  visible: boolean;
  sourceUri: string | null;
  sourceWidth?: number;
  sourceHeight?: number;
  initialMode: CropModeId;
  previewVerseText?: string;
  previewReference?: string;
  onCancel: () => void;
  onConfirm: (result: PhotoCropResult) => void;
  onError?: (message: string) => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const SPRING_CFG = { damping: 24, stiffness: 260, mass: 0.7 };
const FALLBACK_BOX: RectBox = { x: 24, y: 24, width: 220, height: 220 };

interface FreeCornerHandleProps {
  corner: CropCorner;
  box: RectBox;
  imageBox: RectBox;
  onChangeBox: (next: RectBox) => void;
}

function FreeCornerHandle({
  corner,
  box,
  imageBox,
  onChangeBox,
}: FreeCornerHandleProps) {
  const startBox = useSharedValue<RectBox>(box);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .runOnJS(true)
        .onBegin(() => {
          startBox.set(box);
        })
        .onUpdate((e) => {
          const next = resizeFreeCropBoxByCorner(
            startBox.get(),
            corner,
            e.translationX,
            e.translationY,
            imageBox,
            72
          );
          onChangeBox(next);
        }),
    [box, corner, imageBox, onChangeBox, startBox]
  );

  const posStyle =
    corner === "tl"
      ? { left: box.x - 22, top: box.y - 22 }
      : corner === "tr"
        ? { left: box.x + box.width - 22, top: box.y - 22 }
        : corner === "bl"
          ? { left: box.x - 22, top: box.y + box.height - 22 }
          : { left: box.x + box.width - 22, top: box.y + box.height - 22 };

  return (
    <GestureDetector gesture={pan}>
      <View
        style={[styles.cornerTouchZone, posStyle]}
        accessibilityRole="adjustable"
        accessibilityLabel={`Kéo góc cắt ${corner}`}
      >
        <View
          style={[
            styles.cornerBracket,
            corner === "tl" && styles.bracketTL,
            corner === "tr" && styles.bracketTR,
            corner === "bl" && styles.bracketBL,
            corner === "br" && styles.bracketBR,
          ]}
        />
      </View>
    </GestureDetector>
  );
}

interface PhotoCropEditorProps {
  sourceUri: string;
  sourceWidth?: number;
  sourceHeight?: number;
  initialMode: CropModeId;
  previewVerseText?: string;
  previewReference?: string;
  onCancel: () => void;
  onConfirm: (result: PhotoCropResult) => void;
  onError?: (message: string) => void;
}

function PhotoCropEditor({
  sourceUri,
  sourceWidth,
  sourceHeight,
  initialMode,
  previewVerseText,
  previewReference,
  onCancel,
  onConfirm,
  onError,
}: PhotoCropEditorProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [cropMode, setCropMode] = useState<CropModeId>(initialMode);
  const [rotation, setRotation] = useState<CropRotation>(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [showTextGuide, setShowTextGuide] = useState(true);
  const [busy, setBusy] = useState(false);
  const [zoomDisplay, setZoomDisplay] = useState(1);

  const [rawSize, setRawSize] = useState<{ width: number; height: number }>({
    width: sourceWidth && sourceWidth > 0 ? sourceWidth : 1080,
    height: sourceHeight && sourceHeight > 0 ? sourceHeight : 1080,
  });

  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  // Fixed-mode Reanimated 4 UI-thread transform values
  const scale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const startScale = useSharedValue(1);
  const startTx = useSharedValue(0);
  const startTy = useSharedValue(0);

  // Freeform crop box override (null -> tự động khớp layout.cropBox)
  const [freeBoxOverride, setFreeBoxOverride] = useState<RectBox | null>(null);
  const freeDragStart = useSharedValue<RectBox>(FALLBACK_BOX);

  // Giải mã kích thước ảnh thực nếu metadata từ ImagePicker chưa có sẵn
  useEffect(() => {
    if (sourceWidth && sourceWidth > 0 && sourceHeight && sourceHeight > 0) {
      return;
    }
    let active = true;
    void resolveImageDimensions(sourceUri, sourceWidth, sourceHeight).then(
      (dims) => {
        if (active) setRawSize(dims);
      }
    );
    return () => {
      active = false;
    };
  }, [sourceUri, sourceWidth, sourceHeight]);

  const orientedSize = useMemo(
    () => getOrientedDimensions(rawSize.width, rawSize.height, rotation),
    [rawSize.width, rawSize.height, rotation]
  );

  const layout = useMemo(() => {
    if (stageSize.width < 80 || stageSize.height < 80) {
      return null;
    }
    return computeStageLayout(
      stageSize.width,
      stageSize.height,
      orientedSize.width,
      orientedSize.height,
      cropMode,
      22
    );
  }, [
    stageSize.width,
    stageSize.height,
    orientedSize.width,
    orientedSize.height,
    cropMode,
  ]);

  const isFreeMode = cropMode === "free";
  const imageBox = layout?.imageBox ?? null;
  const activeFreeBox = useMemo(() => {
    if (!layout) return FALLBACK_BOX;
    if (!freeBoxOverride) return layout.cropBox;
    return clampFreeCropBox(freeBoxOverride, layout.imageBox, 72);
  }, [layout, freeBoxOverride]);

  const activeCropBox = isFreeMode
    ? activeFreeBox
    : (layout?.cropBox ?? FALLBACK_BOX);

  const resetTransforms = useCallback(() => {
    scale.set(1);
    tx.set(0);
    ty.set(0);
    setZoomDisplay(1);
    setFreeBoxOverride(null);
  }, [scale, tx, ty]);

  const handleStageLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    const h = Math.round(e.nativeEvent.layout.height);
    if (
      w > 0 &&
      h > 0 &&
      (Math.abs(w - stageSize.width) > 2 || Math.abs(h - stageSize.height) > 2)
    ) {
      setStageSize({ width: w, height: h });
      resetTransforms();
    }
  };

  const updateZoomLabel = useCallback((nextScale: number) => {
    setZoomDisplay(Math.round(nextScale * 10) / 10);
  }, []);

  // Fixed-mode Gestures: 1-finger Pan + 2-finger Pinch + Double-tap zoom toggle
  const fixedGestures = useMemo(() => {
    const imgW = imageBox?.width ?? 240;
    const imgH = imageBox?.height ?? 240;
    const cropW = activeCropBox.width;
    const cropH = activeCropBox.height;

    const panGesture = Gesture.Pan()
      .enabled(!isFreeMode)
      .onBegin(() => {
        startTx.set(tx.get());
        startTy.set(ty.get());
      })
      .onUpdate((e) => {
        const curScale = Math.max(MIN_SCALE, scale.get());
        const maxTx = Math.max(0, (imgW * curScale - cropW) / 2);
        const maxTy = Math.max(0, (imgH * curScale - cropH) / 2);
        const nextTx = Math.max(
          -maxTx,
          Math.min(maxTx, startTx.get() + e.translationX)
        );
        const nextTy = Math.max(
          -maxTy,
          Math.min(maxTy, startTy.get() + e.translationY)
        );
        tx.set(nextTx);
        ty.set(nextTy);
      });

    const pinchGesture = Gesture.Pinch()
      .enabled(!isFreeMode)
      .onBegin(() => {
        startScale.set(scale.get());
        startTx.set(tx.get());
        startTy.set(ty.get());
      })
      .onUpdate((e) => {
        const nextScale = Math.max(
          MIN_SCALE,
          Math.min(MAX_SCALE, startScale.get() * e.scale)
        );
        const maxTx = Math.max(0, (imgW * nextScale - cropW) / 2);
        const maxTy = Math.max(0, (imgH * nextScale - cropH) / 2);
        scale.set(nextScale);
        tx.set(Math.max(-maxTx, Math.min(maxTx, startTx.get())));
        ty.set(Math.max(-maxTy, Math.min(maxTy, startTy.get())));
      })
      .onEnd(() => {
        const curScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale.get()));
        const maxTx = Math.max(0, (imgW * curScale - cropW) / 2);
        const maxTy = Math.max(0, (imgH * curScale - cropH) / 2);
        tx.set(
          withSpring(Math.max(-maxTx, Math.min(maxTx, tx.get())), SPRING_CFG)
        );
        ty.set(
          withSpring(Math.max(-maxTy, Math.min(maxTy, ty.get())), SPRING_CFG)
        );
        scheduleOnRN(updateZoomLabel, curScale);
      });

    const doubleTapGesture = Gesture.Tap()
      .enabled(!isFreeMode)
      .numberOfTaps(2)
      .runOnJS(true)
      .onEnd(() => {
        const cur = scale.get();
        const next = cur > 1.45 ? 1 : 2;
        const clamped = clampPanOffset(
          tx.get(),
          ty.get(),
          next,
          imgW,
          imgH,
          cropW,
          cropH
        );
        scale.set(withTiming(next, { duration: 200 }));
        tx.set(withTiming(clamped.tx, { duration: 200 }));
        ty.set(withTiming(clamped.ty, { duration: 200 }));
        updateZoomLabel(next);
      });

    return Gesture.Simultaneous(panGesture, pinchGesture, doubleTapGesture);
  }, [
    isFreeMode,
    imageBox?.width,
    imageBox?.height,
    activeCropBox.width,
    activeCropBox.height,
    scale,
    tx,
    ty,
    startScale,
    startTx,
    startTy,
    updateZoomLabel,
  ]);

  // Freeform interior drag gesture (move box within displayed image bounds)
  const freeBoxMoveGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(isFreeMode && Boolean(imageBox))
        .runOnJS(true)
        .onBegin(() => {
          freeDragStart.set(activeFreeBox);
        })
        .onUpdate((e) => {
          if (!imageBox) return;
          const origin = freeDragStart.get();
          const next = clampFreeCropBox(
            {
              ...origin,
              x: origin.x + e.translationX,
              y: origin.y + e.translationY,
            },
            imageBox,
            72
          );
          setFreeBoxOverride(next);
        }),
    [isFreeMode, imageBox, activeFreeBox, freeDragStart]
  );

  const animatedImageStyle = useAnimatedStyle(() => {
    if (isFreeMode) {
      return {
        transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }],
      };
    }
    return {
      transform: [
        { translateX: tx.value },
        { translateY: ty.value },
        { scale: scale.value },
      ],
    };
  }, [isFreeMode]);

  const handleSelectMode = (nextMode: CropModeId) => {
    setCropMode(nextMode);
    resetTransforms();
  };

  const handleStepZoom = (delta: number) => {
    if (!imageBox || isFreeMode) return;
    const cur = scale.get();
    const next = Math.max(
      MIN_SCALE,
      Math.min(MAX_SCALE, Math.round((cur + delta) * 4) / 4)
    );
    const clamped = clampPanOffset(
      tx.get(),
      ty.get(),
      next,
      imageBox.width,
      imageBox.height,
      activeCropBox.width,
      activeCropBox.height
    );
    scale.set(withTiming(next, { duration: 160 }));
    tx.set(withTiming(clamped.tx, { duration: 160 }));
    ty.set(withTiming(clamped.ty, { duration: 160 }));
    updateZoomLabel(next);
  };

  const handleRotate = () => {
    setRotation((r) => nextClockwiseRotation(r));
    resetTransforms();
  };

  const handleFlip = () => {
    setFlipHorizontal((f) => !f);
  };

  const handleReset = () => {
    setRotation(0);
    setFlipHorizontal(false);
    setFreeBoxOverride(null);
    setZoomDisplay(1);
    scale.set(withTiming(1, { duration: 180 }));
    tx.set(withTiming(0, { duration: 180 }));
    ty.set(withTiming(0, { duration: 180 }));
  };

  const handleApplyCrop = async () => {
    if (!imageBox || busy) return;
    setBusy(true);

    try {
      const normalizedCrop = isFreeMode
        ? computeNormalizedCropFromFreeMode(activeFreeBox, imageBox)
        : computeNormalizedCropFromFixedMode(
            imageBox.width,
            imageBox.height,
            activeCropBox.width,
            activeCropBox.height,
            scale.get(),
            tx.get(),
            ty.get()
          );

      const cropped = await cropPhotoWithTransform({
        uri: sourceUri,
        rotation,
        flipHorizontal,
        normalizedCrop,
      });

      if (Platform.OS !== "web") {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => {});
      }

      const modeOpt = getCropModeOption(cropMode);
      onConfirm({
        uri: cropped.uri,
        width: cropped.width,
        height: cropped.height,
        cropMode,
        syncedShareRatio: modeOpt.directShareRatio,
      });
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Không thể cắt ảnh lúc này. Vui lòng thử lại.";
      onError?.(msg);
    } finally {
      setBusy(false);
    }
  };

  // Pre-rotation dimensions so rotating 90°/270° matches imageBox pixel-for-pixel without stretching
  const isQuarterTurn = rotation === 90 || rotation === 270;
  const innerImgW = imageBox
    ? isQuarterTurn
      ? imageBox.height
      : imageBox.width
    : 0;
  const innerImgH = imageBox
    ? isQuarterTurn
      ? imageBox.width
      : imageBox.height
    : 0;

  const modeOption = getCropModeOption(cropMode);

  return (
    <GestureHandlerRootView style={styles.root}>
      {/* Top Darkroom Header */}
      <View
        style={[styles.topBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}
      >
        <AppPressable
          onPress={onCancel}
          disabled={busy}
          haptic="selection"
          accessibilityRole="button"
          accessibilityLabel="Hủy cắt ảnh"
          style={styles.headerActionBtn}
        >
          <X size={20} color="#eef0e4" />
          <Text style={styles.headerCancelText}>Hủy</Text>
        </AppPressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Cắt ảnh nền</Text>
          <Text style={styles.headerSub}>
            {modeOption.label}
            {rotation !== 0 ? ` • ${rotation}°` : ""}
            {flipHorizontal ? " • Lật" : ""}
          </Text>
        </View>

        <AppPressable
          onPress={() => void handleApplyCrop()}
          disabled={busy || !imageBox}
          haptic="light"
          accessibilityRole="button"
          accessibilityLabel="Áp dụng vùng cắt ảnh"
          style={[
            styles.doneBtn,
            {
              backgroundColor: theme.isDark ? theme.secondary : "#e5bc60",
            },
          ]}
        >
          {busy ? (
            <ActivityIndicator size="small" color="#181a10" />
          ) : (
            <>
              <Check size={16} color="#181a10" strokeWidth={2.5} />
              <Text style={styles.doneBtnText}>Áp dụng</Text>
            </>
          )}
        </AppPressable>
      </View>

      {/* Center Interactive Crop Stage */}
      <View style={styles.stage} onLayout={handleStageLayout}>
        {imageBox && stageSize.width > 0 ? (
          <>
            <GestureDetector gesture={fixedGestures}>
              <View style={StyleSheet.absoluteFill}>
                {/* Centered Oriented Image Box */}
                <Animated.View
                  style={[
                    {
                      position: "absolute",
                      left: imageBox.x,
                      top: imageBox.y,
                      width: imageBox.width,
                      height: imageBox.height,
                      alignItems: "center",
                      justifyContent: "center",
                    },
                    animatedImageStyle,
                  ]}
                >
                  <Image
                    source={{ uri: sourceUri }}
                    contentFit="fill"
                    style={{
                      width: innerImgW,
                      height: innerImgH,
                      transform: [
                        { scaleX: flipHorizontal ? -1 : 1 },
                        { rotate: `${rotation}deg` },
                      ],
                    }}
                  />
                </Animated.View>
              </View>
            </GestureDetector>

            {/* 4-Panel Dark Mask Scrim outside cropBox */}
            <View
              pointerEvents="none"
              style={[
                styles.maskRect,
                {
                  top: 0,
                  left: 0,
                  right: 0,
                  height: Math.max(0, activeCropBox.y),
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.maskRect,
                {
                  top: activeCropBox.y + activeCropBox.height,
                  left: 0,
                  right: 0,
                  bottom: 0,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.maskRect,
                {
                  top: activeCropBox.y,
                  left: 0,
                  width: Math.max(0, activeCropBox.x),
                  height: activeCropBox.height,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.maskRect,
                {
                  top: activeCropBox.y,
                  left: activeCropBox.x + activeCropBox.width,
                  right: 0,
                  height: activeCropBox.height,
                },
              ]}
            />

            {/* Crop Frame Overlay (Border + Rule-of-Thirds Grid + Optional Verse Text Guide) */}
            <GestureDetector gesture={freeBoxMoveGesture}>
              <View
                pointerEvents={isFreeMode ? "auto" : "none"}
                style={[
                  styles.cropFrame,
                  {
                    left: activeCropBox.x,
                    top: activeCropBox.y,
                    width: activeCropBox.width,
                    height: activeCropBox.height,
                  },
                ]}
              >
                {/* Optional Translucent Bible Verse Guide */}
                {showTextGuide && previewVerseText ? (
                  <LinearGradient
                    pointerEvents="none"
                    colors={["rgba(12,14,18,0.22)", "rgba(12,14,18,0.48)"]}
                    style={styles.textGuideOverlay}
                  >
                    <Text numberOfLines={4} style={styles.textGuideQuote}>
                      “{previewVerseText}”
                    </Text>
                    {previewReference ? (
                      <Text numberOfLines={1} style={styles.textGuideRef}>
                        — {previewReference}
                      </Text>
                    ) : null}
                  </LinearGradient>
                ) : null}

                {/* 3x3 Rule-of-Thirds Hairline Grid */}
                <View
                  pointerEvents="none"
                  style={[styles.gridLineV, { left: "33.33%" }]}
                />
                <View
                  pointerEvents="none"
                  style={[styles.gridLineV, { left: "66.66%" }]}
                />
                <View
                  pointerEvents="none"
                  style={[styles.gridLineH, { top: "33.33%" }]}
                />
                <View
                  pointerEvents="none"
                  style={[styles.gridLineH, { top: "66.66%" }]}
                />

                {/* Fixed-mode decorative corner brackets */}
                {!isFreeMode ? (
                  <>
                    <View
                      pointerEvents="none"
                      style={[styles.fixedCorner, styles.fixedTL]}
                    />
                    <View
                      pointerEvents="none"
                      style={[styles.fixedCorner, styles.fixedTR]}
                    />
                    <View
                      pointerEvents="none"
                      style={[styles.fixedCorner, styles.fixedBL]}
                    />
                    <View
                      pointerEvents="none"
                      style={[styles.fixedCorner, styles.fixedBR]}
                    />
                  </>
                ) : null}
              </View>
            </GestureDetector>

            {/* Interactive Draggable Corner Handles for Freeform Mode */}
            {isFreeMode ? (
              <>
                <FreeCornerHandle
                  corner="tl"
                  box={activeFreeBox}
                  imageBox={imageBox}
                  onChangeBox={setFreeBoxOverride}
                />
                <FreeCornerHandle
                  corner="tr"
                  box={activeFreeBox}
                  imageBox={imageBox}
                  onChangeBox={setFreeBoxOverride}
                />
                <FreeCornerHandle
                  corner="bl"
                  box={activeFreeBox}
                  imageBox={imageBox}
                  onChangeBox={setFreeBoxOverride}
                />
                <FreeCornerHandle
                  corner="br"
                  box={activeFreeBox}
                  imageBox={imageBox}
                  onChangeBox={setFreeBoxOverride}
                />
              </>
            ) : null}
          </>
        ) : (
          <ActivityIndicator size="large" color="#e5bc60" />
        )}
      </View>

      {/* Bottom Control Dock */}
      <View
        style={[
          styles.bottomDock,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        {/* Hint + 1-hand Zoom Controls (for fixed modes) */}
        <View style={styles.hintRow}>
          <Text style={styles.hintText}>
            {isFreeMode
              ? "Kéo 4 góc để co giãn • Kéo giữa để di chuyển khung"
              : "Kéo để căn khung • Chụm 2 ngón hoặc bấm +/- để thu phóng"}
          </Text>

          {!isFreeMode ? (
            <View style={styles.zoomBar}>
              <AppPressable
                onPress={() => handleStepZoom(-0.25)}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Thu nhỏ ảnh"
                style={styles.zoomStepBtn}
              >
                <Minus size={13} color="#eef0e4" />
              </AppPressable>
              <Text style={styles.zoomLabel}>{zoomDisplay.toFixed(1)}×</Text>
              <AppPressable
                onPress={() => handleStepZoom(0.25)}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Phóng to ảnh"
                style={styles.zoomStepBtn}
              >
                <Plus size={13} color="#eef0e4" />
              </AppPressable>
            </View>
          ) : null}
        </View>

        {/* Row 1: Crop Mode Presets */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modeScroll}
        >
          {CROP_MODE_OPTIONS.map((opt) => {
            const active = cropMode === opt.id;
            return (
              <AppPressable
                key={opt.id}
                onPress={() => handleSelectMode(opt.id)}
                haptic="selection"
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Chế độ cắt ${opt.label}`}
                style={[
                  styles.modePill,
                  active ? styles.modePillActive : styles.modePillIdle,
                ]}
              >
                <Text
                  style={[
                    styles.modePillText,
                    active
                      ? styles.modePillTextActive
                      : styles.modePillTextIdle,
                  ]}
                >
                  {opt.label}
                </Text>
              </AppPressable>
            );
          })}
        </ScrollView>

        {/* Row 2: 4 Transform & Framing Tools */}
        <View style={styles.toolRow}>
          <AppPressable
            onPress={handleRotate}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Xoay ảnh 90 độ"
            style={styles.toolBtn}
          >
            <RotateCw size={18} color="#eef0e4" />
            <Text style={styles.toolLabel}>Xoay 90°</Text>
          </AppPressable>

          <AppPressable
            onPress={handleFlip}
            haptic="selection"
            accessibilityRole="button"
            accessibilityState={{ selected: flipHorizontal }}
            accessibilityLabel="Lật ngang ảnh"
            style={[
              styles.toolBtn,
              flipHorizontal ? styles.toolBtnActive : null,
            ]}
          >
            <FlipHorizontal2
              size={18}
              color={flipHorizontal ? "#e5bc60" : "#eef0e4"}
            />
            <Text
              style={[
                styles.toolLabel,
                flipHorizontal ? styles.toolLabelActive : null,
              ]}
            >
              Lật ngang
            </Text>
          </AppPressable>

          <AppPressable
            onPress={() => setShowTextGuide((v) => !v)}
            haptic="selection"
            accessibilityRole="button"
            accessibilityState={{ selected: showTextGuide }}
            accessibilityLabel="Bật hoặc tắt xem trước khung chữ Kinh Thánh"
            style={[
              styles.toolBtn,
              showTextGuide ? styles.toolBtnActive : null,
            ]}
          >
            <Type size={18} color={showTextGuide ? "#e5bc60" : "#eef0e4"} />
            <Text
              style={[
                styles.toolLabel,
                showTextGuide ? styles.toolLabelActive : null,
              ]}
            >
              Khung chữ
            </Text>
          </AppPressable>

          <AppPressable
            onPress={handleReset}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Đặt lại vùng cắt mặc định"
            style={styles.toolBtn}
          >
            <RotateCcw size={18} color="#eef0e4" />
            <Text style={styles.toolLabel}>Đặt lại</Text>
          </AppPressable>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

/**
 * Module cắt ảnh nền độc lập (thay thế hoàn toàn trình cắt vuông mặc định của iOS/Android).
 * Hỗ trợ 6 chế độ cắt (1:1, 4:5, 9:16, 3:4, 16:9, Tự do), kéo & chụm thu phóng 120fps,
 * xoay 90°, lật ngang và xem trước lớp chữ Kinh Thánh ngay khi căn khung.
 */
export function PhotoCropModal({
  visible,
  sourceUri,
  sourceWidth,
  sourceHeight,
  initialMode,
  previewVerseText,
  previewReference,
  onCancel,
  onConfirm,
  onError,
}: PhotoCropModalProps) {
  if (!visible || !sourceUri) {
    return null;
  }

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <PhotoCropEditor
        key={`${sourceUri}-${initialMode}`}
        sourceUri={sourceUri}
        sourceWidth={sourceWidth}
        sourceHeight={sourceHeight}
        initialMode={initialMode}
        previewVerseText={previewVerseText}
        previewReference={previewReference}
        onCancel={onCancel}
        onConfirm={onConfirm}
        onError={onError}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0c0e0a",
  },
  topBar: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#141711",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },
  headerActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 8,
    minHeight: 40,
  },
  headerCancelText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 14,
    color: "#eef0e4",
  },
  headerCenter: {
    alignItems: "center",
    gap: 2,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
    color: "#f7f8ee",
  },
  headerSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11.5,
    color: "#b4b8a4",
  },
  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    minHeight: 38,
    borderRadius: 12,
  },
  doneBtnText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
    color: "#181a10",
  },
  stage: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  maskRect: {
    position: "absolute",
    backgroundColor: "rgba(8, 10, 8, 0.68)",
  },
  cropFrame: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.92)",
    overflow: "hidden",
  },
  textGuideOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 8,
  },
  textGuideQuote: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 14,
    lineHeight: 22,
    color: "rgba(255, 255, 255, 0.72)",
  },
  textGuideRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
    color: "rgba(244, 210, 132, 0.85)",
  },
  gridLineV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  gridLineH: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  fixedCorner: {
    position: "absolute",
    width: 18,
    height: 18,
    borderColor: "#ffffff",
  },
  fixedTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  fixedTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  fixedBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  fixedBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  cornerTouchZone: {
    position: "absolute",
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
  cornerBracket: {
    width: 20,
    height: 20,
    borderColor: "#f4d284",
  },
  bracketTL: {
    borderTopWidth: 3.5,
    borderLeftWidth: 3.5,
    transform: [{ translateX: 8 }, { translateY: 8 }],
  },
  bracketTR: {
    borderTopWidth: 3.5,
    borderRightWidth: 3.5,
    transform: [{ translateX: -8 }, { translateY: 8 }],
  },
  bracketBL: {
    borderBottomWidth: 3.5,
    borderLeftWidth: 3.5,
    transform: [{ translateX: 8 }, { translateY: -8 }],
  },
  bracketBR: {
    borderBottomWidth: 3.5,
    borderRightWidth: 3.5,
    transform: [{ translateX: -8 }, { translateY: -8 }],
  },
  bottomDock: {
    backgroundColor: "#141711",
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
    paddingTop: 10,
    paddingHorizontal: 16,
    gap: 12,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  hintText: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11.5,
    color: "#a7ab96",
  },
  zoomBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  zoomStepBtn: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  zoomLabel: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
    color: "#f4f5ea",
    minWidth: 30,
    textAlign: "center",
  },
  modeScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  modePill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  modePillActive: {
    backgroundColor: "#e5bc60",
    borderColor: "#e5bc60",
  },
  modePillIdle: {
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  modePillText: {
    fontSize: 12,
  },
  modePillTextActive: {
    fontFamily: FONT_FAMILY.sansBold,
    color: "#181a10",
  },
  modePillTextIdle: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    color: "#d9dccb",
  },
  toolRow: {
    flexDirection: "row",
    gap: 8,
  },
  toolBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  toolBtnActive: {
    backgroundColor: "rgba(229, 188, 96, 0.14)",
    borderColor: "rgba(229, 188, 96, 0.45)",
  },
  toolLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11,
    color: "#d9dccb",
  },
  toolLabelActive: {
    color: "#e5bc60",
  },
});
