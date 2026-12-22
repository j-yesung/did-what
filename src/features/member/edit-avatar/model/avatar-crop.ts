export type ImageSize = { height: number; width: number };
export type CropPoint = { x: number; y: number };
/** x, y는 틀 가운데에서 사진 가운데까지의 거리이며 틀의 한 변을 1로 본다. zoom 1은 짧은 변이 틀에 꼭 맞는 크기다. */
export type AvatarCrop = CropPoint & { zoom: number };

export const MAX_ZOOM = 4;
export const INITIAL_CROP: AvatarCrop = { x: 0, y: 0, zoom: 1 };

const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

export const getCoverSize = ({ height, width }: ImageSize) => {
  const short = Math.min(height, width);
  return { height: height / short, width: width / short };
};

export const moveCrop = (
  image: ImageSize,
  crop: AvatarCrop,
  { from, scale = 1, to }: { from: CropPoint; scale?: number; to: CropPoint },
): AvatarCrop => {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, crop.zoom * scale));
  const ratio = zoom / crop.zoom;
  const cover = getCoverSize(image);
  return {
    x: clamp(to.x - (from.x - crop.x) * ratio, (cover.width * zoom - 1) / 2),
    y: clamp(to.y - (from.y - crop.y) * ratio, (cover.height * zoom - 1) / 2),
    zoom,
  };
};

export const getCropSource = (image: ImageSize, crop: AvatarCrop) => {
  const short = Math.min(image.height, image.width);
  const side = short / crop.zoom;
  return {
    side,
    x: image.width / 2 - crop.x * side - side / 2,
    y: image.height / 2 - crop.y * side - side / 2,
  };
};
