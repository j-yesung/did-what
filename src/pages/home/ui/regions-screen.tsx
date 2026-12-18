"use client";

import { useQuery } from "@tanstack/react-query";

import type { RegionCode } from "@/entities/region/model/region";
import { PageHeader, PageShell } from "@/shared/ui/layouts";

import { homeQueryOptions } from "../api/home-data";
import { RegionsContent } from "./regions-content";

export function RegionsScreen({ code }: { code?: RegionCode }) {
  const { data } = useQuery({ ...homeQueryOptions, throwOnError: (_, query) => query.state.data === undefined });
  if (!data)
    return (
      <PageShell>
        <PageHeader back="/" />
        <p role="status" className="text-center text-muted-foreground">
          지역 기록을 불러오는 중이에요
        </p>
      </PageShell>
    );
  return <RegionsContent records={data.records} code={code} />;
}
