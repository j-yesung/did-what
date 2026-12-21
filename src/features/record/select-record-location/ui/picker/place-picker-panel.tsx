"use client";

import { type SubmitEvent, useState } from "react";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import type { PlaceOption } from "@/entities/place";
import { recordLocationsQueryOptions } from "@/entities/record";
import { regionSearchQueryOptions } from "@/entities/region/api/queries";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog, ConfirmDialogCancelButton } from "@/shared/ui/confirm-dialog";
import { SegmentedControl, SegmentedControlItem } from "@/shared/ui/segmented-control";

import {
  createPlacePickerDraft,
  type PlacePickerDraft,
  type PlacePickerMode,
  type RecordLocationPlace,
  type RecordLocationRegion,
  toRecentRegions,
  toVisitedRegions,
} from "../../model/location-picker";
import { getPlacePickerResults } from "../../model/place-picker-results";
import { placePickerSearchOptions } from "../../model/place-picker-search";
import { usePlacePickerSelection } from "../../model/use-place-picker-selection";
import { PlacePickerPlaces } from "./place-picker-places";
import { PlacePickerRegions } from "./place-picker-regions";

type PlacePickerPanelProps = {
  initialRegions: RecordLocationRegion[];
  initialPlaces: RecordLocationPlace[];
  onConfirm: (regions: RecordLocationRegion[], places: RecordLocationPlace[]) => void;
  searchRegionName?: string;
  error?: string;
  savedPlaces: PlaceOption[];
};

export function PlacePickerPanel({
  initialRegions,
  initialPlaces,
  onConfirm,
  savedPlaces,
  searchRegionName,
  error,
}: PlacePickerPanelProps) {
  const [mode, setMode] = useState<PlacePickerMode>("regions");
  const [draft, onDraftChange] = useState(() => createPlacePickerDraft(initialRegions, initialPlaces));
  const regions = toVisitedRegions([...draft.selectedRegions.values()], [...draft.selectedPlaces.values()]);
  const { query, regionQuery } = draft;
  const updateDraft = (patch: Partial<PlacePickerDraft>) => onDraftChange((current) => ({ ...current, ...patch }));
  const searchQuery = !regions.length && searchRegionName && query ? `${searchRegionName} ${query}` : query;
  const queryTooLong = searchQuery.length > 100;
  const search = useInfiniteQuery({
    ...placePickerSearchOptions(searchQuery, regions),
    enabled: mode === "places" && Boolean(query) && !queryTooLong,
  });
  const results = getPlacePickerResults(
    savedPlaces,
    regions,
    query,
    search.data?.pages.flatMap((batch) => batch.map(({ result }) => result)) ?? [],
  );
  const selection = usePlacePickerSelection({
    draft,
    onDraftChange,
    onConfirm,
    regions,
    savedByProviderId: results.savedByProviderId,
  });
  const { addQueued, addSelection, regionToRemove, selectionError, setSelectionError } = selection;
  const selectionCount = regions.length + selection.optimisticSelectedKeys.size;
  const regionSearch = useQuery(regionSearchQueryOptions(mode === "regions" ? regionQuery : ""));
  const regionRecords = useQuery({ ...recordLocationsQueryOptions, enabled: mode === "regions" });
  const recentRegions = toRecentRegions(regionRecords.data ?? []);
  const handleSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectionError(undefined);
    const input = event.currentTarget.querySelector("input");
    const nextQuery = input?.value.trim();
    if (!nextQuery) return;
    input?.blur();

    if (nextQuery === query) {
      void search.refetch();
      return;
    }

    updateDraft({ query: nextQuery });
  };

  const handleRegionSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectionError(undefined);
    const input = event.currentTarget.querySelector("input");
    const nextQuery = input?.value.trim();
    if (!nextQuery) return;
    input?.blur();
    if (nextQuery === regionQuery) {
      void regionSearch.refetch();
      return;
    }
    updateDraft({ regionQuery: nextQuery });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col [--location-footer-fade:--spacing(10)] [--location-list-fade:--spacing(10)]">
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-5 pt-4">
        <SegmentedControl
          className="shrink-0"
          name="location-type"
          aria-label="방문 위치 유형"
          value={mode}
          onValueChange={(value) => setMode(value === "places" ? "places" : "regions")}
        >
          {[
            { value: "regions", label: "지역", hasSelection: regions.length > 0 },
            { value: "places", label: "장소", hasSelection: selection.optimisticSelectedKeys.size > 0 },
          ].map(({ value, label, hasSelection }) => (
            <SegmentedControlItem
              key={value}
              value={value}
              aria-label={hasSelection ? `${label}, 선택한 항목 있음` : label}
            >
              <span className="relative">
                {label}
                {hasSelection ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 left-full ml-0.5 size-1.5 rounded-full bg-primary"
                  />
                ) : null}
              </span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        {mode === "regions" ? (
          <PlacePickerRegions
            draft={draft}
            updateDraft={updateDraft}
            onSearch={handleRegionSearch}
            search={regionSearch}
            recentRegions={recentRegions}
            selection={selection}
          />
        ) : (
          <PlacePickerPlaces
            draft={draft}
            updateDraft={updateDraft}
            onSearch={handleSearch}
            search={search}
            results={results}
            queryTooLong={queryTooLong}
            selection={selection}
          />
        )}
      </div>

      <div className="relative shrink-0 bg-surface px-5 pt-2 pb-[calc(--spacing(4)+max(0px,env(safe-area-inset-bottom)-var(--drawer-keyboard-inset,0px)))]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-full h-(--location-footer-fade) bg-linear-to-t from-surface to-transparent"
        />
        {selectionError || (error && !regions.length) ? (
          <Alert className="mb-2" variant="destructive">
            <WarningCircleIcon aria-hidden="true" />
            <AlertDescription>{selectionError ?? error}</AlertDescription>
          </Alert>
        ) : null}
        <Button
          type="button"
          fullWidth
          size="xlarge"
          loading={addQueued}
          aria-label={selectionCount ? `확인, 위치 ${selectionCount}곳 선택` : undefined}
          onClick={addSelection}
        >
          <span className="relative">
            확인
            {selectionCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute -top-1.5 left-full ml-1 grid h-5 min-w-5 place-items-center rounded-full bg-background px-1 font-semibold text-foreground text-xs tabular-nums"
              >
                {selectionCount}
              </span>
            ) : null}
          </span>
        </Button>
      </div>
      <ConfirmDialog
        cancelButton={
          <ConfirmDialogCancelButton onClick={() => selection.setRegionToRemove(null)}>취소</ConfirmDialogCancelButton>
        }
        confirmButton={
          <Button
            color="danger"
            onClick={() => {
              if (regionToRemove) selection.removeRegion(regionToRemove);
            }}
            variant="fill"
          >
            함께 제거
          </Button>
        }
        description={`${regionToRemove?.label ?? ""}에서 고른 방문 장소도 함께 제거돼요.`}
        onClose={() => selection.setRegionToRemove(null)}
        open={Boolean(regionToRemove)}
        title="지역을 제거할까요?"
      />
    </div>
  );
}
