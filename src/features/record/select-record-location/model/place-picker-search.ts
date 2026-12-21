import { infiniteQueryOptions } from "@tanstack/react-query";

import { searchPlaces } from "@/entities/place";
import { KAKAO_SEARCH_MAX_PAGE } from "@/shared/api/kakao-local";

import type { RecordLocationRegion } from "./location-picker";

export const placePickerSearchOptions = (query: string, regions: RecordLocationRegion[]) => {
  const scopes = Array.from(
    new Map(regions.map(({ latitude, longitude }) => [`${latitude},${longitude}`, { latitude, longitude }])).values(),
  );
  const searchScopes = scopes.length ? scopes : [{}];

  return infiniteQueryOptions({
    queryKey: ["places", "search", "record-location", query, searchScopes],
    initialPageParam: searchScopes.map((scope) => ({ scope, page: 1 })),
    queryFn: ({ pageParam, signal }) =>
      Promise.all(
        pageParam.map(async ({ scope, page }) => ({
          scope,
          result: await searchPlaces({ ...scope, query, page }, signal),
        })),
      ),
    getNextPageParam: (lastPage) => {
      const nextPages = lastPage
        .filter(({ result }) => !result.isEnd && result.page < KAKAO_SEARCH_MAX_PAGE)
        .map(({ scope, result }) => ({ scope, page: result.page + 1 }));
      return nextPages.length ? nextPages : undefined;
    },
    staleTime: 60_000,
  });
};
