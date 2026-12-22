"use client";

import { type Dispatch, type SetStateAction, useEffect, useState } from "react";

import { DotsThreeVerticalIcon, NotePencilIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";

import { MemberAvatar, type MemberProfile } from "@/entities/member";
import { RecordDetailHeader, recordDetailQueryOptions } from "@/entities/record";
import { DeleteRecordConfirm } from "@/features/record/delete-record/ui/delete-record-confirm";
import { RecordComments } from "@/features/record-comment/ui/record-comments";
import { BottomSheet } from "@/shared/ui/bottom-sheet";
import { LiquidGlassMenu } from "@/shared/ui/liquid-glass/menu/liquid-glass-menu";
import { LoadErrorAlert } from "@/shared/ui/load-error-alert";
import { Spinner } from "@/shared/ui/spinner";

import { RecordDetailSections } from "./record-detail-sections";

const TITLE_SCROLL_OFFSET = 48;

type RecordSheetDetailProps = {
  draft: string;
  member: MemberProfile;
  onDeleted: () => void;
  onMissing?: () => void;
  onDraftChange: Dispatch<SetStateAction<string>>;
  recordId: string;
};

export function RecordSheetDetail({
  draft,
  member,
  onDeleted,
  onMissing,
  onDraftChange,
  recordId,
}: RecordSheetDetailProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [titleShown, setTitleShown] = useState(false);

  const recordQuery = useQuery(recordDetailQueryOptions(recordId));
  const record = recordQuery.data;

  useEffect(() => {
    if (recordQuery.isSuccess && !recordQuery.isFetching && !record) onMissing?.();
  }, [recordQuery.isSuccess, recordQuery.isFetching, record, onMissing]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="pointer-events-none absolute inset-x-5 top-(--bottom-sheet-bar-top) z-20 flex items-center justify-end [&>*]:pointer-events-auto">
        {record ? (
          <LiquidGlassMenu
            label="기록 작업"
            icon={DotsThreeVerticalIcon}
            actions={[
              { label: "수정하기", icon: PencilSimpleIcon, href: `/records/${recordId}/edit` },
              {
                label: "삭제하기",
                icon: TrashIcon,
                onSelect: () => setDeleteOpen(true),
                destructive: true,
              },
            ]}
          />
        ) : null}
      </div>
      <BottomSheet.Header className="absolute inset-x-0 top-0 text-left" closeSide="left" glass>
        <BottomSheet.Title className="sr-only">{record?.activity ?? "기록 상세"}</BottomSheet.Title>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-4 -z-10 bg-linear-to-b from-75% from-surface to-transparent px-20 pt-(--bottom-sheet-bar-top) opacity-0 transition-opacity duration-200 data-shown:opacity-100"
          data-shown={titleShown || undefined}
        >
          <p className="truncate text-center font-bold text-base leading-(--toolbar-height) tracking-[-0.03em]">
            {record?.activity}
          </p>
        </div>
      </BottomSheet.Header>
      <div
        className="flex min-h-0 flex-1 scroll-pt-[calc(var(--bottom-sheet-bar-top)+var(--toolbar-height))] scroll-pb-28 flex-col overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => setTitleShown(event.currentTarget.scrollTop > TITLE_SCROLL_OFFSET)}
      >
        <div className="flex grow flex-col px-6 pt-[calc(var(--bottom-sheet-bar-top)+var(--toolbar-height)+--spacing(5))]">
          {recordQuery.isSuccess && !record ? (
            <LoadErrorAlert icon={<NotePencilIcon aria-hidden="true" />} title="기록을 찾을 수 없어요" />
          ) : recordQuery.isError ? (
            <LoadErrorAlert
              icon={<NotePencilIcon aria-hidden="true" />}
              onRetry={() => void recordQuery.refetch()}
              retrying={recordQuery.isFetching}
              title="기록을 불러오지 못했어요"
            />
          ) : record ? (
            <div className="flex grow flex-col gap-6 [&>section]:-mx-6 [&>section]:border-muted [&>section]:border-t-10 [&>section]:px-6 [&>section]:pt-6">
              <RecordDetailHeader
                authorAvatar={
                  record.author ? (
                    <MemberAvatar
                      className="relative -top-0.5 mr-1 inline-flex size-6 align-middle text-xs tracking-normal"
                      member={record.author}
                    />
                  ) : null
                }
                record={record}
                titleId="sheet-record-activity-title"
              />
              <RecordDetailSections memo={record.memo} places={record.record_places} />
              <RecordComments
                count={record.record_comments?.[0]?.count ?? 0}
                draft={draft}
                formClassName="sticky bottom-0 z-10 -mx-6 mt-auto bg-linear-to-t from-70% from-surface to-transparent px-4 pt-4 pb-[max(--spacing(4),calc(env(safe-area-inset-bottom)-6px-var(--drawer-keyboard-inset,0px)))]"
                member={member}
                onDraftChange={onDraftChange}
                recordId={record.id}
              />
            </div>
          ) : (
            <div className="flex justify-center py-12">
              <Spinner aria-label="기록을 불러오는 중" />
            </div>
          )}
        </div>
      </div>
      <DeleteRecordConfirm
        activity={record?.activity ?? ""}
        onClose={() => setDeleteOpen(false)}
        onDeleted={onDeleted}
        open={deleteOpen}
        recordId={recordId}
      />
    </div>
  );
}
