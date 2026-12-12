"use client";
import { useTranslation } from "@/components/context/TranslationContext";

const ArticleCategoryFilter = ({
  categories,
  onCategorySelect,
  selectedCategory,
}) => {
  const t = useTranslation();
  const categoryList = categories || [];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-card">
      <h2 className="mb-5 text-xl font-bold text-foreground">
        {t("categories") || "Categories"}
      </h2>

      <div className="grid grid-cols-1 gap-3">
        {categoryList.map((category, idx) => {
          // General (id 0) means "no category filter" — send "" to the API, not 0.
          const isGeneral = category?.id === 0;
          const categoryIdToSelect = isGeneral ? "" : category?.id;
          const isSelected = isGeneral
            ? !selectedCategory
            : selectedCategory?.toString() === category?.id?.toString();

          return (
          <button
            type="button"
            key={category?.id}
            onClick={() => onCategorySelect(categoryIdToSelect)}
            className={`w-full rounded-xl border px-4 py-3.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isSelected
                ? "border-primary bg-primary/10 text-primary font-semibold"
                : "border-border bg-background text-foreground hover:bg-muted/60"
            }`}
            aria-label={`Filter by ${category?.translated_name || category?.category}`}
            tabIndex="0"
            onKeyDown={(e) =>
              e.key === "Enter" && onCategorySelect(categoryIdToSelect)
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm sm:text-base">
                {String(idx + 1).padStart(2, "0")}. <span className="text-wrap">{category?.translated_name || category?.category}</span>
              </span>
              <span className="text-sm text-muted-foreground">
                ({Number.isFinite(Number(category?.articles_count)) ? Number(category.articles_count) : 0})
              </span>
            </div>
          </button>
          );
        })}
      </div>
    </div>
  );
};

export default ArticleCategoryFilter;
