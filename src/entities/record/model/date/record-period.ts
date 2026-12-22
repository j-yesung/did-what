const toDateParts = (date: string) => ({
  day: Number(date.slice(8, 10)),
  month: Number(date.slice(5, 7)),
  year: Number(date.slice(0, 4)),
});

export const formatRecordPeriod = (recordedAt: string, recordedUntil: string | null | undefined, today: string) => {
  const from = toDateParts(recordedAt);
  const start = `${from.year === toDateParts(today).year ? "" : `${from.year}년 `}${from.month}월 ${from.day}일`;
  if (!recordedUntil || recordedUntil === recordedAt) return { end: null, start };

  const until = toDateParts(recordedUntil);
  if (until.year !== from.year) return { end: `${until.year}년 ${until.month}월 ${until.day}일`, start };
  return { end: until.month === from.month ? `${until.day}일` : `${until.month}월 ${until.day}일`, start };
};
