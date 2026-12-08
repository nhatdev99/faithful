import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Copy,
  FileCode2,
  FileText,
  ListTree,
  Minus,
  MoreHorizontal,
  PenLine,
  Pin,
  Plus,
  Share2,
  Trash2,
  User,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EnrichedText } from "react-native-enriched-html";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SermonCoverBanner } from "../../components/sermon/SermonCoverBanner";
import { buildSermonReaderHtmlStyle } from "../../components/sermon/SermonHtmlStyle";
import {
  VerseRangePopupData,
  VerseRangePopupModal,
} from "../../components/sermon/VerseRangePopupModal";
import { AppButton } from "../../components/ui/AppButton";
import { AppPressable } from "../../components/ui/AppPressable";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import { FONT_FAMILY } from "../../constants/theme";
import { getVersesRange } from "../../services/bible-service";
import {
  buildSermonPlainShareText,
  exportSermonAsFile,
} from "../../services/sermon-media-service";
import {
  deleteSermon,
  duplicateSermon,
  getSermonById,
  toggleSermonPin,
} from "../../services/sermon-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { useSettingsStore } from "../../store/settings-store";
import { Sermon, Verse, VerseReference } from "../../types";
import { formatShortDateVi } from "../../utils/date-format";
import { formatVerseRef } from "../../utils/reference-formatter";
import {
  createScrollChromeState,
  stepScrollChrome,
} from "../../utils/scroll-chrome";
import {
  computeReadingMetrics,
  ensureSermonHtml,
  extractSermonOutline,
} from "../../utils/sermon-content";

interface ResolvedScripture {
  ref: VerseReference;
  label: string;
  verses: Verse[];
  joinedText: string;
}

const MIN_READER_FONT = 14;
const MAX_READER_FONT = 23;

export default function SermonBlogReaderScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const sermonId = typeof params.id === "string" ? params.id : "";

  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);
  const goTo = useBibleReaderStore((s) => s.goTo);

  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [loading, setLoading] = useState(true);
  const [resolvedRefs, setResolvedRefs] = useState<ResolvedScripture[]>([]);
  const [readerFontSize, setReaderFontSize] = useState(17);
  const [readProgress, setReadProgress] = useState(0);
  const [tocExpanded, setTocExpanded] = useState(true);

  const [versePopup, setVersePopup] = useState<VerseRangePopupData | null>(null);
  const [lightboxUri, setLightboxUri] = useState<string | null>(null);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);

  const loadSermonData = useCallback(async () => {
    if (!sermonId) {
      setSermon(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const found = await getSermonById(sermonId);
      setSermon(found);
      if (found && found.verseReferences.length > 0) {
        const loadedRefs = await Promise.all(
          found.verseReferences.map(async (ref) => {
            const verses = await getVersesRange(
              ref.bookId,
              ref.chapter,
              ref.verse,
              ref.endVerse
            );
            const isMulti = verses.length > 1;
            const joinedText = verses
              .map((v) =>
                isMulti
                  ? `${v.verse} ${v.text.replace(/\s+/g, " ").trim()}`
                  : v.text.replace(/\s+/g, " ").trim()
              )
              .join(" ");
            return {
              ref,
              label: formatVerseRef(ref),
              verses,
              joinedText: joinedText || "Chạm để xem chi tiết phân đoạn.",
            };
          })
        );
        setResolvedRefs(loadedRefs);
      } else {
        setResolvedRefs([]);
      }
    } finally {
      setLoading(false);
    }
  }, [sermonId]);

  useFocusEffect(
    useCallback(() => {
      void loadSermonData();
    }, [loadSermonData])
  );

  const bodyHtml = useMemo(
    () =>
      sermon ? ensureSermonHtml(sermon.content, sermon.contentFormat) : "",
    [sermon]
  );

  const outline = useMemo(
    () =>
      sermon
        ? extractSermonOutline(sermon.content, sermon.contentFormat)
        : [],
    [sermon]
  );

  const metrics = useMemo(
    () => (sermon ? computeReadingMetrics(sermon.content) : { wordCount: 0, readMinutes: 1 }),
    [sermon]
  );

  const readerHtmlStyle = useMemo(
    () => buildSermonReaderHtmlStyle(theme, readerFontSize),
    [theme, readerFontSize]
  );

  const hasCover = Boolean(sermon?.coverImageUri || sermon?.coverPreset);
  const autoHideReaderChrome = useSettingsStore((s) => s.autoHideReaderChrome);

  const [topBarHeight, setTopBarHeight] = useState(insets.top + 54);
  const [scrollHidden, setScrollHidden] = useState(false);
  const [pastCover, setPastCover] = useState(false);
  const scrollChromeRef = useRef(createScrollChromeState());
  const headerProgress = useSharedValue(0);
  const coverScrollY = useSharedValue(0);

  const effectiveHeaderHidden = hasCover
    ? !pastCover || (autoHideReaderChrome && scrollHidden)
    : autoHideReaderChrome && scrollHidden;

  const prevHasCoverRef = useRef(hasCover);
  useEffect(() => {
    const coverChanged = prevHasCoverRef.current !== hasCover;
    prevHasCoverRef.current = hasCover;
    if (coverChanged) {
      headerProgress.set(effectiveHeaderHidden ? 1 : 0);
      return;
    }
    headerProgress.set(
      withTiming(effectiveHeaderHidden ? 1 : 0, {
        duration: effectiveHeaderHidden ? 220 : 200,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [effectiveHeaderHidden, hasCover, headerProgress]);

  const headerAnimatedStyle = useAnimatedStyle(() => {
    const p = headerProgress.get();
    return {
      transform: [{ translateY: -p * (topBarHeight + 6) }],
      opacity: 1 - p * 0.15,
    };
  }, [topBarHeight]);

  const coverCollapseThreshold = 200 + insets.top;

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    coverScrollY.set(contentOffset.y);
    const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
    const ratio = Math.min(1, Math.max(0, contentOffset.y / maxScroll));
    setReadProgress(ratio);

    if (hasCover) {
      const nextPastCover = contentOffset.y > coverCollapseThreshold;
      if (nextPastCover !== pastCover) {
        setPastCover(nextPastCover);
      }
    }

    const { next, changed } = stepScrollChrome(
      scrollChromeRef.current,
      {
        offsetY: contentOffset.y,
        contentHeight: contentSize.height,
        viewportHeight: layoutMeasurement.height,
      },
      { enabled: autoHideReaderChrome }
    );
    scrollChromeRef.current = next;
    if (changed) {
      setScrollHidden(next.hidden);
    }
  };

  const handleTogglePin = async () => {
    if (!sermon) return;
    const nextPinned = await toggleSermonPin(sermon.id);
    setSermon((prev) => (prev ? { ...prev, isPinned: nextPinned } : prev));
    bumpDomain("sermons");
    showToast(nextPinned ? "Đã ghim bài giảng lên đầu" : "Đã bỏ ghim bài giảng", "info");
  };

  const handleDuplicate = async () => {
    if (!sermon) return;
    setActionsMenuOpen(false);
    const copy = await duplicateSermon(sermon.id);
    if (!copy) return;
    bumpDomain("sermons");
    showToast("Đã nhân bản thành bản nháp mới");
    router.push({ pathname: "/sermon/edit", params: { id: copy.id } });
  };

  const handleCopyPlainText = async () => {
    if (!sermon) return;
    setActionsMenuOpen(false);
    const text = buildSermonPlainShareText(
      sermon,
      resolvedRefs.map((r) => ({ label: r.label, text: r.joinedText }))
    );
    await Clipboard.setStringAsync(text);
    showToast("Đã sao chép toàn bộ nội dung bài giảng");
  };

  const handleExport = async (format: "html" | "md" | "txt") => {
    if (!sermon) return;
    setActionsMenuOpen(false);
    try {
      await exportSermonAsFile(
        sermon,
        format,
        resolvedRefs.map((r) => ({ label: r.label, text: r.joinedText }))
      );
      showToast(`Đã xuất tệp .${format}`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Không thể xuất tệp lúc này.",
        "error"
      );
    }
  };

  const handleDelete = () => {
    if (!sermon) return;
    setActionsMenuOpen(false);
    Alert.alert("Xóa bài giảng này?", "Thao tác này không thể hoàn tác.", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          await deleteSermon(sermon.id);
          bumpDomain("sermons");
          showToast("Đã xóa bài giảng", "info");
          router.back();
        },
      },
    ]);
  };

  if (!loading && !sermon) {
    return (
      <View
        style={[
          styles.emptyScreen,
          { backgroundColor: theme.background, paddingTop: insets.top + 24 },
        ]}
      >
        <Text style={[styles.emptyTitle, { color: theme.primary }]}>
          Không tìm thấy bài giảng này.
        </Text>
        <AppButton label="Quay lại" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {/* Lớp đệm che thanh trạng thái iOS để nội dung cuộn không đè lên đồng hồ khi Header ẩn */}
      {insets.top > 0 && (!hasCover || pastCover) ? (
        <View
          pointerEvents="none"
          style={[
            styles.statusBarScrim,
            { height: insets.top, backgroundColor: theme.background },
          ]}
        />
      ) : null}

      {/* Thanh tiến độ đọc siêu mảnh LUÔN cố định ở đỉnh màn hình ngay cả khi Header ẩn */}
      <View
        testID="sermon-progress-bar"
        pointerEvents="none"
        style={[
          styles.progressTrack,
          { top: insets.top, backgroundColor: theme.borderSubtle },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.round(readProgress * 100)}%`,
              backgroundColor: theme.secondary,
            },
          ]}
        />
      </View>

      {/* Thanh điều hướng nổi tự ẩn khi cuộn xuống và hiện lại khi cuộn lên */}
      <Animated.View
        testID="sermon-reader-header"
        pointerEvents={effectiveHeaderHidden ? "none" : "auto"}
        onLayout={(e) => {
          const measured = Math.round(e.nativeEvent.layout.height);
          if (measured > 0 && Math.abs(measured - topBarHeight) > 1) {
            setTopBarHeight(measured);
          }
        }}
        style={[
          styles.plainTopBar,
          {
            paddingTop: insets.top + 8,
            backgroundColor: theme.background,
            borderBottomColor: theme.borderSubtle,
          },
          headerAnimatedStyle,
        ]}
      >
        <AppPressable
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          style={styles.topIconBtn}
        >
          <ArrowLeft size={21} color={theme.primary} />
        </AppPressable>

        <Text
          numberOfLines={1}
          style={[styles.plainBarTitle, { color: theme.textMuted }]}
        >
          {hasCover && sermon?.title ? sermon.title : "Bài giảng đã lưu"}
        </Text>

        <View style={styles.topRightRow}>
          <AppPressable
            onPress={() => void handleTogglePin()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={sermon?.isPinned ? "Bỏ ghim" : "Ghim bài giảng"}
            style={styles.topIconBtn}
          >
            <Pin
              size={18}
              color={sermon?.isPinned ? theme.secondary : theme.textMuted}
            />
          </AppPressable>
          <AppPressable
            onPress={() =>
              sermon &&
              router.push({ pathname: "/sermon/edit", params: { id: sermon.id } })
            }
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Chỉnh sửa bài giảng"
            style={styles.topIconBtn}
          >
            <PenLine size={18} color={theme.primary} />
          </AppPressable>
          <AppPressable
            onPress={() => setActionsMenuOpen(true)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Tùy chọn chia sẻ và xuất bài"
            style={styles.topIconBtn}
          >
            <MoreHorizontal size={20} color={theme.primary} />
          </AppPressable>
        </View>
      </Animated.View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: hasCover ? 0 : topBarHeight,
          paddingBottom: insets.bottom + 40,
        }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* 1. Hero Ảnh bìa tràn viền kiểu trang Blog (có hiệu ứng Parallax 0.4x & Stretchy) */}
        {hasCover && sermon ? (
          <SermonCoverBanner
            coverImageUri={sermon.coverImageUri}
            coverPreset={sermon.coverPreset}
            height={252 + insets.top}
            bottomScrim
            scrollY={coverScrollY}
          >
            <View
              style={[
                styles.heroTopBar,
                { paddingTop: insets.top + 10 },
              ]}
            >
              <AppPressable
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                style={styles.heroGlassBtn}
              >
                <ArrowLeft size={20} color="#ffffff" />
              </AppPressable>

              <View style={styles.heroTopRight}>
                <AppPressable
                  onPress={() => void handleTogglePin()}
                  accessibilityRole="button"
                  accessibilityLabel={
                    sermon.isPinned ? "Bỏ ghim" : "Ghim bài giảng"
                  }
                  style={styles.heroGlassBtn}
                >
                  <Pin
                    size={17}
                    color={sermon.isPinned ? "#f2d28b" : "#ffffff"}
                  />
                </AppPressable>
                <AppPressable
                  onPress={() =>
                    router.push({
                      pathname: "/sermon/edit",
                      params: { id: sermon.id },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel="Chỉnh sửa bài giảng"
                  style={styles.heroGlassPill}
                >
                  <PenLine size={14} color="#ffffff" />
                  <Text style={styles.heroGlassPillText}>Sửa</Text>
                </AppPressable>
                <AppPressable
                  onPress={() => setActionsMenuOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Thêm tùy chọn"
                  style={styles.heroGlassBtn}
                >
                  <MoreHorizontal size={19} color="#ffffff" />
                </AppPressable>
              </View>
            </View>
          </SermonCoverBanner>
        ) : null}

        {sermon ? (
          <View
            style={[
              styles.articleContainer,
              hasCover
                ? {
                    marginTop: -22,
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    backgroundColor: theme.background,
                  }
                : null,
            ]}
          >
            {/* 2. Huy hiệu trạng thái & Chủ đề (Tags) */}
            {(sermon.status === "draft" ||
              sermon.isPinned ||
              sermon.tags.length > 0) ? (
              <View style={styles.badgesRow}>
                {sermon.status === "draft" ? (
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: theme.surfaceContainer },
                    ]}
                  >
                    <Text
                      style={[styles.statusBadgeText, { color: theme.primary }]}
                    >
                      Bản nháp
                    </Text>
                  </View>
                ) : null}
                {sermon.isPinned ? (
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: theme.secondarySoft },
                    ]}
                  >
                    <Pin size={11} color={theme.secondary} />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: theme.secondary },
                      ]}
                    >
                      Đã ghim
                    </Text>
                  </View>
                ) : null}
                {sermon.tags.map((tag) => (
                  <View
                    key={tag}
                    style={[
                      styles.tagPill,
                      {
                        backgroundColor: theme.surfaceLow,
                        borderColor: theme.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.tagPillText, { color: theme.secondary }]}
                    >
                      #{tag}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {/* 3. Tiêu đề chính chuẩn Editorial Blog */}
            <Text style={[styles.articleTitle, { color: theme.primary }]}>
              {sermon.title}
            </Text>

            {sermon.description ? (
              <Text style={[styles.articleLead, { color: theme.textMuted }]}>
                {sermon.description}
              </Text>
            ) : null}

            {/* 4. Thanh thông tin bài giảng & Chỉnh cỡ chữ đọc tại chỗ */}
            <View
              style={[
                styles.metaStrip,
                {
                  borderTopColor: theme.borderSubtle,
                  borderBottomColor: theme.borderSubtle,
                },
              ]}
            >
              <View style={styles.metaInfoWrap}>
                {sermon.speaker ? (
                  <View style={styles.metaItem}>
                    <User size={13} color={theme.secondary} />
                    <Text
                      style={[styles.metaItemText, { color: theme.primary }]}
                    >
                      {sermon.speaker}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.metaItem}>
                  <Calendar size={13} color={theme.textSubtle} />
                  <Text
                    style={[styles.metaItemText, { color: theme.textMuted }]}
                  >
                    {sermon.sermonDate || formatShortDateVi(sermon.updatedAt)}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Clock size={13} color={theme.textSubtle} />
                  <Text
                    style={[styles.metaItemText, { color: theme.textMuted }]}
                  >
                    ~{metrics.readMinutes} phút đọc ({metrics.wordCount} từ)
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.fontScaler,
                  {
                    backgroundColor: theme.surfaceContainer,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <AppPressable
                  onPress={() =>
                    setReaderFontSize((s) => Math.max(MIN_READER_FONT, s - 1))
                  }
                  disabled={readerFontSize <= MIN_READER_FONT}
                  accessibilityRole="button"
                  accessibilityLabel="Giảm cỡ chữ"
                  style={styles.fontBtn}
                >
                  <Minus size={13} color={theme.primary} />
                </AppPressable>
                <Text style={[styles.fontValue, { color: theme.primary }]}>
                  A {readerFontSize}
                </Text>
                <AppPressable
                  onPress={() =>
                    setReaderFontSize((s) => Math.min(MAX_READER_FONT, s + 1))
                  }
                  disabled={readerFontSize >= MAX_READER_FONT}
                  accessibilityRole="button"
                  accessibilityLabel="Tăng cỡ chữ"
                  style={styles.fontBtn}
                >
                  <Plus size={13} color={theme.primary} />
                </AppPressable>
              </View>
            </View>

            {/* 5. Mục lục nhanh (tự sinh khi bài giảng có từ 2 tiêu đề lớn trở lên) */}
            {outline.length >= 2 ? (
              <View
                style={[
                  styles.tocCard,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <AppPressable
                  onPress={() => setTocExpanded((prev) => !prev)}
                  style={styles.tocHeader}
                >
                  <View style={styles.tocHeaderLeft}>
                    <ListTree size={15} color={theme.secondary} />
                    <Text style={[styles.tocTitle, { color: theme.primary }]}>
                      Nội dung chính của bài giảng ({outline.length})
                    </Text>
                  </View>
                  <Text style={[styles.tocToggleText, { color: theme.secondary }]}>
                    {tocExpanded ? "Thu gọn" : "Xem dàn ý"}
                  </Text>
                </AppPressable>

                {tocExpanded ? (
                  <View style={styles.tocList}>
                    {outline.map((item, idx) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tocRow,
                          { paddingLeft: (item.level - 1) * 12 },
                        ]}
                      >
                        <Text
                          style={[styles.tocNum, { color: theme.secondary }]}
                        >
                          {idx + 1}.
                        </Text>
                        <Text
                          style={[
                            styles.tocItemText,
                            {
                              color:
                                item.level === 1
                                  ? theme.primary
                                  : theme.textMuted,
                              fontFamily:
                                item.level === 1
                                  ? FONT_FAMILY.sansSemiBold
                                  : FONT_FAMILY.sansRegular,
                            },
                          ]}
                        >
                          {item.text}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* 6. Kinh Thánh nền tảng (hỗ trợ cả câu đơn và nhiều câu liên tiếp như Thi Thiên 4:1–4) */}
            {resolvedRefs.length > 0 ? (
              <View
                style={[
                  styles.scripturesBox,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View style={styles.scripturesHeader}>
                  <BookOpen size={15} color={theme.secondary} />
                  <Text
                    style={[styles.scripturesTitle, { color: theme.primary }]}
                  >
                    Kinh Thánh nền tảng
                  </Text>
                </View>

                <View style={styles.scripturesList}>
                  {resolvedRefs.map((item, idx) => (
                    <AppPressable
                      key={`${item.label}-${idx}`}
                      onPress={() =>
                        setVersePopup({
                          ref: item.ref,
                          label: item.label,
                          verses: item.verses,
                        })
                      }
                      haptic="selection"
                      style={[
                        styles.scriptureCard,
                        {
                          backgroundColor: theme.surfaceLow,
                          borderLeftColor: theme.secondary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.scriptureRef,
                          { color: theme.secondary },
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text
                        numberOfLines={3}
                        style={[styles.scriptureText, { color: theme.text }]}
                      >
                        “{item.joinedText}”
                      </Text>
                    </AppPressable>
                  ))}
                </View>
              </View>
            ) : null}

            {/* 7. Thân bài Blog chuẩn Editorial Typography (EnrichedText native) */}
            <View style={styles.bodyWrap}>
              {bodyHtml ? (
                <EnrichedText
                  selectable
                  useHtmlNormalizer
                  htmlStyle={readerHtmlStyle}
                  onImagePress={(e) => setLightboxUri(e.image.uri)}
                  onLinkPress={(e) => {
                    if (/^https?:\/\//i.test(e.url)) {
                      void Linking.openURL(e.url);
                    }
                  }}
                  style={{
                    fontFamily: FONT_FAMILY.sansRegular,
                    fontSize: readerFontSize,
                    lineHeight: Math.round(readerFontSize * 1.68),
                    color: theme.text,
                  }}
                >
                  {bodyHtml}
                </EnrichedText>
              ) : (
                <Text style={[styles.emptyBody, { color: theme.textSubtle }]}>
                  Bài giảng này chưa có nội dung chi tiết. Chạm “Chỉnh sửa” để bổ sung.
                </Text>
              )}
            </View>

            {/* 8. Chân trang Blog */}
            <View
              style={[
                styles.footerCard,
                {
                  backgroundColor: theme.surfaceLow,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.footerMeta, { color: theme.textSubtle }]}>
                Cập nhật lần cuối: {formatShortDateVi(sermon.updatedAt)}
              </Text>
              <View style={styles.footerActions}>
                <AppButton
                  label="Chỉnh sửa"
                  size="sm"
                  onPress={() =>
                    router.push({
                      pathname: "/sermon/edit",
                      params: { id: sermon.id },
                    })
                  }
                  style={styles.flex1}
                />
                <AppButton
                  label="Chia sẻ & Xuất"
                  variant="soft"
                  size="sm"
                  onPress={() => setActionsMenuOpen(true)}
                  style={styles.flex1}
                />
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Popup xem trọn vẹn 1 hoặc nhiều câu Kinh Thánh offline */}
      <VerseRangePopupModal
        data={versePopup}
        onClose={() => setVersePopup(null)}
        onOpenChapter={async (ref) => {
          setVersePopup(null);
          await goTo(ref.bookId, ref.chapter, ref.verse);
          router.navigate("/(tabs)/bible");
        }}
      />

      {/* Lightbox phóng to ảnh minh họa trong bài */}
      <Modal
        visible={Boolean(lightboxUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxUri(null)}
      >
        <View style={styles.lightboxBackdrop}>
          <AppPressable
            onPress={() => setLightboxUri(null)}
            style={[styles.lightboxClose, { top: insets.top + 14 }]}
            accessibilityRole="button"
            accessibilityLabel="Đóng ảnh"
          >
            <X size={22} color="#ffffff" />
          </AppPressable>
          {lightboxUri ? (
            <Image
              source={{ uri: lightboxUri }}
              style={styles.lightboxImg}
              contentFit="contain"
            />
          ) : null}
        </View>
      </Modal>

      {/* Bottom Sheet Menu Xuất, Sao chép, Nhân bản & Xóa bài giảng */}
      <Modal
        visible={actionsMenuOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setActionsMenuOpen(false)}
      >
        <View style={[styles.menuBackdrop, { backgroundColor: theme.scrim }]}>
          <Pressable
            style={styles.menuDismiss}
            onPress={() => setActionsMenuOpen(false)}
          />
          <View
            style={[
              styles.menuSheet,
              {
                backgroundColor: theme.card,
                paddingBottom: Math.max(insets.bottom, 16) + 8,
              },
            ]}
          >
            <View style={styles.menuHandleRow}>
              <View
                style={[styles.menuHandle, { backgroundColor: theme.border }]}
              />
            </View>
            <Text style={[styles.menuTitle, { color: theme.primary }]}>
              Tùy chọn bài giảng
            </Text>

            <View style={styles.menuList}>
              <AppPressable
                onPress={() => void handleCopyPlainText()}
                style={[
                  styles.menuRow,
                  { backgroundColor: theme.surfaceLow },
                ]}
              >
                <Copy size={18} color={theme.primary} />
                <Text style={[styles.menuRowText, { color: theme.primary }]}>
                  Sao chép toàn bộ văn bản
                </Text>
              </AppPressable>

              <AppPressable
                onPress={() => void handleExport("html")}
                style={[
                  styles.menuRow,
                  { backgroundColor: theme.surfaceLow },
                ]}
              >
                <FileCode2 size={18} color={theme.secondary} />
                <Text style={[styles.menuRowText, { color: theme.primary }]}>
                  Xuất trang đọc Blog (.html)
                </Text>
              </AppPressable>

              <AppPressable
                onPress={() => void handleExport("md")}
                style={[
                  styles.menuRow,
                  { backgroundColor: theme.surfaceLow },
                ]}
              >
                <FileText size={18} color={theme.primary} />
                <Text style={[styles.menuRowText, { color: theme.primary }]}>
                  Xuất tệp văn bản có định dạng (.md)
                </Text>
              </AppPressable>

              <AppPressable
                onPress={() => void handleExport("txt")}
                style={[
                  styles.menuRow,
                  { backgroundColor: theme.surfaceLow },
                ]}
              >
                <Share2 size={18} color={theme.primary} />
                <Text style={[styles.menuRowText, { color: theme.primary }]}>
                  Xuất văn bản thuần (.txt)
                </Text>
              </AppPressable>

              <AppPressable
                onPress={() => void handleDuplicate()}
                style={[
                  styles.menuRow,
                  { backgroundColor: theme.surfaceLow },
                ]}
              >
                <Plus size={18} color={theme.primary} />
                <Text style={[styles.menuRowText, { color: theme.primary }]}>
                  Nhân bản thành bản nháp mới
                </Text>
              </AppPressable>

              <AppPressable
                onPress={handleDelete}
                style={[
                  styles.menuRow,
                  { backgroundColor: theme.destructiveSoft },
                ]}
              >
                <Trash2 size={18} color={theme.destructive} />
                <Text
                  style={[styles.menuRowText, { color: theme.destructive }]}
                >
                  Xóa bài giảng này
                </Text>
              </AppPressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  emptyScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 16,
  },
  emptyTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 19,
  },
  statusBarScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 34,
  },
  progressTrack: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2.5,
    zIndex: 35,
  },
  progressFill: {
    height: "100%",
  },
  plainTopBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  plainBarTitle: {
    flex: 1,
    marginHorizontal: 8,
    textAlign: "center",
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13.5,
  },
  topRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  heroTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  heroTopRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroGlassBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(10, 14, 38, 0.56)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroGlassPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 38,
    paddingHorizontal: 13,
    borderRadius: 19,
    backgroundColor: "rgba(10, 14, 38, 0.56)",
  },
  heroGlassPillText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12.5,
    color: "#ffffff",
  },
  articleContainer: {
    paddingHorizontal: 22,
    paddingTop: 22,
    gap: 14,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 7,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagPillText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11.5,
  },
  articleTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 27,
    lineHeight: 37,
    letterSpacing: -0.2,
  },
  articleLead: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 16.5,
    lineHeight: 26,
  },
  metaStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    gap: 10,
    flexWrap: "wrap",
  },
  metaInfoWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaItemText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
  },
  fontScaler: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 4,
    height: 30,
    gap: 4,
  },
  fontBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  fontValue: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
    paddingHorizontal: 2,
  },
  tocCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 10,
  },
  tocHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tocHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
  },
  tocTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
  },
  tocToggleText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  tocList: {
    gap: 7,
  },
  tocRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },
  tocNum: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13,
    lineHeight: 20,
  },
  tocItemText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
  },
  scripturesBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  scripturesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  scripturesTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
  },
  scripturesList: {
    gap: 10,
  },
  scriptureCard: {
    borderLeftWidth: 3.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  scriptureRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12.5,
  },
  scriptureText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 14.5,
    lineHeight: 23,
  },
  bodyWrap: {
    paddingTop: 4,
    paddingBottom: 12,
  },
  emptyBody: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 15,
    lineHeight: 24,
    fontStyle: "italic",
  },
  footerCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
    marginTop: 8,
  },
  footerMeta: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    textAlign: "center",
  },
  footerActions: {
    flexDirection: "row",
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.92)",
    justifyContent: "center",
    alignItems: "center",
  },
  lightboxClose: {
    position: "absolute",
    right: 18,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  lightboxImg: {
    width: "92%",
    height: "80%",
  },
  menuBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  menuDismiss: {
    flex: 1,
  },
  menuSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
  },
  menuHandleRow: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 8,
  },
  menuHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  menuTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
    textAlign: "center",
    marginBottom: 14,
  },
  menuList: {
    gap: 9,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 14,
  },
  menuRowText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 14.5,
  },
});
