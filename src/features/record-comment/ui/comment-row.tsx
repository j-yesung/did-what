import { type PointerEvent, useEffect, useRef, useState } from "react";

import { XIcon } from "@phosphor-icons/react";

import { MemberAvatar } from "@/entities/member";
import { formatCommentTime, type RecordComment } from "@/entities/record-comment";
import { PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog, ConfirmDialogCancelButton } from "@/shared/ui/confirm-dialog";
import { IconButton } from "@/shared/ui/icon-button";

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_LIMIT = 10;

type CommentRowProps = {
  comment: RecordComment;
  continued: boolean;
  lastByAuthor: boolean;
  currentMemberId: string;
  onDelete: (comment: RecordComment) => void;
};

export function CommentRow({ comment, continued, lastByAuthor, currentMemberId, onDelete }: CommentRowProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const mine = comment.author_member_id === currentMemberId;
  const canDelete = mine && !comment.pending;
  const press = useRef<{ timer: number; x: number; y: number } | null>(null);

  const cancelPress = () => {
    window.clearTimeout(press.current?.timer);
    press.current = null;
  };
  const startPress = (event: PointerEvent) => {
    cancelPress();
    if (event.button !== 0 || !event.isPrimary) return;
    press.current = {
      timer: window.setTimeout(() => setDeleteOpen(true), LONG_PRESS_MS),
      x: event.clientX,
      y: event.clientY,
    };
  };
  const trackPress = (event: PointerEvent) => {
    if (!press.current) return;
    const { x, y } = press.current;
    if (Math.hypot(event.clientX - x, event.clientY - y) > LONG_PRESS_MOVE_LIMIT) cancelPress();
  };

  useEffect(() => () => window.clearTimeout(press.current?.timer), []);

  return (
    <>
      <li
        className={cn(
          "flex scroll-mt-24 flex-col first:mt-0",
          continued ? "mt-1.5" : "mt-5",
          mine ? "items-end" : "items-start",
        )}
        id={`comment-${comment.id}`}
      >
        <article
          aria-busy={comment.pending || undefined}
          className={cn("flex max-w-[82%] items-end gap-2", mine && "flex-row-reverse")}
        >
          {mine ? null : (
            <MemberAvatar
              className={cn("size-7 text-xs", continued && "invisible")}
              member={{ ...comment.author, id: comment.author_member_id }}
            />
          )}
          <div className="flex min-w-0 flex-col">
            <span className="sr-only">{mine ? "내 댓글" : comment.author.name}</span>
            <div
              className={cn("relative rounded-[20px]", canDelete && [PRESS_FEEDBACK, "after:hidden"])}
              {...(canDelete && {
                onContextMenu: (event) => {
                  event.preventDefault();
                  setDeleteOpen(true);
                },
                onPointerCancel: cancelPress,
                onPointerDown: startPress,
                onPointerLeave: cancelPress,
                onPointerMove: trackPress,
                onPointerUp: cancelPress,
              })}
            >
              <p
                className={cn(
                  "wrap-break-word whitespace-pre-wrap rounded-[20px] px-3.5 py-2.5 text-[15px] leading-[1.45] transition-opacity",
                  mine ? "rounded-br-md bg-foreground text-background" : "rounded-bl-md bg-muted",
                  comment.pending && "opacity-60",
                )}
              >
                {comment.body}
              </p>
              {mine ? (
                <IconButton
                  aria-label="내 댓글 삭제"
                  className="pointer-events-none absolute -top-2 -left-2 size-6 rounded-full bg-muted text-foreground/70 opacity-0 shadow-sm focus-visible:opacity-100"
                  disabled={comment.pending}
                  icon={XIcon}
                  iconSize={12}
                  iconWeight="bold"
                  onClick={() => setDeleteOpen(true)}
                  size="sm"
                />
              ) : null}
            </div>
          </div>
          <time
            className="shrink-0 whitespace-nowrap pb-0.5 text-[11px] text-muted-foreground"
            dateTime={comment.created_at}
          >
            {formatCommentTime(comment.created_at)}
          </time>
        </article>
        {!mine && lastByAuthor && (
          <p aria-hidden="true" className="mt-1 ml-10 max-w-[70%] truncate font-semibold text-muted-foreground text-xs">
            {comment.author.name}
          </p>
        )}
      </li>

      <ConfirmDialog
        cancelButton={
          <ConfirmDialogCancelButton disabled={comment.pending} onClick={() => setDeleteOpen(false)}>
            취소
          </ConfirmDialogCancelButton>
        }
        confirmButton={
          <Button
            color="danger"
            disabled={comment.pending}
            onClick={() => {
              setDeleteOpen(false);
              onDelete(comment);
            }}
          >
            댓글 삭제
          </Button>
        }
        description="삭제한 댓글은 되돌릴 수 없어요."
        onClose={() => setDeleteOpen(false)}
        open={deleteOpen}
        title="댓글을 삭제할까요?"
      />
    </>
  );
}
