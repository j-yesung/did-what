"use client";

import { useMemo, useState } from "react";

import { RecordCard, RecordDateGroups, toRegionLocations } from "@/entities/record";
import { createRegionActivityMaps, RegionMiniMap } from "@/entities/region";
import type { RegionActivityMap } from "@/entities/region/model/korea-map";
import type { RegionCode } from "@/entities/region/model/region";
import { DotLandMap } from "@/entities/region/ui/dot-land";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { PageHeader, PageShell } from "@/shared/ui/layouts";
import { OverscrollBack } from "@/shared/ui/overscroll-back";
import { PressLink } from "@/shared/ui/press-link";
import { SegmentedControl, SegmentedControlItem } from "@/shared/ui/segmented-control";

import { countSubregions, getSubregions, rankPlaces, summarizeRegions, toVisitPoints } from "../model/retrospect";
import type { HomeRecord, RegionSummary } from "../model/types";
import { TopPlaces } from "./home-sections";
import styles from "./regions.module.css";

const renderRecord = (record: HomeRecord) => <RecordCard hideRegion record={record} />;

export function RegionsContent({ code, records }: { code?: RegionCode; records: HomeRecord[] }) {
  const regions = useMemo(() => summarizeRegions(records), [records]);
  const region = regions.find((item) => item.code === code);
  if (region) return <RegionDetail key={region.code} records={records} region={region} />;
  return <RegionList records={records} regions={regions} />;
}

function RegionDetail({ records, region }: { records: HomeRecord[]; region: RegionSummary }) {
  const [subregion, setSubregion] = useState<string | null>(null);
  const map = useMemo(
    () => createRegionActivityMaps(toRegionLocations(records)).find(({ code }) => code === region.code),
    [records, region.code],
  );
  const entries = getSubregions(region.records, region.code);
  const subregions = countSubregions(entries);
  const visible = subregion ? entries.filter(({ subregions }) => subregions.includes(subregion)) : entries;
  const visibleRecords = visible.map(({ record }) => record);
  const places = rankPlaces(visibleRecords);

  return (
    <OverscrollBack fallbackHref="/regions">
      <PageShell>
        <PageHeader back="/regions" title="지역 상세" />
        <section>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-2xl">{region.label}</h2>
              {map && (
                <p className="mt-1 text-muted-foreground text-sm">
                  {entries.length ? `${map.totalCount}곳 중 ${map.visitedCount}곳을 다녀왔어요` : "아직 기록이 없어요"}
                </p>
              )}
            </div>
            {map && (
              <div className="aspect-14/13 w-28 shrink-0">
                <RegionMiniMap className={styles.miniMap} label={`${region.name} 미니 지도`} map={map} />
              </div>
            )}
          </div>
          {subregions.length > 1 && (
            <div
              aria-label="시·군·구"
              role="group"
              className="mt-4 flex justify-between gap-3 overflow-x-auto border-b [scrollbar-width:none]"
            >
              {[null, ...subregions.map(([name]) => name)].map((name) => (
                <button
                  type="button"
                  className="min-h-11 shrink-0 border-transparent border-b-2 px-1 font-medium text-muted-foreground text-sm aria-pressed:border-foreground aria-pressed:font-semibold aria-pressed:text-foreground"
                  aria-pressed={subregion === name}
                  key={name ?? "all"}
                  onClick={() => setSubregion(name)}
                >
                  {name ?? "전체"}
                </button>
              ))}
            </div>
          )}
        </section>
        {places.length > 0 && <TopPlaces places={places} />}
        <div>
          {visible.length > 0 ? (
            <>
              <h2 className="mb-3 font-semibold text-[17px]">{subregion ?? region.label}에서 남긴 기록</h2>
              <RecordDateGroups records={visibleRecords} renderRecord={renderRecord} />
            </>
          ) : (
            <Empty className="py-12">
              <EmptyHeader>
                <EmptyTitle className="text-muted-foreground">이 지역의 기록이 없어요</EmptyTitle>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  nativeButton={false}
                  render={<PressLink href={`/records/new?region=${region.code}`} />}
                  size="medium"
                  variant="weak"
                >
                  기록 남기기
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </div>
      </PageShell>
    </OverscrollBack>
  );
}

export function RegionCard({ map, region }: { map?: RegionActivityMap; region: RegionSummary }) {
  const visited = region.records.length > 0;

  return (
    <li>
      <PressLink
        className={cn(
          "relative block rounded-[20px] p-3.5",
          visited ? "bg-muted" : "border-[1.5px] border-dashed",
          PRESS_FEEDBACK,
          FOCUS_RING,
        )}
        href={`/regions/${region.code}`}
      >
        <span className={cn("mx-auto block aspect-14/13 h-22", !visited && "opacity-45")}>
          {map && <RegionMiniMap className={cn(styles.miniMap, "size-full")} map={map} />}
        </span>
        <span className={cn("mt-2 block font-bold text-[15px]", !visited && "text-muted-foreground")}>
          {region.label}
        </span>
        <span className="mt-0.5 block text-[13px] text-muted-foreground tabular-nums">
          {visited && map
            ? `${map.totalCount}곳 중 ${map.visitedCount}곳`
            : visited
              ? "방문 기록 있음"
              : "아직 기록이 없어요"}
        </span>
      </PressLink>
    </li>
  );
}

function RegionList({ records, regions }: { records: HomeRecord[]; regions: RegionSummary[] }) {
  const [tab, setTab] = useState("visited");
  const maps = useMemo(() => createRegionActivityMaps(toRegionLocations(records)), [records]);
  const visits = useMemo(() => toVisitPoints(records), [records]);
  const visited = regions.filter(({ records }) => records.length).sort((a, b) => b.records.length - a.records.length);
  const unvisited = regions.filter(({ records }) => !records.length);

  return (
    <OverscrollBack fallbackHref="/">
      <PageShell>
        <PageHeader back="/" title="지역별 보기" />
        <section className="flex items-center gap-3">
          <h2 className="min-w-0 flex-1 font-extrabold text-[28px] leading-[1.3] tracking-[-0.035em]">
            {regions.length}개 지역 중
            <br />
            <span className="text-accent-text">{visited.length}곳</span>을 함께
            <br />
            다녀왔어요
          </h2>
          <div className="w-28 shrink-0">
            <DotLandMap visits={visits} />
          </div>
        </section>
        <section>
          <SegmentedControl aria-label="지역 보기" onValueChange={setTab} value={tab}>
            <SegmentedControlItem value="visited">다녀온 곳 {visited.length}</SegmentedControlItem>
            <SegmentedControlItem value="unvisited">아직 {unvisited.length}</SegmentedControlItem>
          </SegmentedControl>
          <ul className="mt-3 grid grid-cols-2 gap-2.5">
            {(tab === "visited" ? visited : unvisited).map((region) => (
              <RegionCard key={region.code} map={maps.find(({ code }) => code === region.code)} region={region} />
            ))}
          </ul>
        </section>
      </PageShell>
    </OverscrollBack>
  );
}
