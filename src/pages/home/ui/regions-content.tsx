"use client";

import { type ReactNode, useMemo, useState } from "react";

import { RecordCard, RecordDateGroups, toRegionLocations } from "@/entities/record";
import { createRegionActivityMaps, RegionMiniMap } from "@/entities/region";
import type { RegionActivityMap } from "@/entities/region/model/korea-map";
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

export function RegionsContent({ code, records }: { code?: RegionCode; records: HomeRecord[] }) {
  const regions = useMemo(() => summarizeRegions(records), [records]);
  const region = regions.find((item) => item.code === code);
  if (region) return <RegionDetail key={region.code} records={records} region={region} />;
  return <RegionList records={records} regions={regions} />;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] text-muted-foreground">{label}</dt>
      <dd className="font-semibold text-[15px]">{children}</dd>
    </div>
  );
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
  const favorite = entries.length > 1 && top && top[1] > (second?.[1] ?? 0) ? top[0] : null;

  return (
    <OverscrollBack fallbackHref="/">
      <PageShell>
        <PageHeader back="/" title={region.name} />
        <section>
          <div className="flex items-center gap-5">
            {map && (
              <div className="aspect-14/13 w-24 shrink-0">
                <RegionMiniMap className={styles.miniMap} label={`${region.name} 미니 지도`} map={map} />
              </div>
            )}
            {entries.length > 0 ? (
              <dl className="grid min-w-0 flex-1 gap-2">
                <Fact label="기록">{entries.length}건</Fact>
                {favorite && <Fact label="가장 많이 간 곳">{favorite}</Fact>}
              </dl>
            ) : (
              <p className="min-w-0 flex-1 text-muted-foreground text-sm">아직 함께 온 적 없어요</p>
            )}
          </div>
          {subregions.length > 1 && (
            <div aria-label="시·군·구" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
              {[null, ...subregions.map(([name]) => name)].map((name) => (
                <Chip aria-pressed={subregion === name} key={name ?? "all"} onClick={() => setSubregion(name)}>
                  {name ?? "전체"}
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

function RegionRow({ map, region }: { map?: RegionActivityMap; region: RegionSummary }) {
  const visited = region.records.length > 0 && map;
  return (
    <li>
      <ListRow
        className="rounded-xl px-0 py-2.5 font-normal text-foreground after:-inset-x-2"
        nativeButton={false}
        render={<PressLink href={`/regions/${region.code}`} />}
        right={
          visited && (
            <span className="font-semibold text-[13px] text-muted-foreground tabular-nums">
              {map.visitedCount}/{map.totalCount}곳
            </span>
          )
        }
      >
        <span className="flex items-center gap-3.5">
          <span className={cn("aspect-14/13 w-16 shrink-0", !visited && "opacity-60")}>
            {map && <RegionMiniMap className={cn(styles.miniMap, "size-full")} map={map} />}
          </span>
          <span className="min-w-0 flex-1">
            <span className={cn("block font-bold text-[15px] tracking-[-0.02em]", !visited && "text-muted-foreground")}>
              {region.name}
            </span>
            {visited && (
              <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                <i
                  className="block h-full rounded-full bg-primary"
                  style={{ width: `${(map.visitedCount / map.totalCount) * 100}%` }}
                />
              </span>
            )}
          </span>
        </span>
      </ListRow>
    </li>
  );
}

function RegionList({ records, regions }: { records: HomeRecord[]; regions: RegionSummary[] }) {
  const maps = useMemo(() => createRegionActivityMaps(toRegionLocations(records)), [records]);
  const visited = regions.filter(({ records }) => records.length).sort((a, b) => b.records.length - a.records.length);
  const unvisited = regions.filter(({ records }) => !records.length);
  const toRow = (region: RegionSummary) => (
    <RegionRow key={region.code} map={maps.find(({ code }) => code === region.code)} region={region} />
  );

  return (
    <OverscrollBack fallbackHref="/">
      <PageShell>
        <PageHeader back="/" title="함께 다녀온 곳" />
        {visited.length > 0 && <ul>{visited.map(toRow)}</ul>}
        {unvisited.length > 0 && (
          <section>
            <h2 className="mb-1 font-semibold text-muted-foreground text-sm">아직 안 가본 곳</h2>
            <ul>{unvisited.map(toRow)}</ul>
          </section>
        )}
      </PageShell>
    </OverscrollBack>
  );
}
