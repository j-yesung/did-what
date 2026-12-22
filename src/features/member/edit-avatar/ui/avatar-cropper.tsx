"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";

import { FOCUS_RING } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";

import { type AvatarCrop, type CropPoint, getCoverSize, MAX_ZOOM, moveCrop } from "../model/avatar-crop";
import type { AvatarPhoto } from "../model/avatar-photo";

const CENTER: CropPoint = { x: 0, y: 0 };
const KEY_STEP = 0.05;
const KEY_MOVES: Record<string, CropPoint> = {
  ArrowDown: { x: 0, y: KEY_STEP },
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
};

const getGesture = (points: CropPoint[]) => {
  const [first, second = first] = points;
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.hypot(first.x - second.x, first.y - second.y),
  };
};

type AvatarCropperProps = {
  crop: AvatarCrop;
  onCropChange: (change: (crop: AvatarCrop) => AvatarCrop) => void;
  photo: AvatarPhoto;
};

export function AvatarCropper({ crop, onCropChange, photo }: AvatarCropperProps) {
  const pointers = useRef(new Map<number, CropPoint>());
  const cover = getCoverSize(photo);

  const toPoint = (event: PointerEvent): CropPoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
    };
  };
  const startDrag = (event: PointerEvent) => {
    if (pointers.current.size >= 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, toPoint(event));
  };
  const drag = (event: PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    const before = getGesture([...pointers.current.values()]);
    pointers.current.set(event.pointerId, toPoint(event));
    const after = getGesture([...pointers.current.values()]);
    const scale = before.distance && after.distance ? after.distance / before.distance : 1;
    onCropChange((current) => moveCrop(photo, current, { from: before.center, scale, to: after.center }));
  };
  const endDrag = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
  };
  const moveByKey = (event: KeyboardEvent) => {
    const to = KEY_MOVES[event.key];
    if (!to) return;
    event.preventDefault();
    onCropChange((current) => moveCrop(photo, current, { from: CENTER, to }));
  };

  return (
    <div className="mx-auto w-full max-w-[36dvh]" data-base-ui-swipe-ignore="">
      <div
        aria-label="사진 위치. 방향키로 옮길 수 있어요."
        className={cn(
          "relative aspect-square w-full cursor-grab touch-none overflow-hidden rounded-2xl bg-muted active:cursor-grabbing",
          FOCUS_RING,
        )}
        onKeyDown={moveByKey}
        onPointerCancel={endDrag}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        role="application"
        tabIndex={0}
      >
        <img
          alt=""
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
          src={photo.url}
          style={{
            height: `${cover.height * 100}%`,
            transform: `translate(${(crop.x / cover.width - 0.5) * 100}%, ${(crop.y / cover.height - 0.5) * 100}%) scale(${crop.zoom})`,
            width: `${cover.width * 100}%`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full shadow-[0_0_0_100vmax_color-mix(in_srgb,var(--surface)_66%,transparent)]"
        />
      </div>
      <label className="mt-2 flex h-11 items-center gap-3 text-muted-foreground">
        <MinusIcon aria-hidden="true" size={18} />
        <input
          aria-label="사진 확대"
          className="h-11 min-w-0 flex-1 accent-foreground"
          max={MAX_ZOOM}
          min={1}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            onCropChange((current) =>
              moveCrop(photo, current, { from: CENTER, scale: zoom / current.zoom, to: CENTER }),
            );
          }}
          step={0.01}
          type="range"
          value={crop.zoom}
        />
        <PlusIcon aria-hidden="true" size={18} />
      </label>
    </div>
  );
}
