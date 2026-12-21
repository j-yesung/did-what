"use client";

import { type SubmitEvent, useState } from "react";

import { WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { type PlaceOption, placeSearchInfiniteQueryOptions } from "@/entities/place";
import { getRecordRegionKey, recordLocationsQueryOptions } from "@/entities/record";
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

const NATIONWIDE_CODE = "";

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
  const scopeCode =
    draft.scopeCode !== null &&
    (draft.scopeCode === NATIONWIDE_CODE ||
      draft.scopeCode === "map" ||
      regions.some((region) => region.code === draft.scopeCode))
      ? draft.scopeCode
      : (regions[0]?.code ?? (searchRegionName ? "map" : NATIONWIDE_CODE));
  const scope = regions.find((region) => region.code === scopeCode);
  const searchQuery = scopeCode === "map" && query ? `${searchRegionName} ${query}` : query;
  const queryTooLong = searchQuery.length > 100;
  const searchParams = { latitude: scope?.latitude, longitude: scope?.longitude, query: searchQuery };
  const search = useInfiniteQuery({
    ...placeSearchInfiniteQueryOptions(searchParams),
    enabled: mode === "places" && Boolean(query) && !queryTooLong,
  });
  const results = getPlacePickerResults(savedPlaces, regions, query, search.data?.pages ?? []);
  const selection = usePlacePickerSelection({
    draft,
    onDraftChange,
    onConfirm,
    regions,
    savedByProviderId: results.savedByProviderId,
  });
  const { addQueued, addSelection, regionToRemove, selectionError, setSelectionError } = selection;
  const chips =
    mode === "regions"
      ? regions.map((region) => ({
          key: getRecordRegionKey(region),
          label: region.label,
          remove: () => selection.toggleRegion(region),
        }))
      : Array.from(draft.selectedPlaces, ([key, place]) => ({
          key,
          label: place.name,
          remove: () => selection.removePlace(key),
        }));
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
          <SegmentedControlItem value="regions">지역 {regions.length}</SegmentedControlItem>
          <SegmentedControlItem value="places">장소 {selection.optimisticSelectedKeys.size}</SegmentedControlItem>
        </SegmentedControl>
        {regions.length || selection.optimisticSelectedKeys.size ? (
          <div className="flex min-h-10 shrink-0 flex-wrap gap-1.5 py-1">
            {chips.map(({ key, label, remove }) => (
              <Button
                key={key}
                type="button"
                className="max-w-full"
                size="small"
                variant="outline"
                disabled={addQueued}
                aria-label={`${label} 선택 해제`}
                onClick={remove}
              >
                <span className="max-w-36 truncate">{label}</span>
                <XIcon aria-hidden="true" />
              </Button>
            ))}
          </div>
        ) : null}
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
            scopeCode={scopeCode}
            searchRegionName={searchRegionName}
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
        <Button type="button" fullWidth size="xlarge" loading={addQueued} onClick={addSelection}>
          확인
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
