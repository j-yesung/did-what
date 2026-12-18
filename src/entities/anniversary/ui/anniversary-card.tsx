import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";

import { formatMonthDay } from "@/shared/lib/date/format-date";

type AnniversaryCardProps = {
  date: string;
  dday: number;
  name: string;
};

export function AnniversaryCard({ date, dday, name }: AnniversaryCardProps) {
  return (
    <span className="flex min-h-12 items-center gap-2 rounded-2xl bg-primary/10 px-3.5 text-foreground">
      <span className="shrink-0 font-extrabold text-accent-text tabular-nums">
        {dday === 0 ? "D-DAY" : `D-${dday}`}
      </span>
      <span className="min-w-0 flex-1 truncate font-bold text-[15px]">{name}</span>
      <time className="shrink-0 text-[13px] text-muted-foreground" dateTime={date}>
        {formatMonthDay(date)}
      </time>
      <CaretRightIcon aria-hidden="true" className="size-3.5 shrink-0 text-accent-text" />
    </span>
  );
}
