"use client";

import type { ComponentProps } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import { prefetchRecordDetail } from "../api/prefetch-record-detail";
import { RECORD_CARD_BUTTON_CLASS, RecordCardContent, type RecordCardContentOptions } from "./record-card-content";
import { RecordDetailLink } from "./record-detail-link";

type RecordCardProps = RecordCardContentOptions & {
  className?: string;
  onDetailPrefetch?: (recordId: string) => void;
  onOpen?: (recordId: string) => void;
  record: ComponentProps<typeof RecordCardContent>["record"] & { id: string };
};

export function RecordCard({
  className,
  hiddenCategory,
  hideRegion,
  onDetailPrefetch,
  onOpen,
  record,
}: RecordCardProps) {
  const queryClient = useQueryClient();
  const href = `/records/${record.id}`;

  return (
    <article className={cn("min-w-0", className)}>
      <Button
        className={cn(RECORD_CARD_BUTTON_CLASS, "rounded-2xl", PRESS_FEEDBACK, "text-foreground")}
        fullWidth
        nativeButton={Boolean(onOpen)}
        onFocus={() => prefetchRecordDetail(queryClient, record.id)}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          prefetchRecordDetail(queryClient, record.id);
          onDetailPrefetch?.(record.id);
        }}
        render={
          onOpen ? (
            <button type="button" onClick={() => onOpen(record.id)} />
          ) : (
            <RecordDetailLink href={href} prefetch={false} />
          )
        }
        variant="ghost"
      >
        <RecordCardContent hiddenCategory={hiddenCategory} hideRegion={hideRegion} record={record} />
      </Button>
    </article>
  );
}
