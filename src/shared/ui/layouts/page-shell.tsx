"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

import { usePathname } from "next/navigation";

import { getAppPathname } from "@/shared/lib/navigation/app-pathname";
import { getPageNavigation } from "@/shared/lib/navigation/page-navigation";
import { cn } from "@/shared/lib/utils";

type PageShellProps = {
  children: ReactNode;
  className?: string;
  withBottomNavigation?: boolean;
  tabEntrance?: boolean;
};

let clientNavigated = false;

export function PageShell({
  children,
  className,
  withBottomNavigation = false,
  tabEntrance = withBottomNavigation,
}: PageShellProps) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const [entersByNavigation] = useState(() => clientNavigated);

  useEffect(() => {
    clientNavigated = true;
  }, []);

  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main || getAppPathname() !== pathname) return;
    const navigation = getPageNavigation(window);

    main.style.animation = navigation.traversal ? "none" : "";
    if (!withBottomNavigation) window.scrollTo(0, 0);
  }, [pathname, withBottomNavigation]);

  return (
    <main
      ref={mainRef}
      className={cn(
        "mx-auto flex min-h-(--screen-height) w-full max-w-(--app-width) flex-col gap-(--page-gap) bg-background px-5 pt-(--page-top)",
        withBottomNavigation ? "pb-(--nav-clearance)" : "pb-[calc(24px+env(safe-area-inset-bottom))]",
        entersByNavigation &&
          (tabEntrance
            ? "motion-safe:animate-[tab-content-enter_360ms_cubic-bezier(0.2,0,0,1)_both]"
            : "motion-safe:animate-[screen-content-enter_280ms_cubic-bezier(0.2,0,0,1)_both]"),
        className,
      )}
    >
      {children}
    </main>
  );
}
