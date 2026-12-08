import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from "expo-notifications";
import { Platform } from "react-native";

const REMINDER_CHANNEL_ID = "daily-reading-reminder";
const MORNING_NOTIF_ID = "trungtin-morning-reminder";
const EVENING_NOTIF_ID = "trungtin-evening-reminder";
const STREAK_RISK_NOTIF_ID = "trungtin-streak-risk-reminder";

const MORNING_PROMPTS = [
  "Mỗi buổi sáng sự thành tín Ngài lại mới luôn (Ca Thương 3:23). Dành ít phút đọc Lời Chúa nhé!",
  "Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi (Thi Thiên 119:105).",
  "Hãy hết lòng tin cậy Đức Giê-hô-va — bắt đầu ngày mới trong sự bình an cùng Trung Tín.",
  "Ai trông đợi Đức Giê-hô-va thì chắc được sức mới (Ê-sai 40:31). Đọc 1 chương Kinh Thánh sáng nay nhé!",
];

export interface SmartReminderConfig {
  morningEnabled: boolean;
  morningHour: number;
  morningMinute: number;
  eveningEnabled: boolean;
  eveningHour: number;
  eveningMinute: number;
  streakWarningEnabled: boolean;
  todayReadCompleted: boolean;
  currentStreak: number;
  now?: Date;
}

let handlerConfigured = false;

export function configureNotificationsHandler(): void {
  if (Platform.OS === "web") return;
  if (handlerConfigured) return;
  handlerConfigured = true;

  setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureChannelAsync(): Promise<void> {
  if (Platform.OS !== "android") return;
  await setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: "Nhắc đọc Kinh Thánh",
    importance: AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200, 120, 200],
    lightColor: "#00003c",
  });
}

export async function requestReminderPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  configureNotificationsHandler();
  await ensureChannelAsync();

  const current = await getPermissionsAsync();
  if (current.status === "granted") {
    return true;
  }

  const requested = await requestPermissionsAsync();
  return requested.status === "granted";
}

async function safeCancelById(id: string): Promise<void> {
  try {
    await cancelScheduledNotificationAsync(id);
  } catch {
    // Bỏ qua nếu chưa có lịch với identifier này
  }
}

/**
 * Đồng bộ toàn bộ nhắc nhở thông minh:
 * 1. Nhắc buổi sáng (lặp hằng ngày với câu Kinh Thánh khích lệ).
 * 2. Nhắc buổi tối: tự động bỏ qua tối hôm nay nếu người dùng ĐÃ đọc xong hôm nay (chuyển lịch sang tối mai).
 * 3. Cảnh báo giữ chuỗi: chỉ đặt 1 lần vào cuối tối hôm nay nếu đang có chuỗi >= 2 ngày mà chưa đọc.
 */
export async function syncSmartReminders(
  config: SmartReminderConfig
): Promise<boolean> {
  if (Platform.OS === "web") return false;

  const anyEnabled = config.morningEnabled || config.eveningEnabled;
  if (!anyEnabled) {
    await cancelAllScheduledNotificationsAsync();
    return true;
  }

  const granted = await requestReminderPermission();
  if (!granted) return false;

  await Promise.all([
    safeCancelById(MORNING_NOTIF_ID),
    safeCancelById(EVENING_NOTIF_ID),
    safeCancelById(STREAK_RISK_NOTIF_ID),
  ]);

  const now = config.now ?? new Date();
  const channelId = Platform.OS === "android" ? REMINDER_CHANNEL_ID : undefined;

  if (config.morningEnabled) {
    const promptIndex = (now.getDate() + now.getMonth()) % MORNING_PROMPTS.length;
    await scheduleNotificationAsync({
      identifier: MORNING_NOTIF_ID,
      content: {
        title: "Chào buổi sáng cùng Lời Chúa",
        body: MORNING_PROMPTS[promptIndex],
        sound: true,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        hour: config.morningHour,
        minute: config.morningMinute,
        channelId,
      },
    });
  }

  if (config.eveningEnabled) {
    const targetEvening = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      config.eveningHour,
      config.eveningMinute,
      0,
      0
    );

    // Nếu hôm nay đã đọc xong HOẶC đã qua giờ nhắc tối → đẩy lịch nhắc tối sang ngày mai (không làm phiền tối nay!)
    if (config.todayReadCompleted || targetEvening.getTime() <= now.getTime() + 60_000) {
      targetEvening.setDate(targetEvening.getDate() + 1);
    }

    await scheduleNotificationAsync({
      identifier: EVENING_NOTIF_ID,
      content: {
        title: "Tĩnh nguyện buổi tối cùng Chúa",
        body: "Dành vài phút yên lặng đọc 1 chương Kinh Thánh và ghi lại điều bạn biết ơn hôm nay.",
        sound: true,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: targetEvening,
        channelId,
      },
    });
  }

  // Cảnh báo giữ chuỗi cuối ngày (chỉ gửi hôm nay nếu chưa hoàn thành và đang có chuỗi >= 2 ngày)
  if (
    config.streakWarningEnabled &&
    !config.todayReadCompleted &&
    config.currentStreak >= 2
  ) {
    const warnHour = Math.min(22, Math.max(20, config.eveningHour + 1));
    const warnDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      warnHour,
      0,
      0,
      0
    );
    if (warnDate.getTime() > now.getTime() + 120_000) {
      await scheduleNotificationAsync({
        identifier: STREAK_RISK_NOTIF_ID,
        content: {
          title: `Giữ vững chuỗi ${config.currentStreak} ngày đọc Kinh Thánh`,
          body: "Chỉ cần đọc nhanh 1 chương ngắn trước khi nghỉ ngơi để giữ trọn nhịp bước hôm nay nhé!",
          sound: true,
        },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: warnDate,
          channelId,
        },
      });
    }
  }

  return true;
}

export async function scheduleDailyReadingReminder(
  hour: number,
  minute: number
): Promise<boolean> {
  return syncSmartReminders({
    morningEnabled: true,
    morningHour: hour,
    morningMinute: minute,
    eveningEnabled: false,
    eveningHour: 21,
    eveningMinute: 0,
    streakWarningEnabled: false,
    todayReadCompleted: false,
    currentStreak: 0,
  });
}

export async function cancelDailyReadingReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  await cancelAllScheduledNotificationsAsync();
}
