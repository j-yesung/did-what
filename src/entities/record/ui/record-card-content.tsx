"use client";

import { ChatCircleIcon } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/shared/lib/utils";

import { getRecordCategoryLabel, normalizeRecordCategories, type RecordCategory } from "../model/options/category";
import { formatRecordProvinceLabels } from "../model/region/record-region";
import type { RecordSummary } from "../model/types";
import { RECORD_CATEGORY_ICON } from "./category-icon";

export const RECORD_CARD_BUTTON_CLASS =
  "h-auto min-h-11 min-w-0 justify-start whitespace-normal rounded-md px-0 py-3 text-left font-normal after:-inset-x-2 after:inset-y-0 [&>span]:block [&>span]:w-full";

export type RecordCardContentOptions = {
  hiddenCategory?: RecordCategory | "";
  hideRegion?: boolean;
};

type RecordCardContentProps = RecordCardContentOptions & {
  record: Pick<
    RecordSummary,
    "activity" | "category" | "record_comments" | "record_regions" | "region_code" | "region_label" | "region_name"
  >;
};

export function RecordCardContent({ hiddenCategory, hideRegion, record }: RecordCardContentProps) {
  const category = normalizeRecordCategories(record.category).find(
    (value) => value !== "date" && value !== hiddenCategory,
  );
  const region = hideRegion ? "" : formatRecordProvinceLabels(record);
  const commentCount = record.record_comments?.[0]?.count ?? 0;
  const comments = commentCount > 0 && (
    <span className="inline-flex shrink-0 items-center gap-0.5 text-[12px] text-muted-foreground tabular-nums">
      <ChatCircleIcon className="size-4" aria-hidden="true" />
      <span className="sr-only">댓글</span>
      {commentCount}
    </span>
  );
  const hasDetail = Boolean(region || category);

  return (
    <span className="block min-w-0">
      <span className="flex min-w-0 items-center justify-between gap-2">
        <h3 className="min-w-0 truncate font-bold text-[16px] text-foreground leading-[22px] tracking-[-0.03em]">
          {record.activity}
        </h3>
        {!hasDetail && comments}
      </span>
      {hasDetail && (
        <span className="mt-0.5 flex min-w-0 items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[12px] text-muted-foreground leading-4">
            {region}
            {region && category && " · "}
            {category && (
              <span className={cn("font-semibold", RECORD_CATEGORY_ICON[category].color)}>
                {getRecordCategoryLabel(category)}
              </span>
            )}
          </span>
          {comments}
        </span>
      )}
    </span>
  );
}
