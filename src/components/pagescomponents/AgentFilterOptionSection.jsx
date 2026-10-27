"use client";

import { FiLoader, FiX } from "react-icons/fi";
import { BiSearchAlt2 } from "react-icons/bi";
import { useTranslation } from "../context/TranslationContext";

/**
 * Searchable, paginated selectable-chip list for one agent-filter-options field
 * (service_areas / languages / property_categories) — search input filters
 * via the field-scoped API, selected chips accumulate via a numbered "+N more"
 * chip. Rendered inside an AccordionContent by the caller — no own title.
 */
const AgentFilterOptionSection = ({
  searchPlaceholder,
  search,
  options,
  total,
  isLoading,
  hasMore,
  onSearchChange,
  onClearSearch,
  onLoadMore,
  selectedValues,
  onToggle,
  getOptionKey,
  getOptionLabel,
}) => {
  const t = useTranslation();
  const remaining = total != null ? Math.max(total - options.length, 0) : null;

  return (
    <div>
      <div className="primaryBackgroundBg newBorderColor mb-4 flex items-center gap-2 rounded-lg border p-2">
        <BiSearchAlt2 className="h-5 w-5 shrink-0 leadColor" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="leadColor min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label={t("clearFilter")}
            className="leadColor hover:brandColor shrink-0"
          >
            <FiX className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto pr-1">
        {options.length ? (
          options.map((option) => {
            const key = getOptionKey(option);
            const isSelected = selectedValues.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggle(key)}
                aria-pressed={isSelected}
                className={`rounded-full border-[0.5px] px-3 py-1 text-sm font-medium transition-colors ${isSelected
                  ? "primaryBg border-transparent text-white"
                  : "newBorderColor leadColor bg-white hover:primaryBgLight12"
                  }`}
              >
                {getOptionLabel(option)}
              </button>
            );
          })
        ) : !isLoading ? (
          <p className="text-xs leadColor">{t("noOptionsAvailable")}</p>
        ) : null}
        {isLoading ? (
          <div className="flex w-full justify-center">
            <FiLoader className="my-2 h-5 w-5 animate-spin leadColor" aria-label={t("loading")} />
          </div>
        ) : (
          hasMore && (
            <button
              type="button"
              onClick={onLoadMore}
              className="primaryBgLight08 primaryColor newBorderColor rounded-full border-[0.5px] px-3 py-1 text-sm font-medium transition-colors hover:primaryBg hover:text-white"
            >
              +{remaining} {t("more")}
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default AgentFilterOptionSection;
