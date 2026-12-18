"use client";

import { useMemo, useState } from "react";

import { RecordCard, RecordDateGroups, toRegionLocations } from "@/entities/record";
import { createRegionActivityMaps, RegionMiniMap } from "@/entities/region";
import type { RegionCode } from "@/entities/region/model/region";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { PageHeader, PageShell } from "@/shared/ui/layouts";
import { ListRow } from "@/shared/ui/list-row";
import { OverscrollBack } from "@/shared/ui/overscroll-back";
import { PressLink } from "@/shared/ui/press-link";

import { countSubregions, getSubregions, summarizeRegions } from "../model/retrospect";
import type { HomeRecord, RegionSummary } from "../model/types";
import styles from "./regions.module.css";

const renderRecord = (record: HomeRecord) => <RecordCard record={record} />;

export function RegionsContent({ records, code }: { records: HomeRecord[]; code?: RegionCode }) {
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

  return (
    <OverscrollBack fallbackHref="/">
      <PageShell>
        <PageHeader back="/" title={region.name} />
        <section>
          <div className="flex items-center gap-4">
            {map && (
              <div className="aspect-14/13 w-28 shrink-0">
                <RegionMiniMap className={styles.miniMap} label={`${region.name} 미니 지도`} map={map} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-bold text-xl">기록 {entries.length}건</p>
              {map && (
                <>
                  <p className="mt-1 text-left text-[13px]">
                    {map.totalCount}곳 중{" "}
                    <strong className="font-semibold text-foreground">{map.visitedCount}곳</strong> 다녀왔어요
                  </p>
                  <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <i
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${(map.visitedCount / map.totalCount) * 100}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          {subregions.length > 1 && (
            <div aria-label="시·군·구" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
              {[[null, entries.length] as const, ...subregions].map(([name, count]) => (
                <Chip aria-pressed={subregion === name} key={name ?? "all"} onClick={() => setSubregion(name)}>
                  {name ?? "전체"} <span className="tabular-nums">{count}건</span>
                </Chip>
              ))}
            </div>
          )}
        </section>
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

function RegionList({ records, regions }: { records: HomeRecord[]; regions: RegionSummary[] }) {
  const maps = useMemo(() => createRegionActivityMaps(toRegionLocations(records)), [records]);
  const sorted = regions.toSorted((a, b) => b.records.length - a.records.length);

  return (
    <OverscrollBack fallbackHref="/">
      <PageShell>
        <PageHeader back="/" title="함께 다녀온 곳" />
        <ul>
          {sorted.map(({ code, name, records }) => {
            const map = maps.find((item) => item.code === code);
            return (
              <li key={code}>
                <ListRow
                  className="rounded-xl px-0 py-2.5 font-normal text-foreground after:-inset-x-2"
                  nativeButton={false}
                  render={<PressLink href={`/regions/${code}`} />}
                  right={
                    records.length > 0 && (
                      <span className="font-semibold text-[13px] text-muted-foreground tabular-nums">
                        기록 {records.length}건
                      </span>
                    )
                  }
                >
                  <span className="flex items-center gap-3.5">
                    <span className={cn("aspect-14/13 w-16 shrink-0", !records.length && "opacity-60")}>
                      {map && <RegionMiniMap className={cn(styles.miniMap, "size-full")} map={map} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block font-bold text-[15px] tracking-[-0.02em]",
                          !records.length && "text-muted-foreground",
                        )}
                      >
                        {name}
                      </span>
                      {records.length > 0 && map ? (
                        <>
                          <span className="mt-0.5 block text-[12px] text-muted-foreground">
                            {map.totalCount}곳 중 {map.visitedCount}곳 다녀왔어요
                          </span>
                          <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                            <i
                              className="block h-full rounded-full bg-primary"
                              style={{ width: `${(map.visitedCount / map.totalCount) * 100}%` }}
                            />
                          </span>
                        </>
                      ) : (
                        <span className="mt-0.5 block text-[12px] text-muted-foreground">아직 없어요</span>
                      )}
                    </span>
                  </span>
                </ListRow>
              </li>
            );
          })}
        </ul>
      </PageShell>
    </OverscrollBack>
  );
}
