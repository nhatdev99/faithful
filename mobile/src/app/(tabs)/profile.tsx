import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useRouter } from "expo-router";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Compass,
  FolderSync,
  Globe,
  MapPin,
  Minus,
  Monitor,
  Moon,
  Palette,
  PenLine,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProfileInviteCard } from "../../components/invite/ProfileInviteCard";
import { WelcomeSplashGuide } from "../../components/onboarding/WelcomeSplashGuide";
import { WeeklyReadingChart } from "../../components/profile/WeeklyReadingChart";
import { SeasonalGlyph } from "../../components/seasonal/SeasonalMotif";
import { ArmorBadge } from "../../components/streak/ArmorBadge";
import { StreakRoadmapModal } from "../../components/streak/StreakRoadmapModal";
import { AppButton } from "../../components/ui/AppButton";
import { AppPressable } from "../../components/ui/AppPressable";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import { formatDayMonthVi } from "../../constants/liturgical-calendar";
import {
  SEASONAL_THEME_LIST,
  SEASONAL_THEMES,
} from "../../constants/seasonal-themes";
import { getArmorProgress } from "../../constants/streak-tiers";
import {
  BUTTON_PADDING,
  FONT_FAMILY,
  THEME_MODE_LIST,
  THEME_PALETTES,
} from "../../constants/theme";
import { getHighlightsCount } from "../../services/highlight-service";
import { getInviteRewardState } from "../../services/invite-service";
import { getNotesCount } from "../../services/note-service";
import { syncSmartReminders } from "../../services/notification-service";
import {
  getLocalProfile,
  persistAvatarImage,
  updateLocalProfile,
} from "../../services/profile-service";
import {
  getGraceShieldStatus,
  getLast7DaysStats,
  getStreak,
} from "../../services/streak-service";
import { getVerseCollectionsCount } from "../../services/verse-collection-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { useSettingsStore } from "../../store/settings-store";
import {
  DailyReadingStat,
  GraceShieldStatus,
  InviteRewardState,
  LocalProfile,
  Streak,
} from "../../types";
import { formatMonthYearVi, formatTimeHHmm } from "../../utils/date-format";
import { navigateToMainSite } from "../../utils/web-base-url";

const EMPTY_STREAK: Streak = {
  currentStreak: 0,
  longestStreak: 0,
  totalReadDays: 0,
  lastReadDate: null,
  todayReadCompleted: false,
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "TT"
  );
}

export default function ProfileScreen() {
  const {
    theme,
    mode,
    setThemeMode,
    seasonPreference,
    activeSeason,
    liturgicalResolution,
    seasonEffectIntensity,
    setSeasonThemeMode,
    setSeasonEffectIntensity,
  } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const dataRevision = useBibleReaderStore((s) => s.dataRevision);
  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);
  const storeStreak = useBibleReaderStore((s) => s.streak);
  const reminderEnabled = useSettingsStore((s) => s.reminderEnabled);
  const reminderHour = useSettingsStore((s) => s.reminderHour);
  const reminderMinute = useSettingsStore((s) => s.reminderMinute);
  const eveningReminderEnabled = useSettingsStore(
    (s) => s.eveningReminderEnabled
  );
  const eveningReminderHour = useSettingsStore((s) => s.eveningReminderHour);
  const eveningReminderMinute = useSettingsStore(
    (s) => s.eveningReminderMinute
  );
  const streakWarningEnabled = useSettingsStore((s) => s.streakWarningEnabled);
  const graceShieldEnabled = useSettingsStore((s) => s.graceShieldEnabled);
  const setReminder = useSettingsStore((s) => s.setReminder);
  const setEveningReminder = useSettingsStore((s) => s.setEveningReminder);
  const setStreakWarningEnabled = useSettingsStore(
    (s) => s.setStreakWarningEnabled
  );
  const setGraceShieldEnabled = useSettingsStore(
    (s) => s.setGraceShieldEnabled
  );

  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [localStreak, setLocalStreak] = useState<Streak>(EMPTY_STREAK);
  const [shieldStatus, setShieldStatus] = useState<GraceShieldStatus | null>(
    null
  );
  const [inviteState, setInviteState] = useState<InviteRewardState | null>(
    null
  );
  const [chartStats, setChartStats] = useState<DailyReadingStat[]>([]);
  const [counts, setCounts] = useState({ verses: 0, notes: 0, highlights: 0 });
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  // Edit profile modal
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftBio, setDraftBio] = useState("");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftAvatar, setDraftAvatar] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Reminder time picker modal (shared for morning & evening)
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [timePickerTarget, setTimePickerTarget] = useState<
    "morning" | "evening"
  >("morning");
  const [draftHour, setDraftHour] = useState(reminderHour);
  const [draftMinute, setDraftMinute] = useState(reminderMinute);

  const [focusTick, setFocusTick] = useState(0);

  const streak = storeStreak ?? localStreak;

  const armorProgress = useMemo(
    () => getArmorProgress(streak.currentStreak),
    [streak.currentStreak]
  );

  useFocusEffect(
    useCallback(() => {
      setFocusTick((t) => t + 1);
    }, [])
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      getLocalProfile(),
      getStreak(),
      getGraceShieldStatus(graceShieldEnabled),
      getLast7DaysStats(),
      getVerseCollectionsCount(),
      getNotesCount(),
      getHighlightsCount(),
      getInviteRewardState(),
    ])
      .then(
        ([
          p,
          s,
          shield,
          stats,
          versesCount,
          notesCount,
          highlightsCount,
          invite,
        ]) => {
          if (!active) return;
          setProfile(p);
          setLocalStreak(s);
          setShieldStatus(shield);
          setChartStats(stats);
          setCounts({
            verses: versesCount,
            notes: notesCount,
            highlights: highlightsCount,
          });
          setInviteState(invite);
        }
      )
      .catch((error: unknown) => {
        console.error("Không thể tải hồ sơ:", error);
      });

    return () => {
      active = false;
    };
  }, [focusTick, dataRevision, graceShieldEnabled]);

  const seasonStatusCaption = useMemo(() => {
    const isAuto = seasonPreference === "auto";
    if (isAuto) {
      if (liturgicalResolution.activeWindow) {
        const meta = SEASONAL_THEMES[liturgicalResolution.seasonId];
        return `Tự động • Đang trong ${meta.name} (${formatDayMonthVi(
          liturgicalResolution.activeWindow.start
        )} – ${formatDayMonthVi(liturgicalResolution.activeWindow.end)})`;
      }
      const nextMeta =
        SEASONAL_THEMES[liturgicalResolution.nextWindow.seasonId];
      return `Tự động • Kỳ lễ sắp tới: ${nextMeta.name} (${formatDayMonthVi(
        liturgicalResolution.nextWindow.start
      )})`;
    }
    const chosen = SEASONAL_THEMES[activeSeason];
    return `Đang chọn thủ công: ${chosen.name}`;
  }, [seasonPreference, activeSeason, liturgicalResolution]);

  const openEditProfile = () => {
    if (!profile) return;
    setDraftName(profile.name);
    setDraftBio(profile.bio);
    setDraftLocation(profile.location);
    setDraftAvatar(profile.avatarUri);
    setEditOpen(true);
  };

  const handlePickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast("Cần quyền thư viện ảnh để chọn ảnh đại diện", "error");
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!res.canceled && res.assets[0]?.uri) {
      const savedUri = await persistAvatarImage(res.assets[0].uri);
      setDraftAvatar(savedUri);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const updated = await updateLocalProfile({
        name: draftName,
        bio: draftBio,
        location: draftLocation,
        avatarUri: draftAvatar,
      });
      setProfile(updated);
      setEditOpen(false);
      showToast("Đã cập nhật hồ sơ");
    } finally {
      setSavingProfile(false);
    }
  };

  const applySmartReminderSync = async (overrides: {
    morningEnabled?: boolean;
    morningHour?: number;
    morningMinute?: number;
    eveningEnabled?: boolean;
    eveningHour?: number;
    eveningMinute?: number;
    streakWarningEnabled?: boolean;
  }) => {
    const nextConfig = {
      morningEnabled: overrides.morningEnabled ?? reminderEnabled,
      morningHour: overrides.morningHour ?? reminderHour,
      morningMinute: overrides.morningMinute ?? reminderMinute,
      eveningEnabled: overrides.eveningEnabled ?? eveningReminderEnabled,
      eveningHour: overrides.eveningHour ?? eveningReminderHour,
      eveningMinute: overrides.eveningMinute ?? eveningReminderMinute,
      streakWarningEnabled:
        overrides.streakWarningEnabled ?? streakWarningEnabled,
      todayReadCompleted: streak.todayReadCompleted,
      currentStreak: streak.currentStreak,
    };
    return syncSmartReminders(nextConfig);
  };

  const handleToggleMorningReminder = async (nextValue: boolean) => {
    setReminder(nextValue, reminderHour, reminderMinute);
    const ok = await applySmartReminderSync({ morningEnabled: nextValue });
    if (nextValue) {
      if (!ok) {
        showToast("Đã lưu giờ nhắc sáng (chỉ gửi thông báo trên điện thoại)", "info");
        return;
      }
      showToast(
        `Đã bật nhắc đọc sáng lúc ${formatTimeHHmm(reminderHour, reminderMinute)}`
      );
    } else {
      showToast("Đã tắt nhắc buổi sáng", "info");
    }
  };

  const handleToggleEveningReminder = async (nextValue: boolean) => {
    setEveningReminder(nextValue, eveningReminderHour, eveningReminderMinute);
    const ok = await applySmartReminderSync({ eveningEnabled: nextValue });
    if (nextValue) {
      if (!ok) {
        showToast("Đã lưu giờ nhắc tối thông minh", "info");
        return;
      }
      showToast(
        `Đã bật nhắc tối thông minh lúc ${formatTimeHHmm(
          eveningReminderHour,
          eveningReminderMinute
        )}`
      );
    } else {
      showToast("Đã tắt nhắc buổi tối", "info");
    }
  };

  const handleToggleStreakWarning = async (nextValue: boolean) => {
    setStreakWarningEnabled(nextValue);
    await applySmartReminderSync({ streakWarningEnabled: nextValue });
    showToast(
      nextValue
        ? "Đã bật cảnh báo giữ chuỗi cuối ngày"
        : "Đã tắt cảnh báo giữ chuỗi",
      "info"
    );
  };

  const handleSaveReminderTime = async () => {
    setTimeModalOpen(false);
    if (timePickerTarget === "morning") {
      setReminder(true, draftHour, draftMinute);
      await applySmartReminderSync({
        morningEnabled: true,
        morningHour: draftHour,
        morningMinute: draftMinute,
      });
      showToast(
        `Đã đặt nhắc buổi sáng lúc ${formatTimeHHmm(draftHour, draftMinute)}`
      );
    } else {
      setEveningReminder(true, draftHour, draftMinute);
      await applySmartReminderSync({
        eveningEnabled: true,
        eveningHour: draftHour,
        eveningMinute: draftMinute,
      });
      showToast(
        `Đã đặt nhắc buổi tối lúc ${formatTimeHHmm(draftHour, draftMinute)}`
      );
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="Cá nhân"
        helpTitle="Dữ liệu trên thiết bị"
        helpItems={[
          {
            label: "Hoàn toàn riêng tư",
            description:
              "Mọi hồ sơ, ghi chú, câu gốc và bài giảng đều lưu ngay trên điện thoại của bạn, không cần đăng nhập hay kết nối mạng.",
          },
          {
            label: "Khi đổi điện thoại",
            description:
              "Sử dụng mục Sao lưu & Khôi phục bên dưới để mang toàn bộ dữ liệu sang máy mới.",
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Local Profile Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.profileTopRow}>
            {profile?.avatarUri ? (
              <Image
                source={{ uri: profile.avatarUri }}
                contentFit="cover"
                style={[
                  styles.avatarImg,
                  { backgroundColor: theme.surfaceContainer },
                ]}
              />
            ) : (
              <View
                style={[
                  styles.avatarPlaceholder,
                  { backgroundColor: theme.secondarySoft },
                ]}
              >
                <Text style={[styles.avatarInitials, { color: theme.primary }]}>
                  {getInitials(profile?.name ?? "Trung Tín")}
                </Text>
              </View>
            )}

            <View style={styles.profileMetaCol}>
              <Text
                numberOfLines={1}
                style={[styles.profileName, { color: theme.primary }]}
              >
                {profile?.name ?? "Bạn đọc Trung Tín"}
              </Text>
              <View style={styles.profileMetaRow}>
                <View style={styles.metaChip}>
                  <CalendarDays size={13} color={theme.secondary} />
                  <Text style={[styles.metaText, { color: theme.textSubtle }]}>
                    {formatMonthYearVi(profile?.createdAt)}
                  </Text>
                </View>
                {profile?.location ? (
                  <View style={styles.metaChip}>
                    <MapPin size={13} color={theme.secondary} />
                    <Text
                      numberOfLines={1}
                      style={[styles.metaText, { color: theme.textSubtle }]}
                    >
                      {profile.location}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <AppPressable
              onPress={openEditProfile}
              haptic="selection"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel="Chỉnh sửa hồ sơ"
              style={[
                styles.editBtn,
                {
                  backgroundColor: theme.surfaceContainer,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <PenLine size={17} color={theme.primary} />
            </AppPressable>
          </View>

          {profile?.bio ? (
            <View
              style={[styles.bioQuote, { borderLeftColor: theme.secondary }]}
            >
              <Text style={[styles.bioText, { color: theme.textMuted }]}>
                “{profile.bio}”
              </Text>
            </View>
          ) : null}

          {/* 3 Compact Counters */}
          <View
            style={[
              styles.countersBar,
              { backgroundColor: theme.surfaceLow },
            ]}
          >
            {[
              { label: "Câu gốc", value: counts.verses },
              { label: "Ghi chú", value: counts.notes },
              { label: "Đánh dấu", value: counts.highlights },
            ].map((stat, idx) => (
              <View
                key={stat.label}
                style={[
                  styles.counterItem,
                  {
                    borderLeftWidth: idx === 0 ? 0 : 1,
                    borderLeftColor: theme.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.counterVal, { color: theme.primary }]}>
                  {stat.value}
                </Text>
                <Text
                  style={[styles.counterLabel, { color: theme.textSubtle }]}
                >
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Spiritual Journey & 7-Day Reading Stats */}
        <View
          style={[
            styles.statsSection,
            {
              backgroundColor: theme.surfaceLow,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>
              Thống kê đọc 7 ngày
            </Text>
            <HelpIconButton
              title="Thống kê đọc & Khí giới"
              items={[
                {
                  label: "Biểu đồ cột",
                  description:
                    "Hiển thị số chương Kinh Thánh khác nhau bạn đã đọc trong từng ngày của tuần qua.",
                },
                {
                  label: "Khí giới Đức Chúa Trời",
                  description:
                    "Cấp Khí giới (Ê-phê-sô 6:10–18) tính theo chuỗi ngày đọc liên tiếp hiện tại để rèn kỷ luật đọc Lời Chúa hằng ngày.",
                },
              ]}
            />
          </View>

          {/* Tappable Armor Tier Banner */}
          <AppPressable
            onPress={() => setRoadmapOpen(true)}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel={`Xem lộ trình Khí giới Đức Chúa Trời, hiện tại: ${armorProgress.displayTitle}`}
            style={[
              styles.armorStrip,
              {
                backgroundColor: theme.card,
                borderColor: streak.todayReadCompleted
                  ? theme.secondary
                  : theme.borderSubtle,
              },
            ]}
          >
            <ArmorBadge
              tierId={armorProgress.currentTier?.id ?? "none"}
              size="md"
              variant={armorProgress.currentTier ? "filled" : "locked"}
              glow={streak.todayReadCompleted}
            />
            <View style={styles.armorTextCol}>
              <Text style={[styles.armorKicker, { color: theme.secondary }]}>
                Khí giới đang mang
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.armorTitle, { color: theme.primary }]}
              >
                {armorProgress.displayTitle}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.armorSub, { color: theme.textMuted }]}
              >
                {armorProgress.nextTier
                  ? `Còn ${armorProgress.daysToNext} ngày → ${armorProgress.nextTier.name}`
                  : "Đã trang bị trọn bộ Ê-phê-sô 6:10–18"}
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textSubtle} />
          </AppPressable>

          <View style={styles.miniStatsRow}>
            {[
              { label: "Liên tiếp", value: `${streak.currentStreak} ngày` },
              { label: "Kỷ lục", value: `${streak.longestStreak} ngày` },
              { label: "Tổng cộng", value: `${streak.totalReadDays} ngày` },
            ].map((item) => (
              <View
                key={item.label}
                style={[
                  styles.miniStatCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[styles.miniStatLabel, { color: theme.textSubtle }]}
                >
                  {item.label}
                </Text>
                <Text style={[styles.miniStatVal, { color: theme.primary }]}>
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={[
              styles.chartBox,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <WeeklyReadingChart stats={chartStats} />
          </View>

          <View style={styles.journeyLinksCol}>
            <AppPressable
              onPress={() => router.push("/journey")}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Mở lịch nhiệt và nhật ký hành trình"
              style={[
                styles.quickNavStrip,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <CalendarDays size={18} color={theme.secondary} />
              <Text style={[styles.quickNavTitle, { color: theme.primary }]}>
                Lịch nhiệt & Nhật ký ngày
              </Text>
              <ChevronRight size={17} color={theme.textSubtle} />
            </AppPressable>

            <AppPressable
              onPress={() => router.push("/bible-progress")}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Mở bản đồ tiến độ 66 sách Kinh Thánh"
              style={[
                styles.quickNavStrip,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <BookOpen size={18} color={theme.secondary} />
              <Text style={[styles.quickNavTitle, { color: theme.primary }]}>
                Bản đồ tiến độ 66 sách
              </Text>
              <ChevronRight size={17} color={theme.textSubtle} />
            </AppPressable>
          </View>
        </View>

        {/* Invite Friends & Offline QR Reward Card */}
        {inviteState ? (
          <ProfileInviteCard
            inviteState={inviteState}
            onRedeemed={() => {
              bumpDomain("streak");
              setFocusTick((t) => t + 1);
            }}
          />
        ) : null}

        {/* Clean Grouped Settings */}
        <View
          style={[
            styles.settingsCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            Cài đặt
          </Text>

          {/* 1. Base Surface Theme Selector (Light / Sepia / Dark) */}
          <View style={styles.settingBlock}>
            <View style={styles.settingTitleRow}>
              <Palette size={18} color={theme.secondary} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Màu nền đọc
              </Text>
            </View>
            <View style={styles.surfaceRow}>
              {THEME_MODE_LIST.map((m) => {
                const p = THEME_PALETTES[m];
                const active = mode === m;
                return (
                  <AppPressable
                    key={m}
                    onPress={() => setThemeMode(m)}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.surfaceBtn,
                      {
                        backgroundColor: p.background,
                        borderColor: active ? theme.secondary : p.border,
                      },
                    ]}
                  >
                    {active ? <Check size={14} color={p.secondary} /> : null}
                    <Text style={[styles.surfaceBtnText, { color: p.text }]}>
                      {p.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </View>
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
          />

          {/* 2. Protestant Liturgical / Seasonal Themes (Auto + 7 Seasons Manual) */}
          <View style={styles.settingBlock}>
            <View style={styles.settingRowBetween}>
              <View style={styles.settingTitleRowFlex}>
                <Sparkles size={18} color={theme.secondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>
                  Giao diện theo mùa lễ
                </Text>
                <HelpIconButton
                  title="Giao diện theo kỳ lễ Tin Lành"
                  items={[
                    {
                      label: "Tự động theo lịch lễ",
                      description:
                        "Ứng dụng tự đổi sắc thái trang nhã theo 7 kỳ lễ Đạo Tin Lành (Tân Niên, Mùa Thương Khó, Mùa Phục Sinh, Thăng Thiên & Ngũ Tuần, Lễ Cảm Tạ, Mùa Giáng Sinh) hoàn toàn offline.",
                    },
                    {
                      label: "Chọn thủ công",
                      description:
                        "Bạn có thể chạm trực tiếp vào bất kỳ kỳ lễ nào bên dưới để trải nghiệm ngay, hoặc bật lại Tự động bất cứ lúc nào.",
                    },
                    {
                      label: "Không làm rối khi đọc",
                      description:
                        "Hiệu ứng trang trí nhẹ chỉ hiện ở Trang chủ và mẫu Chia sẻ ảnh; trang Đọc Kinh Thánh luôn giữ nền phẳng sạch sẽ.",
                    },
                  ]}
                />
              </View>

              <Switch
                value={seasonPreference === "auto"}
                onValueChange={(autoOn) =>
                  setSeasonThemeMode(autoOn ? "auto" : activeSeason)
                }
                trackColor={{
                  false: theme.surfaceHigh,
                  true: theme.secondary,
                }}
                thumbColor={theme.switchThumb}
              />
            </View>

            <Text style={[styles.seasonCaption, { color: theme.textMuted }]}>
              {seasonStatusCaption}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.seasonsScroll}
            >
              {SEASONAL_THEME_LIST.map((sid) => {
                const sMeta = SEASONAL_THEMES[sid];
                const isSelected = activeSeason === sid;
                return (
                  <AppPressable
                    key={sid}
                    onPress={() => setSeasonThemeMode(sid)}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Chọn giao diện ${sMeta.name}`}
                    style={[
                      styles.seasonChip,
                      {
                        backgroundColor: isSelected
                          ? theme.secondarySoft
                          : theme.surfaceLow,
                        borderColor: isSelected
                          ? theme.secondary
                          : theme.borderSubtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.seasonSwatch,
                        { backgroundColor: sMeta.swatchColor },
                      ]}
                    >
                      <SeasonalGlyph
                        motif={sMeta.motif}
                        size={16}
                        color={sMeta.accentColor}
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.seasonChipName,
                        {
                          fontFamily: isSelected
                            ? FONT_FAMILY.sansBold
                            : FONT_FAMILY.sansMedium,
                          color: isSelected ? theme.primary : theme.textMuted,
                        },
                      ]}
                    >
                      {sMeta.shortName}
                    </Text>
                  </AppPressable>
                );
              })}
            </ScrollView>

            <View style={styles.effectBlock}>
              <Text style={[styles.effectLabel, { color: theme.textMuted }]}>
                Hiệu ứng nổi theo mùa ở Trang chủ
              </Text>
              <View style={styles.effectModeRow}>
                {(
                  [
                    { id: "off", label: "Tắt" },
                    { id: "subtle", label: "Tinh tế" },
                    { id: "festive", label: "Sinh động" },
                  ] as const
                ).map((opt) => {
                  const active = seasonEffectIntensity === opt.id;
                  return (
                    <AppPressable
                      key={opt.id}
                      onPress={() => setSeasonEffectIntensity(opt.id)}
                      haptic="selection"
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={`Mức hiệu ứng ${opt.label}`}
                      style={[
                        styles.effectModeChip,
                        {
                          backgroundColor: active
                            ? theme.secondarySoft
                            : theme.surfaceLow,
                          borderColor: active
                            ? theme.secondary
                            : theme.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.effectModeText,
                          {
                            fontFamily: active
                              ? FONT_FAMILY.sansBold
                              : FONT_FAMILY.sansMedium,
                            color: active ? theme.primary : theme.textMuted,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </AppPressable>
                  );
                })}
              </View>
            </View>
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
          />

          {/* 3. Smart Reading Reminders (Morning + Evening auto-skip + Streak Warning) */}
          <View style={styles.settingBlock}>
            <View style={styles.settingTitleRow}>
              <Bell size={18} color={theme.secondary} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Nhắc đọc thông minh
              </Text>
              <HelpIconButton
                title="Nhắc đọc thông minh"
                items={[
                  {
                    label: "Nhắc buổi sáng",
                    description:
                      "Gửi câu Kinh Thánh khích lệ ngắn vào khung giờ sáng bạn chọn để khởi đầu ngày mới cùng Chúa.",
                  },
                  {
                    label: "Nhắc buổi tối tự tắt",
                    description:
                      "Nếu hôm nay bạn đã hoàn thành đọc Kinh Thánh, ứng dụng sẽ tự động bỏ qua lời nhắc tối nay để không làm phiền.",
                  },
                  {
                    label: "Cảnh báo giữ chuỗi",
                    description:
                      "Khi bạn đang có chuỗi từ 2 ngày trở lên mà cuối ngày chưa kịp đọc, ứng dụng gửi lời nhắc nhẹ trước giờ nghỉ.",
                  },
                ]}
              />
            </View>

            {/* Morning reminder row */}
            <View
              style={[
                styles.subSettingRow,
                {
                  backgroundColor: theme.surfaceLow,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <View style={styles.subSettingLeft}>
                <Sun size={16} color={theme.secondary} />
                <View style={styles.subSettingTextCol}>
                  <Text style={[styles.subSettingLabel, { color: theme.text }]}>
                    Buổi sáng
                  </Text>
                  <Text
                    style={[styles.subSettingHint, { color: theme.textMuted }]}
                  >
                    Lời khích lệ đầu ngày
                  </Text>
                </View>
              </View>

              <View style={styles.reminderRight}>
                <AppPressable
                  onPress={() => {
                    setTimePickerTarget("morning");
                    setDraftHour(reminderHour);
                    setDraftMinute(reminderMinute);
                    setTimeModalOpen(true);
                  }}
                  haptic="selection"
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel="Chọn giờ nhắc buổi sáng"
                  style={[
                    styles.timePill,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Clock size={13} color={theme.primary} />
                  <Text style={[styles.timeText, { color: theme.primary }]}>
                    {formatTimeHHmm(reminderHour, reminderMinute)}
                  </Text>
                </AppPressable>

                <Switch
                  value={reminderEnabled}
                  onValueChange={(v) => void handleToggleMorningReminder(v)}
                  trackColor={{
                    false: theme.surfaceHigh,
                    true: theme.secondary,
                  }}
                  thumbColor={theme.switchThumb}
                />
              </View>
            </View>

            {/* Evening smart reminder row */}
            <View
              style={[
                styles.subSettingRow,
                {
                  backgroundColor: theme.surfaceLow,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <View style={styles.subSettingLeft}>
                <Moon size={16} color={theme.secondary} />
                <View style={styles.subSettingTextCol}>
                  <Text style={[styles.subSettingLabel, { color: theme.text }]}>
                    Buổi tối thông minh
                  </Text>
                  <Text
                    style={[styles.subSettingHint, { color: theme.textMuted }]}
                  >
                    Tự bỏ qua nếu hôm nay đã đọc
                  </Text>
                </View>
              </View>

              <View style={styles.reminderRight}>
                <AppPressable
                  onPress={() => {
                    setTimePickerTarget("evening");
                    setDraftHour(eveningReminderHour);
                    setDraftMinute(eveningReminderMinute);
                    setTimeModalOpen(true);
                  }}
                  haptic="selection"
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel="Chọn giờ nhắc buổi tối"
                  style={[
                    styles.timePill,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Clock size={13} color={theme.primary} />
                  <Text style={[styles.timeText, { color: theme.primary }]}>
                    {formatTimeHHmm(eveningReminderHour, eveningReminderMinute)}
                  </Text>
                </AppPressable>

                <Switch
                  value={eveningReminderEnabled}
                  onValueChange={(v) => void handleToggleEveningReminder(v)}
                  trackColor={{
                    false: theme.surfaceHigh,
                    true: theme.secondary,
                  }}
                  thumbColor={theme.switchThumb}
                />
              </View>
            </View>

            {/* Streak warning toggle */}
            {reminderEnabled || eveningReminderEnabled ? (
              <View style={styles.compactToggleRow}>
                <View style={styles.subSettingTextCol}>
                  <Text
                    style={[styles.subSettingLabel, { color: theme.text }]}
                  >
                    Cảnh báo giữ chuỗi cuối ngày
                  </Text>
                  <Text
                    style={[styles.subSettingHint, { color: theme.textMuted }]}
                  >
                    Nhắc nhẹ khi chuỗi từ 2 ngày trở lên chưa đọc
                  </Text>
                </View>
                <Switch
                  value={streakWarningEnabled}
                  onValueChange={(v) => void handleToggleStreakWarning(v)}
                  trackColor={{
                    false: theme.surfaceHigh,
                    true: theme.secondary,
                  }}
                  thumbColor={theme.switchThumb}
                />
              </View>
            ) : null}
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
          />

          {/* 3b. Grace Shield (Khiên Ân Điển) */}
          <View style={styles.settingBlock}>
            <View style={styles.settingRowBetween}>
              <View style={styles.settingTitleRowFlex}>
                <ShieldCheck size={18} color={theme.secondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>
                  Khiên Ân Điển
                </Text>
                <HelpIconButton
                  title="Khiên Ân Điển bảo vệ chuỗi"
                  items={[
                    {
                      description:
                        "Khi bạn duy trì chuỗi từ 3 ngày trở lên nhưng lỡ bận đột xuất 1 hôm, Khiên Ân Điển sẽ tự động nối cầu giữ chuỗi không đứt (mỗi 14 ngày hồi lại 1 khiên).",
                    },
                  ]}
                />
              </View>

              <Switch
                value={graceShieldEnabled}
                onValueChange={(v) => {
                  setGraceShieldEnabled(v);
                  showToast(
                    v
                      ? "Đã bật Khiên Ân Điển bảo vệ chuỗi"
                      : "Đã tắt Khiên Ân Điển",
                    "info"
                  );
                }}
                trackColor={{
                  false: theme.surfaceHigh,
                  true: theme.secondary,
                }}
                thumbColor={theme.switchThumb}
              />
            </View>
            <Text style={[styles.seasonCaption, { color: theme.textMuted }]}>
              {graceShieldEnabled
                ? [
                    shieldStatus?.available
                      ? "Trạng thái: Sẵn sàng bảo vệ (1 lần mỗi 14 ngày)"
                      : `Trạng thái: Đang hồi lại (còn ${shieldStatus?.cooldownDaysRemaining ?? 0} ngày)`,
                    shieldStatus && shieldStatus.bonusShields > 0
                      ? `+${shieldStatus.bonusShields} Khiên dự phòng`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : "Đang tắt — Chuỗi sẽ tính lại từ đầu nếu bỏ lỡ 1 ngày"}
            </Text>
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
          />

          {/* 4. Backup & Restore (không lồng nút ? bên trong nút chính) */}
          <View style={styles.settingRowBetween}>
            <View style={styles.settingTitleRow}>
              <AppPressable
                onPress={() => router.push("/backup")}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Sao lưu và khôi phục dữ liệu"
                style={styles.backupMainPress}
              >
                <FolderSync size={18} color={theme.secondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>
                  Sao lưu & Khôi phục
                </Text>
              </AppPressable>
              <HelpIconButton
                title="Sao lưu & Khôi phục"
                items={[
                  {
                    description:
                      "Lưu lại toàn bộ câu gốc, ghi chú, bài giảng, đánh dấu và chuỗi ngày đọc thành một tệp để cất giữ hoặc chuyển sang điện thoại khác.",
                  },
                ]}
              />
            </View>
            <AppPressable
              onPress={() => router.push("/backup")}
              haptic="selection"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Mở trang Sao lưu và Khôi phục"
              style={styles.backupChevronBtn}
            >
              <ChevronRight size={19} color={theme.textSubtle} />
            </AppPressable>
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
          />

          {/* 5. Xem lại lời chào & hướng dẫn cho người mới */}
          <AppPressable
            onPress={() => setGuideOpen(true)}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Xem lại lời chào và hướng dẫn sử dụng"
            style={styles.settingRowBetween}
          >
            <View style={styles.settingTitleRow}>
              <Compass size={18} color={theme.secondary} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Lời chào & hướng dẫn người mới
              </Text>
            </View>
            <ChevronRight size={19} color={theme.textSubtle} />
          </AppPressable>

          {Platform.OS === "web" ? (
            <>
              <View
                style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
              />

              {/* 6. Chuyển sang giao diện Web thuần (Next.js) */}
              <AppPressable
                onPress={() => navigateToMainSite("/app?mode=web")}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Chuyển sang giao diện Web chuẩn"
                style={styles.settingRowBetween}
              >
                <View style={styles.settingTitleRow}>
                  <Monitor size={18} color={theme.secondary} />
                  <Text style={[styles.settingLabel, { color: theme.text }]}>
                    Chuyển sang bản Web chuẩn
                  </Text>
                </View>
                <ChevronRight size={19} color={theme.textSubtle} />
              </AppPressable>

              <View
                style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
              />

              {/* 7. Về trang giới thiệu & cài iOS (.ipa) */}
              <AppPressable
                onPress={() => navigateToMainSite("/")}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Về trang giới thiệu Faithful"
                style={styles.settingRowBetween}
              >
                <View style={styles.settingTitleRow}>
                  <Globe size={18} color={theme.secondary} />
                  <Text style={[styles.settingLabel, { color: theme.text }]}>
                    Trang giới thiệu & Cài iOS (.ipa)
                  </Text>
                </View>
                <ChevronRight size={19} color={theme.textSubtle} />
              </AppPressable>
            </>
          ) : null}
        </View>

        {/* Subtle Sanctuary Quote Footer */}
        <View style={styles.footerBrand}>
          <BrandLogo size={36} variant="medallion" />
          <Text style={[styles.footerBrandText, { color: theme.textSubtle }]}>
            Trung Tín • Faithful
          </Text>
        </View>
      </ScrollView>

      {/* Edit Local Profile Modal */}
      <Modal
        visible={editOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEditOpen(false)}
      >
        <View style={[styles.modalBackdropEnd, { backgroundColor: theme.scrim }]}>
          <Pressable
            style={styles.flex1}
            onPress={() => setEditOpen(false)}
          />
          <View
            style={[
              styles.bottomSheet,
              {
                backgroundColor: theme.card,
                paddingBottom: insets.bottom + 24,
              },
            ]}
          >
            <View style={styles.settingRowBetween}>
              <Text style={[styles.modalTitle, { color: theme.primary }]}>
                Chỉnh sửa hồ sơ
              </Text>
              <AppPressable
                onPress={() => setEditOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={theme.textMuted} />
              </AppPressable>
            </View>

            {/* Avatar Picker */}
            <View style={styles.avatarPickerWrap}>
              <AppPressable
                onPress={() => void handlePickAvatar()}
                accessibilityRole="button"
                accessibilityLabel="Chọn ảnh đại diện từ máy"
                style={styles.avatarRelative}
              >
                {draftAvatar ? (
                  <Image
                    source={{ uri: draftAvatar }}
                    contentFit="cover"
                    style={[
                      styles.avatarLarge,
                      { backgroundColor: theme.surfaceContainer },
                    ]}
                  />
                ) : (
                  <View
                    style={[
                      styles.avatarLarge,
                      styles.avatarCenter,
                      { backgroundColor: theme.secondarySoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.avatarInitialsLg,
                        { color: theme.primary },
                      ]}
                    >
                      {getInitials(draftName || "TT")}
                    </Text>
                  </View>
                )}
                <View
                  style={[
                    styles.cameraBadge,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <Camera size={14} color={theme.onPrimary} />
                </View>
              </AppPressable>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                Tên hiển thị
              </Text>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Nhập tên của bạn"
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.fieldInput,
                  { backgroundColor: theme.surfaceLow, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                Nơi ở
              </Text>
              <TextInput
                value={draftLocation}
                onChangeText={setDraftLocation}
                placeholder="Ví dụ: TP. Hồ Chí Minh"
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.fieldInput,
                  { backgroundColor: theme.surfaceLow, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                Câu châm ngôn
              </Text>
              <TextInput
                value={draftBio}
                onChangeText={setDraftBio}
                placeholder="Câu Kinh Thánh hoặc lời nhắc yêu thích..."
                placeholderTextColor={theme.textSubtle}
                multiline
                numberOfLines={3}
                style={[
                  styles.fieldInput,
                  styles.bioInput,
                  { backgroundColor: theme.surfaceLow, color: theme.text },
                ]}
              />
            </View>

            <AppButton
              label="Lưu thay đổi"
              onPress={() => void handleSaveProfile()}
              loading={savingProfile}
            />
          </View>
        </View>
      </Modal>

      {/* Reminder Time Picker Modal */}
      <Modal
        visible={timeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTimeModalOpen(false)}
      >
        <Pressable
          onPress={() => setTimeModalOpen(false)}
          style={[styles.modalBackdropCenter, { backgroundColor: theme.scrim }]}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[styles.timeDialog, { backgroundColor: theme.card }]}
          >
            <Text style={[styles.timeDialogTitle, { color: theme.primary }]}>
              {timePickerTarget === "morning"
                ? "Chọn giờ nhắc buổi sáng"
                : "Chọn giờ nhắc buổi tối"}
            </Text>

            <View style={styles.stepperRow}>
              <View style={styles.stepperCol}>
                <AppPressable
                  onPress={() => setDraftHour((h) => (h + 1) % 24)}
                  haptic="selection"
                  style={[
                    styles.stepBtn,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <Plus size={18} color={theme.primary} />
                </AppPressable>
                <Text style={[styles.stepNum, { color: theme.primary }]}>
                  {String(draftHour).padStart(2, "0")}
                </Text>
                <AppPressable
                  onPress={() => setDraftHour((h) => (h + 23) % 24)}
                  haptic="selection"
                  style={[
                    styles.stepBtn,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <Minus size={18} color={theme.primary} />
                </AppPressable>
              </View>

              <Text style={[styles.colon, { color: theme.secondary }]}>:</Text>

              <View style={styles.stepperCol}>
                <AppPressable
                  onPress={() => setDraftMinute((m) => (m + 5) % 60)}
                  haptic="selection"
                  style={[
                    styles.stepBtn,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <Plus size={18} color={theme.primary} />
                </AppPressable>
                <Text style={[styles.stepNum, { color: theme.primary }]}>
                  {String(draftMinute).padStart(2, "0")}
                </Text>
                <AppPressable
                  onPress={() => setDraftMinute((m) => (m + 55) % 60)}
                  haptic="selection"
                  style={[
                    styles.stepBtn,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <Minus size={18} color={theme.primary} />
                </AppPressable>
              </View>
            </View>

            <View style={styles.timeDialogActions}>
              <AppButton
                label="Hủy"
                variant="soft"
                onPress={() => setTimeModalOpen(false)}
                style={styles.flex1}
              />
              <AppButton
                label="Đặt giờ"
                onPress={() => void handleSaveReminderTime()}
                style={styles.flex1}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <StreakRoadmapModal
        visible={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
        streak={streak}
      />

      <WelcomeSplashGuide
        visible={guideOpen}
        isReplay
        onComplete={() => setGuideOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 18,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarImg: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  avatarPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 22,
  },
  profileMetaCol: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 21,
  },
  profileMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
  },
  editBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bioQuote: {
    borderLeftWidth: 3,
    paddingLeft: 12,
  },
  bioText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 14,
    lineHeight: 22,
  },
  countersBar: {
    flexDirection: "row",
    borderRadius: 14,
    paddingVertical: 12,
  },
  counterItem: {
    flex: 1,
    alignItems: "center",
  },
  counterVal: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 20,
  },
  counterLabel: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
  },
  statsSection: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
  },
  armorStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    gap: 12,
  },
  armorTextCol: {
    flex: 1,
    gap: 3,
  },
  armorKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  armorTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
  },
  armorSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
  },
  miniStatsRow: {
    flexDirection: "row",
    gap: 10,
  },
  miniStatCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    gap: 4,
  },
  miniStatLabel: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  miniStatVal: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  chartBox: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderWidth: 1,
  },
  settingsCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    gap: 16,
  },
  settingBlock: {
    gap: 10,
  },
  settingTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  settingTitleRowFlex: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  settingLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 15,
  },
  settingRowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: BUTTON_PADDING.settingRow.minHeight,
    gap: 10,
  },
  surfaceRow: {
    flexDirection: "row",
    gap: 8,
  },
  surfaceBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  surfaceBtnText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13,
  },
  divider: {
    height: 1,
  },
  seasonCaption: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  seasonsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  seasonChip: {
    width: 82,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 6,
  },
  seasonSwatch: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  seasonChipName: {
    fontSize: 11.5,
    textAlign: "center",
  },
  effectBlock: {
    gap: 8,
    paddingTop: 4,
  },
  effectLabel: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
  },
  effectModeRow: {
    flexDirection: "row",
    gap: 8,
  },
  effectModeChip: {
    flex: 1,
    minHeight: 38,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  effectModeText: {
    fontSize: 12.5,
  },
  journeyLinksCol: {
    gap: 8,
  },
  quickNavStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  quickNavTitle: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 14,
  },
  subSettingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  subSettingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  subSettingTextCol: {
    flex: 1,
    gap: 2,
  },
  subSettingLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13.5,
  },
  subSettingHint: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 11.5,
    lineHeight: 16,
  },
  compactToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 4,
    paddingHorizontal: 4,
  },
  reminderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    minHeight: 36,
    borderRadius: 10,
  },
  timeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12.5,
  },
  backupMainPress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: BUTTON_PADDING.settingRow.minHeight,
    paddingVertical: BUTTON_PADDING.settingRow.paddingVertical,
  },
  backupChevronBtn: {
    paddingLeft: 16,
    paddingVertical: 8,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  footerBrand: {
    alignItems: "center",
    paddingTop: 8,
    gap: 8,
  },
  footerBrandText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: "uppercase",
  },
  modalBackdropEnd: {
    flex: 1,
    justifyContent: "flex-end",
  },
  bottomSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 16,
  },
  modalTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 19,
  },
  avatarPickerWrap: {
    alignItems: "center",
    gap: 8,
  },
  avatarRelative: {
    position: "relative",
  },
  avatarLarge: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  avatarCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitialsLg: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 26,
  },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  fieldInput: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 15,
  },
  bioInput: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 14,
    minHeight: 84,
    textAlignVertical: "top",
  },
  modalBackdropCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  timeDialog: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 20,
    padding: 22,
    gap: 20,
  },
  timeDialogTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
    textAlign: "center",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  stepperCol: {
    alignItems: "center",
    gap: 10,
  },
  stepBtn: {
    width: 44,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 34,
    minWidth: 52,
    textAlign: "center",
  },
  colon: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 32,
  },
  timeDialogActions: {
    flexDirection: "row",
    gap: 10,
  },
});
