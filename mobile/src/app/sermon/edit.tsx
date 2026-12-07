import * as Clipboard from "expo-clipboard";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Save,
  Tag,
  User,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  EnrichedTextInput,
  EnrichedTextInputInstance,
  OnChangeStateEvent,
} from "react-native-enriched-html";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookChapterModal } from "../../components/bible/BookChapterModal";
import { SermonCoverPicker } from "../../components/sermon/SermonCoverPicker";
import { SermonFixedToolbar } from "../../components/sermon/SermonFixedToolbar";
import {
  buildSermonEditorHtmlStyle,
  SERMON_TEXT_SHORTCUTS,
} from "../../components/sermon/SermonHtmlStyle";
import { SermonQuickInsertModal } from "../../components/sermon/SermonQuickInsertModal";
import {
  VerseRangePopupData,
  VerseRangePopupModal,
} from "../../components/sermon/VerseRangePopupModal";
import { AppButton } from "../../components/ui/AppButton";
import { AppPressable } from "../../components/ui/AppPressable";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import { SermonTemplate } from "../../constants/sermon-presets";
import { FONT_FAMILY } from "../../constants/theme";
import { getVersesRange } from "../../services/bible-service";
import {
  clearSermonAutoDraft,
  loadSermonAutoDraft,
  saveSermonAutoDraft,
  SermonAutoDraft,
} from "../../services/sermon-draft-storage";
import {
  persistSermonInlineImage,
  pickSermonImportFile,
} from "../../services/sermon-media-service";
import {
  createSermon,
  getSermonById,
  updateSermon,
} from "../../services/sermon-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import {
  SermonCoverPresetId,
  SermonStatus,
  VerseReference,
} from "../../types";
import { getLocalDateKey } from "../../utils/date-format";
import { formatVerseRef } from "../../utils/reference-formatter";
import {
  appendHtmlSnippet,
  buildBibleQuoteHtml,
  computeReadingMetrics,
  ensureSermonHtml,
  htmlToPlainText,
  normalizeImportedContent,
} from "../../utils/sermon-content";

type BiblePickerMode = "quote" | "reference";

const MAX_UNDO_HISTORY = 30;

function formatClockHHMM(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function sameVerseRef(a: VerseReference, b: VerseReference): boolean {
  return (
    a.bookId === b.bookId &&
    a.chapter === b.chapter &&
    a.verse === b.verse &&
    (a.endVerse ?? null) === (b.endVerse ?? null)
  );
}

export default function SermonEditScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ id?: string }>();

  const sermonId = typeof params.id === "string" && params.id ? params.id : null;
  const isEditing = Boolean(sermonId);

  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);
  const goTo = useBibleReaderStore((s) => s.goTo);

  const editorRef = useRef<EnrichedTextInputInstance | null>(null);
  const latestHtmlRef = useRef<string>("");
  const allowLeaveRef = useRef<boolean>(false);
  const initializedRef = useRef<boolean>(false);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapshotTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Undo / Redo snapshot stack
  const historyRef = useRef<string[]>([""]);
  const historyIndexRef = useRef<number>(0);
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  // Form states
  const [loaded, setLoaded] = useState(!isEditing);
  const [editorMountKey, setEditorMountKey] = useState(0);
  const [initialHtml, setInitialHtml] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [sermonDate, setSermonDate] = useState<string>(getLocalDateKey());
  const [coverImageUri, setCoverImageUri] = useState<string | null>(null);
  const [coverPreset, setCoverPreset] = useState<SermonCoverPresetId | null>(null);
  const [verseRefs, setVerseRefs] = useState<VerseReference[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [readMinutes, setReadMinutes] = useState(1);

  // Editor UX states
  const [dirty, setDirty] = useState(false);
  const [savingMode, setSavingMode] = useState<SermonStatus | null>(null);
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(null);
  const [recoverableDraft, setRecoverableDraft] = useState<SermonAutoDraft | null>(null);
  const [metaExpanded, setMetaExpanded] = useState(false);
  const [activeStyleState, setActiveStyleState] = useState<OnChangeStateEvent | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Modals
  const [quickInsertOpen, setQuickInsertOpen] = useState(false);
  const [biblePickerOpen, setBiblePickerOpen] = useState(false);
  const [biblePickerMode, setBiblePickerMode] = useState<BiblePickerMode>("quote");
  const [versePopup, setVersePopup] = useState<VerseRangePopupData | null>(null);
  const [leavePromptOpen, setLeavePromptOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    label: string;
    html: string;
  } | null>(null);

  const htmlStyle = useMemo(
    () => buildSermonEditorHtmlStyle(theme, 16),
    [theme]
  );

  const syncHistoryFlags = useCallback(() => {
    setHistoryMeta({
      canUndo: historyIndexRef.current > 0,
      canRedo: historyIndexRef.current < historyRef.current.length - 1,
    });
  }, []);

  const resetHistory = useCallback(
    (seedHtml: string) => {
      historyRef.current = [seedHtml];
      historyIndexRef.current = 0;
      latestHtmlRef.current = seedHtml;
      syncHistoryFlags();
    },
    [syncHistoryFlags]
  );

  const pushHistorySnapshot = useCallback(
    (html: string) => {
      const current = historyRef.current[historyIndexRef.current] ?? "";
      if (html === current) return;
      const truncated = historyRef.current.slice(0, historyIndexRef.current + 1);
      truncated.push(html);
      if (truncated.length > MAX_UNDO_HISTORY) {
        truncated.shift();
      }
      historyRef.current = truncated;
      historyIndexRef.current = truncated.length - 1;
      syncHistoryFlags();
    },
    [syncHistoryFlags]
  );

  const updateMetricsFromText = useCallback((textOrHtml: string) => {
    const metrics = computeReadingMetrics(textOrHtml);
    setWordCount(metrics.wordCount);
    setReadMinutes(metrics.readMinutes);
  }, []);

  // Track keyboard state for Fixed Bar padding & dismiss button
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Load existing sermon & check auto-saved draft recovery
  useEffect(() => {
    let active = true;
    void (async () => {
      let existingUpdatedAt: string | null = null;
      if (sermonId) {
        const existing = await getSermonById(sermonId);
        if (!active) return;
        if (existing) {
          const normalizedHtml = ensureSermonHtml(
            existing.content,
            existing.contentFormat
          );
          setTitle(existing.title);
          setDescription(existing.description);
          setSpeaker(existing.speaker);
          setSermonDate(existing.sermonDate || getLocalDateKey());
          setCoverImageUri(existing.coverImageUri);
          setCoverPreset(existing.coverPreset);
          setVerseRefs(existing.verseReferences);
          setTags(existing.tags);
          setInitialHtml(normalizedHtml);
          resetHistory(normalizedHtml);
          updateMetricsFromText(normalizedHtml);
          setEditorMountKey((k) => k + 1);
          existingUpdatedAt = existing.updatedAt;
          if (existing.speaker || existing.verseReferences.length > 0 || existing.tags.length > 0) {
            setMetaExpanded(true);
          }
        }
      }

      const draft = await loadSermonAutoDraft(sermonId);
      if (!active) return;
      if (draft) {
        const draftHasContent =
          draft.title.trim().length > 0 ||
          htmlToPlainText(draft.contentHtml).length > 0 ||
          Boolean(draft.coverImageUri || draft.coverPreset);
        const draftIsNewer =
          !existingUpdatedAt ||
          new Date(draft.savedAt).getTime() >
            new Date(existingUpdatedAt).getTime() + 1500;
        if (draftHasContent && draftIsNewer) {
          setRecoverableDraft(draft);
        }
      }

      initializedRef.current = true;
      setLoaded(true);
    })();

    return () => {
      active = false;
    };
  }, [sermonId, resetHistory, updateMetricsFromText]);

  // Helper to read latest HTML cleanly from editor ref
  const readCurrentHtml = useCallback(async (): Promise<string> => {
    if (editorRef.current) {
      try {
        const html = await editorRef.current.getHTML();
        latestHtmlRef.current = html;
        return html;
      } catch {
        return latestHtmlRef.current;
      }
    }
    return latestHtmlRef.current;
  }, []);

  // Debounced auto-save draft into AsyncStorage
  const scheduleAutoDraftSave = useCallback(() => {
    if (!initializedRef.current) return;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      void (async () => {
        const html = await readCurrentHtml();
        const savedAt = new Date().toISOString();
        await saveSermonAutoDraft({
          sermonId,
          title,
          description,
          speaker,
          sermonDate,
          coverImageUri,
          coverPreset,
          contentHtml: html,
          verseReferences: verseRefs,
          tags,
          savedAt,
        });
        setLastAutoSavedAt(savedAt);
      })();
    }, 1500);
  }, [
    sermonId,
    title,
    description,
    speaker,
    sermonDate,
    coverImageUri,
    coverPreset,
    verseRefs,
    tags,
    readCurrentHtml,
  ]);

  useEffect(() => {
    if (!dirty || !initializedRef.current) return;
    scheduleAutoDraftSave();
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [dirty, scheduleAutoDraftSave]);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      if (snapshotTimerRef.current) clearTimeout(snapshotTimerRef.current);
    };
  }, []);

  // Chặn thoát nhầm qua sự kiện beforeRemove của navigation và nút Back phần cứng Android
  useEffect(() => {
    const nav = navigation as unknown as {
      addListener?: (
        event: "beforeRemove",
        cb: (e: { preventDefault: () => void }) => void
      ) => () => void;
    };
    const unsubscribe = nav.addListener?.("beforeRemove", (e) => {
      if (!dirty || allowLeaveRef.current) {
        return;
      }
      e.preventDefault();
      setLeavePromptOpen(true);
    });

    const backSub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!dirty || allowLeaveRef.current) {
        return false;
      }
      setLeavePromptOpen(true);
      return true;
    });

    return () => {
      unsubscribe?.();
      backSub.remove();
    };
  }, [navigation, dirty]);

  const markDirty = useCallback(() => {
    setDirty(true);
  }, []);

  const handleEditorTextChange = useCallback(
    (plainText: string) => {
      if (!initializedRef.current) return;
      setDirty(true);
      updateMetricsFromText(plainText);

      if (snapshotTimerRef.current) {
        clearTimeout(snapshotTimerRef.current);
      }
      snapshotTimerRef.current = setTimeout(() => {
        void (async () => {
          const html = await readCurrentHtml();
          pushHistorySnapshot(html);
        })();
      }, 700);
    },
    [pushHistorySnapshot, readCurrentHtml, updateMetricsFromText]
  );

  const applyHtmlToEditor = useCallback(
    (nextHtml: string, recordUndo = true) => {
      latestHtmlRef.current = nextHtml;
      editorRef.current?.setValue(nextHtml);
      updateMetricsFromText(nextHtml);
      setDirty(true);
      if (recordUndo) {
        pushHistorySnapshot(nextHtml);
      }
    },
    [pushHistorySnapshot, updateMetricsFromText]
  );

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const prevHtml = historyRef.current[historyIndexRef.current] ?? "";
    applyHtmlToEditor(prevHtml, false);
    syncHistoryFlags();
  }, [applyHtmlToEditor, syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const nextHtml = historyRef.current[historyIndexRef.current] ?? "";
    applyHtmlToEditor(nextHtml, false);
    syncHistoryFlags();
  }, [applyHtmlToEditor, syncHistoryFlags]);

  const handleRestoreDraft = () => {
    if (!recoverableDraft) return;
    setTitle(recoverableDraft.title);
    setDescription(recoverableDraft.description);
    setSpeaker(recoverableDraft.speaker);
    setSermonDate(recoverableDraft.sermonDate || getLocalDateKey());
    setCoverImageUri(recoverableDraft.coverImageUri);
    setCoverPreset(recoverableDraft.coverPreset);
    setVerseRefs(recoverableDraft.verseReferences);
    setTags(recoverableDraft.tags);
    setInitialHtml(recoverableDraft.contentHtml);
    resetHistory(recoverableDraft.contentHtml);
    updateMetricsFromText(recoverableDraft.contentHtml);
    setEditorMountKey((k) => k + 1);
    setDirty(true);
    setRecoverableDraft(null);
    showToast("Đã khôi phục bản nháp chưa lưu");
  };

  const handleDiscardRecoveredDraft = async () => {
    setRecoverableDraft(null);
    await clearSermonAutoDraft(sermonId);
  };

  // Insert or replace helper for templates / file import / clipboard paste
  const requestApplyImportedHtml = useCallback(
    async (label: string, incomingHtml: string) => {
      const current = await readCurrentHtml();
      const hasExisting = htmlToPlainText(current).length > 0;
      if (!hasExisting) {
        applyHtmlToEditor(incomingHtml, true);
        showToast(`Đã chèn ${label}`);
        return;
      }
      setPendingImport({ label, html: incomingHtml });
    },
    [applyHtmlToEditor, readCurrentHtml, showToast]
  );

  const handleConfirmPendingImport = async (mode: "append" | "replace") => {
    if (!pendingImport) return;
    const { label, html } = pendingImport;
    setPendingImport(null);
    const current = await readCurrentHtml();
    pushHistorySnapshot(current);
    const merged = mode === "append" ? appendHtmlSnippet(current, html) : html;
    applyHtmlToEditor(merged, true);
    showToast(
      mode === "append" ? `Đã chèn thêm ${label}` : `Đã thay thế bằng ${label}`
    );
  };

  // Multi-verse Bible Selection (supports both single verse and ranges like Thi Thiên 4:1–4)
  const attachVerseRefUnique = useCallback((nextRef: VerseReference) => {
    setVerseRefs((prev) => {
      if (prev.some((item) => sameVerseRef(item, nextRef))) {
        return prev;
      }
      return [...prev, nextRef];
    });
  }, []);

  const handleBibleSelected = async (
    bookId: string,
    chapter: number,
    verse?: number,
    endVerse?: number
  ) => {
    const startV = verse ?? 1;
    const ref: VerseReference = {
      bookId,
      chapter,
      verse: startV,
      endVerse: endVerse && endVerse > startV ? endVerse : undefined,
    };

    attachVerseRefUnique(ref);
    setDirty(true);

    if (biblePickerMode === "reference") {
      showToast(`Đã đính kèm ${formatVerseRef(ref)}`);
      return;
    }

    const verses = await getVersesRange(bookId, chapter, startV, ref.endVerse);
    if (verses.length === 0) {
      showToast("Không tìm thấy nội dung phân đoạn Kinh Thánh này.", "error");
      return;
    }

    const quoteHtml = buildBibleQuoteHtml(ref, verses);
    const current = await readCurrentHtml();
    pushHistorySnapshot(current);
    const merged = appendHtmlSnippet(current, quoteHtml);
    applyHtmlToEditor(merged, true);
    showToast(`Đã chèn trích dẫn ${formatVerseRef(ref)}`);
  };

  const handleInspectRef = async (ref: VerseReference) => {
    const verses = await getVersesRange(
      ref.bookId,
      ref.chapter,
      ref.verse,
      ref.endVerse
    );
    setVersePopup({
      ref,
      label: formatVerseRef(ref),
      verses,
    });
  };

  const handleImportFromFile = async () => {
    try {
      const picked = await pickSermonImportFile();
      if (!picked) return;
      const html = normalizeImportedContent(picked.rawText, picked.format);
      if (!html) {
        showToast("Tệp không có nội dung văn bản.", "error");
        return;
      }
      if (!title.trim()) {
        const cleanTitle = picked.fileName.replace(/\.[^.]+$/, "").trim();
        if (cleanTitle) setTitle(cleanTitle);
      }
      await requestApplyImportedHtml(`tệp "${picked.fileName}"`, html);
    } catch {
      showToast("Không thể đọc tệp đã chọn.", "error");
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const raw = await Clipboard.getStringAsync();
      if (!raw || !raw.trim()) {
        showToast("Bộ nhớ tạm đang trống.", "info");
        return;
      }
      const html = normalizeImportedContent(raw, "auto");
      await requestApplyImportedHtml("nội dung từ Bộ nhớ tạm", html);
    } catch {
      showToast("Không thể đọc Bộ nhớ tạm.", "error");
    }
  };

  const handleSelectTemplate = (tpl: SermonTemplate) => {
    void requestApplyImportedHtml(`mẫu "${tpl.name}"`, tpl.html);
  };

  const handleInsertInlineImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast("Vui lòng cấp quyền thư viện ảnh để chèn hình minh họa.", "error");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const saved = await persistSermonInlineImage(
        asset.uri,
        asset.width,
        asset.height
      );
      editorRef.current?.setImage(saved.uri, saved.width, saved.height);
      setDirty(true);
      showToast("Đã chèn ảnh minh họa");
    } catch {
      showToast("Không thể chèn ảnh lúc này.", "error");
    }
  };

  const handleAddTag = () => {
    const clean = tagDraft.trim();
    if (!clean) return;
    const parts = clean
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    setTags((prev) => Array.from(new Set([...prev, ...parts])));
    setTagDraft("");
    markDirty();
  };

  const handleSave = async (
    targetStatus: SermonStatus,
    navigateTarget: "blog" | "back" = "blog"
  ) => {
    const html = await readCurrentHtml();
    const plain = htmlToPlainText(html);

    let effectiveTitle = title.trim();
    if (targetStatus === "published") {
      if (!effectiveTitle) {
        showToast("Vui lòng nhập tiêu đề bài giảng", "error");
        return;
      }
      if (!plain) {
        showToast("Vui lòng nhập nội dung bài giảng", "error");
        return;
      }
    } else {
      // Lưu nháp cho phép lưu nhanh ngay cả khi chưa đặt tiêu đề
      if (!effectiveTitle) {
        const firstLine = plain.split("\n")[0]?.slice(0, 48).trim();
        effectiveTitle = firstLine || `Bài giảng nháp (${sermonDate})`;
      }
    }

    const finalTags = tagDraft.trim()
      ? Array.from(
          new Set([
            ...tags,
            ...tagDraft
              .split(",")
              .map((p) => p.trim())
              .filter(Boolean),
          ])
        )
      : tags;

    setSavingMode(targetStatus);
    try {
      let savedId = sermonId;
      if (isEditing && sermonId) {
        await updateSermon(sermonId, {
          title: effectiveTitle,
          description,
          content: html || "<p></p>",
          contentFormat: "html",
          coverImageUri,
          coverPreset,
          speaker,
          sermonDate,
          status: targetStatus,
          verseReferences: verseRefs,
          tags: finalTags,
        });
      } else {
        const created = await createSermon({
          title: effectiveTitle,
          description,
          content: html || "<p></p>",
          contentFormat: "html",
          coverImageUri,
          coverPreset,
          speaker,
          sermonDate,
          status: targetStatus,
          verseReferences: verseRefs,
          tags: finalTags,
        });
        savedId = created.id;
      }

      await clearSermonAutoDraft(sermonId);
      bumpDomain("sermons");
      allowLeaveRef.current = true;
      setDirty(false);

      showToast(
        targetStatus === "draft"
          ? "Đã lưu bản nháp bài giảng"
          : isEditing
            ? "Đã lưu thay đổi bài giảng"
            : "Đã lưu bài giảng"
      );

      if (navigateTarget === "blog" && savedId) {
        router.replace({
          pathname: "/sermon/[id]",
          params: { id: savedId },
        });
      } else {
        router.back();
      }
    } finally {
      setSavingMode(null);
    }
  };

  const handleRequestBack = () => {
    if (!dirty) {
      allowLeaveRef.current = true;
      router.back();
      return;
    }
    setLeavePromptOpen(true);
  };

  const handleForceDiscardAndLeave = async () => {
    setLeavePromptOpen(false);
    await clearSermonAutoDraft(sermonId);
    allowLeaveRef.current = true;
    setDirty(false);
    router.back();
  };

  const statusLine = useMemo(() => {
    const parts: string[] = [];
    if (lastAutoSavedAt) {
      parts.push(`Tự lưu nháp ${formatClockHHMM(lastAutoSavedAt)}`);
    } else if (dirty) {
      parts.push("Chưa lưu");
    } else {
      parts.push("Sẵn sàng viết");
    }
    parts.push(`${wordCount} từ`);
    if (wordCount > 0) {
      parts.push(`~${readMinutes} phút đọc`);
    }
    return parts.join(" · ");
  }, [lastAutoSavedAt, dirty, wordCount, readMinutes]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      {/* Top Editor Header (Full-screen chuyên biệt — không phải modal sheet) */}
      <View
        style={[
          styles.topHeader,
          {
            paddingTop: insets.top + 8,
            backgroundColor: theme.background,
            borderBottomColor: theme.borderSubtle,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <AppPressable
            onPress={handleRequestBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            style={styles.backIconBtn}
          >
            <ArrowLeft size={21} color={theme.primary} strokeWidth={2.1} />
          </AppPressable>

          <View style={styles.headerTitleGroup}>
            <View style={styles.headerTitleRow}>
              <Text
                numberOfLines={1}
                style={[styles.headerTitle, { color: theme.primary }]}
              >
                {isEditing ? "Chỉnh sửa bài giảng" : "Lưu bài giảng"}
              </Text>
              <HelpIconButton
                variant="question"
                size={15}
                title="Lưu bài giảng"
                items={[
                  {
                    label: "Trình bày trực quan",
                    description:
                      "Chọn trực tiếp kiểu chữ, tiêu đề, trích dẫn, hộp kiểm hoặc tô màu ngay trên thanh công cụ cố định ở dưới màn hình.",
                  },
                  {
                    label: "Trích dẫn nhiều câu Kinh Thánh",
                    description:
                      "Bấm '+ Chèn' → 'Trích dẫn Kinh Thánh', chạm câu đầu và câu cuối (vd: Thi Thiên 4:1–4) để chèn nguyên văn cả phân đoạn.",
                  },
                  {
                    label: "Tự động bảo vệ bài viết",
                    description:
                      "Bản nháp được tự động lưu liên tục trên máy và có cảnh báo khi rời trang để bạn không bao giờ mất bài đang ghi chép.",
                  },
                ]}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[styles.headerStatus, { color: theme.textSubtle }]}
            >
              {statusLine}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <AppPressable
            onPress={() => void handleSave("draft", "back")}
            disabled={savingMode !== null}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Lưu nháp"
            style={[
              styles.draftHeaderBtn,
              {
                backgroundColor: theme.surfaceContainer,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.draftHeaderText, { color: theme.primary }]}>
              {savingMode === "draft" ? "..." : "Nháp"}
            </Text>
          </AppPressable>

          <AppPressable
            onPress={() => void handleSave("published", "blog")}
            disabled={savingMode !== null}
            haptic="light"
            accessibilityRole="button"
            accessibilityLabel="Lưu bài giảng"
            style={[styles.saveHeaderBtn, { backgroundColor: theme.primary }]}
          >
            <Save size={14} color={theme.onPrimary} />
            <Text style={[styles.saveHeaderText, { color: theme.onPrimary }]}>
              {savingMode === "published" ? "Đang lưu..." : "Lưu bài"}
            </Text>
          </AppPressable>
        </View>
      </View>

      {/* Banner khôi phục bản nháp chưa lưu */}
      {recoverableDraft ? (
        <View
          style={[
            styles.recoveryBanner,
            {
              backgroundColor: theme.secondarySoft,
              borderBottomColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.recoveryLeft}>
            <RotateCcw size={15} color={theme.secondary} />
            <Text style={[styles.recoveryText, { color: theme.primary }]}>
              Tìm thấy bản nháp lúc {formatClockHHMM(recoverableDraft.savedAt)}
            </Text>
          </View>
          <View style={styles.recoveryActions}>
            <AppPressable
              onPress={() => void handleDiscardRecoveredDraft()}
              style={styles.recoverySkipBtn}
            >
              <Text style={[styles.recoverySkipText, { color: theme.textMuted }]}>
                Bỏ qua
              </Text>
            </AppPressable>
            <AppPressable
              onPress={handleRestoreDraft}
              style={[
                styles.recoveryApplyBtn,
                { backgroundColor: theme.primary },
              ]}
            >
              <Text style={[styles.recoveryApplyText, { color: theme.onPrimary }]}>
                Khôi phục
              </Text>
            </AppPressable>
          </View>
        </View>
      ) : null}

      {/* Nội dung soạn bài cuộn mượt kiểu Notion / Medium */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Ảnh bìa bài giảng */}
        <SermonCoverPicker
          coverImageUri={coverImageUri}
          coverPreset={coverPreset}
          onChangeCover={({ coverImageUri: nextUri, coverPreset: nextPreset }) => {
            setCoverImageUri(nextUri);
            setCoverPreset(nextPreset);
            markDirty();
          }}
        />

        {/* 2. Tiêu đề bài giảng cỡ lớn chuẩn blog */}
        <TextInput
          value={title}
          onChangeText={(val) => {
            setTitle(val);
            markDirty();
          }}
          placeholder="Tiêu đề bài giảng..."
          placeholderTextColor={theme.textSubtle}
          multiline
          style={[styles.titleInput, { color: theme.primary }]}
        />

        {/* 3. Lời dẫn / tóm tắt */}
        <TextInput
          value={description}
          onChangeText={(val) => {
            setDescription(val);
            markDirty();
          }}
          placeholder="Lời mở đầu hoặc ý chính tóm tắt (không bắt buộc)..."
          placeholderTextColor={theme.textSubtle}
          multiline
          style={[styles.leadInput, { color: theme.textMuted }]}
        />

        {/* 4. Thông tin bổ sung thu gọn (Diễn giả, Ngày, Kinh Thánh nền tảng, Chủ đề) */}
        <View
          style={[
            styles.metaCard,
            {
              backgroundColor: theme.surfaceLow,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <AppPressable
            onPress={() => setMetaExpanded((e) => !e)}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Mở rộng thông tin bài giảng"
            style={styles.metaToggleHeader}
          >
            <View style={styles.metaSummaryLeft}>
              <BookOpen size={15} color={theme.secondary} />
              <Text
                numberOfLines={1}
                style={[styles.metaSummaryTitle, { color: theme.primary }]}
              >
                Kinh Thánh nền tảng &amp; Thông tin
              </Text>
              {verseRefs.length > 0 || tags.length > 0 || speaker ? (
                <View
                  style={[
                    styles.metaCountBadge,
                    { backgroundColor: theme.secondarySoft },
                  ]}
                >
                  <Text
                    style={[styles.metaCountText, { color: theme.secondary }]}
                  >
                    {verseRefs.length + tags.length + (speaker ? 1 : 0)}
                  </Text>
                </View>
              ) : null}
            </View>
            {metaExpanded ? (
              <ChevronUp size={17} color={theme.textMuted} />
            ) : (
              <ChevronDown size={17} color={theme.textMuted} />
            )}
          </AppPressable>

          {/* Luôn hiển thị chip Kinh Thánh đã gắn ngay cả khi thu gọn để dễ chạm xem */}
          {!metaExpanded && verseRefs.length > 0 ? (
            <View style={styles.collapsedRefsRow}>
              {verseRefs.map((ref, idx) => (
                <AppPressable
                  key={`${ref.bookId}-${ref.chapter}-${ref.verse}-${ref.endVerse ?? 0}-${idx}`}
                  onPress={() => void handleInspectRef(ref)}
                  style={[
                    styles.miniRefPill,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[styles.refChipText, { color: theme.secondary }]}
                  >
                    {formatVerseRef(ref)}
                  </Text>
                </AppPressable>
              ))}
            </View>
          ) : null}

          {metaExpanded ? (
            <View style={styles.metaBody}>
              {/* Diễn giả & Ngày */}
              <View style={styles.metaTwoCols}>
                <View
                  style={[
                    styles.metaInputWrap,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <User size={14} color={theme.textSubtle} />
                  <TextInput
                    value={speaker}
                    onChangeText={(val) => {
                      setSpeaker(val);
                      markDirty();
                    }}
                    placeholder="Diễn giả / Mục sư"
                    placeholderTextColor={theme.textSubtle}
                    style={[styles.metaFieldInput, { color: theme.text }]}
                  />
                </View>

                <View
                  style={[
                    styles.metaDateWrap,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Calendar size={14} color={theme.textSubtle} />
                  <TextInput
                    value={sermonDate}
                    onChangeText={(val) => {
                      setSermonDate(val);
                      markDirty();
                    }}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={theme.textSubtle}
                    style={[styles.metaFieldInput, { color: theme.text }]}
                  />
                </View>
              </View>

              {/* Câu Kinh Thánh nền tảng (hỗ trợ chọn nhiều câu) */}
              <View style={styles.metaSection}>
                <View style={styles.metaSectionHeader}>
                  <Text
                    style={[styles.metaSectionLabel, { color: theme.primary }]}
                  >
                    Câu Kinh Thánh nền tảng
                  </Text>
                  <AppPressable
                    onPress={() => {
                      setBiblePickerMode("reference");
                      setBiblePickerOpen(true);
                    }}
                    haptic="selection"
                    style={[
                      styles.addChipBtn,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.borderSubtle,
                      },
                    ]}
                  >
                    <Plus size={13} color={theme.primary} />
                    <Text
                      style={[styles.addChipText, { color: theme.primary }]}
                    >
                      Chọn câu / đoạn
                    </Text>
                  </AppPressable>
                </View>

                {verseRefs.length > 0 ? (
                  <View style={styles.chipsWrap}>
                    {verseRefs.map((ref, idx) => (
                      <View
                        key={`${ref.bookId}-${ref.chapter}-${ref.verse}-${ref.endVerse ?? 0}-${idx}`}
                        style={[
                          styles.refChip,
                          {
                            backgroundColor: theme.card,
                            borderColor: theme.borderSubtle,
                          },
                        ]}
                      >
                        <AppPressable onPress={() => void handleInspectRef(ref)}>
                          <Text
                            style={[
                              styles.refChipText,
                              { color: theme.secondary },
                            ]}
                          >
                            {formatVerseRef(ref)}
                          </Text>
                        </AppPressable>
                        <AppPressable
                          onPress={() => {
                            setVerseRefs((prev) =>
                              prev.filter((_, i) => i !== idx)
                            );
                            markDirty();
                          }}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        >
                          <X size={13} color={theme.textSubtle} />
                        </AppPressable>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text
                    style={[styles.metaEmptyHint, { color: theme.textSubtle }]}
                  >
                    Gắn 1 câu hoặc cả phân đoạn (vd: Thi Thiên 4:1–4) để mở đọc nhanh trong bài.
                  </Text>
                )}
              </View>

              {/* Chủ đề (Tags) */}
              <View style={styles.metaSection}>
                <Text
                  style={[styles.metaSectionLabel, { color: theme.primary }]}
                >
                  Chủ đề
                </Text>
                <View style={styles.tagInputRow}>
                  <View
                    style={[
                      styles.metaInputWrap,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.borderSubtle,
                      },
                    ]}
                  >
                    <Tag size={14} color={theme.textSubtle} />
                    <TextInput
                      value={tagDraft}
                      onChangeText={setTagDraft}
                      onSubmitEditing={handleAddTag}
                      returnKeyType="done"
                      placeholder="Nhập chủ đề (vd: Đức tin, Gia đình)..."
                      placeholderTextColor={theme.textSubtle}
                      style={[styles.metaFieldInput, { color: theme.text }]}
                    />
                  </View>
                  <AppPressable
                    onPress={handleAddTag}
                    haptic="selection"
                    style={[
                      styles.addTagBtn,
                      { backgroundColor: theme.primary },
                    ]}
                  >
                    <Plus size={15} color={theme.onPrimary} />
                  </AppPressable>
                </View>

                {tags.length > 0 ? (
                  <View style={styles.chipsWrap}>
                    {tags.map((t) => (
                      <View
                        key={t}
                        style={[
                          styles.tagChip,
                          { backgroundColor: theme.secondarySoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagChipText,
                            { color: theme.secondary },
                          ]}
                        >
                          #{t}
                        </Text>
                        <AppPressable
                          onPress={() => {
                            setTags((prev) => prev.filter((item) => item !== t));
                            markDirty();
                          }}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        >
                          <X size={12} color={theme.secondary} />
                        </AppPressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.editorDivider,
            { backgroundColor: theme.borderSubtle },
          ]}
        />

        {/* 5. Trình soạn thảo WYSIWYG trực quan 100% (không còn raw / preview) */}
        {loaded ? (
          <View
            style={[
              styles.editorCanvas,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <EnrichedTextInput
              key={editorMountKey}
              ref={editorRef}
              defaultValue={initialHtml}
              placeholder="Bắt đầu ghi chép bài giảng của bạn... (Hoặc bấm '+ Chèn' bên dưới để chèn câu Kinh Thánh, mẫu bài hay nhập tệp)"
              placeholderTextColor={theme.textSubtle}
              cursorColor={theme.secondary}
              selectionColor={theme.secondarySoft}
              scrollEnabled={false}
              useHtmlNormalizer
              textShortcuts={SERMON_TEXT_SHORTCUTS}
              htmlStyle={htmlStyle}
              onChangeText={(e) => handleEditorTextChange(e.nativeEvent.value)}
              onChangeState={(e) => setActiveStyleState(e.nativeEvent)}
              style={{
                minHeight: 340,
                fontFamily: FONT_FAMILY.sansRegular,
                fontSize: 16,
                lineHeight: 26,
                color: theme.text,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
            />
          </View>
        ) : null}
      </ScrollView>

      {/* Fixed Formatting Bar dính sát bàn phím */}
      <SermonFixedToolbar
        onRunCommand={(fn) => {
          const inst = editorRef.current;
          if (!inst) return;
          fn(inst);
          setDirty(true);
        }}
        activeState={activeStyleState}
        canUndo={historyMeta.canUndo}
        canRedo={historyMeta.canRedo}
        keyboardVisible={keyboardVisible}
        bottomInset={insets.bottom}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenQuickInsert={() => setQuickInsertOpen(true)}
        onInsertInlineImage={() => void handleInsertInlineImage()}
        onDismissKeyboard={() => {
          editorRef.current?.blur();
          Keyboard.dismiss();
        }}
      />

      {/* Modal Chèn & Nhập nhanh */}
      <SermonQuickInsertModal
        visible={quickInsertOpen}
        onClose={() => setQuickInsertOpen(false)}
        onInsertBibleQuote={() => {
          setBiblePickerMode("quote");
          setBiblePickerOpen(true);
        }}
        onSelectTemplate={handleSelectTemplate}
        onImportFromFile={() => void handleImportFromFile()}
        onPasteFromClipboard={() => void handlePasteFromClipboard()}
        onInsertInlineImage={() => void handleInsertInlineImage()}
      />

      {/* Modal chọn 1 câu hoặc nhiều câu Kinh Thánh liên tiếp (vd: Thi Thiên 4:1–4) */}
      <BookChapterModal
        visible={biblePickerOpen}
        onClose={() => setBiblePickerOpen(false)}
        currentBookId="thi"
        currentChapter={4}
        selectVerseRange
        confirmLabel={
          biblePickerMode === "quote" ? "Chèn trích dẫn" : "Đính kèm"
        }
        onSelect={(b, ch, v, endV) =>
          void handleBibleSelected(b, ch, v, endV)
        }
      />

      {/* Popup xem nhanh 1 hoặc nhiều câu Kinh Thánh offline */}
      <VerseRangePopupModal
        data={versePopup}
        onClose={() => setVersePopup(null)}
        onOpenChapter={async (ref) => {
          setVersePopup(null);
          await goTo(ref.bookId, ref.chapter, ref.verse);
          router.navigate("/(tabs)/bible");
        }}
      />

      {/* Hộp thoại chọn Chèn tiếp hay Thay thế khi Import vào bài đang có nội dung */}
      <Modal
        visible={Boolean(pendingImport)}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingImport(null)}
      >
        <Pressable
          onPress={() => setPendingImport(null)}
          style={[styles.dialogBackdrop, { backgroundColor: theme.scrim }]}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[styles.dialogCard, { backgroundColor: theme.card }]}
          >
            <Text style={[styles.dialogTitle, { color: theme.primary }]}>
              Áp dụng {pendingImport?.label}?
            </Text>
            <Text style={[styles.dialogDesc, { color: theme.textMuted }]}>
              Bài giảng hiện đang có nội dung. Bạn muốn chèn nối tiếp vào cuối bài hay thay thế toàn bộ?
            </Text>
            <View style={styles.dialogButtonsCol}>
              <AppButton
                label="Chèn nối tiếp vào cuối bài"
                size="sm"
                onPress={() => void handleConfirmPendingImport("append")}
              />
              <AppButton
                label="Thay thế toàn bộ nội dung"
                variant="soft"
                size="sm"
                onPress={() => void handleConfirmPendingImport("replace")}
              />
              <AppButton
                label="Hủy"
                variant="ghost"
                size="sm"
                onPress={() => setPendingImport(null)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Hộp thoại chống thoát nhầm khi bài đang có thay đổi chưa lưu */}
      <Modal
        visible={leavePromptOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLeavePromptOpen(false)}
      >
        <Pressable
          onPress={() => setLeavePromptOpen(false)}
          style={[styles.dialogBackdrop, { backgroundColor: theme.scrim }]}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[styles.dialogCard, { backgroundColor: theme.card }]}
          >
            <Text style={[styles.dialogTitle, { color: theme.primary }]}>
              Bạn có thay đổi chưa lưu
            </Text>
            <Text style={[styles.dialogDesc, { color: theme.textMuted }]}>
              Bạn muốn lưu lại bài giảng này hay cất thành bản nháp trước khi rời trang?
            </Text>
            <View style={styles.dialogButtonsCol}>
              <AppButton
                label="Lưu bài giảng & Xem trang đọc"
                size="sm"
                onPress={() => {
                  setLeavePromptOpen(false);
                  void handleSave("published", "blog");
                }}
              />
              <AppButton
                label="Lưu thành bản nháp & Thoát"
                variant="soft"
                size="sm"
                onPress={() => {
                  setLeavePromptOpen(false);
                  void handleSave("draft", "back");
                }}
              />
              <AppPressable
                onPress={() => void handleForceDiscardAndLeave()}
                style={[
                  styles.discardBtn,
                  { backgroundColor: theme.destructiveSoft },
                ]}
              >
                <Text
                  style={[styles.discardBtnText, { color: theme.destructive }]}
                >
                  Bỏ thay đổi &amp; Rời trang
                </Text>
              </AppPressable>
              <AppButton
                label="Tiếp tục viết"
                variant="ghost"
                size="sm"
                onPress={() => setLeavePromptOpen(false)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 8,
  },
  backIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleGroup: {
    flex: 1,
    gap: 1,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
    flexShrink: 1,
  },
  headerStatus: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  draftHeaderBtn: {
    paddingHorizontal: 11,
    height: 35,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  draftHeaderText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12.5,
  },
  saveHeaderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    height: 35,
    borderRadius: 10,
  },
  saveHeaderText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12.5,
  },
  recoveryBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  recoveryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
  },
  recoveryText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12.5,
    flexShrink: 1,
  },
  recoveryActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  recoverySkipBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  recoverySkipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  recoveryApplyBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  recoveryApplyText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 12,
  },
  titleInput: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 24,
    lineHeight: 33,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  leadInput: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 15.5,
    lineHeight: 23,
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  metaCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  metaToggleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaSummaryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
  },
  metaSummaryTitle: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13.5,
  },
  metaCountBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  metaCountText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
  },
  collapsedRefsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  miniRefPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  metaBody: {
    gap: 12,
    paddingTop: 2,
  },
  metaTwoCols: {
    flexDirection: "row",
    gap: 8,
  },
  metaInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 40,
  },
  metaDateWrap: {
    width: 132,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 40,
  },
  metaFieldInput: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  metaSection: {
    gap: 8,
  },
  metaSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaSectionLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12.5,
  },
  addChipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
  },
  addChipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  metaEmptyHint: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  refChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingLeft: 10,
    paddingRight: 7,
    paddingVertical: 6,
  },
  refChipText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  tagInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  addTagBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingLeft: 10,
    paddingRight: 7,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tagChipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  editorDivider: {
    height: 1,
    marginVertical: 2,
  },
  editorCanvas: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 340,
  },
  dialogBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  dialogCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 22,
    padding: 22,
    gap: 12,
  },
  dialogTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 19,
  },
  dialogDesc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 14,
    lineHeight: 21,
  },
  dialogButtonsCol: {
    gap: 8,
    marginTop: 4,
  },
  discardBtn: {
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  discardBtnText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
  },
});
