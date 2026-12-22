import { type AvatarCrop, getCropSource, type ImageSize } from "./avatar-crop";

const AVATAR_SIZE = 384;

export type AvatarPhoto = ImageSize & { image: HTMLImageElement; url: string };

export const loadAvatarPhoto = (file: File) =>
  new Promise<AvatarPhoto>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    const fail = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unreadable photo"));
    };
    image.onload = () => {
      const { naturalHeight: height, naturalWidth: width } = image;
      if (height && width) resolve({ height, image, url, width });
      else fail();
    };
    image.onerror = fail;
    image.src = url;
  });

export const createAvatarFile = async (photo: AvatarPhoto, crop: AvatarCrop) => {
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");

  const { side, x, y } = getCropSource(photo, crop);
  context.fillStyle = "white";
  context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
  context.imageSmoothingQuality = "high";
  context.drawImage(photo.image, x, y, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Photo encoding failed");
  return new File([blob], "avatar.jpg", { type: "image/jpeg" });
};
