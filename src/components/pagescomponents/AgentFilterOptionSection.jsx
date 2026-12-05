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
      <div className="bg-background border-input mb-4 flex items-center gap-2 rounded-xl border p-2 focus-within:ring-2 focus-within:ring-ring">
        <BiSearchAlt2 className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label={t("clearFilter")}
            className="text-muted-foreground hover:text-foreground shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FiX className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto pe-1">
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
                className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                  ? "bg-primary border-transparent text-primary-foreground"
                  : "border-border text-foreground bg-card hover:bg-primary/10"
                  }`}
              >
                {getOptionLabel(option)}
              </button>
            );
          })
        ) : !isLoading ? (
          <p className="text-xs text-muted-foreground">{t("noOptionsAvailable")}</p>
        ) : null}
        {isLoading ? (
          <div className="flex w-full justify-center">
            <FiLoader className="my-2 h-5 w-5 animate-spin text-muted-foreground" aria-label={t("loading")} />
          </div>
        ) : (
          hasMore && (
            <button
              type="button"
              onClick={onLoadMore}
              className="bg-primary/10 text-primary border-border rounded-full border px-3 py-1 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
