import { useMemo } from "react";

import { useSearchParams } from "next/navigation";

import { RecordCreateButton, toRegionLocations } from "@/entities/record";
import { createRegionActivityMaps, RegionMiniMap } from "@/entities/region";
import { countSubregions, getSubregions } from "@/pages/home/model/retrospect";
import type { HomeRecord, RegionSummary } from "@/pages/home/model/types";
import styles from "@/pages/home/ui/regions.module.css";
import { RegionCard } from "@/pages/home/ui/regions-content";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { PressLink } from "@/shared/ui/press-link";
import { NotificationBell } from "@/widgets/toolbar/ui/notification-bell";

export const useHomeStyle = () => {
  const style = useSearchParams()?.get("homeStyle");
  return style === "maps" || style === "cards" || style === "bars" ? style : null;
};
type HomeStyle = NonNullable<ReturnType<typeof useHomeStyle>>;

export function DemoActions({ memberId, style }: { memberId: string; style: HomeStyle }) {
  const bell = <NotificationBell memberId={memberId} />;
  if (style === "maps") {
    return <div className="pointer-events-auto">{bell}</div>;
  }
  return (
    <div className="pointer-events-auto flex items-center gap-2">
      {style === "bars" ? (
        <>
          {bell}
          <RecordCreateButton className="min-w-0 px-4 text-accent-text text-sm">기록</RecordCreateButton>
        </>
      ) : (
        <>
          <RecordCreateButton className="text-accent-text" />
          {bell}
        </>
      )}
    </div>
  );
}

export function DemoRegions({
  records,
  regions,
  style,
}: {
  records: HomeRecord[];
  regions: RegionSummary[];
  style: HomeStyle;
}) {
  const maps = useMemo(
    () => (style === "bars" ? [] : createRegionActivityMaps(toRegionLocations(records))),
    [records, style],
  );
  if (style === "cards")
    return (
      <ul className="grid snap-x auto-cols-[43%] grid-flow-col gap-3 overflow-x-auto py-2 [&>li]:snap-start">
        {regions.map((region) => (
          <RegionCard key={region.code} region={region} map={maps.find((map) => map.code === region.code)} />
        ))}
      </ul>
    );
  const maxCount = regions[0]?.records.length ?? 1;
  return (
    <ul className="divide-y divide-border/50">
      {regions.map(({ code, label, records }) => {
        const map = maps.find((map) => map.code === code);
        const names = countSubregions(getSubregions(records, code)).map(([name]) => name);
        return (
          <li key={code}>
            <PressLink
              href={`/regions/${code}`}
              className={cn("flex items-center gap-3 rounded-xl py-3", PRESS_FEEDBACK, FOCUS_RING)}
            >
              {map && (
                <span className="size-13 shrink-0 p-1.5">
                  <RegionMiniMap className={styles.miniMap} map={map} />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 font-bold">
                  {label}
                  <span className="text-accent-text text-sm tabular-nums">{records.length}건</span>
                </span>
                {map && names.length > 0 && (
                  <span className="mt-0.5 block truncate text-muted-foreground text-sm">
                    {names.slice(0, 2).join(" · ")}
                    {names.length > 2 && ` 외 ${names.length - 2}곳`}
                  </span>
                )}
                {style === "bars" && (
                  <span className="mt-2 block h-2 rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${(100 * records.length) / maxCount}%` }}
                    />
                  </span>
                )}
              </span>
            </PressLink>
          </li>
        );
      })}
    </ul>
  );
}
