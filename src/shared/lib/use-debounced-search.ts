import { useEffect, useEffectEvent } from "react";

export const useDebouncedSearch = (draft: string, query: string, onSearch: (value: string) => void) => {
  const search = useEffectEvent(onSearch);
  useEffect(() => {
    if (draft === query) return;
    if (!draft) {
      search("");
      return;
    }
    const timer = window.setTimeout(() => search(draft), 300);
    return () => window.clearTimeout(timer);
  }, [draft, query]);
};
