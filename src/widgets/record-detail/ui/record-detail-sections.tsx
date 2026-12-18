import type { ComponentProps } from "react";

import { PlaceIconTile } from "@/entities/place";
import { PlaceSaveButton } from "@/features/place/save-place";

const RECORD_SECTION_TITLE = "font-bold text-[17px] tracking-[-0.03em]";
const RECORD_SECTION_COUNT = "ml-1.5 font-semibold text-[15px] text-muted-foreground tabular-nums";

type RecordDetailSectionsProps = {
  memo: string | null;
  places: {
    place: ComponentProps<typeof PlaceIconTile>["place"] & {
      id: string;
      name: string;
      address: string | null;
      saved_at: string | null;
    };
  }[];
};

export function RecordDetailSections({ memo, places }: RecordDetailSectionsProps) {
  return (
    <>
      {places.length > 0 ? (
        <section aria-labelledby="sheet-record-places-title">
          <h3 className={RECORD_SECTION_TITLE} id="sheet-record-places-title">
            방문 장소
            <span className={RECORD_SECTION_COUNT}>
              {places.length}
              <span className="sr-only">곳</span>
            </span>
          </h3>
          <ul className="mt-1">
            {places.map(({ place }) => (
              <li className="flex items-start gap-3 py-3" key={place.id}>
                <PlaceIconTile className="size-10 rounded-[14px]" place={place} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-base tracking-[-0.02em]">{place.name}</p>
                  {place.address ? (
                    <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{place.address}</p>
                  ) : null}
                </div>
                <PlaceSaveButton
                  className="-mt-2.5 -mr-2.5 shrink-0"
                  placeId={place.id}
                  placeName={place.name}
                  saved={Boolean(place.saved_at)}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {memo ? (
        <section aria-labelledby="sheet-record-memo-title">
          <h3 className={RECORD_SECTION_TITLE} id="sheet-record-memo-title">
            메모
          </h3>
          <p className="mt-3 whitespace-pre-wrap text-[15px] leading-[1.65] tracking-[-0.01em]">{memo}</p>
        </section>
      ) : null}
    </>
  );
}
