const MAX_AVATAR_BYTES = 512 * 1024;
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];

export const isAvatarFile = async (file: unknown): Promise<boolean> => {
  if (!(file instanceof Blob) || file.size > MAX_AVATAR_BYTES) return false;
  const head = new Uint8Array(await file.slice(0, JPEG_SIGNATURE.length).arrayBuffer());
  return JPEG_SIGNATURE.every((byte, index) => head[index] === byte);
};
