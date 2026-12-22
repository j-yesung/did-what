"use client";

import { type Dispatch, type SetStateAction, useEffect, useState } from "react";

import { DotsThreeVerticalIcon, NotePencilIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";

import { MemberAvatar } from "@/entities/member";
import { RecordDetailHeader, recordDetailQueryOptions } from "@/entities/record";
import { DeleteRecordConfirm } from "@/features/record/delete-record/ui/delete-record-confirm";
import { RecordComments } from "@/features/record-comment/ui/record-comments";
import { BottomSheet } from "@/shared/ui/bottom-sheet";
import { LiquidGlassMenu } from "@/shared/ui/liquid-glass/menu/liquid-glass-menu";
import { LoadErrorAlert } from "@/shared/ui/load-error-alert";
import { Spinner } from "@/shared/ui/spinner";

import { RecordDetailSections } from "./record-detail-sections";

type RecordSheetDetailProps = {
  draft: string;
  member: { id: string; name: string };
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

  const recordQuery = useQuery(recordDetailQueryOptions(recordId));
  const record = recordQuery.data;

  useEffect(() => {
    if (recordQuery.isSuccess && !recordQuery.isFetching && !record) onMissing?.();
  }, [recordQuery.isSuccess, recordQuery.isFetching, record, onMissing]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="pointer-events-none absolute inset-x-5 top-7 z-20 flex items-center justify-end [&>*]:pointer-events-auto">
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
      <BottomSheet.Header className="absolute inset-x-0 top-0 pt-7 text-left" closeSide="left" glass>
        <BottomSheet.Title className="sr-only">{record?.activity ?? "기록 상세"}</BottomSheet.Title>
      </BottomSheet.Header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex grow flex-col px-6 pt-[calc(--spacing(13)+var(--toolbar-height))]">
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
            <div className="flex grow flex-col gap-6 [&>*+*]:-mx-6 [&>*+*]:border-muted [&>*+*]:border-t-10 [&>*+*]:px-6 [&>*+*]:pt-6 [&>*:last-child]:mt-auto">
              <RecordDetailHeader
                authorAvatar={
                  record.author ? (
                    <MemberAvatar
                      className="relative -top-0.5 mr-1 inline-flex size-6 align-middle text-xs tracking-normal"
                      memberId={record.author.id}
                      name={record.author.name}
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
