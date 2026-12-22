import { Fragment } from "react";

import { cn } from "@/shared/lib/utils";

import { getRecordPeriodDays } from "../model/date/record-period";
import { getRecordCategoryLabel, normalizeRecordCategories } from "../model/options/category";
import { getRecordWeatherLabel, normalizeRecordWeather } from "../model/options/weather";
import { formatRecordRegionLabels } from "../model/region/record-region";
import type { RecordSummary } from "../model/types";
import { RECORD_CATEGORY_ICON } from "./category-icon";
import { WeatherIcon } from "./weather-icon";

type RecordDetailHeaderProps = {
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

const ROW = "flex items-start justify-between gap-6 py-1.5";
const LABEL = "shrink-0 text-muted-foreground";
const VALUE = "min-w-0 break-keep text-right font-medium";

export function RecordDetailHeader({ record, titleId }: RecordDetailHeaderProps) {
  const weather = normalizeRecordWeather(record.weather);
  const region = formatRecordRegionLabels(record, Number.POSITIVE_INFINITY);
  const category = normalizeRecordCategories(record.category).find((value) => value !== "date");

  return (
    <header className="min-w-0">
      <h2 className="text-balance break-keep font-bold text-[22px] leading-[1.35] tracking-[-0.035em]" id={titleId}>
        {record.activity}
      </h2>
      <dl className="mt-4 text-[15px] tracking-[-0.01em]">
        <div className={ROW}>
          <dt className={LABEL}>날짜</dt>
          <dd className={cn(VALUE, "tabular-nums")}>
            {getRecordPeriodDays(record.recorded_at, record.recorded_until).map((day, index) => (
              <Fragment key={day.date}>
                {index > 0 ? " – " : null}
                <time className="whitespace-nowrap" dateTime={day.date}>
                  {day.label} ({day.weekday})
                </time>
              </Fragment>
            ))}
          </dd>
        </div>
        {region ? (
          <div className={ROW}>
            <dt className={LABEL}>지역</dt>
            <dd className={VALUE}>{region}</dd>
          </div>
        ) : null}
        <div className={ROW}>
          <dt className={LABEL}>날씨</dt>
          <dd className={cn(VALUE, "flex items-center gap-1")}>
            <WeatherIcon aria-hidden="true" className="size-4.5 shrink-0 text-muted-foreground" weather={weather} />
            {getRecordWeatherLabel(weather)}
          </dd>
        </div>
        {category ? (
          <div className={ROW}>
            <dt className={LABEL}>카테고리</dt>
            <dd className={cn(VALUE, "font-semibold", RECORD_CATEGORY_ICON[category].color)}>
              {getRecordCategoryLabel(category)}
            </dd>
          </div>
        ) : null}
        {record.author ? (
          <div className={ROW}>
            <dt className={LABEL}>남긴 사람</dt>
            <dd className={VALUE}>{record.author.name}</dd>
          </div>
        ) : null}
      </dl>
    </header>
  );
}
