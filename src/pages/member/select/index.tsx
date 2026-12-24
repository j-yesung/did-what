import { redirect } from "next/navigation";

import { getAccountMembers, getCurrentMemberId } from "@/entities/member/server";
import { MemberSelect } from "@/features/member/select-member";
import { requireUser } from "@/shared/api/supabase/require-user";
import { toSafeReturnTo } from "@/shared/lib/navigation/return-to";
import { PageHeader, PageShell } from "@/shared/ui/layouts";

type MemberSelectPageProps = {
  searchParams: Promise<{ returnTo?: string }>;
};

export async function MemberSelectPage({ searchParams }: MemberSelectPageProps) {
  const [{ returnTo }, { supabase, user }] = await Promise.all([searchParams, requireUser()]);
  const members = await getAccountMembers(supabase, user.id);
  if (!members.length) redirect("/members/setup");

  const currentMemberId = await getCurrentMemberId();
  const destination = toSafeReturnTo(returnTo);

  return (
    <PageShell className="gap-8">
      {destination === "/settings" && <PageHeader back="/settings" />}
      <div className="flex flex-col items-center gap-3 pt-[10svh] text-center">
        <h1 className="font-bold text-2xl">누가 사용하나요?</h1>
        <p className="text-muted-foreground text-sm">이 휴대폰에서 사용할 사람을 선택해 주세요.</p>
      </div>
      <MemberSelect
        confirmSelection
        currentMemberId={currentMemberId}
        destination={destination}
        members={members.filter((member) => member.is_active)}
      />
    </PageShell>
  );
}
