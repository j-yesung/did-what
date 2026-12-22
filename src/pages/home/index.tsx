import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { redirect } from "next/navigation";

import { anniversariesQueryOptions, fetchAnniversaries } from "@/entities/anniversary/api/anniversaries";
import { requireMember } from "@/entities/member/server";
import { getRegion } from "@/entities/region/model/region";
import { getMetOn } from "@/features/met-on/api/met-on";
import { createQueryClient } from "@/shared/lib/react-query/query-client";

import { fetchHomeData, homeQueryOptions } from "./api/home-data";
import { HomeScreen } from "./ui/home-screen";

export async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string | string[]; recordDetail?: string }>;
}) {
  const { region, recordDetail } = await searchParams;
  const legacyRegion = typeof region === "string" && getRegion(region);
  if (legacyRegion) {
    const search = typeof recordDetail === "string" ? `?recordDetail=${encodeURIComponent(recordDetail)}` : "";
    redirect(`/regions/${legacyRegion.code}${search}`);
  }
  const queryClient = createQueryClient();
  const { supabase } = await requireMember();
  const [metOn] = await Promise.all([
    getMetOn().catch(() => null),
    queryClient.prefetchQuery({
      ...homeQueryOptions,
      queryFn: () => fetchHomeData(supabase),
    }),
    queryClient.prefetchQuery({
      ...anniversariesQueryOptions,
      queryFn: () => fetchAnniversaries(supabase),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeScreen metOn={metOn} />
    </HydrationBoundary>
  );
}
