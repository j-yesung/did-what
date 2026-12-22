"use server";

import { revalidatePath } from "next/cache";

import { requireMember } from "@/entities/member/server";
import type { ActionState } from "@/shared/lib/server-action/action-state";

import { isAvatarFile } from "../model/avatar-file";

const BUCKET = "avatars";
const memberChanged: ActionState = {
  message: "사용자가 변경됐어요. 화면을 새로 고친 뒤 다시 시도해 주세요.",
  status: "error",
};

const replaceAvatar = async (
  { member, supabase, user }: Awaited<ReturnType<typeof requireMember>>,
  avatarId: string | null,
) => {
  const { data, error } = await supabase
    .from("account_members")
    .update({ avatar_id: avatarId })
    .eq("id", member.id)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return false;

  if (member.avatar_id) {
    await supabase.storage.from(BUCKET).remove([`${user.id}/${member.id}/${member.avatar_id}`]);
  }
  revalidatePath("/", "layout");
  return true;
};

export const saveMemberAvatar = async (expectedMemberId: string, formData: FormData): Promise<ActionState> => {
  const file = formData.get("avatar");
  if (!(await isAvatarFile(file))) return { message: "이 사진은 저장할 수 없어요.", status: "error" };

  const session = await requireMember();
  const { member, supabase, user } = session;
  if (member.id !== expectedMemberId) return memberChanged;

  const avatarId = crypto.randomUUID();
  const path = `${user.id}/${member.id}/${avatarId}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, await (file as File).arrayBuffer(), { contentType: "image/jpeg" });
  if (error) return { message: "사진을 저장하지 못했어요. 다시 시도해 주세요.", status: "error" };

  if (!(await replaceAvatar(session, avatarId))) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { message: "사진을 저장하지 못했어요. 다시 시도해 주세요.", status: "error" };
  }
  return { status: "success" };
};

export const deleteMemberAvatar = async (expectedMemberId: string): Promise<ActionState> => {
  const session = await requireMember();
  if (session.member.id !== expectedMemberId) return memberChanged;
  if (!(await replaceAvatar(session, null))) {
    return { message: "사진을 삭제하지 못했어요. 다시 시도해 주세요.", status: "error" };
  }
  return { status: "success" };
};
