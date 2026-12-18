"use client";

import { type ReactNode, useCallback, useRef, useState } from "react";

import { EmptyRecords } from "@/entities/record";
import { useScrollRestoration } from "@/shared/lib/navigation/use-scroll-restoration";
import { PageShell } from "@/shared/ui/layouts";

import { pickAroundThisTime, rankPlaces, summarizeRegions } from "../model/retrospect";
import type { HomeRecord } from "../model/types";
import { RegionOverview, ThisTimeCard, TopPlaces } from "./home-sections";
import { RecordListSheet, type RecordListSheetState } from "./record-list-sheet";

type HomeDashboardProps = {
  anniversaryCard: ReactNode;
  records: HomeRecord[];
  today: string;
};

export function HomeDashboard({ anniversaryCard, records, today }: HomeDashboardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useScrollRestoration(scrollRef);
  const [sheet, setSheet] = useState<RecordListSheetState | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const thisTime = pickAroundThisTime(records, today);
  const regions = summarizeRegions(records);
  const places = rankPlaces(records);

  return (
    <div className="h-(--screen-height) overflow-y-auto overscroll-contain" data-restore-scroll ref={scrollRef}>
      <PageShell className="gap-5" withBottomNavigation>
        <header className="h-(--toolbar-height)">
          <h1 className="sr-only">홈</h1>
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
        {thisTime && (
          <ThisTimeCard
            onOpen={() => setSheet({ records: thisTime.records, title: "이맘때의 기록" })}
            thisTime={thisTime}
          />
        )}
        {places.length > 0 && <TopPlaces places={places} />}
        <RecordListSheet onClose={closeSheet} sheet={sheet} />
      </PageShell>
    </div>
  );
}
