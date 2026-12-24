"use client";

import { useRecordSearch } from "@/entities/record/ui/record-search-provider";
import type { RecordView } from "@/features/record/switch-record-view/model/record-view-preference";
import { RecordViewToggle } from "@/features/record/switch-record-view/ui/record-view-toggle";
import { cn } from "@/shared/lib/utils";
import { PageShell } from "@/shared/ui/layouts";
import { HeaderActions } from "@/widgets/toolbar/ui/toolbar";

import { RecordCalendar } from "./calendar/record-calendar";
import { RecordListContent } from "./list/record-list-content";
import { RecordSearchResults } from "./search/record-search-results";

type RecordsContentProps = {
  anniversaryNamesForDate?: (date: string) => readonly string[];
  view: RecordView;
};

export function RecordsContent({ anniversaryNamesForDate, view }: RecordsContentProps) {
  const search = useRecordSearch();
  return (
    <>
      <PageShell className={cn("gap-4", view === "calendar" && "h-(--screen-height)")} withBottomNavigation>
        <header className="relative min-h-13">
          <HeaderActions />
          <h1 className="sr-only">우리의 기록</h1>
          <div className="hide-during-record-search flex w-fit">
            <RecordViewToggle view={view} />
          </div>
        </header>
        <div
          inert={view === "calendar" && Boolean(search.query)}
          className={cn("flex min-h-0 flex-1 flex-col gap-4", view === "calendar" && search.query && "invisible")}
        >
          {view === "calendar" ? (
            <RecordCalendar anniversaryNamesForDate={anniversaryNamesForDate} />
          ) : (
            <RecordListContent />
          )}
        </div>
      </PageShell>
      <RecordSearchResults />
    </>
  );
}
