"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useSearchParams } from "next/navigation";

import type { MemberProfile } from "@/entities/member";
import { NOTIFICATIONS_QUERY_KEY } from "@/entities/notification";
import { closeRecordSheet } from "@/entities/record/model/sheet/record-sheet";
import { readRecordNotifications } from "@/features/notification/api/read-record-notifications";
import { useDemoOverride } from "@/shared/lib/demo-override";
import { runServerAction } from "@/shared/lib/server-action/run-server-action";
import { showToast } from "@/shared/lib/toast";
import { isUuid } from "@/shared/lib/validation/is-uuid";

import { RecordDetailBottomSheet } from "./record-detail-bottom-sheet";

export function RecordRouteSheet({ member }: { member: MemberProfile }) {
  const params = useSearchParams();
  const recordId = params?.get("recordDetail");
  if (!recordId || !isUuid(recordId)) return null;
  return <OpenRecordSheet key={recordId} member={member} recordId={recordId} />;
}

function OpenRecordSheet({ member, recordId }: { member: MemberProfile; recordId: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const closed = useRef(false);
  const queryClient = useQueryClient();
  const markRead = useDemoOverride(readRecordNotifications);
  const fromNotification = params?.get("recordFrom") === "notification";

  // 처음부터 열린 상태로 마운트하면 Drawer가 진입 전환을 생략한다.
  useEffect(() => setOpen(true), []);

  useEffect(() => {
    if (!fromNotification) return;
    void runServerAction(() => markRead(recordId))
      .then(() => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }))
      .catch(() => {});
  }, [fromNotification, markRead, queryClient, recordId]);

  const next = new URLSearchParams(params?.toString());
  next.delete("recordDetail");
  next.delete("recordFrom");
  const search = next.toString();
  const closeHref = `${pathname}${search ? `?${search}` : ""}`;

  const close = useCallback(() => {
    if (closed.current) return false;
    closed.current = true;
    closeRecordSheet(window.history, recordId, closeHref);
    return true;
  }, [recordId, closeHref]);

  const handleMissing = useCallback(() => {
    if (fromNotification && close()) showToast({ title: "기록이 삭제됐어요", variant: "warning" });
  }, [fromNotification, close]);

  return (
    <RecordDetailBottomSheet
      member={member}
      onDeleted={() => setOpen(false)}
      onMissing={handleMissing}
      onOpenChange={setOpen}
      onCloseComplete={close}
      open={open}
      recordId={recordId}
    />
  );
}
