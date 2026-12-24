"use client";

import { useState } from "react";

import { CheckIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { MemberAvatar, type MemberProfile } from "@/entities/member";
import { getDirectionParticle } from "@/shared/lib/text/particle";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ListRow } from "@/shared/ui/list-row";
import { Spinner } from "@/shared/ui/spinner";

import { useSelectMember } from "../model/use-select-member";

type MemberSelectProps = {
  confirmSelection?: boolean;
  currentMemberId?: string;
  destination?: string;
  members: MemberProfile[];
  onSelected?: () => void;
};

export function MemberSelect({
  confirmSelection,
  currentMemberId,
  destination,
  members,
  onSelected,
}: MemberSelectProps) {
  const select = useSelectMember({ destination, members, onSelected });

  const [choice, setChoice] = useState(currentMemberId);
  const chosen = members.find((member) => member.id === choice);
  // 전환은 서버 왕복 뒤 화면 이동까지 이어져서, 누른 타일에만 진행 중을 표시한다.
  const pendingMemberId = select.isPending ? select.variables : undefined;

  return (
    <div className="flex flex-1 flex-col gap-4">
      {select.data?.message || select.isError ? (
        <Alert variant="destructive">
          <WarningCircleIcon aria-hidden="true" />
          <AlertTitle>변경하지 못했어요</AlertTitle>
          <AlertDescription className="whitespace-pre-line">
            {select.data?.message ?? "사용자를 변경하지 못했습니다.\n잠시 후 다시 시도해 주세요."}
          </AlertDescription>
        </Alert>
      ) : null}

      {confirmSelection ? (
        <>
          <div className="flex flex-wrap justify-center gap-6 pb-10">
            {members.map((member) => (
              <button
                key={member.id}
                type="button"
                aria-pressed={member.id === choice}
                className="flex w-28 flex-col items-center gap-4 rounded-xl py-2 font-semibold focus-visible:outline-primary"
                disabled={select.isPending}
                onClick={() => {
                  setChoice(member.id);
                  select.reset();
                }}
              >
                <MemberAvatar
                  member={member}
                  className={
                    member.id === choice
                      ? "size-24 text-3xl ring-3 ring-primary ring-offset-4 ring-offset-background"
                      : "size-24 text-3xl"
                  }
                />
                <span className="max-w-full break-all">{member.name}</span>
              </button>
            ))}
          </div>
          <Button
            className="mt-auto"
            fullWidth
            size="large"
            type="button"
            disabled={!chosen}
            loading={select.isPending}
            onClick={() => chosen && select.mutate(chosen.id)}
          >
            {chosen ? `${chosen.name}${getDirectionParticle(chosen.name)} 시작하기` : "시작하기"}
          </Button>
        </>
      ) : (
        <ul className="flex flex-col gap-2">
          {members.map((member) => {
            const selected = member.id === currentMemberId;
            return (
              <li key={member.id}>
                <ListRow
                  aria-label={selected ? `${member.name}, 현재 사용 중` : `${member.name}으로 전환`}
                  aria-pressed={selected}
                  aria-busy={pendingMemberId === member.id || undefined}
                  className="min-h-20 rounded-2xl px-3 font-normal text-foreground after:rounded-2xl disabled:opacity-100"
                  disabled={selected || select.isPending}
                  onClick={() => select.mutate(member.id)}
                  right={
                    pendingMemberId === member.id ? (
                      <Spinner className="size-5 text-muted-foreground" />
                    ) : selected ? (
                      <CheckIcon aria-hidden="true" className="text-primary" size={20} weight="bold" />
                    ) : null
                  }
                >
                  <span className="flex items-center gap-4">
                    <MemberAvatar className="size-13 rounded-2xl text-xl" member={member} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate font-semibold text-base">{member.name}</span>
                      {selected ? <span className="text-muted-foreground text-xs">현재 사용 중</span> : null}
                    </span>
                  </span>
                </ListRow>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
