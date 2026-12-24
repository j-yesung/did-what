"use client";
import * as React from "react";

import { Drawer as BottomSheetPrimitive } from "@base-ui/react/drawer";
import { XIcon } from "@phosphor-icons/react";

import { cn } from "@/shared/lib/utils";
import { LiquidGlassButton } from "@/shared/ui/liquid-glass/button/liquid-glass-button";

type BottomSheetContextProps = {
  hasSnapPoints: boolean;
  modal: BottomSheetPrimitive.Root.Props["modal"];
  showSwipeHandle: boolean;
};
const BottomSheetContext = React.createContext<BottomSheetContextProps | null>(null);
const useBottomSheet = () => {
  const context = React.useContext(BottomSheetContext);
  if (!context) {
    throw new Error("useBottomSheet must be used within a BottomSheet.");
  }
  return context;
};

function BottomSheetRoot({
  modal = true,
  showSwipeHandle = false,
  snapPoints,
  ...props
}: Omit<BottomSheetPrimitive.Root.Props, "swipeDirection"> & {
  showSwipeHandle?: boolean;
}) {
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0;
  const contextValue = React.useMemo(
    () => ({ hasSnapPoints, modal, showSwipeHandle }),
    [hasSnapPoints, modal, showSwipeHandle],
  );
  return (
    <BottomSheetContext.Provider value={contextValue}>
      <BottomSheetPrimitive.Root
        data-slot="bottom-sheet"
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection="down"
        {...props}
      />
    </BottomSheetContext.Provider>
  );
}
function BottomSheetTrigger({ ...props }: BottomSheetPrimitive.Trigger.Props) {
  return <BottomSheetPrimitive.Trigger data-slot="bottom-sheet-trigger" {...props} />;
}
function BottomSheetVirtualKeyboardProvider({ ...props }: BottomSheetPrimitive.VirtualKeyboardProvider.Props) {
  return <BottomSheetPrimitive.VirtualKeyboardProvider {...props} />;
}
function BottomSheetPortal({ ...props }: BottomSheetPrimitive.Portal.Props) {
  return <BottomSheetPrimitive.Portal data-slot="bottom-sheet-portal" {...props} />;
}
function BottomSheetClose({ ...props }: BottomSheetPrimitive.Close.Props) {
  return <BottomSheetPrimitive.Close data-slot="bottom-sheet-close" {...props} />;
}
function BottomSheetOverlay({ className, ...props }: BottomSheetPrimitive.Backdrop.Props) {
  return (
    <BottomSheetPrimitive.Backdrop
      data-slot="bottom-sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 min-h-dvh select-none bg-background/20 opacity-[max(var(--bottom-sheet-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] backdrop-blur-xs transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*500ms)] data-swiping:duration-0 motion-reduce:transition-none data-snap-points:[--bottom-sheet-overlay-min-opacity:0.5]",
        className,
      )}
      {...props}
    />
  );
}
function BottomSheetSwipeHandle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bottom-sheet-swipe-handle"
      aria-hidden="true"
      className={cn(
        "relative z-10 flex h-7 w-full shrink-0 cursor-grab touch-none items-end justify-center transition-opacity duration-200 after:block after:h-1 after:w-24 after:shrink-0 after:rounded-full after:bg-muted-foreground/30 active:cursor-grabbing group-data-nested-drawer-open/bottom-sheet-popup:opacity-0 group-data-nested-drawer-swiping/bottom-sheet-popup:opacity-100",
        className,
      )}
      {...props}
    />
  );
}
function BottomSheetContent({
  className,
  children,
  fullHeight = false,
  fullScreen = false,
  overlayHandle = false,
  ...props
}: BottomSheetPrimitive.Popup.Props & { fullHeight?: boolean; fullScreen?: boolean; overlayHandle?: boolean }) {
  const { hasSnapPoints, modal, showSwipeHandle } = useBottomSheet();
  return (
    <BottomSheetPortal data-slot="bottom-sheet-portal">
      {modal === true && <BottomSheetOverlay data-snap-points={hasSnapPoints ? "" : undefined} />}
      <BottomSheetPrimitive.Viewport
        data-slot="bottom-sheet-viewport"
        data-modal={modal}
        className="pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto"
      >
        <BottomSheetPrimitive.Popup
          data-slot="bottom-sheet-popup"
          data-swipe-axis="y"
          data-snap-points={hasSnapPoints ? "" : undefined}
          className={cn(
            "group/bottom-sheet-popup transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] pointer-events-auto fixed z-50 flex min-h-0 select-none flex-col overflow-clip rounded-t-(--bottom-sheet-radius) rounded-b-(--bottom-sheet-bottom-radius) bg-surface text-foreground text-sm outline-none transition-[transform,opacity,filter] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform [interpolate-size:allow-keywords] motion-reduce:transition-none",
            "data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95",
            "[--bottom-sheet-bar-top:--spacing(7)] [--bottom-sheet-bottom-radius:min(calc(var(--bottom-sheet-radius)+env(safe-area-inset-bottom)),48px)] [--bottom-sheet-gap:8px] [--bottom-sheet-inset:max(calc(var(--drawer-keyboard-inset,0px)+var(--bottom-sheet-gap)),min(env(safe-area-inset-bottom),20px))] [--bottom-sheet-radius:calc(var(--radius)+--spacing(5))]",
            "[--sheet-available:calc(100%-env(safe-area-inset-top)-16px-var(--bottom-sheet-inset))]",
            fullScreen &&
              "[--bottom-sheet-bar-top:calc(env(safe-area-inset-top)+--spacing(2))] [--bottom-sheet-bottom-radius:0px] [--bottom-sheet-gap:0px] [--bottom-sheet-inset:var(--drawer-keyboard-inset,0px)] [--bottom-sheet-radius:clamp(0px,calc((env(safe-area-inset-top)-20px)*2),calc(var(--radius)+--spacing(5)))] [--sheet-available:calc(100%-var(--bottom-sheet-inset))]",
            fullHeight || fullScreen || hasSnapPoints
              ? "h-(--sheet-available) max-h-(--sheet-available)"
              : "h-(--drawer-height,auto) max-h-[min(var(--sheet-available),calc(75dvh-var(--bottom-sheet-inset)))]",
            "[--peek:1rem] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))] [--stack-step:0.05]",
            "data-ending-style:transform-(--closed-transform) data-starting-style:transform-(--closed-transform) data-ending-style:data-nested-drawer-swiping:duration-[calc(var(--drawer-swipe-strength)*500ms)] data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength)*500ms)] data-ending-style:opacity-[0.9999] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*500ms)] data-nested-drawer-swiping:duration-0 data-swiping:duration-0",
            "right-[max(var(--bottom-sheet-gap),env(safe-area-inset-right))] left-[max(var(--bottom-sheet-gap),env(safe-area-inset-left))] mx-auto max-w-[calc(var(--app-width)-2*var(--bottom-sheet-gap))]",
            "data-nested-drawer-open:h-(--stack-height)",
            "bottom-(--bottom-sheet-inset) origin-bottom [--closed-transform:translate3d(0,calc(100%+var(--bottom-sheet-inset)+32px),0)] [--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]",
            className,
          )}
          {...props}
        >
          {showSwipeHandle && (
            <BottomSheetSwipeHandle className={overlayHandle ? "absolute inset-x-0 top-0 z-20" : undefined} />
          )}
          <BottomSheetPrimitive.Content
            data-slot="bottom-sheet-content"
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-clip overscroll-contain rounded-[inherit] transition-opacity duration-300 ease-[cubic-bezier(0.45,1.005,0,1.005)] group-data-nested-drawer-open/bottom-sheet-popup:opacity-0 group-data-nested-drawer-swiping/bottom-sheet-popup:opacity-100 motion-reduce:transition-none",
            )}
          >
            {children}
          </BottomSheetPrimitive.Content>
        </BottomSheetPrimitive.Popup>
      </BottomSheetPrimitive.Viewport>
    </BottomSheetPortal>
  );
}
const GLASS_BLUR_LAYERS = [
  "backdrop-blur-[2px] mask-[linear-gradient(to_bottom,black_30%,transparent)]",
  "backdrop-blur-[4px] mask-[linear-gradient(to_bottom,black_15%,transparent_70%)]",
  "backdrop-blur-[8px] mask-[linear-gradient(to_bottom,black,transparent_45%)]",
];

function BottomSheetGlass({ below = false, className, ...props }: React.ComponentProps<"span"> & { below?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-below={below || undefined}
      className={cn("pointer-events-none absolute inset-x-0", below ? "top-full h-8" : "inset-y-0", className)}
      {...props}
    >
      {GLASS_BLUR_LAYERS.map((layer) => (
        <span className={cn("absolute inset-0", !below && "rounded-t-(--bottom-sheet-radius)", layer)} key={layer} />
      ))}
      <span
        className={cn(
          "absolute inset-0 bg-linear-to-b to-transparent",
          below ? "from-surface" : "rounded-t-(--bottom-sheet-radius) from-surface/50",
        )}
      />
    </span>
  );
}

function BottomSheetHeader({
  children,
  className,
  closeSide = "right",
  glass = false,
  ...props
}: React.ComponentProps<"div"> & { closeSide?: "left" | "right"; glass?: boolean | "below" }) {
  const below = glass === "below";
  return (
    <div
      data-slot="bottom-sheet-header"
      className={cn(
        "flex shrink-0 flex-col gap-0.5 px-5 pt-4 pb-0 group-data-[swipe-axis=y]/bottom-sheet-popup:text-center md:text-left",
        glass ? "sticky top-0 z-10" : "relative",
        glass === true && "min-h-[calc(var(--bottom-sheet-bar-top)+var(--toolbar-height))]",
        glass !== true && "[&>[data-slot=bottom-sheet-title]]:pr-11",
        below && "bg-surface",
        className,
      )}
      {...props}
    >
      {glass ? <BottomSheetGlass below={below} className="-z-10" data-slot="bottom-sheet-glass" /> : null}
      <BottomSheetCloseButton
        label="닫기"
        className={cn(
          glass === true ? "top-(--bottom-sheet-bar-top)" : "top-2",
          closeSide === "left" && "right-auto left-5",
        )}
      />
      {children}
    </div>
  );
}
function BottomSheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bottom-sheet-footer"
      className={cn("mt-auto flex shrink-0 flex-col gap-2 px-5 pt-4 pb-5", className)}
      {...props}
    />
  );
}
function BottomSheetTitle({ className, ...props }: BottomSheetPrimitive.Title.Props) {
  return (
    <BottomSheetPrimitive.Title
      data-slot="bottom-sheet-title"
      className={cn("font-medium text-base text-foreground", className)}
      {...props}
    />
  );
}
function BottomSheetDescription({ className, ...props }: BottomSheetPrimitive.Description.Props) {
  return (
    <BottomSheetPrimitive.Description
      data-slot="bottom-sheet-description"
      className={cn("text-balance text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}
function BottomSheetCloseButton({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn("absolute right-3 z-10", className)}>
      <BottomSheetClose render={<LiquidGlassButton aria-label={label} shape="circle" />}>
        <XIcon aria-hidden="true" />
      </BottomSheetClose>
    </div>
  );
}
export const BottomSheet = Object.assign(BottomSheetRoot, {
  Close: BottomSheetClose,
  CloseButton: BottomSheetCloseButton,
  Content: BottomSheetContent,
  Description: BottomSheetDescription,
  Footer: BottomSheetFooter,
  Header: BottomSheetHeader,
  Overlay: BottomSheetOverlay,
  Portal: BottomSheetPortal,
  SwipeHandle: BottomSheetSwipeHandle,
  Title: BottomSheetTitle,
  Trigger: BottomSheetTrigger,
  VirtualKeyboardProvider: BottomSheetVirtualKeyboardProvider,
});
