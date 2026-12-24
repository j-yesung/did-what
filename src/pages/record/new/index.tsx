import { getRegion } from "@/entities/region/model/region";
import { createRecord } from "@/features/record/create-record/api/create-record";
import { resolveSavedRecordLocation } from "@/features/record/select-record-location/server";
import { getToday } from "@/shared/lib/date/get-today";
import { isIsoDate } from "@/shared/lib/validation/is-iso-date";
import { isUuid } from "@/shared/lib/validation/is-uuid";
import { PageShell } from "@/shared/ui/layouts";
import { createRecordFormDraft } from "@/widgets/record-form/model/record-form-draft";
import { RecordForm } from "@/widgets/record-form/ui/record-form";

type RecordNewPageProps = {
  searchParams: Promise<{
    date?: string | string[];
    placeId?: string | string[];
    region?: string | string[];
    from?: string | string[];
  }>;
};

export async function RecordNewPage({ searchParams }: RecordNewPageProps) {
  const { date, placeId: rawPlaceId, region: rawRegion, from } = await searchParams;
  const searchRegion = typeof rawRegion === "string" ? getRegion(rawRegion) : undefined;
  const today = getToday();
  const defaultRecordedAt = typeof date === "string" && isIsoDate(date) ? date : today;
  const calendarHref = defaultRecordedAt === date ? `/records?view=calendar&month=${date.slice(0, 7)}` : "/records";
  const placeId = typeof rawPlaceId === "string" && isUuid(rawPlaceId) ? rawPlaceId : null;
  const defaultPlace = placeId ? await resolveSavedRecordLocation(placeId) : null;
  const returnHref = defaultPlace
    ? `/places/${placeId}`
    : searchRegion
      ? `/regions/${searchRegion.code}`
      : calendarHref;

  return (
    <PageShell
      tabEntrance={from === "tab-bar"}
      className="h-(--screen-height) min-h-0 gap-0 overflow-hidden px-0 pt-0 pb-0"
    >
      <RecordForm
        action={createRecord}
        initialValues={createRecordFormDraft(defaultRecordedAt, defaultPlace ?? undefined)}
        mode="create"
        fallbackHref="/"
        savedTo={returnHref}
        searchRegionName={searchRegion?.name}
      />
    </PageShell>
  );
}
