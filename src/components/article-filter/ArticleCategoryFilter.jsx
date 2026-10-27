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
    <div className="primaryBackgroundBg rounded-lg p-4 md:rounded-2xl">
      <h2 className="mb-6 text-xl font-bold">
        {t("categories") || "Categories"}
      </h2>

      <div className="grid grid-cols-1 gap-4">
        {categoryList.map((category, idx) => {
          // General (id 0) means "no category filter" — send "" to the API, not 0.
          const isGeneral = category?.id === 0;
          const categoryIdToSelect = isGeneral ? "" : category?.id;
          const isSelected = isGeneral
            ? !selectedCategory
            : selectedCategory?.toString() === category?.id?.toString();

          return (
          <button
            key={category?.id}
            onClick={() => onCategorySelect(categoryIdToSelect)}
            className={`w-full rounded-lg bg-white px-5  py-4 text-left shadow-sm transition-colors ${isSelected ? "ring-2 ring-[var(--primary-color)]" : ""}`}
            aria-label={`Filter by ${category?.translated_name || category?.category}`}
            tabIndex="0"
            onKeyDown={(e) =>
              e.key === "Enter" && onCategorySelect(categoryIdToSelect)
            }
          >
            <div className="flex flex-wrap items-center justify-between">
              <span className="text-base text-gray-700">
                {String(idx + 1).padStart(2, "0")}. <span className="text-wrap">{category?.translated_name || category?.category}</span>
              </span>
              <span className="text-gray-500">
                ({category?.articles_count || 0})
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
