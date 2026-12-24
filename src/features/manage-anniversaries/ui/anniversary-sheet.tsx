"use client";

import { type FormEvent, type ReactElement, useId, useState } from "react";

import type { Anniversary, AnniversaryActionResult, AnniversaryDraft } from "@/entities/anniversary/model/types";
import { BottomSheet } from "@/shared/ui/bottom-sheet";
import { Button } from "@/shared/ui/button";

import { AnniversaryFields } from "./anniversary-fields";

type AnniversarySheetProps = {
  anniversary?: Anniversary;
  today: string;
  formStyle?: "night" | "date" | "line";
  onSave: (anniversary: AnniversaryDraft) => Promise<AnniversaryActionResult>;
  onRequestDelete?: () => void;
  trigger: ReactElement;
};

export function AnniversarySheet({
  anniversary,
  today,
  formStyle,
  onSave,
  onRequestDelete,
  trigger,
}: AnniversarySheetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<AnniversaryDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const formId = useId();

  const handleOpenChange = (nextOpen: boolean) => {
    if (busy) return;
    if (nextOpen) {
      setError("");
      setDraft({
        id: anniversary?.id ?? crypto.randomUUID(),
        monthDay: (anniversary?.date ?? today).slice(5),
        name: anniversary?.name ?? "",
      });
    }
    setOpen(nextOpen);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await onSave(draft);
      if (result.status === "error") setError(result.message ?? "기념일을 저장하지 못했어요.");
      else setOpen(false);
    } catch {
      setError("기념일을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet onOpenChange={handleOpenChange} open={open} showSwipeHandle>
      <BottomSheet.Trigger render={trigger} />
      <BottomSheet.VirtualKeyboardProvider>
        <BottomSheet.Content>
          <BottomSheet.Header>
            <BottomSheet.Title className="text-left font-bold text-xl tracking-[-0.03em]">
              {anniversary ? "기념일 수정" : "기념일 추가"}
            </BottomSheet.Title>
          </BottomSheet.Header>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
            {draft && (
              <form id={formId} onSubmit={save}>
                <fieldset disabled={busy} className="min-w-0 border-0 p-0">
                  <AnniversaryFields
                    draft={draft}
                    error={error}
                    onChange={(nextDraft) => {
                      setDraft(nextDraft);
                      setError("");
                    }}
                    style={formStyle}
                  />
                </fieldset>
              </form>
            )}
          </div>
          <BottomSheet.Footer>
            <Button form={formId} fullWidth loading={busy} size="large" type="submit">
              저장
            </Button>
            {onRequestDelete && (
              <Button
                color="danger"
                disabled={busy}
                fullWidth
                onClick={onRequestDelete}
                size="large"
                type="button"
                variant="weak"
              >
                기념일 삭제
              </Button>
            )}
          </BottomSheet.Footer>
        </BottomSheet.Content>
      </BottomSheet.VirtualKeyboardProvider>
    </BottomSheet>
  );
}
