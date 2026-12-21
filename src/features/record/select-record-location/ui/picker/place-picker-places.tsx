"use client";

import type { SubmitEvent } from "react";

import { WarningCircleIcon } from "@phosphor-icons/react";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

import type { PlaceSearchResult } from "@/entities/place";
import { getErrorMessage } from "@/shared/api/http/get-error-message";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { LoadMoreButton } from "@/shared/ui/load-more-button";
import { SearchField } from "@/shared/ui/search-field";

import type { PlacePickerDraft } from "../../model/location-picker";
import type { getPlacePickerResults } from "../../model/place-picker-results";
import type { usePlacePickerSelection } from "../../model/use-place-picker-selection";
import { PlacePickerScrollArea } from "./place-picker-scroll-area";
import { PlacePickerSearchForm } from "./place-picker-search-form";
import { SelectablePlaceCard } from "./selectable-place-card";

type PlacePickerPlacesProps = {
  draft: Pick<PlacePickerDraft, "keyword" | "query" | "selectedPlaces">;
  updateDraft: (patch: Partial<PlacePickerDraft>) => void;
  onSearch: (event: SubmitEvent<HTMLFormElement>) => void;
  search: UseInfiniteQueryResult<InfiniteData<PlaceSearchResult>>;
  results: ReturnType<typeof getPlacePickerResults>;
  scopeCode: string;
  searchRegionName?: string;
  queryTooLong: boolean;
  selection: Pick<
    ReturnType<typeof usePlacePickerSelection>,
    | "addQueued"
    | "savedPlaceKey"
    | "optimisticSelectedKeys"
    | "pendingPlaceKeys"
    | "selectPlace"
    | "setSelectionError"
    | "toggleSavedPlace"
  >;
};

export function PlacePickerPlaces({
  draft,
  updateDraft,
  onSearch,
  search,
  results,
  scopeCode,
  searchRegionName,
  queryTooLong,
  selection,
}: PlacePickerPlacesProps) {
  const { keyword, selectedPlaces, query } = draft;
  const { savedByProviderId, searchScopes, savedMatches, uniqueSearchResults } = results;
  const {
    addQueued,
    savedPlaceKey,
    optimisticSelectedKeys,
    pendingPlaceKeys,
    selectPlace,
    setSelectionError,
    toggleSavedPlace,
  } = selection;
  return (
    <>
      {searchScopes.length || searchRegionName ? (
        <ul aria-label="검색 기준 지역" className="relative z-10 flex shrink-0 flex-wrap gap-1.5">
          {[
            ...searchScopes.map((region) => ({ code: region.code, label: `${region.label} 주변` })),
            ...(searchRegionName ? [{ code: "map", label: `${searchRegionName} 기준` }] : []),
            { code: "", label: "전국" },
          ].map((region) => (
            <li className="max-w-full" key={region.code || "nationwide"}>
              <Button
                aria-pressed={region.code === scopeCode}
                onClick={() => updateDraft({ scopeCode: region.code })}
                className="max-w-full"
                size="small"
                type="button"
                variant={region.code === scopeCode ? "fill" : "outline"}
              >
                <span className="truncate">{region.label}</span>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      <PlacePickerSearchForm aria-label="방문 장소 검색" onSubmit={onSearch}>
        <SearchField
          className="min-w-0 flex-1"
          aria-label="방문 장소 이름"
          loading={search.isFetching}
          maxLength={100}
          onClear={() => {
            updateDraft({ query: "" });
            setSelectionError(undefined);
          }}
          onValueChange={(keyword) => updateDraft({ keyword })}
          placeholder="예: 메가커피"
          value={keyword}
        />
        <Button type="submit" disabled={!keyword.trim()} className="h-11">
          검색
        </Button>
      </PlacePickerSearchForm>

      {(search.isError && !search.data) || queryTooLong ? (
        <Alert variant="destructive">
          <WarningCircleIcon aria-hidden="true" />
          <AlertDescription>
            {queryTooLong
              ? "지역명을 포함해 100자까지 검색할 수 있어요. 검색어를 줄여 주세요."
              : getErrorMessage(search.error)}
          </AlertDescription>
        </Alert>
      ) : null}

      {search.data && !savedMatches.length && !uniqueSearchResults.length ? (
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyTitle className="text-muted-foreground">검색 결과가 없어요</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : null}

      {savedMatches.length || uniqueSearchResults.length ? (
        <PlacePickerScrollArea key={query}>
          {!query ? <h3 className="mb-2 font-semibold text-muted-foreground text-xs">저장한 장소</h3> : null}
          <ul aria-label={query ? "장소 검색 결과" : "저장한 장소"} className="flex flex-col">
            {savedMatches.map((place) => {
              const key = savedPlaceKey(place);
              const selected = selectedPlaces.has(key);
              return (
                <SelectablePlaceCard
                  address={place.address ?? "주소 정보 없음"}
                  disabled={addQueued}
                  key={place.id}
                  name={place.name}
                  onSelect={() => toggleSavedPlace(place)}
                  place={place}
                  saved={Boolean(query)}
                  selected={selected}
                />
              );
            })}
            {uniqueSearchResults.map(({ page, place }) => {
              const saved = savedByProviderId.get(place.id);
              const key = saved ? savedPlaceKey(saved) : `kakao:${place.id}`;
              const selected = optimisticSelectedKeys.has(key);
              const pending = pendingPlaceKeys.has(key);
              const disabled = addQueued;

              return (
                <SelectablePlaceCard
                  address={place.address ?? "주소 정보 없음"}
                  disabled={disabled}
                  key={place.id}
                  name={place.name}
                  onSelect={() => selectPlace(place, page)}
                  place={{
                    category_group_code: place.categoryGroupCode,
                    category_name: place.categoryName,
                  }}
                  resolving={pending}
                  selected={selected}
                />
              );
            })}
          </ul>
          {search.hasNextPage ? (
            <LoadMoreButton
              error={search.isFetchNextPageError ? "검색 결과를 더 불러오지 못했어요." : undefined}
              loading={search.isFetchingNextPage}
              onClick={() => void search.fetchNextPage()}
            />
          ) : null}
        </PlacePickerScrollArea>
      ) : null}
    </>
  );
}
