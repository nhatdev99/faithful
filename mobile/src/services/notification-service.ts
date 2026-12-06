import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from "expo-notifications";
import { Platform } from "react-native";

const REMINDER_CHANNEL_ID = "daily-reading-reminder";

let handlerConfigured = false;

export function configureNotificationsHandler(): void {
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
  configureNotificationsHandler();
  await ensureChannelAsync();

  const current = await getPermissionsAsync();
  if (current.status === "granted") {
    return true;
  }

  const requested = await requestPermissionsAsync();
  return requested.status === "granted";
}

export async function scheduleDailyReadingReminder(
  hour: number,
  minute: number
): Promise<boolean> {
  const granted = await requestReminderPermission();
  if (!granted) return false;

  await cancelAllScheduledNotificationsAsync();

  await scheduleNotificationAsync({
    content: {
      title: "Dành ít phút đọc Lời Chúa",
      body: "Mở Trung Tín để đọc Kinh Thánh hôm nay và giữ vững thói quen mỗi ngày.",
      sound: true,
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === "android" ? REMINDER_CHANNEL_ID : undefined,
    },
  });

  return true;
}

export async function cancelDailyReadingReminder(): Promise<void> {
  await cancelAllScheduledNotificationsAsync();
}
