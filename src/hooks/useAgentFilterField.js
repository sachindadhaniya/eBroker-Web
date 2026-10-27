"use client";

import { useEffect, useRef, useState } from "react";
import { getAgentFilterOptionsApi } from "@/api/apiRoutes";

const PAGE_LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 400;

/**
 * Search + "Load more" pagination for one agent-filter-options field
 * (service_areas / languages / property_categories).
 *
 * Starts from `topOptions`/`topTotal` (the single combined offset/limit call's
 * per-field section) until the user searches or loads more — at that point it
 * switches to the field-scoped paginated endpoint (`field` + search/offset/limit)
 * and stays there, appending onto whatever was already shown.
 */
export const useAgentFilterField = (field, { topOptions = [], topTotal = null } = {}) => {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [isPaginated, setIsPaginated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  const fetchPage = async (nextOffset, searchTerm, baseItems) => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    try {
      const res = await getAgentFilterOptionsApi({
        field,
        search: searchTerm,
        offset: nextOffset,
        limit: PAGE_LIMIT,
      });
      if (requestId !== requestIdRef.current) return;
      const options = res?.data?.options || [];
      setItems([...baseItems, ...options]);
      setTotal(res?.data?.total ?? baseItems.length + options.length);
      setIsPaginated(true);
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  };

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const onSearchChange = (value) => {
    setSearch(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchPage(0, value, []);
    }, SEARCH_DEBOUNCE_MS);
  };

  // Local-only revert — no refetch — so clearing feels instant.
  const onClearSearch = () => {
    clearTimeout(debounceRef.current);
    setSearch("");
    setIsPaginated(false);
    setItems([]);
    setTotal(null);
  };

  const onLoadMore = () => {
    const baseItems = isPaginated ? items : topOptions;
    fetchPage(baseItems.length, search, baseItems);
  };

  const options = isPaginated ? items : topOptions;
  const effectiveTotal = isPaginated ? total : topTotal;
  const hasMore = effectiveTotal !== null && options.length < effectiveTotal;

  return {
    search,
    options,
    total: effectiveTotal,
    isLoading,
    hasMore,
    onSearchChange,
    onClearSearch,
    onLoadMore,
  };
};
