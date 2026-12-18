import { getWeekday } from "@/shared/lib/date/format-date";

export type RecordPeriodDay = { date: string; label: string; weekday: string };

const toDay = (date: string, withYear: boolean): RecordPeriodDay => ({
  date,
  label: (withYear ? date : date.slice(5)).replaceAll("-", "."),
  weekday: getWeekday(date),
});

export const getRecordPeriodDays = (recordedAt: string, recordedUntil?: string | null): RecordPeriodDay[] => {
  if (!recordedUntil || recordedUntil === recordedAt) return [toDay(recordedAt, true)];
  return [toDay(recordedAt, true), toDay(recordedUntil, recordedUntil.slice(0, 4) !== recordedAt.slice(0, 4))];
};
