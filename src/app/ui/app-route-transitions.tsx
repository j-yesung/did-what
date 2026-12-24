"use client";

import { type ReactNode, useState } from "react";

import { Ssgoi, type SsgoiConfig, type SsgoiFramework, SsgoiLayoutBoundary } from "@ssgoi/react";
import { drill, IntegratorProvider, type MultiAnimation, type PhysicsOptions } from "@ssgoi/react/view-transitions";
import { useReducedMotion } from "motion/react";
import { usePathname, useSearchParams } from "next/navigation";

import { DRILL_ROUTES, isDrill, isDrillPath, TAB_CREATE_ROUTES } from "@/app/model/drill-routes";
import { restoreTransitionScroll } from "@/shared/lib/navigation/use-scroll-restoration";
import { cn } from "@/shared/lib/utils";

const FORWARD_PHYSICS: PhysicsOptions = {
  spring: { stiffness: 380, damping: 36, restDelta: 0.005, restSpeed: 0.05 },
};

const BACKWARD_PHYSICS: PhysicsOptions = {
  spring: { stiffness: 500, damping: 37, restDelta: 0.005, restSpeed: 0.05 },
};

const withPhysics =
  (physics: PhysicsOptions) =>
  ({ animation }: { animation: MultiAnimation<"in" | "out"> }) => {
    for (const track of ["in", "out"] as const) {
      const screenAnimation = animation.select(track);
      for (const { element } of screenAnimation.getMotionTracks()) restoreTransitionScroll(element);
      screenAnimation.set({ integrator: IntegratorProvider.from(physics) });
    }
  };

const createConfig = (routes: typeof DRILL_ROUTES): SsgoiConfig => ({
  transitions: routes.map((route) => ({
    ...route,
    transition: drill(undefined, {
      override: { backward: withPhysics(BACKWARD_PHYSICS), forward: withPhysics(FORWARD_PHYSICS) },
    }),
  })),
});
const config = createConfig(DRILL_ROUTES);
const tabCreateConfig = createConfig(TAB_CREATE_ROUTES);
const reducedMotionConfig: SsgoiConfig = { transitions: [] };

const framework: SsgoiFramework = {
  useRoute() {
    const pathname = usePathname();
    return pathname ? { pathname } : null;
  },
};

export function AppRouteTransitions({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const fromTabBar = pathname === "/records/new" && searchParams?.get("from") === "tab-bar";
  const reduceMotion = useReducedMotion();
  const [visit, setVisit] = useState({
    pathname,
    from: null as string | null,
    fromTabBar,
    previousFromTabBar: false,
  });

  const changed = visit.pathname !== pathname;
  const from = changed ? visit.pathname : visit.from;
  const previousFromTabBar = changed ? visit.fromTabBar : visit.previousFromTabBar;
  const tabCreate = fromTabBar || previousFromTabBar;
  const routes = tabCreate ? TAB_CREATE_ROUTES : DRILL_ROUTES;
  const transitionConfig = tabCreate ? tabCreateConfig : config;

  if (changed || visit.fromTabBar !== fromTabBar) setVisit({ pathname, from, fromTabBar, previousFromTabBar });

  return (
    <div
      className={cn(
        "relative z-0 min-h-dvh overflow-x-clip [&[data-suppress-page-entrance]_main]:animate-none",
        isDrillPath(pathname) && "mx-auto w-full max-w-(--app-width)",
      )}
      data-suppress-page-entrance={isDrill(from, pathname, routes) || isDrill(pathname, from, routes) || undefined}
    >
      <Ssgoi config={reduceMotion ? reducedMotionConfig : transitionConfig} framework={framework}>
        <SsgoiLayoutBoundary>{children}</SsgoiLayoutBoundary>
      </Ssgoi>
    </div>
  );
}
