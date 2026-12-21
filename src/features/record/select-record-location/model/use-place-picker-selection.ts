"use client";

import { type Dispatch, type SetStateAction, useCallback, useEffect, useReducer, useRef, useState } from "react";

import type { PlaceOption, PlaceSearchResult } from "@/entities/place";
import { getRecordRegionKey, MAX_VISITED_PLACES } from "@/entities/record";
import type { KakaoPlace } from "@/shared/api/kakao-local";
import { useDemoOverride } from "@/shared/lib/demo-override";
import { showToast } from "@/shared/lib/toast";

import { resolveRecordPlace } from "../api/resolve-record-location";
import {
  getRecordLocationSelectionError,
  type PlacePickerDraft,
  type RecordLocationPlace,
  type RecordLocationRegion,
  removeRecordLocationRegion,
  toExistingRecordLocationPlace,
} from "./location-picker";
import { INITIAL_PLACE_PICKER_SELECTION, isQueuedAddReady, reducePlacePickerSelection } from "./place-picker-selection";

type PlacePickerSelectionProps = {
  onConfirm: (regions: RecordLocationRegion[], places: RecordLocationPlace[]) => void;
  draft: PlacePickerDraft;
  onDraftChange: Dispatch<SetStateAction<PlacePickerDraft>>;
  regions: RecordLocationRegion[];
  savedByProviderId: ReadonlyMap<string | null | undefined, PlaceOption>;
};

const showPlaceLimitToast = () =>
  showToast({ title: `장소는 ${MAX_VISITED_PLACES}곳까지 추가할 수 있어요.`, variant: "warning" });

export const usePlacePickerSelection = ({
  onConfirm,
  draft,
  onDraftChange,
  regions,
  savedByProviderId,
}: PlacePickerSelectionProps) => {
  const { selectedPlaces, selectedRegions } = draft;
  const [state, dispatch] = useReducer(reducePlacePickerSelection, INITIAL_PLACE_PICKER_SELECTION);
  // 확인 요청을 취소할 손잡이. 다시 누르거나 시트를 닫으면 끊어서 늦게 온 응답이 선택을 덮지 않게 한다.
  const requests = useRef(new Map<string, AbortController>());
  const resolvePlace = useDemoOverride(resolveRecordPlace);
  const optimisticSelectedKeys = new Set([...selectedPlaces.keys(), ...state.pending]);
  const directRegions = [...selectedRegions.values()];
  const places = [...selectedPlaces.values()];

  const selectedRegionKeys = new Set(regions.map(getRecordRegionKey));
  const [regionToRemove, setRegionToRemove] = useState<RecordLocationRegion | null>(null);
  const setSelectionError = (error?: string) => dispatch({ error, type: "setError" });
  const setSelectedPlaces = (update: (current: Map<string, RecordLocationPlace>) => Map<string, RecordLocationPlace>) =>
    onDraftChange((current) => ({ ...current, selectedPlaces: update(current.selectedPlaces) }));

  const confirm = useCallback(() => {
    const directRegions = [...selectedRegions.values()];
    const places = [...selectedPlaces.values()];
    const error = getRecordLocationSelectionError(directRegions, places);
    if (error) return error;
    onConfirm(directRegions, places);
  }, [selectedRegions, selectedPlaces, onConfirm]);

  useEffect(() => {
    if (!isQueuedAddReady(state)) return;
    dispatch({ error: state.error ?? confirm(), type: "addDone" });
  }, [state, confirm]);

  useEffect(() => {
    const pending = requests.current;
    return () => {
      for (const controller of pending.values()) controller.abort();
      pending.clear();
    };
  }, []);

  const savedPlaceKey = (place: PlaceOption) => {
    const providerKey = `kakao:${place.provider_place_id}`;
    return place.provider === "kakao" && selectedPlaces.has(providerKey) ? providerKey : `existing:${place.id}`;
  };

  const removePlace = (key: string) => {
    setSelectionError(undefined);
    setSelectedPlaces((current) => {
      const next = new Map(current);
      next.delete(key);
      return next;
    });
  };

  const toggleSavedPlace = (place: PlaceOption) => {
    const key = savedPlaceKey(place);
    if (!place.region_name || state.addQueued) return;
    if (!selectedPlaces.has(key) && optimisticSelectedKeys.size >= MAX_VISITED_PLACES) {
      showPlaceLimitToast();
      return;
    }
    setSelectionError(undefined);
    setSelectedPlaces((current) => {
      const next = new Map(current);
      if (next.has(key)) next.delete(key);
      else if (next.size < MAX_VISITED_PLACES) next.set(key, toExistingRecordLocationPlace(place));
      return next;
    });
  };

  const removeRegion = (target: RecordLocationRegion) => {
    const next = removeRecordLocationRegion(directRegions, places, target);
    onDraftChange((current) => ({
      ...current,
      selectedRegions: new Map(next.regions.map((region) => [getRecordRegionKey(region), region])),
      selectedPlaces: new Map(next.places.map((place) => [place.key, place])),
    }));
    setRegionToRemove(null);
    setSelectionError(undefined);
  };

  const toggleRegion = (region: RecordLocationRegion) => {
    const key = getRecordRegionKey(region);
    if (selectedRegionKeys.has(key)) {
      if (removeRecordLocationRegion(directRegions, places, region).places.length < places.length) {
        setRegionToRemove(region);
      } else removeRegion(region);
      return;
    }
    const error = getRecordLocationSelectionError([...directRegions, region], places);
    if (error) {
      showToast({ title: error, variant: "warning" });
      return;
    }
    setSelectionError(undefined);
    onDraftChange((current) => ({ ...current, selectedRegions: new Map(current.selectedRegions).set(key, region) }));
  };

  const resolve = async (place: KakaoPlace, searched: PlaceSearchResult, key: string, signal: AbortSignal) => {
    let error: string | undefined;
    try {
      const result = await resolvePlace({
        page: searched.page,
        providerPlaceId: place.id,
        query: searched.query,
        scope: searched.scope,
      });
      if (signal.aborted) return;
      if ("error" in result) {
        error = result.error;
        return;
      }
      setSelectedPlaces((current) => {
        if (current.size >= MAX_VISITED_PLACES) return current;
        const next = new Map(current);
        next.set(result.place.key, {
          ...result.place,
          category_group_code: place.categoryGroupCode,
          category_name: place.categoryName,
        });
        return next;
      });
    } catch {
      error = "장소를 확인하지 못했어요.\n잠시 후 다시 시도해 주세요.";
    } finally {
      if (!signal.aborted) {
        requests.current.delete(key);
        dispatch({ error, key, type: "settle" });
      }
    }
  };

  const selectPlace = (place: KakaoPlace, searched: PlaceSearchResult) => {
    setSelectionError(undefined);
    const saved = savedByProviderId.get(place.id);
    if (saved) {
      toggleSavedPlace(saved);
      return;
    }
    const key = `kakao:${place.id}`;
    if (state.addQueued) return;

    // 확인 중인 장소를 다시 누르면 선택을 취소한다.
    const pendingRequest = requests.current.get(key);
    if (pendingRequest) {
      pendingRequest.abort();
      requests.current.delete(key);
      dispatch({ key, type: "cancel" });
      return;
    }

    if (selectedPlaces.has(key)) {
      removePlace(key);
      return;
    }

    if (optimisticSelectedKeys.size >= MAX_VISITED_PLACES) {
      showPlaceLimitToast();
      return;
    }

    const controller = new AbortController();
    requests.current.set(key, controller);
    dispatch({ key, type: "request" });
    void resolve(place, searched, key, controller.signal);
  };

  const addSelection = () => {
    if (state.pending.size > 0) {
      dispatch({ type: "queueAdd" });
      return;
    }
    setSelectionError(confirm());
  };

  return {
    addQueued: state.addQueued,
    addSelection,
    savedPlaceKey,
    regionToRemove,
    setRegionToRemove,
    removeRegion,
    optimisticSelectedKeys,
    removePlace,
    pendingPlaceKeys: state.pending,
    selectedRegionKeys,
    selectPlace,
    selectionError: state.error,
    setSelectionError,
    toggleRegion,
    toggleSavedPlace,
  };
};
