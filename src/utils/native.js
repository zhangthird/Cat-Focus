import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";

const FOCUS_NOTIF_ID = 1001;
let channelReady = false;

export async function hapticTap() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {}
}

export async function hapticMedium() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch {}
}

export async function hapticSuccess() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {}
}

export async function scheduleTimerNotification({
  endTimeMs,
  isBreak,
  rewardFish,
  language,
}) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") {
      const requested = await LocalNotifications.requestPermissions();
      if (requested.display !== "granted") return;
    }
    if (!channelReady) {
      await LocalNotifications.createChannel({
        id: "cat-focus-timer",
        name: language === "zh" ? "专注计时提醒" : "Focus Timer",
        description:
          language === "zh"
            ? "专注或休息倒计时结束提醒"
            : "Alerts when a focus or break session completes",
        importance: 4,
        visibility: 1,
        vibration: true,
      });
      channelReady = true;
    }
    await LocalNotifications.cancel({ notifications: [{ id: FOCUS_NOTIF_ID }] });
    await LocalNotifications.schedule({
      notifications: [
        {
          id: FOCUS_NOTIF_ID,
          channelId: "cat-focus-timer",
          title: isBreak
            ? language === "zh"
              ? "🐱 休息结束啦"
              : "🐱 Break is over"
            : language === "zh"
              ? "🐱 专注完成！"
              : "🐱 Focus complete!",
          body: isBreak
            ? language === "zh"
              ? "准备好开始下一轮专注了吗？"
              : "Ready for your next focus session?"
            : language === "zh"
              ? `获得 +${rewardFish} 🐟 鱼干，起来伸个懒腰吧！`
              : `Earned +${rewardFish} 🐟 fish! Time for a short break.`,
          schedule: {
            at: new Date(endTimeMs),
            allowWhileIdle: true,
          },
          smallIcon: "ic_launcher_foreground",
        },
      ],
    });
  } catch {}
}

export async function cancelTimerNotification() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: FOCUS_NOTIF_ID }] });
  } catch {}
}

export async function notifyAppLeft(language) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") return;
    await LocalNotifications.schedule({
      notifications: [
        {
          id: FOCUS_NOTIF_ID + 1,
          channelId: "cat-focus-timer",
          title:
            language === "zh"
              ? "🐾 喵~ 分心一下没关系"
              : "🐾 Meow~ No worries!",
          body:
            language === "zh"
              ? "已帮你把计时先按暂停，准备好随时回小屋点继续~"
              : "I paused your timer gently—hop back in whenever you're ready!",
          smallIcon: "ic_launcher_foreground",
        },
      ],
    });
  } catch {}
}
