"use client";

import { useDemoOverride } from "@/shared/lib/demo-override";
import { cn } from "@/shared/lib/utils";

import { getMemberAvatarTone, getMemberAvatarUrl, getMemberInitial } from "../model/member-avatar";
import type { MemberProfile } from "../model/types";

type MemberAvatarProps = {
  className?: string;
  member: MemberProfile;
};

/** 이름이 늘 옆에 함께 나오므로 보조기기에는 숨긴다. */
export function MemberAvatar({ className, member }: MemberAvatarProps) {
  const url = useDemoOverride(getMemberAvatarUrl)(member);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-9 shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-semibold text-sm",
        getMemberAvatarTone(member.id),
        className,
      )}
    >
      {getMemberInitial(member.name)}
      {url ? <img alt="" className="absolute inset-0 size-full object-cover" decoding="sync" src={url} /> : null}
    </span>
  );
}
