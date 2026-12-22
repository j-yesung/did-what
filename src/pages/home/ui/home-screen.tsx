"use client";

import { useQuery } from "@tanstack/react-query";

import { homeQueryOptions } from "../api/home-data";
import { HomeAnniversaryCard } from "./home-anniversary-card";
import { HomeDashboard } from "./home-dashboard";

export function HomeScreen({ metOn }: { metOn: string | null }) {
  const { data } = useQuery({ ...homeQueryOptions, throwOnError: (_, query) => query.state.data === undefined });
  if (!data) return null;

  return (
    <HomeDashboard
      anniversaryCard={<HomeAnniversaryCard today={data.today} />}
      metOn={metOn}
      records={data.records}
      today={data.today}
    />
  );
}
