"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiSearch, FiFilter, FiGrid, FiList, FiX } from "react-icons/fi";
import { useTranslation } from "../context/TranslationContext";

const SEARCH_DEBOUNCE_MS = 800;

const AgentsListToolbar = ({
  itemCount = 0,
  totalItems = 0,
  viewType = "grid",
  setViewType,
  onSearchChange,
  onFilterClick,
  isAnyFilterApplied = false,
  isMobile = false,
  initialSearch = "",
}) => {
  const t = useTranslation();
  const [search, setSearch] = useState(initialSearch);
  const [prevInitialSearch, setPrevInitialSearch] = useState(initialSearch);
  const debounceRef = useRef(null);

  // Stays in sync with an external reset (e.g. Clear Filters resetting search too) — adjusted
  // during render rather than in an effect, so it can't lag a frame behind. A no-op most of the
  // time since this equals what the debounce below already committed upstream.
  if (initialSearch !== prevInitialSearch) {
    setPrevInitialSearch(initialSearch);
    setSearch(initialSearch);
  }

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearchChange?.(value.trim());
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleClearSearch = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearch("");
    onSearchChange?.("");
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center gap-6 mb-8">
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight text-center max-w-3xl leading-snug">
        {t("meetOurTopAgentsHeading")}
      </h2>

      <div className="w-full bg-card border border-border rounded-2xl shadow-card flex flex-col sm:flex-row gap-4 sm:gap-5 items-center p-4 sm:p-5">
        <span className="shrink-0 text-sm font-semibold text-foreground whitespace-nowrap">
          {itemCount > 0
            ? `${t("showing")} 1-${itemCount} ${t("of")} ${totalItems} ${t("results")}`
            : t("noResultsFound")}
        </span>

        <div className="w-full flex-1 flex items-center gap-3">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 bg-background border border-input rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-ring focus-within:border-primary transition-all duration-200">
            <FiSearch className="w-5 h-5 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder={t("search")}
              aria-label={t("search")}
              className="w-full bg-transparent text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label={t("clearFilter")}
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter button grouped with the grid/list toggle, its own centered row on mobile */}
        <div className="shrink-0 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onFilterClick}
            aria-label={t("filter")}
            title={t("filter")}
            className="relative shrink-0 border border-border bg-background p-3 rounded-xl text-foreground hover:bg-accent hover:text-accent-foreground transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FiFilter className="w-5 h-5" />
            {isAnyFilterApplied && (
              <span className="absolute -top-1 -end-1 w-2.5 h-2.5 rounded-full primaryBg border-2 border-card" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setViewType("grid")}
            aria-label={t("gridView")}
            title={t("gridView")}
            className={`p-3 rounded-xl flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${viewType === "grid" ? "primaryBg text-white shadow-soft-md" : "border border-border bg-background text-foreground hover:bg-accent"}`}
          >
            <FiGrid className="w-5 h-5" />
          </button>
          {/* List view isn't offered on mobile — only grid fits there */}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setViewType("list")}
              aria-label={t("listView")}
              title={t("listView")}
              className={`p-3 rounded-xl flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${viewType === "list" ? "primaryBg text-white shadow-soft-md" : "border border-border bg-background text-foreground hover:bg-accent"}`}
            >
              <FiList className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentsListToolbar;
