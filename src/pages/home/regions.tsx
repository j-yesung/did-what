import { notFound } from "next/navigation";

import { getRegion } from "@/entities/region/model/region";

import { RegionsScreen } from "./ui/regions-screen";

export function RegionsPage() {
  return <RegionsScreen />;
}

export async function RegionDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const region = getRegion((await params).code);
  if (!region) notFound();
  return <RegionsScreen code={region.code} />;
}
