import { getNotificationHref, type NotificationItem } from "@/entities/notification";
import { RecordDetailLink } from "@/entities/record";
import { formatCommentTime } from "@/entities/record-comment";
import { cn } from "@/shared/lib/utils";
import { ListRow } from "@/shared/ui/list-row";

type NotificationRowProps = {
  group: NotificationItem[];
  onOpen: (notification: NotificationItem) => void;
};

export function NotificationRow({ group, onOpen }: NotificationRowProps) {
  const [notification] = group;
  const unread = group.some((item) => item.read_at === null);
  const deleted = notification.record_id === null;
  const commentNotification = notification.event_type === "comment_created";
  const commentDeleted = commentNotification && notification.comment_id === null;
  const href = getNotificationHref(notification);
  const message = commentNotification ? "댓글을 남겼어요" : "새 기록을 남겼어요";
  const summary = `${notification.sender_name}님이 ${message}${group.length > 1 ? ` 외 ${group.length - 1}건` : ""}`;

  return (
    <ListRow
      aria-label={`${unread ? "읽지 않은 알림, " : ""}${summary}, ${notification.record_title}, ${
        deleted ? "삭제된 기록" : "기록 보기"
      }`}
      className="items-start py-3"
      disabled={!href}
      nativeButton={!href}
      onClick={() => onOpen(notification)}
      render={href ? <RecordDetailLink href={href} /> : undefined}
      type={href ? undefined : "button"}
    >
      <span className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className={cn("mt-2 size-1.5 shrink-0 rounded-full", unread ? "bg-primary" : "bg-transparent")}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2 font-normal text-sm leading-5">
            <span>{summary}</span>
            <time
              className="shrink-0 text-muted-foreground text-xs leading-5"
              dateTime={notification.created_at}
              suppressHydrationWarning
            >
              {formatCommentTime(notification.created_at)}
            </time>
          </span>
          <span
            className={cn(
              "line-clamp-2 text-base text-foreground leading-normal",
              unread ? "font-semibold" : "font-normal",
            )}
          >
            {notification.record_title}
          </span>
          {(deleted || commentDeleted) && (
            <span className="text-muted-foreground text-xs">{deleted ? "삭제된 기록이에요" : "삭제된 댓글이에요"}</span>
          )}
        </span>
      </span>
    </ListRow>
  );
}
