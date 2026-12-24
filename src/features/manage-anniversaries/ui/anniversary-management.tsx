"use client";

import { type ReactNode, useState } from "react";

import { CaretRightIcon, PlusIcon } from "@phosphor-icons/react";

import { getFeaturedAnniversary } from "@/entities/anniversary/model/anniversary";
import type { Anniversary, AnniversaryActionResult, AnniversaryDraft } from "@/entities/anniversary/model/types";
import { formatMonthDay } from "@/shared/lib/date/format-date";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog, ConfirmDialogCancelButton } from "@/shared/ui/confirm-dialog";
import { Empty, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { ListRow } from "@/shared/ui/list-row";

import { AnniversarySheet } from "./anniversary-sheet";

type AnniversaryManagementProps = {
  anniversaries: readonly Anniversary[];
  today: string;
  renderListLabel?: (anniversary: Anniversary) => ReactNode;
  formStyle?: "night" | "date" | "line";
  onCreate: (anniversary: AnniversaryDraft) => Promise<AnniversaryActionResult>;
  onUpdate: (anniversary: AnniversaryDraft) => Promise<AnniversaryActionResult>;
  onDelete: (id: string) => Promise<AnniversaryActionResult>;
};

export function AnniversaryManagement({
  anniversaries,
  today,
  renderListLabel,
  formStyle,
  onCreate,
  onUpdate,
  onDelete,
}: AnniversaryManagementProps) {
  const [removal, setRemoval] = useState<{ anniversary: Anniversary; open: boolean } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const closeRemoval = () => setRemoval((current) => (current?.open ? { ...current, open: false } : current));

  const remove = async () => {
    if (!removal?.open || deleting) return;
    setDeleting(true);
    setError("");
    try {
      const result = await onDelete(removal.anniversary.id);
      if (result.status === "error") setError(result.message ?? "기념일을 삭제하지 못했어요.");
      else closeRemoval();
    } catch {
      setError("기념일을 삭제하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      {anniversaries.length === 0 ? (
        <Empty className="py-9">
          <EmptyHeader>
            <EmptyTitle className="text-muted-foreground">아직 등록한 기념일이 없어요</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="-mx-3">
          {anniversaries.map((anniversary) => {
            const dday = getFeaturedAnniversary([anniversary], today)?.dday;
            return (
              <li key={anniversary.id}>
                <AnniversarySheet
                  anniversary={anniversary}
                  formStyle={formStyle}
                  onSave={onUpdate}
                  onRequestDelete={() => {
                    setError("");
                    setRemoval({ anniversary, open: true });
                  }}
                  today={today}
                  trigger={
                    <ListRow
                      className="rounded-xl px-3 py-4"
                      disabled={deleting}
                      type="button"
                      right={
                        <span className="flex items-center gap-2">
                          {dday !== undefined && (
                            <span className="text-accent-text text-sm tabular-nums">
                              {dday === 0 ? "D-DAY" : `D-${dday}`}
                            </span>
                          )}
                          <CaretRightIcon aria-hidden="true" className="size-4 text-muted-foreground" />
                        </span>
                      }
                    >
                      {renderListLabel ? (
                        <span className="flex min-w-0 items-center gap-3">{renderListLabel(anniversary)}</span>
                      ) : (
                        <span className="flex flex-col gap-0.5">
                          <span className="break-all font-semibold text-base">{anniversary.name}</span>
                          <time className="text-[13px] text-muted-foreground" dateTime={anniversary.date.slice(5)}>
                            {formatMonthDay(anniversary.date)}
                          </time>
                        </span>
                      )}
                    </ListRow>
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
      <div aria-hidden="true" className="h-16 shrink-0" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-(--app-width) bg-[linear-gradient(transparent,var(--color-background)_32px)] px-5 pt-8 pb-[calc(--spacing(4)+env(safe-area-inset-bottom))] [&>*]:pointer-events-auto">
        <AnniversarySheet
          formStyle={formStyle}
          onSave={onCreate}
          today={today}
          trigger={
            <Button fullWidth size="large" type="button">
              <PlusIcon aria-hidden="true" data-icon="inline-start" />
              기념일 추가
            </Button>
          }
        />
      </div>
      <ConfirmDialog
        cancelButton={
          <ConfirmDialogCancelButton disabled={deleting} onClick={closeRemoval}>
            취소
          </ConfirmDialogCancelButton>
        }
        confirmButton={
          <Button color="danger" loading={deleting} onClick={remove}>
            삭제
          </Button>
        }
        description={
          <>
            {removal?.anniversary.name}
            {error && (
              <span className="mt-2 block text-destructive" role="alert">
                {error}
              </span>
            )}
          </>
        }
        onClose={() => {
          if (!deleting) closeRemoval();
        }}
        open={removal?.open ?? false}
        title="기념일을 삭제할까요?"
      />
    </>
  );
}
