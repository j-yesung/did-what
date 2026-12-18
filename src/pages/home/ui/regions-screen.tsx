"use client";

import { useQuery } from "@tanstack/react-query";

import type { RegionCode } from "@/entities/region/model/region";

import { homeQueryOptions } from "../api/home-data";
import { RegionsContent } from "./regions-content";

export function RegionsScreen({ code }: { code?: RegionCode }) {
  const { data } = useQuery({ ...homeQueryOptions, throwOnError: (_, query) => query.state.data === undefined });
  if (!data) return null;
  return <RegionsContent records={data.records} code={code} />;
}
