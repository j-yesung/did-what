import type { ReactNode } from "react";

import { CalendarBlankIcon, MapPinIcon } from "@phosphor-icons/react/dist/ssr";

import { getToday } from "@/shared/lib/date/get-today";
import { getSubjectParticle } from "@/shared/lib/text/particle";
import { cn } from "@/shared/lib/utils";

import { formatRecordPeriod } from "../model/date/record-period";
import { getRecordCategoryLabel, normalizeRecordCategories } from "../model/options/category";
import { normalizeRecordWeather, RECORD_WEATHER_PHRASE } from "../model/options/weather";
import { formatRecordRegionLabels } from "../model/region/record-region";
import type { RecordSummary } from "../model/types";
import { RECORD_CATEGORY_ICON } from "./category-icon";
import { WeatherIcon } from "./weather-icon";

type RecordDetailHeaderProps = {
  authorAvatar?: ReactNode;
  record: Pick<
    RecordSummary,
    | "activity"
    | "category"
    | "record_regions"
    | "recorded_at"
    | "recorded_until"
    | "region_code"
    | "region_label"
    | "region_name"
    | "weather"
  > & { author: { name: string } | null };
  titleId?: string;
};

const VALUE = "whitespace-nowrap text-foreground";
const ICON = "mr-1 inline size-5.5 align-[-4px]";

export function RecordDetailHeader({ authorAvatar, record, titleId }: RecordDetailHeaderProps) {
  const { end, start } = formatRecordPeriod(record.recorded_at, record.recorded_until, getToday());
  const weather = normalizeRecordWeather(record.weather);
  const region = formatRecordRegionLabels(record, 1);
  const category = normalizeRecordCategories(record.category).find((value) => value !== "date");
  const CategoryIcon = category && RECORD_CATEGORY_ICON[category].Icon;

  return (
    <header className="min-w-0">
      <h2 className="text-balance break-keep font-bold text-[26px] leading-[1.35] tracking-[-0.035em]" id={titleId}>
        {record.activity}
      </h2>
      <p className="mt-3 break-keep font-semibold text-muted-foreground text-xl leading-[1.7] tracking-[-0.02em]">
        <time className={VALUE} dateTime={record.recorded_at}>
          <CalendarBlankIcon aria-hidden="true" className={ICON} weight="fill" />
          {start}
        </time>
        {end ? (
          <>
            부터{" "}
            <span className="whitespace-nowrap">
              <time className={VALUE} dateTime={record.recorded_until ?? undefined}>
                {end}
              </time>
              까지
            </span>
          </>
        ) : null}{" "}
        <span className={VALUE}>
          <WeatherIcon aria-hidden="true" className={ICON} weather={weather} weight="fill" />
          {RECORD_WEATHER_PHRASE[weather]}
        </span>{" "}
        {region ? (
          <>
            <span className={VALUE}>
              <MapPinIcon aria-hidden="true" className={ICON} weight="fill" />
              {region}
            </span>
            에서{" "}
          </>
        ) : null}
        {record.author ? (
          <>
            <span className={VALUE}>
              {authorAvatar}
              {record.author.name}
            </span>
            {getSubjectParticle(record.author.name)}{" "}
          </>
        ) : null}
        남긴{" "}
        {category && CategoryIcon ? (
          <span className={VALUE}>
            <CategoryIcon aria-hidden="true" className={cn(ICON, RECORD_CATEGORY_ICON[category].color)} weight="fill" />
            {getRecordCategoryLabel(category)}{" "}
          </span>
        ) : null}
        기록
      </p>
    </header>
  );
}
