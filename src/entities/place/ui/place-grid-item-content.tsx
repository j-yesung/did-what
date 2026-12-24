import { getPlaceRegionLabel } from "../model/get-place-region-label";
import type { PlaceClassification } from "../model/place-kind";
import { PlaceIconTile } from "./place-icon-tile";

type PlaceGridItemContentProps = {
  place: PlaceClassification & { address: string | null; name: string; region_name: string | null };
};

export function PlaceGridItemContent({ place }: PlaceGridItemContentProps) {
  return (
    <span className="flex w-full min-w-0 flex-col items-center gap-2.5">
      <span aria-hidden="true" className="block size-13 shrink-0">
        <PlaceIconTile className="size-full rounded-full [&_svg]:size-6" place={place} />
      </span>
      <span className="flex w-full min-w-0 flex-col gap-0.5 text-center">
        <span className="line-clamp-2 break-words font-semibold text-sm leading-4.75">{place.name}</span>
        <span className="w-full truncate text-muted-foreground text-xs leading-4">
          {getPlaceRegionLabel(place.region_name, place.address)}
        </span>
      </span>
    </span>
  );
}
