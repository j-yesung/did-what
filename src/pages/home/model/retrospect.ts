import { getRegionCode, REGIONS, type RegionCode } from "@/entities/region/model/region";

import type { HomeRecord, RegionSummary, TopPlace } from "./types";

const TOP_PLACE_COUNT = 3;
const MIN_TOP_PLACE_VISITS = 2;

export const summarizeRegions = (records: readonly HomeRecord[]): RegionSummary[] =>
  REGIONS.map(({ code, label, name }) => ({
    code,
    label,
    name,
    records: records.filter((record) =>
      record.record_regions.some(({ region_code }) => getRegionCode(region_code) === code),
    ),
  }));

const getSubregionName = (regionName: string) => regionName.split(" ")[1] ?? regionName;

export const getSubregions = (records: readonly HomeRecord[], code: RegionCode) =>
  records.map((record) => ({
    record,
    subregions: [
      ...new Set(
        record.record_regions
          .filter(({ region_code }) => getRegionCode(region_code) === code)
          .map(({ region_name }) => getSubregionName(region_name)),
      ),
    ],
  }));

export const countSubregions = (entries: readonly { subregions: readonly string[] }[]) => {
  const counts = new Map<string, number>();
  for (const { subregions } of entries) {
    for (const name of subregions) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].sort(([, a], [, b]) => b - a);
};

export const toVisitPoints = (records: readonly HomeRecord[]) =>
  records.flatMap((record) => {
    const places = record.record_places.flatMap(({ place }) => (place ? [place] : []));
    if (places.length) return places.map(({ latitude, longitude }) => ({ latitude, longitude }));
    return record.record_regions
      .filter((region, index, all) => all.findIndex((item) => item.region_code === region.region_code) === index)
      .map(({ region_latitude, region_longitude }) => ({ latitude: region_latitude, longitude: region_longitude }));
  });

export const rankPlaces = (records: readonly HomeRecord[]): TopPlace[] => {
  const places = new Map<string, TopPlace>();
  for (const record of records) {
    const last = { activity: record.activity, id: record.id, recorded_at: record.recorded_at };
    for (const { place } of record.record_places) {
      if (!place) continue;
      const entry = places.get(place.id) ?? { ...place, count: 0, last };
      entry.count += 1;
      if (record.recorded_at > entry.last.recorded_at) entry.last = last;
      places.set(place.id, entry);
    }
  }
  return [...places.values()]
    .filter(({ count }) => count >= MIN_TOP_PLACE_VISITS)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"))
    .slice(0, TOP_PLACE_COUNT);
};
