import { groupNotifications } from "./group-notifications.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("한국 자정 기준으로 최신 알림을 분류하고 같은 기록은 날짜가 달라도 함께 모은다", () => {
  const latest = { id: 4, record_id: "a", created_at: "2026-12-31T15:00:00Z", read_at: "2027-01-01" };
  const previous = { id: 3, record_id: "b", created_at: "2026-12-31T14:59:59Z" };
  const older = { id: 2, record_id: "a", created_at: "2026-12-28T10:00:00Z", read_at: null };
  const deleted = { ...older, record_id: null, id: 1 };
  const another = { ...deleted, id: 0 };
  assert.deepEqual(
    [...groupNotifications([latest, previous, older, deleted, another], "2027-01-01")],
    [
      ["오늘", [[latest, older]]],
      ["어제", [[previous]]],
      ["이전", [[deleted], [another]]],
    ],
  );
});
