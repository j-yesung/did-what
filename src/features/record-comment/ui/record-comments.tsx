"use client";

import type { Dispatch, SetStateAction } from "react";

import type { MemberProfile } from "@/entities/member";
import { LoadErrorAlert } from "@/shared/ui/load-error-alert";
import { LoadMoreButton } from "@/shared/ui/load-more-button";
import { Spinner } from "@/shared/ui/spinner";

import { useRecordComments } from "../model/use-record-comments";
import { CommentCreateForm } from "./comment-create-form";
import { CommentRow } from "./comment-row";

type RecordCommentsProps = {
  count: number;
  draft?: string;
  formClassName?: string;
  member: MemberProfile;
  onDraftChange?: Dispatch<SetStateAction<string>>;
  recordId: string;
};

export function RecordComments({
  count,
  draft: initialDraft,
  formClassName,
  member,
  onDraftChange,
  recordId,
}: RecordCommentsProps) {
  const {
    comments,
    draft,
    hasNextPage,
    isLoading,
    isError,
    isRetrying,
    retry,
    isLoadingMore,
    isMoreError,
    loadMore,
    removeComment,
    setDraft,
    submitComment,
    submitDisabled,
  } = useRecordComments({ draft: initialDraft, member, onDraftChange, recordId });
  const total = hasNextPage ? Math.max(count, comments.length) : comments.length;

  return (
    <>
      <section aria-labelledby="record-comments-title">
        <h3 className="font-bold text-[17px] tracking-[-0.03em]" id="record-comments-title">
          댓글
          {total > 0 ? (
            <span className="ml-1.5 font-semibold text-[15px] text-muted-foreground tabular-nums">
              {total}
              <span className="sr-only">개</span>
            </span>
          ) : null}
        </h3>
        <div className="mt-4 flex flex-col">
          {isLoading ? <Spinner aria-label="댓글을 불러오는 중" /> : null}
          {isError ? <LoadErrorAlert title="댓글을 불러오지 못했어요" onRetry={retry} retrying={isRetrying} /> : null}
          {/* 오래된 것부터 보여주므로 더 오래된 댓글은 목록 위에서 불러온다. */}
          {hasNextPage ? (
            <LoadMoreButton
              error={isMoreError ? "이전 댓글을 불러오지 못했어요." : undefined}
              label="이전 댓글 보기"
              loading={isLoadingMore}
              onClick={loadMore}
            />
          ) : null}

          {comments.length > 0 ? (
            <ol aria-label={`댓글 ${comments.length}개`} className="flex flex-col">
              {comments.map((comment, index) => (
                <CommentRow
                  comment={comment}
                  continued={comments[index - 1]?.author_member_id === comment.author_member_id}
                  currentMemberId={member.id}
                  key={comment.id}
                  onDelete={removeComment}
                />
              ))}
            </ol>
          ) : null}
        </div>
      </section>
      <CommentCreateForm
        className={formClassName}
        disabled={submitDisabled}
        draft={draft}
        member={member}
        onDraftChange={setDraft}
        onSubmit={submitComment}
      />
    </>
  );
}
