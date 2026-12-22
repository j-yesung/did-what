import { formatRecordPeriod } from "@/entities/record/model/date/record-period";
import type {
  RecordLocationPlace,
  RecordLocationRegion,
} from "@/features/record/select-record-location/model/location-picker";
import { isIsoDate } from "@/shared/lib/validation/is-iso-date";

export const formatRecordDateSlot = (recordedAt: string, recordedUntil: string | null, today: string) => {
  if (!isIsoDate(recordedAt)) return null;

  const { end, start } = formatRecordPeriod(
    recordedAt,
    recordedUntil && isIsoDate(recordedUntil) ? recordedUntil : null,
    today,
  );
  return end ? `${start}~${end}` : start;
};

export const getRecordLocationSummary = (
  regions: readonly RecordLocationRegion[],
  places: readonly RecordLocationPlace[],
) => {
  const placeRegionCodes = new Set(places.map((place) => place.region.code));
  const regionsWithoutPlace = regions.filter((region) => !placeRegionCodes.has(region.code));
  const name = places[0]?.name ?? regionsWithoutPlace[0]?.label;
  if (!name) return null;

  return { more: places.length + regionsWithoutPlace.length - 1, name };
};
