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
import { Chip } from "@/shared/ui/chip";
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { PageHeader, PageShell } from "@/shared/ui/layouts";
import { OverscrollBack } from "@/shared/ui/overscroll-back";
import { PressLink } from "@/shared/ui/press-link";
import { SegmentedControl, SegmentedControlItem } from "@/shared/ui/segmented-control";

import { countSubregions, getSubregions, rankPlaces, summarizeRegions, toVisitPoints } from "../model/retrospect";
import type { HomeRecord, RegionSummary } from "../model/types";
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
  const [top, second] = subregions;
  const favorite = entries.length > 1 && top && top[1] > (second?.[1] ?? 0) ? top : null;
  const places = rankPlaces(region.records);

  return (
    <OverscrollBack fallbackHref="/">
      <PageShell>
        <PageHeader back="/" />
        <section className={styles.glow}>
          <h1 className="font-extrabold text-2xl leading-[1.3] tracking-[-0.035em]">
            {favorite ? (
              <>
                {region.label}에서는
                <br />
                {favorite[0]}에 제일 자주 갔어요
              </>
            ) : entries.length > 0 ? (
              `${region.label}에서 함께한 기록 ${entries.length}건`
            ) : (
              `${region.label}에는 아직 함께 오지 않았어요`
            )}
          </h1>
          {favorite && (
            <p className="mt-1.5 font-medium text-muted-foreground text-sm">
              전체 기록 {entries.length}건 중 {favorite[1]}건
            </p>
          )}
          {map && (
            <div className="mx-auto mt-2 aspect-14/13 w-full max-w-40">
              <RegionMiniMap className={styles.miniMap} label={`${region.name} 미니 지도`} map={map} />
            </div>
          )}
          {subregions.length > 1 && (
            <div
              aria-label="시·군·구"
              className="-mx-5 mt-4 flex gap-2 overflow-x-auto overflow-y-hidden px-5 [scrollbar-width:none]"
            >
              {[null, ...subregions.map(([name]) => name)].map((name) => (
                <Chip aria-pressed={subregion === name} key={name ?? "all"} onClick={() => setSubregion(name)}>
                  {name ?? "전체"}
                </Chip>
              ))}
            </div>
          )}
        </section>
        {places.length > 0 && (
          <section>
            <h2 className="mb-2 font-semibold text-muted-foreground text-sm">자주 간 장소</h2>
            <ul className="grid grid-cols-3 gap-2">
              {places.map((place) => (
                <li key={place.id}>
                  <PressLink
                    className={cn(
                      "flex h-24 flex-col justify-between rounded-2xl bg-muted p-3",
                      PRESS_FEEDBACK,
                      FOCUS_RING,
                    )}
                    href={`/places/${place.id}`}
                  >
                    <span className="font-extrabold text-[20px] tabular-nums tracking-[-0.03em]">
                      {place.count}
                      <span className="ml-px font-semibold text-[13px] text-muted-foreground">번</span>
                    </span>
                    <span className="line-clamp-2 font-semibold text-[13px] leading-[1.3] tracking-[-0.02em]">
                      {place.name}
                    </span>
                  </PressLink>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div>
          {visible.length > 0 ? (
            <RecordDateGroups records={visible.map(({ record }) => record)} renderRecord={renderRecord} />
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

function ProgressRing({ value }: { value: number }) {
  const length = 2 * Math.PI * 12;
  return (
    <svg aria-hidden="true" className="size-7.5 -rotate-90" viewBox="0 0 30 30">
      <circle className="stroke-background" cx="15" cy="15" fill="none" r="12" strokeWidth="4" />
      <circle
        className="stroke-primary"
        cx="15"
        cy="15"
        fill="none"
        r="12"
        strokeDasharray={`${length * value} ${length}`}
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  );
}

export function RegionCard({ map, region }: { map?: RegionActivityMap; region: RegionSummary }) {
  const visited = region.records.length > 0;
  const complete = map && map.visitedCount >= map.totalCount;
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
        {visited && complete && (
          <span className="absolute top-3 right-3 rounded-full bg-primary px-2 py-0.5 font-bold text-[11px] text-primary-foreground">
            완료
          </span>
        )}
        <span className={cn("mx-auto block aspect-14/13 h-24", !visited && "opacity-45")}>
          {map && <RegionMiniMap className={cn(styles.miniMap, "size-full")} map={map} />}
        </span>
        <span className={cn("mt-2 block font-bold text-[15px]", !visited && "text-muted-foreground")}>
          {region.label}
        </span>
        <span className="mt-0.5 flex items-center justify-between text-muted-foreground text-xs tabular-nums">
          <span>
            {map?.visitedCount ?? 0}/{map?.totalCount ?? 0}곳{visited && ` · ${region.records.length}건`}
          </span>
          {visited && map && <ProgressRing value={map.visitedCount / map.totalCount} />}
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
        <PageHeader back="/" />
        <section className="flex items-center gap-3">
          <h1 className="min-w-0 flex-1 font-extrabold text-[28px] leading-[1.3] tracking-[-0.035em]">
            {regions.length}개 시·도 중
            <br />
            <span className="text-accent-text">{visited.length}곳</span>을 함께
            <br />
            다녀왔어요
          </h1>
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
