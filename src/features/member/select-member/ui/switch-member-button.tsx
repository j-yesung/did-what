"use client";

import { useState } from "react";

import type { MemberProfile } from "@/entities/member";
import { getDirectionParticle, getSubjectParticle } from "@/shared/lib/text/particle";
import { showToast } from "@/shared/lib/toast";
import { BottomSheet } from "@/shared/ui/bottom-sheet";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog, ConfirmDialogCancelButton } from "@/shared/ui/confirm-dialog";
import { TextButton } from "@/shared/ui/text-button";

import { useSelectMember } from "../model/use-select-member";
import { MemberSelect } from "./member-select";

type SwitchMemberButtonProps = {
  currentMemberId: string;
  members: (MemberProfile & { is_active: boolean })[];
};

export function SwitchMemberButton({ currentMemberId, members }: SwitchMemberButtonProps) {
  const [open, setOpen] = useState(false);
  const activeMembers = members.filter((member) => member.is_active);
  const others = activeMembers.filter((member) => member.id !== currentMemberId);
  const select = useSelectMember({ destination: "/settings", members: activeMembers });
  const close = () => setOpen(false);

  if (!others.length) return null;
  const [partner] = others;
  const toPartner = `${partner.name}${getDirectionParticle(partner.name)}`;

  const switchToPartner = () =>
    select.mutate(partner.id, {
      onError: () => showToast({ title: "사용자를 변경하지 못했어요", variant: "error" }),
      onSuccess: (result) => {
        if (result?.status === "error") {
          showToast({ description: result.message, title: "사용자를 변경하지 못했어요", variant: "warning" });
          return;
        }
        close();
      },
    });

  return (
    <>
      <TextButton className="mx-auto h-11 px-4" onClick={() => setOpen(true)} tone="muted" type="button">
        이 휴대폰의 사용자 변경
      </TextButton>
      {others.length === 1 ? (
        <ConfirmDialog
          cancelButton={
            <ConfirmDialogCancelButton disabled={select.isPending} onClick={close}>
              취소
            </ConfirmDialogCancelButton>
          }
          confirmButton={
            <Button loading={select.isPending} onClick={switchToPartner}>
              {toPartner} 변경
            </Button>
          }
          description={`앞으로 남기는 기록과 댓글에 ${partner.name}의 이름이 붙고, ${partner.name}의 알림이 이 휴대폰으로 와요.`}
          onClose={close}
          open={open}
          title={`이 휴대폰을 ${partner.name}${getSubjectParticle(partner.name)} 쓰나요?`}
        />
      ) : (
        <BottomSheet onOpenChange={setOpen} open={open} showSwipeHandle>
          <BottomSheet.Content>
            <BottomSheet.Header>
              <BottomSheet.Title className="text-left font-bold text-xl">이 휴대폰을 누가 쓰나요?</BottomSheet.Title>
              <BottomSheet.Description className="mt-2 text-left">
                선택한 이름으로 기록과 댓글이 남고, 그 사람의 알림이 이 휴대폰으로 와요.
              </BottomSheet.Description>
            </BottomSheet.Header>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-7">
              <MemberSelect
                currentMemberId={currentMemberId}
                destination="/settings"
                members={activeMembers}
                onSelected={close}
              />
            </div>
          </BottomSheet.Content>
        </BottomSheet>
      )}
    </>
  );
}
