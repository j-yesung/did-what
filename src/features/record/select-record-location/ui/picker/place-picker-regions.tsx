"use client";

import type { SubmitEvent } from "react";

import { WarningCircleIcon } from "@phosphor-icons/react";
import type { UseQueryResult } from "@tanstack/react-query";

import { getRecordRegionKey } from "@/entities/record";
import type { RegionSearchResult } from "@/entities/region/api/queries";
import { getErrorMessage } from "@/shared/api/http/get-error-message";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { SearchField } from "@/shared/ui/search-field";

import {
  type PlacePickerDraft,
  type RecordLocationRegion,
  toSearchedRecordLocationRegion,
} from "../../model/location-picker";
import type { usePlacePickerSelection } from "../../model/use-place-picker-selection";
import { PlacePickerScrollArea } from "./place-picker-scroll-area";
import { PlacePickerSearchForm } from "./place-picker-search-form";
import { SelectablePlaceCard } from "./selectable-place-card";

type PlacePickerRegionsProps = {
  draft: Pick<PlacePickerDraft, "regionKeyword" | "regionQuery">;
  updateDraft: (patch: Partial<PlacePickerDraft>) => void;
  onSearch: (event: SubmitEvent<HTMLFormElement>) => void;
  search: UseQueryResult<RegionSearchResult>;
  recentRegions: RecordLocationRegion[];
  selection: Pick<ReturnType<typeof usePlacePickerSelection>, "addQueued" | "selectedRegionKeys" | "toggleRegion">;
};

export function PlacePickerRegions({
  draft,
  updateDraft,
  onSearch,
  search: regionSearch,
  recentRegions,
  selection,
}: PlacePickerRegionsProps) {
  const { regionKeyword, regionQuery } = draft;
  const { addQueued, selectedRegionKeys, toggleRegion } = selection;
  return (
    <>
      <PlacePickerSearchForm aria-label="지역 검색" onSubmit={onSearch}>
        <SearchField
          className="min-w-0 flex-1"
          aria-label="지역 이름"
          loading={regionSearch.isFetching}
          maxLength={100}
          onClear={() => updateDraft({ regionKeyword: "", regionQuery: "" })}
          onValueChange={(regionKeyword) => updateDraft({ regionKeyword })}
          placeholder="예: 망원동, 홍대"
          value={regionKeyword}
        />
        <Button type="submit" disabled={!regionKeyword.trim()} className="h-11">
          검색
        </Button>
      </PlacePickerSearchForm>
      {!regionQuery && recentRegions.length ? (
        <PlacePickerScrollArea>
          <h3 className="mb-2 font-semibold text-muted-foreground text-xs">최근 간 지역</h3>
          <ul className="flex flex-col">
            {recentRegions.map((region) => {
              const key = getRecordRegionKey(region);
              const selected = selectedRegionKeys.has(key);
              return (
                <SelectablePlaceCard
                  address={region.fullName}
                  disabled={addQueued}
                  key={key}
                  name={region.label}
                  onSelect={() => toggleRegion(region)}
                  selected={selected}
                />
              );
            })}
          </ul>
        </PlacePickerScrollArea>
      ) : null}
      {regionSearch.isError ? (
        <Alert variant="destructive">
          <WarningCircleIcon aria-hidden="true" />
          <AlertDescription>{getErrorMessage(regionSearch.error)}</AlertDescription>
        </Alert>
      ) : null}
      {regionSearch.data?.related && regionSearch.data.regions.length ? (
        <p className="text-muted-foreground text-xs">입력한 검색어와 연관된 지역이에요.</p>
      ) : null}
      {regionSearch.data?.regions.length === 0 ? (
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyTitle className="text-muted-foreground">선택할 수 있는 지역이 없어요</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : null}
      {regionSearch.data?.regions.length ? (
        <PlacePickerScrollArea key={regionQuery}>
          <ul aria-label="지역 검색 결과">
            {regionSearch.data.regions.map((region) => {
              const selectedRegion = toSearchedRecordLocationRegion(region, regionSearch.data?.query ?? regionQuery);
              const key = getRecordRegionKey(selectedRegion);
              const selected = selectedRegionKeys.has(key);
              return (
                <SelectablePlaceCard
                  address={selectedRegion.fullName}
                  disabled={addQueued}
                  key={key}
                  name={selectedRegion.label}
                  onSelect={() => toggleRegion(selectedRegion)}
                  selected={selected}
                />
              );
            })}
          </ul>
        </PlacePickerScrollArea>
      ) : null}
    </>
  );
}
