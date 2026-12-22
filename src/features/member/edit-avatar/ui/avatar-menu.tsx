"use client";

import type { ReactNode } from "react";

import { Menu } from "@base-ui/react/menu";
import { ImageIcon, TrashIcon } from "@phosphor-icons/react";

import { cn } from "@/shared/lib/utils";

const ITEM =
  "flex min-h-11 cursor-default select-none items-center gap-3 rounded-2xl px-3 font-medium text-[15px] outline-none data-highlighted:bg-(--navigation-selection) [&_svg]:size-5";

type AvatarMenuProps = {
  children: ReactNode;
  className: string;
  disabled: boolean;
  label: string;
  onDelete: () => void;
  onPick: () => void;
};

export function AvatarMenu({ children, className, disabled, label, onDelete, onPick }: AvatarMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={label} className={className} disabled={disabled}>
        {children}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" className="z-50 outline-none" sideOffset={12}>
          <Menu.Popup className="w-44 origin-(--transform-origin) rounded-[20px] bg-(--navigation-glass) p-1 text-foreground shadow-[var(--glass-edge),var(--shadow-bottom-sheet)] outline-none backdrop-blur-[22px] transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-starting-style:scale-95 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Menu.Item className={ITEM} onClick={onPick}>
              <ImageIcon aria-hidden="true" />
              사진 바꾸기
            </Menu.Item>
            <Menu.Item className={cn(ITEM, "text-destructive")} onClick={onDelete}>
              <TrashIcon aria-hidden="true" />
              사진 삭제
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
