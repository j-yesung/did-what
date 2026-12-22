"use server";

import { revalidatePath } from "next/cache";

import { prepareAnniversary } from "@/entities/anniversary/model/anniversary";
import type { AnniversaryActionResult, AnniversaryDraft } from "@/entities/anniversary/model/types";
import { requireMember } from "@/entities/member/server";
import { getToday } from "@/shared/lib/date/get-today";
import { isUuid } from "@/shared/lib/validation/is-uuid";

export const createAnniversary = async (input: AnniversaryDraft): Promise<AnniversaryActionResult> => {
  const result = prepareAnniversary(input, getToday());
  if (!result.anniversary) return { message: result.message, status: "error" };
  const { date, id, name } = result.anniversary;
  if (!isUuid(id)) return { message: "기념일을 다시 등록해 주세요.", status: "error" };
  const { supabase, user } = await requireMember();
  const { error } = await supabase.from("anniversaries").upsert(
    {
      id,
      name,
      date,
      owner_id: user.id,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) return { message: "기념일을 저장하지 못했어요.", status: "error" };
  revalidatePath("/");
  return { status: "success" };
};

export const updateAnniversary = async (input: AnniversaryDraft): Promise<AnniversaryActionResult> => {
  if (!isUuid(input?.id)) return { message: "기념일을 확인할 수 없어요.", status: "error" };
  const { supabase, user } = await requireMember();
  const current = await supabase
    .from("anniversaries")
    .select("date")
    .eq("id", input.id)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (current.error) return { message: "기념일을 수정하지 못했어요.", status: "error" };
  if (!current.data) return { message: "이미 삭제된 기념일이에요.", status: "error" };
  const result = prepareAnniversary(input, getToday(), current.data.date);
  if (!result.anniversary) return { message: result.message, status: "error" };
  const { date, id, name } = result.anniversary;
  const { error } = await supabase.from("anniversaries").update({ date, name }).eq("id", id).eq("owner_id", user.id);
  if (error) return { message: "기념일을 수정하지 못했어요.", status: "error" };
  revalidatePath("/");
  return { status: "success" };
};

export const deleteAnniversary = async (id: string): Promise<AnniversaryActionResult> => {
  if (!isUuid(id)) return { message: "기념일을 확인할 수 없어요.", status: "error" };
  const { supabase, user } = await requireMember();
  const { error } = await supabase.from("anniversaries").delete().eq("id", id).eq("owner_id", user.id);
  if (error) return { message: "기념일을 삭제하지 못했어요.", status: "error" };
  revalidatePath("/");
  return { status: "success" };
};
