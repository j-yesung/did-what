"use client";

import { type ReactNode, useRef } from "react";

export function PlacePickerScrollArea({ children }: { children: ReactNode }) {
  const fadeRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative -mt-3 min-h-0 min-w-0 flex-1">
      <div
        className="h-full overflow-y-auto overflow-x-hidden overscroll-contain pt-4 pb-(--location-footer-fade)"
        onScroll={(event) => {
          if (fadeRef.current) {
            fadeRef.current.style.opacity = String(Math.min(1, Math.max(0, event.currentTarget.scrollTop / 16)));
          }
        }}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        ref={fadeRef}
        className="pointer-events-none absolute inset-x-0 top-0 h-(--location-list-fade) bg-linear-to-b from-surface to-transparent opacity-0"
      />
    </div>
  );
}
