import { isDrill, TAB_CREATE_ROUTES } from "./drill-routes.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("탭 바에서 시작한 작성은 일반 탭 효과를 사용하고 장소 상세의 작성 전환은 유지한다", () => {
  for (const path of ["/", "/records", "/places", "/settings"]) {
    assert.equal(isDrill(path, "/records/new"), true);
    assert.equal(isDrill(path, "/records/new", TAB_CREATE_ROUTES), false);
  }
  assert.equal(isDrill("/places/place-id", "/records/new", TAB_CREATE_ROUTES), true);
  assert.equal(isDrill("/regions/11", "/records/new", TAB_CREATE_ROUTES), true);
});
