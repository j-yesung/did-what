"use client";

import { type ReactNode, useMemo } from "react";

import { CaretRightIcon } from "@phosphor-icons/react";

import { DotLandMap } from "@/entities/region/ui/dot-land";
import { countDaysSince } from "@/shared/lib/date/count-days";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { PressLink } from "@/shared/ui/press-link";

import { toVisitPoints } from "../model/retrospect";
import type { HomeRecord, RegionSummary, TopPlace } from "../model/types";

function Section({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="px-1 font-bold text-[17px] tracking-[-0.03em]">{title}</h2>
      {children}
    </section>
  );
}

export function DaysTogether({ metOn, today }: { metOn: string; today: string }) {
  return (
    <p className="flex h-full items-center gap-1 px-1 font-bold text-lg tracking-[-0.02em]">
      함께한 지
      <span className="text-accent-text tabular-nums">{countDaysSince(metOn, today).toLocaleString("ko-KR")}일</span>
    </p>
  );
}

const OVERVIEW_LIMIT = 5;

export type RegionOverviewProps = {
  records: HomeRecord[];
  regions: RegionSummary[];
  renderRegions?: (regions: RegionSummary[]) => ReactNode;
};
export function RegionOverview({ records, regions, renderRegions }: RegionOverviewProps) {
  const visits = useMemo(() => toVisitPoints(records), [records]);
  const visited = regions.filter(({ records }) => records.length).sort((a, b) => b.records.length - a.records.length);
  return (
    <section>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 px-1">
        <h2 className="font-bold text-[17px] tracking-[-0.03em]">함께 다녀온 곳</h2>
        <Button
          className="ml-auto"
          nativeButton={false}
          render={<PressLink href="/regions" />}
          size="small"
          variant="neutral"
        >
          지역별 보기 <CaretRightIcon aria-hidden="true" data-icon="inline-end" weight="bold" />
        </Button>
      </div>
      <div
        role="img"
        aria-label={`다녀온 곳 지도: ${visited.map(({ label }) => label).join(", ")}`}
        className="mx-auto w-full max-w-[min(360px,40svh)]"
      >
        <DotLandMap visits={visits} />
      </div>
      {renderRegions?.(visited.slice(0, OVERVIEW_LIMIT))}
    </section>
  );
}

export function TopPlaces({ places }: { places: TopPlace[] }) {
  return (
    <Section title="자주 간 곳">
      <ol>
        {places.map((place) => (
          <li key={place.id}>
            <PressLink
              className={cn(
                "flex min-h-[76px] items-center gap-3 rounded-2xl px-1 py-3 after:-inset-x-2 after:inset-y-0",
                PRESS_FEEDBACK,
                FOCUS_RING,
              )}
              href={`/places/${place.id}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-base">{place.name}</span>
                <span className="mt-1 block truncate text-muted-foreground text-sm">{place.last.activity}</span>
              </span>
              <span className="shrink-0 text-muted-foreground text-sm tabular-nums">{place.count}회 방문</span>
              <CaretRightIcon aria-hidden="true" className="text-muted-foreground" />
            </PressLink>
          </li>
        ))}
      </ol>
    </Section>
  );
}
