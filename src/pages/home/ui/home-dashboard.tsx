"use client";

import { type ReactNode, useRef } from "react";

import { EmptyRecords } from "@/entities/record";
import { useScrollRestoration } from "@/shared/lib/navigation/use-scroll-restoration";
import { PageShell } from "@/shared/ui/layouts";

import { rankPlaces, summarizeRegions } from "../model/retrospect";
import type { HomeRecord } from "../model/types";
import { DaysTogether, RegionOverview, TopPlaces } from "./home-sections";

type HomeDashboardProps = {
  anniversaryCard: ReactNode;
  metOn: string | null;
  records: HomeRecord[];
  today: string;
};

export function HomeDashboard({ anniversaryCard, metOn, records, today }: HomeDashboardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useScrollRestoration(scrollRef);
  const regions = summarizeRegions(records);
  const places = rankPlaces(records);

  return (
    <div className="h-(--screen-height) overflow-y-auto overscroll-contain" data-restore-scroll ref={scrollRef}>
      <PageShell className="gap-5" withBottomNavigation>
        <header className="h-(--toolbar-height)">
          <h1 className="sr-only">홈</h1>
          {metOn ? <DaysTogether metOn={metOn} today={today} /> : null}
        </header>
        {anniversaryCard}
        {records.length > 0 ? (
          <RegionOverview records={records} regions={regions} />
        ) : (
          <EmptyRecords
            description="첫 기록을 남기면 함께 다녀온 곳이 지도에 표시돼요."
            title="아직 돌아볼 기록이 없어요"
          />
        )}
        {places.length > 0 && <TopPlaces places={places} />}
      </PageShell>
    </div>
  );
}
