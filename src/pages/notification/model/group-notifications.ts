import type { NotificationItem } from "@/entities/notification";
import { countDaysSince } from "@/shared/lib/date/count-days";
import { getToday } from "@/shared/lib/date/get-today";

export const groupNotifications = (notifications: NotificationItem[], today = getToday()) => {
  const records = new Map<string | number, NotificationItem[]>();
  for (const item of notifications) {
    const key = item.record_id ?? item.id;
    const group = records.get(key);
    if (group) group.push(item);
    else records.set(key, [item]);
  }

  const sections = new Map<string, NotificationItem[][]>();
  for (const group of records.values()) {
    const days = countDaysSince(getToday(new Date(group[0].created_at)), today);
    const label = days <= 1 ? "오늘" : days === 2 ? "어제" : "이전";
    const section = sections.get(label);
    if (section) section.push(group);
    else sections.set(label, [group]);
  }
  return sections;
};
