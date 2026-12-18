import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { notFound } from "next/navigation";

import { requireMember } from "@/entities/member/server";
import { getRegion, type RegionCode } from "@/entities/region/model/region";
import { createQueryClient } from "@/shared/lib/react-query/query-client";

import { fetchHomeData, homeQueryOptions } from "./api/home-data";
import { RegionsScreen } from "./ui/regions-screen";

async function RegionsPrefetch({ code }: { code?: RegionCode }) {
  const { supabase } = await requireMember();
  const queryClient = createQueryClient();
  await queryClient.prefetchQuery({ ...homeQueryOptions, queryFn: () => fetchHomeData(supabase) });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <RegionsScreen code={code} />
    </HydrationBoundary>
  );
}

export function RegionsPage() {
  return <RegionsPrefetch />;
}

export async function RegionDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const region = getRegion((await params).code);
  if (!region) notFound();
  return <RegionsPrefetch code={region.code} />;
}
