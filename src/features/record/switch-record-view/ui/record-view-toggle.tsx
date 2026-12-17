"use client";

import { CalendarDotsIcon, ListBulletsIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";

import { useDemoOverride } from "@/shared/lib/demo-override";
import { ICON_WEIGHT_MEDIUM } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { LiquidGlassButton } from "@/shared/ui/liquid-glass/button/liquid-glass-button";

import { getRecordViewHref, type RecordView, saveRecordView } from "../model/record-view-preference";

export function RecordViewToggle({ view }: { view: RecordView }) {
  const searchParams = useSearchParams();
  const calendar = view !== "calendar";
  const nextView: RecordView = calendar ? "calendar" : "list";
  const saveView = useDemoOverride(saveRecordView);

  return (
    <LiquidGlassButton
      aria-label={calendar ? "달력" : "목록"}
      className={cn("[&_svg]:size-6", ICON_WEIGHT_MEDIUM)}
      onClick={() => {
        const search = searchParams?.toString() ?? "";
        if (!searchParams?.has("view")) {
          window.history.replaceState(null, "", getRecordViewHref(view, search));
        }
        window.history.pushState(null, "", getRecordViewHref(nextView, search));
        saveView(nextView);
        window.scrollTo(0, 0);
      }}
      shape="circle"
    >
      {calendar ? (
        <CalendarDotsIcon data-icon="inline-start" weight="regular" />
      ) : (
        <ListBulletsIcon data-icon="inline-start" weight="regular" />
      )}
    </LiquidGlassButton>
  );
}
