"use client";

import { type RefObject, useLayoutEffect } from "react";

import { getPageNavigation } from "./page-navigation";

const scrollPositions = new Map<string, number>();
const scrollContainers = new WeakMap<HTMLElement, number>();

export const restoreTransitionScroll = (screen: HTMLElement) => {
  for (const container of screen.querySelectorAll<HTMLElement>("[data-restore-scroll]")) {
    const position = scrollContainers.get(container);
    if (position !== undefined) container.scrollTop = position;
  }
};

export const useScrollRestoration = (containerRef: RefObject<HTMLDivElement | null>, enabled = true) => {
  useLayoutEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const key = window.location.pathname + window.location.search;
    if (getPageNavigation(window).traversal) container.scrollTop = scrollPositions.get(key) ?? 0;

    scrollContainers.set(container, container.scrollTop);
    const save = () => {
      scrollPositions.set(key, container.scrollTop);
      scrollContainers.set(container, container.scrollTop);
    };
    container.addEventListener("scroll", save, { passive: true });

    return () => container.removeEventListener("scroll", save);
  }, [containerRef, enabled]);
};
