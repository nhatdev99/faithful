import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useRouter } from "expo-router";
import {
  Bell,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Clock,
  FolderSync,
  MapPin,
  Minus,
  Palette,
  PenLine,
  Plus,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WeeklyReadingChart } from "../../components/profile/WeeklyReadingChart";
import { ArmorBadge } from "../../components/streak/ArmorBadge";
import { StreakRoadmapModal } from "../../components/streak/StreakRoadmapModal";
import { AppButton } from "../../components/ui/AppButton";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import { getArmorProgress } from "../../constants/streak-tiers";
import {
  BUTTON_PADDING,
  FONT_FAMILY,
  THEME_MODE_LIST,
  THEME_PALETTES,
} from "../../constants/theme";
import { getHighlightsCount } from "../../services/highlight-service";
import { getNotesCount } from "../../services/note-service";
import {
  cancelDailyReadingReminder,
  scheduleDailyReadingReminder,
} from "../../services/notification-service";
import {
  getLocalProfile,
  persistAvatarImage,
  updateLocalProfile,
} from "../../services/profile-service";
import { getLast7DaysStats, getStreak } from "../../services/streak-service";
import { getVerseCollectionsCount } from "../../services/verse-collection-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { useSettingsStore } from "../../store/settings-store";
import { DailyReadingStat, LocalProfile, Streak } from "../../types";
import { formatMonthYearVi, formatTimeHHmm } from "../../utils/date-format";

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
  const { theme, mode, setThemeMode } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const dataRevision = useBibleReaderStore((s) => s.dataRevision);
  const reminderEnabled = useSettingsStore((s) => s.reminderEnabled);
  const reminderHour = useSettingsStore((s) => s.reminderHour);
  const reminderMinute = useSettingsStore((s) => s.reminderMinute);
  const setReminder = useSettingsStore((s) => s.setReminder);

  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [streak, setStreak] = useState<Streak>({
    currentStreak: 0,
    longestStreak: 0,
    totalReadDays: 0,
    lastReadDate: null,
    todayReadCompleted: false,
  });
  const [chartStats, setChartStats] = useState<DailyReadingStat[]>([]);
  const [counts, setCounts] = useState({ verses: 0, notes: 0, highlights: 0 });
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  // Edit profile modal
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftBio, setDraftBio] = useState("");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftAvatar, setDraftAvatar] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Reminder time picker modal
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [draftHour, setDraftHour] = useState(reminderHour);
  const [draftMinute, setDraftMinute] = useState(reminderMinute);

  const [focusTick, setFocusTick] = useState(0);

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
      getLast7DaysStats(),
      getVerseCollectionsCount(),
      getNotesCount(),
      getHighlightsCount(),
    ])
      .then(([p, s, stats, versesCount, notesCount, highlightsCount]) => {
        if (!active) return;
        setProfile(p);
        setStreak(s);
        setChartStats(stats);
        setCounts({
          verses: versesCount,
          notes: notesCount,
          highlights: highlightsCount,
        });
      })
      .catch((error: unknown) => {
        console.error("Không thể tải hồ sơ:", error);
      });

    return () => {
      active = false;
    };
  }, [focusTick, dataRevision]);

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

  const handleToggleReminder = async (nextValue: boolean) => {
    if (nextValue) {
      const ok = await scheduleDailyReadingReminder(reminderHour, reminderMinute);
      if (!ok) {
        showToast("Chưa được cấp quyền gửi thông báo", "error");
        setReminder(false);
        return;
      }
      setReminder(true, reminderHour, reminderMinute);
      showToast(
        `Đã bật nhắc đọc lúc ${formatTimeHHmm(reminderHour, reminderMinute)}`
      );
    } else {
      await cancelDailyReadingReminder();
      setReminder(false);
      showToast("Đã tắt nhắc đọc hằng ngày", "info");
    }
  };

  const handleSaveReminderTime = async () => {
    setTimeModalOpen(false);
    setReminder(true, draftHour, draftMinute);
    const ok = await scheduleDailyReadingReminder(draftHour, draftMinute);
    if (ok) {
      showToast(`Đã đặt giờ nhắc lúc ${formatTimeHHmm(draftHour, draftMinute)}`);
    } else {
      setReminder(false);
      showToast("Chưa được cấp quyền gửi thông báo", "error");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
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
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 40,
          gap: 18,
        }}
      >
        {/* Local Profile Card */}
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            gap: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            {profile?.avatarUri ? (
              <Image
                source={{ uri: profile.avatarUri }}
                contentFit="cover"
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 34,
                  backgroundColor: theme.surfaceContainer,
                }}
              />
            ) : (
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 34,
                  backgroundColor: theme.secondarySoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 22,
                    color: theme.primary,
                  }}
                >
                  {getInitials(profile?.name ?? "Trung Tín")}
                </Text>
              </View>
            )}

            <View style={{ flex: 1, gap: 4 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 21,
                  color: theme.primary,
                }}
              >
                {profile?.name ?? "Bạn đọc Trung Tín"}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <CalendarDays size={13} color={theme.secondary} />
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansMedium,
                      fontSize: 12,
                      color: theme.textSubtle,
                    }}
                  >
                    {formatMonthYearVi(profile?.createdAt)}
                  </Text>
                </View>
                {profile?.location ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <MapPin size={13} color={theme.secondary} />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: FONT_FAMILY.sansMedium,
                        fontSize: 12,
                        color: theme.textSubtle,
                      }}
                    >
                      {profile.location}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <Pressable
              onPress={openEditProfile}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel="Chỉnh sửa hồ sơ"
              style={({ pressed }) => ({
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: pressed
                  ? theme.surfaceHigh
                  : theme.surfaceContainer,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
                alignItems: "center",
                justifyContent: "center",
              })}
            >
              <PenLine size={17} color={theme.primary} />
            </Pressable>
          </View>

          {profile?.bio ? (
            <View
              style={{
                borderLeftWidth: 3,
                borderLeftColor: theme.secondary,
                paddingLeft: 12,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifItalic,
                  fontSize: 14,
                  lineHeight: 22,
                  color: theme.textMuted,
                }}
              >
                “{profile.bio}”
              </Text>
            </View>
          ) : null}

          {/* 3 Compact Counters */}
          <View
            style={{
              flexDirection: "row",
              backgroundColor: theme.surfaceLow,
              borderRadius: 14,
              paddingVertical: 12,
            }}
          >
            {[
              { label: "Câu gốc", value: counts.verses },
              { label: "Ghi chú", value: counts.notes },
              { label: "Đánh dấu", value: counts.highlights },
            ].map((stat, idx) => (
              <View
                key={stat.label}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderLeftWidth: idx === 0 ? 0 : 1,
                  borderLeftColor: theme.borderSubtle,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 20,
                    color: theme.primary,
                  }}
                >
                  {stat.value}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 12,
                    color: theme.textSubtle,
                  }}
                >
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Spiritual Journey & 7-Day Reading Stats */}
        <View
          style={{
            backgroundColor: theme.surfaceLow,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            gap: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 18,
                  color: theme.primary,
                }}
              >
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
          </View>

          {/* Tappable Armor Tier Banner */}
          <Pressable
            onPress={() => setRoadmapOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Xem lộ trình Khí giới Đức Chúa Trời, hiện tại: ${armorProgress.displayTitle}`}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: theme.card,
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: streak.todayReadCompleted
                ? theme.secondary
                : theme.borderSubtle,
              gap: 12,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <ArmorBadge
              tierId={armorProgress.currentTier?.id ?? "none"}
              size="md"
              variant={armorProgress.currentTier ? "filled" : "locked"}
              glow={streak.todayReadCompleted}
            />
            <View style={{ flex: 1, gap: 3 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 11,
                  letterSpacing: 0.8,
                  textTransform: "uppercase",
                  color: theme.secondary,
                }}
              >
                Khí giới đang mang
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 16,
                  color: theme.primary,
                }}
              >
                {armorProgress.displayTitle}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 12,
                  color: theme.textMuted,
                }}
              >
                {armorProgress.nextTier
                  ? `Còn ${armorProgress.daysToNext} ngày → ${armorProgress.nextTier.name}`
                  : "Đã trang bị trọn bộ Ê-phê-sô 6:10–18"}
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textSubtle} />
          </Pressable>

          <View style={{ flexDirection: "row", gap: 10 }}>
            {[
              { label: "Liên tiếp", value: `${streak.currentStreak} ngày` },
              { label: "Kỷ lục", value: `${streak.longestStreak} ngày` },
              { label: "Tổng cộng", value: `${streak.totalReadDays} ngày` },
            ].map((item) => (
              <View
                key={item.label}
                style={{
                  flex: 1,
                  backgroundColor: theme.card,
                  borderRadius: 14,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: theme.borderSubtle,
                  gap: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 11,
                    color: theme.textSubtle,
                  }}
                >
                  {item.label}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 17,
                    color: theme.primary,
                  }}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={{
              backgroundColor: theme.card,
              borderRadius: 16,
              paddingHorizontal: 14,
              paddingBottom: 14,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
            }}
          >
            <WeeklyReadingChart stats={chartStats} />
          </View>
        </View>

        {/* Clean Grouped Settings */}
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 20,
            padding: 18,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            gap: 16,
          }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY.serifBold,
              fontSize: 18,
              color: theme.primary,
            }}
          >
            Cài đặt
          </Text>

          {/* Theme Selector */}
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Palette size={18} color={theme.secondary} />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 15,
                  color: theme.text,
                }}
              >
                Màu giao diện
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {THEME_MODE_LIST.map((m) => {
                const p = THEME_PALETTES[m];
                const active = mode === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setThemeMode(m)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      paddingVertical: 11,
                      paddingHorizontal: 8,
                      borderRadius: 12,
                      backgroundColor: p.background,
                      borderWidth: 2,
                      borderColor: active ? theme.secondary : p.border,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                    }}
                  >
                    {active ? <Check size={14} color={p.secondary} /> : null}
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 13,
                        color: p.text,
                      }}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ height: 1, backgroundColor: theme.borderSubtle }} />

          {/* Daily Reading Reminder */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: BUTTON_PADDING.settingRow.minHeight,
              gap: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                flex: 1,
              }}
            >
              <Bell size={18} color={theme.secondary} />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 15,
                  color: theme.text,
                }}
              >
                Nhắc đọc hằng ngày
              </Text>
              <HelpIconButton
                title="Nhắc đọc hằng ngày"
                items={[
                  {
                    description:
                      "Điện thoại sẽ gửi lời nhắc nhẹ nhàng đúng khung giờ bạn chọn mỗi ngày mà không cần kết nối mạng.",
                  },
                ]}
              />
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Pressable
                onPress={() => {
                  setDraftHour(reminderHour);
                  setDraftMinute(reminderMinute);
                  setTimeModalOpen(true);
                }}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel="Chọn giờ nhắc đọc hằng ngày"
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: pressed
                    ? theme.surfaceHigh
                    : theme.surfaceContainer,
                  borderWidth: 1,
                  borderColor: theme.borderSubtle,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  minHeight: 38,
                  borderRadius: 10,
                })}
              >
                <Clock size={14} color={theme.primary} />
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 13,
                    color: theme.primary,
                  }}
                >
                  {formatTimeHHmm(reminderHour, reminderMinute)}
                </Text>
              </Pressable>

              <Switch
                value={reminderEnabled}
                onValueChange={(v) => void handleToggleReminder(v)}
                trackColor={{ false: theme.surfaceHigh, true: theme.secondary }}
                thumbColor={theme.switchThumb}
              />
            </View>
          </View>

          <View style={{ height: 1, backgroundColor: theme.borderSubtle }} />

          {/* Backup & Restore */}
          <Pressable
            onPress={() => router.push("/backup")}
            accessibilityRole="button"
            accessibilityLabel="Sao lưu và khôi phục dữ liệu"
            style={({ pressed }) => ({
              ...BUTTON_PADDING.settingRow,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <FolderSync size={18} color={theme.secondary} />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 15,
                  color: theme.text,
                }}
              >
                Sao lưu & Khôi phục
              </Text>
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
            <ChevronRight size={19} color={theme.textSubtle} />
          </Pressable>
        </View>

        {/* Subtle Sanctuary Quote Footer */}
        <View style={{ alignItems: "center", paddingTop: 6 }}>
          <Text
            style={{
              fontFamily: FONT_FAMILY.sansBold,
              fontSize: 11,
              letterSpacing: 2.4,
              textTransform: "uppercase",
              color: theme.textSubtle,
            }}
          >
            Trung Tín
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
        <View
          style={{
            flex: 1,
            backgroundColor: theme.scrim,
            justifyContent: "flex-end",
          }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setEditOpen(false)} />
          <View
            style={{
              backgroundColor: theme.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: insets.bottom + 24,
              gap: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 19,
                  color: theme.primary,
                }}
              >
                Chỉnh sửa hồ sơ
              </Text>
              <Pressable
                onPress={() => setEditOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={theme.textMuted} />
              </Pressable>
            </View>

            {/* Avatar Picker */}
            <View style={{ alignItems: "center", gap: 8 }}>
              <Pressable
                onPress={() => void handlePickAvatar()}
                accessibilityRole="button"
                accessibilityLabel="Chọn ảnh đại diện từ máy"
                style={{ position: "relative" }}
              >
                {draftAvatar ? (
                  <Image
                    source={{ uri: draftAvatar }}
                    contentFit="cover"
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 42,
                      backgroundColor: theme.surfaceContainer,
                    }}
                  />
                ) : (
                  <View
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 42,
                      backgroundColor: theme.secondarySoft,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.serifBold,
                        fontSize: 26,
                        color: theme.primary,
                      }}
                    >
                      {getInitials(draftName || "TT")}
                    </Text>
                  </View>
                )}
                <View
                  style={{
                    position: "absolute",
                    right: -2,
                    bottom: -2,
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    backgroundColor: theme.primary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Camera size={14} color={theme.onPrimary} />
                </View>
              </Pressable>
            </View>

            <View style={{ gap: 6 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 13,
                  color: theme.textMuted,
                }}
              >
                Tên hiển thị
              </Text>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Nhập tên của bạn"
                placeholderTextColor={theme.textSubtle}
                style={{
                  backgroundColor: theme.surfaceLow,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 15,
                  color: theme.text,
                }}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 13,
                  color: theme.textMuted,
                }}
              >
                Nơi ở
              </Text>
              <TextInput
                value={draftLocation}
                onChangeText={setDraftLocation}
                placeholder="Ví dụ: TP. Hồ Chí Minh"
                placeholderTextColor={theme.textSubtle}
                style={{
                  backgroundColor: theme.surfaceLow,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 15,
                  color: theme.text,
                }}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 13,
                  color: theme.textMuted,
                }}
              >
                Câu châm ngôn
              </Text>
              <TextInput
                value={draftBio}
                onChangeText={setDraftBio}
                placeholder="Câu Kinh Thánh hoặc lời nhắc yêu thích..."
                placeholderTextColor={theme.textSubtle}
                multiline
                numberOfLines={3}
                style={{
                  backgroundColor: theme.surfaceLow,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontFamily: FONT_FAMILY.sansRegular,
                  fontSize: 14,
                  color: theme.text,
                  minHeight: 84,
                  textAlignVertical: "top",
                }}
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
          style={{
            flex: 1,
            backgroundColor: theme.scrim,
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 340,
              backgroundColor: theme.card,
              borderRadius: 20,
              padding: 22,
              gap: 20,
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 18,
                color: theme.primary,
                textAlign: "center",
              }}
            >
              Chọn giờ nhắc đọc
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
              }}
            >
              {/* Hour stepper */}
              <View style={{ alignItems: "center", gap: 10 }}>
                <Pressable
                  onPress={() => setDraftHour((h) => (h + 1) % 24)}
                  style={{
                    width: 44,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: theme.surfaceContainer,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Plus size={18} color={theme.primary} />
                </Pressable>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 34,
                    color: theme.primary,
                    minWidth: 52,
                    textAlign: "center",
                  }}
                >
                  {String(draftHour).padStart(2, "0")}
                </Text>
                <Pressable
                  onPress={() => setDraftHour((h) => (h + 23) % 24)}
                  style={{
                    width: 44,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: theme.surfaceContainer,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Minus size={18} color={theme.primary} />
                </Pressable>
              </View>

              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 32,
                  color: theme.secondary,
                }}
              >
                :
              </Text>

              {/* Minute stepper (5-min step) */}
              <View style={{ alignItems: "center", gap: 10 }}>
                <Pressable
                  onPress={() => setDraftMinute((m) => (m + 5) % 60)}
                  style={{
                    width: 44,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: theme.surfaceContainer,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Plus size={18} color={theme.primary} />
                </Pressable>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 34,
                    color: theme.primary,
                    minWidth: 52,
                    textAlign: "center",
                  }}
                >
                  {String(draftMinute).padStart(2, "0")}
                </Text>
                <Pressable
                  onPress={() => setDraftMinute((m) => (m + 55) % 60)}
                  style={{
                    width: 44,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: theme.surfaceContainer,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Minus size={18} color={theme.primary} />
                </Pressable>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <AppButton
                label="Hủy"
                variant="soft"
                onPress={() => setTimeModalOpen(false)}
                style={{ flex: 1 }}
              />
              <AppButton
                label="Đặt giờ"
                onPress={() => void handleSaveReminderTime()}
                style={{ flex: 1 }}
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
    </View>
  );
}
