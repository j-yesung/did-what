"use client";

import { useQuery } from "@tanstack/react-query";

import { anniversariesQueryOptions } from "@/entities/anniversary/api/anniversaries";
import { getFeaturedAnniversary } from "@/entities/anniversary/model/anniversary";
import { AnniversaryCard } from "@/entities/anniversary/ui/anniversary-card";
import { FOCUS_RING, PRESS_FEEDBACK } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { LoadErrorAlert } from "@/shared/ui/load-error-alert";
import { PressLink } from "@/shared/ui/press-link";

export function HomeAnniversaryCard({ today }: { today: string }) {
  const query = useQuery(anniversariesQueryOptions);
  if (!query.data) {
    if (!query.isError) return null;
    return (
      <LoadErrorAlert
        title="기념일을 불러오지 못했어요"
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  }

  const featured = getFeaturedAnniversary(query.data, today);
  if (!featured) return null;
  return (
    <PressLink className={cn("block rounded-2xl", PRESS_FEEDBACK, FOCUS_RING)} href="/anniversaries" prefetch>
      <AnniversaryCard {...featured} />
      <span className="sr-only"> 기념일 관리 열기</span>
    </PressLink>
  );
}
