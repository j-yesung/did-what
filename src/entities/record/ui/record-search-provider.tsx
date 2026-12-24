"use client";

import type { KeyboardEvent } from "react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { usePathname, useSearchParams } from "next/navigation";

import { useDebouncedSearch } from "@/shared/lib/use-debounced-search";

import { parseRecordFilters, readRecordQuery } from "../model/list/record-filters";
import {
  applyRecordSearch,
  beginRecordSearch,
  clearRecordSearch,
  resetRecordSearch,
} from "../model/list/record-search";

const useSearchState = () => {
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params?.toString() ?? "";
  const records = pathname === "/records";
  const places = pathname === "/places";
  const [placeOpen, setPlaceOpen] = useState(false);
  const initialLocation = useRef({ searchable: records });
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const initial = initialLocation.current;
    if (navigation?.type === "reload" && initial.searchable) {
      resetRecordSearch(window.history, window.location.search, window.location.pathname);
    }
  }, []);
  const query = records ? readRecordQuery(params) : "";
  const active = records && Boolean(params?.has("search") || query);
  const [collapsed, setCollapsed] = useState(false);
  const open = places ? placeOpen : active && !collapsed;
  const [draft, setDraft] = useState(query);
  const nextQuery = parseRecordFilters({ q: draft }).query;
  const [synced, setSynced] = useState({ pathname, query });
  if (synced.pathname !== pathname || synced.query !== query) {
    if (synced.pathname !== pathname) setPlaceOpen(false);
    setSynced({ pathname, query });
    if (synced.pathname !== pathname || nextQuery !== query) setDraft(query);
  }
  const [width, setWidth] = useState<number | string>("100cqw");
  const rowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useDebouncedSearch(records && open && !params?.has("recordDetail") ? nextQuery : query, query, (value) => {
    applyRecordSearch(window.history, search, value);
  });
  useEffect(() => {
    if (!open && document.activeElement === inputRef.current) triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  const openSearch = () => {
    setCollapsed(false);
    if (places) setPlaceOpen(true);
    else if (!open) setDraft(query);
    const row = rowRef.current;
    if (row) {
      const style = getComputedStyle(row);
      setWidth(row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    }
    if (records && !active) beginRecordSearch(window.history, search);
    inputRef.current?.focus({ preventScroll: true });
  };
  const closeSearch = () => {
    setCollapsed(false);
    if (places) {
      setPlaceOpen(false);
      setDraft("");
    } else clearRecordSearch(window.history, search);
    triggerRef.current?.focus({ preventScroll: true });
  };
  const collapseSearch = useCallback(() => {
    setPlaceOpen(false);
    setCollapsed(true);
    inputRef.current?.blur();
  }, []);
  useEffect(() => {
    if (!open) return;
    const handleOutsidePress = (event: PointerEvent) => {
      const row = rowRef.current;
      if (row && !event.composedPath().includes(row)) collapseSearch();
    };
    document.addEventListener("pointerdown", handleOutsidePress, true);
    window.addEventListener("scroll", collapseSearch, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePress, true);
      window.removeEventListener("scroll", collapseSearch);
    };
  }, [open, collapseSearch]);
  const clearDraft = () => {
    setDraft("");
    inputRef.current?.focus({ preventScroll: true });
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") return closeSearch();
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (places) inputRef.current?.blur();
    else if (nextQuery !== query) applyRecordSearch(window.history, search, nextQuery);
  };
  return {
    query,
    draft,
    setDraft,
    open,
    active,
    collapseSearch,
    searchable: records || places,
    places,
    rowRef,
    inputRef,
    triggerRef,
    openSearch,
    closeSearch,
    clearDraft,
    handleKeyDown,
    handleWidthSettled: () => {
      if (open) setWidth("100cqw");
    },
    width: open ? width : "auto",
  };
};
const SearchContext = createContext<ReturnType<typeof useSearchState> | null>(null);
export function RecordSearchProvider({ children }: { children: ReactNode }) {
  const value = useSearchState();
  return <SearchContext value={value}>{children}</SearchContext>;
}
export const useRecordSearch = () => {
  const value = useContext(SearchContext);
  if (!value) throw new Error("RecordSearchProvider is required");
  return value;
};
