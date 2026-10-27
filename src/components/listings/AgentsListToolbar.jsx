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
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold brandColor text-center max-w-3xl leading-snug">
        {t("meetOurTopAgentsHeading")}
      </h2>

      <div className="w-full bg-white border-[1.5px] newBorderColor rounded-lg flex flex-col sm:flex-row gap-4 sm:gap-6 items-center p-4">
        <span className="shrink-0 text-sm font-bold brandColor whitespace-nowrap">
          {itemCount > 0
            ? `${t("showing")} 1-${itemCount} ${t("of")} ${totalItems} ${t("results")}`
            : t("noResultsFound")}
        </span>

        <div className="w-full flex-1 flex items-center gap-3">
          <div className="flex-1 min-w-0 flex items-center gap-2 primaryBackgroundBg newBorderColor border-[1.5px] rounded px-4 py-3">
            <FiSearch className="w-5 h-5 leadColor shrink-0" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder={t("search")}
              aria-label={t("search")}
              className="w-full bg-transparent text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label={t("clearFilter")}
                className="shrink-0 leadColor hover:brandColor"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter button grouped with the grid/list toggle, its own centered row on mobile */}
        <div className="shrink-0 flex items-center gap-3">
          <button
            type="button"
            onClick={onFilterClick}
            aria-label={t("filter")}
            title={t("filter")}
            className="relative shrink-0 border-[1.5px] brandBorder p-3 rounded-lg brandColor hover:bg-gray-50"
          >
            <FiFilter className="w-5 h-5" />
            {isAnyFilterApplied && (
              <span className="absolute -top-1 -right-1 rtl:right-auto rtl:-left-1 w-2.5 h-2.5 rounded-full primaryBg border border-white" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setViewType("grid")}
            aria-label={t("gridView")}
            title={t("gridView")}
            className={`p-3 rounded flex items-center justify-center ${viewType === "grid" ? "primaryBg text-white shadow-lg" : "border-[1.5px] newBorderColor brandColor hover:bg-gray-50"}`}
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
              className={`p-3 rounded flex items-center justify-center ${viewType === "list" ? "primaryBg text-white shadow-lg" : "border-[1.5px] newBorderColor brandColor hover:bg-gray-50"}`}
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
