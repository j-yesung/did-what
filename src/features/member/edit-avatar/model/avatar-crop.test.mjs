import { getCropSource, INITIAL_CROP, MAX_ZOOM, moveCrop } from "./avatar-crop.ts";
import { isAvatarFile } from "./avatar-file.ts";
import assert from "node:assert/strict";
import test from "node:test";

const image = { height: 1000, width: 2000 };
const center = { x: 0, y: 0 };

test("처음에는 사진 가운데의 정사각형을 고른다", () => {
  assert.deepEqual(getCropSource(image, INITIAL_CROP), { side: 1000, x: 500, y: 0 });
});

test("끌어도 사진 밖의 빈 곳은 보이지 않는다", () => {
  const right = moveCrop(image, INITIAL_CROP, { from: center, to: { x: 9, y: 9 } });
  assert.deepEqual(getCropSource(image, right), { side: 1000, x: 0, y: 0 });

  const left = moveCrop(image, INITIAL_CROP, { from: center, to: { x: -9, y: -9 } });
  assert.deepEqual(getCropSource(image, left), { side: 1000, x: 1000, y: 0 });
});

test("확대하면 손가락 아래의 사진 위치가 그대로 유지된다", () => {
  const point = { x: 0.25, y: -0.25 };
  const at = (crop) => {
    const source = getCropSource(image, crop);
    return [source.x + (point.x + 0.5) * source.side, source.y + (point.y + 0.5) * source.side];
  };
  const zoomed = moveCrop(image, INITIAL_CROP, { from: point, scale: 2, to: point });
  assert.equal(zoomed.zoom, 2);
  assert.deepEqual(at(zoomed), at(INITIAL_CROP));
});

test("확대는 정한 범위를 넘지 않고, 줄이면 다시 사진 안으로 돌아온다", () => {
  const zoomed = moveCrop(image, INITIAL_CROP, { from: center, scale: 99, to: { x: 9, y: 9 } });
  assert.equal(zoomed.zoom, MAX_ZOOM);
  const reset = moveCrop(image, zoomed, { from: center, scale: 0.01, to: center });
  assert.equal(reset.zoom, 1);
  assert.equal(getCropSource(image, reset).y, 0);
});

test("작은 JPEG 파일만 프로필 사진으로 받는다", async () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
  assert.equal(await isAvatarFile(new Blob([jpeg])), true);
  assert.equal(await isAvatarFile(new Blob(["<svg/>"], { type: "image/jpeg" })), false);
  assert.equal(await isAvatarFile(new Blob([jpeg, new Uint8Array(512 * 1024)])), false);
  assert.equal(await isAvatarFile("avatar"), false);
  assert.equal(await isAvatarFile(null), false);
});
