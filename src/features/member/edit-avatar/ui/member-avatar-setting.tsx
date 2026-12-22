"use client";

import { useEffect, useRef, useState } from "react";

import { CameraIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { MemberAvatar, type MemberProfile } from "@/entities/member";
import { RECORD_DETAILS_QUERY_KEY } from "@/entities/record";
import { RECORD_COMMENTS_QUERY_KEY } from "@/entities/record-comment";
import { useDemoOverride } from "@/shared/lib/demo-override";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { showToast } from "@/shared/lib/toast";
import { cn } from "@/shared/lib/utils";
import { BottomSheet } from "@/shared/ui/bottom-sheet";
import { Button } from "@/shared/ui/button";
import { FieldDescription } from "@/shared/ui/field";

import { deleteMemberAvatar, saveMemberAvatar } from "../api/avatar-actions";
import { type AvatarCrop, INITIAL_CROP } from "../model/avatar-crop";
import { type AvatarPhoto, createAvatarFile, loadAvatarPhoto } from "../model/avatar-photo";
import { AvatarCropper } from "./avatar-cropper";
import { AvatarMenu } from "./avatar-menu";

const PHOTO_BUTTON = cn("rounded-full after:inset-0", PRESS_FEEDBACK, FOCUS_RING);

export function MemberAvatarSetting({ member }: { member: MemberProfile }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<AvatarPhoto | null>(null);
  const [crop, setCrop] = useState<AvatarCrop>(INITIAL_CROP);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const saveAction = useDemoOverride(saveMemberAvatar);
  const deleteAction = useDemoOverride(deleteMemberAvatar);

  const refreshAvatars = () => {
    void queryClient.invalidateQueries({ queryKey: RECORD_DETAILS_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: RECORD_COMMENTS_QUERY_KEY });
  };

  const save = useMutation({
    mutationFn: async (selected: AvatarPhoto) => {
      const formData = new FormData();
      formData.set("avatar", await createAvatarFile(selected, crop));
      return saveAction(member.id, formData);
    },
    onSuccess: (result) => {
      if (result.status === "error") return;
      setOpen(false);
      refreshAvatars();
    },
  });
  const remove = useMutation({
    mutationFn: () => deleteAction(member.id),
    onError: () => showToast({ title: "사진을 삭제하지 못했어요", variant: "error" }),
    onSuccess: (result) => {
      if (result.status === "error") {
        showToast({ description: result.message, title: "사진을 삭제하지 못했어요", variant: "warning" });
        return;
      }
      refreshAvatars();
    },
  });
  const errorMessage = save.isError ? "사진을 저장하지 못했어요. 다시 시도해 주세요." : save.data?.message;

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const pick = () => inputRef.current?.click();
  const selectFile = async (file: File) => {
    try {
      const selected = await loadAvatarPhoto(file);
      save.reset();
      setCrop(INITIAL_CROP);
      setPhoto(selected);
      setOpen(true);
    } catch {
      showToast({ description: "다른 사진을 골라 주세요.", title: "이 사진은 열 수 없어요", variant: "warning" });
    }
  };

  const face = (
    <>
      <MemberAvatar className="size-16 text-2xl" member={member} />
      <span
        aria-hidden="true"
        className="absolute -right-1 -bottom-1 z-1 flex size-7 items-center justify-center rounded-full bg-popover text-foreground shadow-(--glass-control-shadow)"
      >
        <CameraIcon size={16} />
      </span>
    </>
  );

  return (
    <div className="flex items-center gap-4">
      {member.avatar_id ? (
        <AvatarMenu
          className={PHOTO_BUTTON}
          disabled={remove.isPending}
          label="프로필 사진 변경"
          onDelete={() => remove.mutate()}
          onPick={pick}
        >
          {face}
        </AvatarMenu>
      ) : (
        <button aria-label="프로필 사진 등록" className={PHOTO_BUTTON} onClick={pick} type="button">
          {face}
        </button>
      )}
      <p className="min-w-0 flex-1 truncate font-bold text-lg">{member.name}</p>
      <input
        accept="image/*"
        aria-label="프로필 사진 파일"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void selectFile(file);
        }}
        ref={inputRef}
        type="file"
      />
      <BottomSheet onOpenChange={setOpen} open={open} showSwipeHandle>
        <BottomSheet.Content>
          <BottomSheet.Header>
            <BottomSheet.Title className="text-left font-bold text-xl">프로필 사진</BottomSheet.Title>
            <BottomSheet.Description className="mt-2 text-left">
              드래그하거나 확대해서 맞춰 주세요.
            </BottomSheet.Description>
          </BottomSheet.Header>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-5">
            {photo ? <AvatarCropper crop={crop} onCropChange={setCrop} photo={photo} /> : null}
            {errorMessage ? (
              <FieldDescription className="mt-1 text-destructive" role="alert">
                {errorMessage}
              </FieldDescription>
            ) : null}
            <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2">
              <Button color="dark" disabled={save.isPending} onClick={pick} size="large" type="button" variant="weak">
                다른 사진
              </Button>
              <Button loading={save.isPending} onClick={() => photo && save.mutate(photo)} size="large" type="button">
                저장
              </Button>
            </div>
          </div>
        </BottomSheet.Content>
      </BottomSheet>
    </div>
  );
}
