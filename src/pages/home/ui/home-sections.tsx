"use client";

import { type ReactNode, useMemo } from "react";

import { CaretRightIcon } from "@phosphor-icons/react";

import { DotLandMap } from "@/entities/region/ui/dot-land";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { PressLink } from "@/shared/ui/press-link";

import { countSubregions, getSubregions, toVisitPoints } from "../model/retrospect";
import type { HomeRecord, RegionSummary, ThisTime, TopPlace } from "../model/types";

const PRESS_SURFACE = cn(PRESS_FEEDBACK, "after:hidden");

function Section({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="px-1 font-bold text-[17px] tracking-[-0.03em]">{title}</h2>
      {children}
    </section>
  );
}

export function ThisTimeCard({ onOpen, thisTime }: { onOpen: () => void; thisTime: ThisTime }) {
  const more = thisTime.records.length - 1;

  return (
    <button
      className={cn(
        "surface-inverse flex w-full items-center gap-3 rounded-[22px] bg-surface px-4.5 py-3.5 text-left text-foreground",
        PRESS_SURFACE,
        FOCUS_RING,
      )}
      onClick={onOpen}
      type="button"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] text-muted-foreground">{thisTime.yearsAgo}년 전 이맘때</span>
        <span className="mt-0.5 block truncate font-bold text-[15px]">
          {thisTime.record.activity}
          {more > 0 && <span className="ml-1.5 font-semibold text-muted-foreground">외 {more}건</span>}
        </span>
      </span>
    </button>
  );
}

const OVERVIEW_LIMIT = 5;

export function RegionOverview({ records, regions }: { records: HomeRecord[]; regions: RegionSummary[] }) {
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
      <section className="border-t px-1 pt-4">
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
              <CaretRightIcon aria-hidden="true" className="text-muted-foreground" />
            </PressLink>
          </li>
        ))}
      </ol>
    </Section>
  );
}
