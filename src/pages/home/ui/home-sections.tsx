"use client";

import { type ReactNode, useMemo } from "react";

import { CaretRightIcon } from "@phosphor-icons/react";

import { DotLandMap } from "@/entities/region/ui/dot-land";
import { countDaysSince } from "@/shared/lib/date/count-days";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { PressLink } from "@/shared/ui/press-link";

import { countSubregions, getSubregions, toVisitPoints } from "../model/retrospect";
import type { HomeRecord, RegionSummary, TopPlace } from "../model/types";

const PRESS_SURFACE = cn(PRESS_FEEDBACK, "after:hidden");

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
    <>
      <div
        role="img"
        aria-label={`다녀온 곳 지도: ${visited.map(({ label }) => label).join(", ")}`}
        className="mx-auto w-full max-w-[min(360px,40svh)]"
      >
        <DotLandMap visits={visits} />
      </div>
      <section className="px-1 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-[17px]">함께 다녀온 곳</h2>
          <PressLink
            href="/regions"
            className={cn(
              "flex min-h-11 items-center gap-1 font-semibold text-accent-text text-sm",
              PRESS_SURFACE,
              FOCUS_RING,
            )}
          >
            전체 보기 <CaretRightIcon aria-hidden="true" weight="bold" />
          </PressLink>
        </div>
        {renderRegions?.(visited.slice(0, OVERVIEW_LIMIT)) ?? (
          <ul>
            {visited.slice(0, OVERVIEW_LIMIT).map(({ code, label, records }) => {
              const names = countSubregions(getSubregions(records, code)).map(([name]) => name);
              return (
                <li key={code}>
                  <PressLink
                    href={`/regions/${code}`}
                    className={cn("flex min-h-12 w-full items-center gap-3 text-left", PRESS_SURFACE, FOCUS_RING)}
                  >
                    <span className="font-bold">{label}</span>
                    <span className="min-w-0 flex-1 truncate text-muted-foreground text-sm">{names.join(" · ")}</span>
                    <CaretRightIcon aria-hidden="true" className="text-muted-foreground" />
                  </PressLink>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

export function TopPlaces({ places }: { places: TopPlace[] }) {
  return (
    <Section title="자주 간 곳">
      <ol>
        {places.map((place, index) => (
          <li key={place.id}>
            <PressLink
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-2xl px-1 py-2.5 after:-inset-x-2 after:inset-y-0",
                PRESS_FEEDBACK,
                FOCUS_RING,
              )}
              href={`/places/${place.id}`}
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full font-extrabold text-[16px] tabular-nums",
                  index === 0 ? "bg-primary/10 text-accent-text" : "bg-muted text-muted-foreground",
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-bold text-[16px] leading-[22px] tracking-[-0.03em]">
                {place.name}
              </span>
              <span className="shrink-0 text-muted-foreground text-sm tabular-nums">{place.count}번</span>
              <CaretRightIcon aria-hidden="true" className="text-muted-foreground" />
            </PressLink>
          </li>
        ))}
      </ol>
    </Section>
  );
}
