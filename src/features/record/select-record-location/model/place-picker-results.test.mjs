import { getPlacePickerResults } from "./place-picker-results.ts";
import assert from "node:assert/strict";
import test from "node:test";

const savedPlace = {
  id: "saved-1",
  name: "동네 카페",
  address: "서울 마포구",
  provider: "kakao",
  provider_place_id: "kakao-1",
  region_code: "1144000000",
  region_name: "서울 마포구",
};
const page = (places) => ({ places, page: 2, query: "카페", scope: null });

test("저장 장소는 검색어 또는 검색 결과 ID로 찾고 같은 검색 결과를 중복 표시하지 않는다", () => {
  const other = { ...savedPlace, id: "saved-2", provider_place_id: "kakao-2", name: "다른 가게" };
  const results = getPlacePickerResults([savedPlace, other], [], "카페", [
    page([
      { id: "kakao-1", name: savedPlace.name, address: savedPlace.address },
      { id: "changed-id", name: ` ${savedPlace.name} `, address: savedPlace.address },
      { id: "kakao-2", name: other.name, address: other.address },
      { id: "new", name: "새 카페", address: "서울 종로구" },
    ]),
  ]);
  assert.deepEqual(
    results.savedMatches.map(({ id }) => id),
    ["saved-1", "saved-2"],
  );
  assert.deepEqual(
    results.uniqueSearchResults.map(({ place }) => place.id),
    ["new"],
  );
  assert.equal(results.uniqueSearchResults[0].page.page, 2);
});

test("지역 정보가 없는 저장 장소는 검색 결과에서 제외한다", () => {
  const results = getPlacePickerResults(
    [savedPlace, { ...savedPlace, id: "invalid", region_name: null }],
    [],
    "카페",
    [],
  );
  assert.deepEqual(
    results.savedMatches.map(({ id }) => id),
    ["saved-1"],
  );
});

test("검색 전에는 방문 지역의 저장 장소를 먼저 보여주고 지역 정보가 없는 곳은 제외한다", () => {
  const other = { ...savedPlace, id: "other", region_code: "1168000000", region_name: "서울 강남구" };
  const results = getPlacePickerResults(
    [other, savedPlace, { ...savedPlace, region_name: null }],
    [{ code: "1144000000" }],
    "",
    [],
  );
  assert.deepEqual(results.savedMatches, [savedPlace, other]);
});

test("여러 지역에서 찾은 같은 장소는 최초 결과의 검색 조건과 함께 한 번만 남긴다", () => {
  const first = { id: "shared", name: "카페", address: "서울 마포구" };
  const other = { id: "other", name: "카페", address: "경기 고양시" };
  const mangwon = { ...page([first]), scope: { latitude: 37.55, longitude: 126.9 } };
  const ilsan = { ...page([other, first]), scope: { latitude: 37.66, longitude: 126.77 } };
  const results = getPlacePickerResults([], [], "카페", [mangwon, ilsan]);
  assert.deepEqual(results.uniqueSearchResults, [
    { page: mangwon, place: first },
    { page: ilsan, place: other },
  ]);
});
