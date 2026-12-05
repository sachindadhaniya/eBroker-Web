"use client";
import { useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useTranslation } from "@/components/context/TranslationContext";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import { PropertyCategoryCardSkeleton } from "@/components/skeletons";

const CategoryTile = ({ category, isSelected, onSelect }) => {
    const name = category.translated_name || category.category;
    return (
        <button
            type="button"
            onClick={() => onSelect(category)}
            aria-pressed={isSelected}
            className={`h-16 w-full p-2 rounded-xl border transition-all duration-150 inline-flex items-center gap-3 sm:gap-4 text-start overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                    ? "primaryBg primaryBorderColor text-white shadow-soft-sm"
                    : "bg-card border-border hover:border-primary/40 hover:bg-muted/50 text-foreground"
            }`}
        >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? "bg-white/15" : "bg-muted"}`}>
                <div className="w-6 h-6 flex items-center justify-center">
                    <ImageWithPlaceholder src={category.image} alt={name} className="w-6 h-6 object-contain" />
                </div>
            </div>
            <div className="flex flex-col justify-center items-start overflow-hidden min-w-0 flex-1">
                <span className={`font-semibold text-sm sm:text-base truncate w-full ${isSelected ? "text-white" : "text-foreground"}`}>{name}</span>
            </div>
        </button>
    );
};

// Matches the fetch limit of the categories API, so each page of tiles is one batch
const PAGE_SIZE = 12;
const SWIPE_THRESHOLD_PX = 50;

const PagerArrow = ({ direction, disabled, onClick, label }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        className="w-9 h-9 rounded-full border border-border bg-card text-foreground flex items-center justify-center transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
        {direction === "prev" ? <FiChevronLeft className="w-5 h-5 rtl:rotate-180" aria-hidden="true" /> : <FiChevronRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />}
    </button>
);

const CategoryTiles = ({ categories = [], isLoading, selectedCategory, onSelect, hasMore = false, isLoadingMore = false, onLoadMore }) => {
    const t = useTranslation();
    const [page, setPage] = useState(0);
    const touchStartX = useRef(null);

    const loadedPages = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));
    // The extra dot stands for a batch that is not fetched yet
    const totalPages = loadedPages + (hasMore ? 1 : 0);
    const currentPage = Math.min(page, totalPages - 1);
    const visible = categories.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
    const showPager = !isLoading && (categories.length > PAGE_SIZE || hasMore);

    const handleGoToPage = async (target) => {
        if (target < 0 || target >= totalPages || isLoadingMore) return;
        if (target >= loadedPages) {
            await onLoadMore?.();
        }
        setPage(target);
    };

    const handleTouchEnd = (event) => {
        if (touchStartX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
        // A swipe left shows the next page; right-to-left layouts mirror it
        const isRtl = document.documentElement.dir === "rtl";
        const forward = isRtl ? delta > 0 : delta < 0;
        handleGoToPage(currentPage + (forward ? 1 : -1));
    };

    return (
        <div className="w-full flex flex-col gap-3 sm:gap-4">
            <div
                className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4"
                onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }}
                onTouchEnd={handleTouchEnd}
            >
                {isLoading ? (
                    <PropertyCategoryCardSkeleton count={10} />
                ) : (
                    visible.map((category) => (
                        <CategoryTile
                            key={category.id}
                            category={category}
                            isSelected={Boolean(selectedCategory && selectedCategory.id === category.id)}
                            onSelect={onSelect}
                        />
                    ))
                )}
            </div>
            {showPager && (
                <div className="w-full flex items-center justify-center gap-4" role="group" aria-label={t("categories")}>
                    <PagerArrow direction="prev" label={t("previous")} disabled={currentPage === 0 || isLoadingMore} onClick={() => handleGoToPage(currentPage - 1)} />
                    <div className="flex items-center gap-2">
                        {Array.from({ length: totalPages }).map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleGoToPage(index)}
                                disabled={isLoadingMore}
                                aria-label={`${t("page")} ${index + 1}`}
                                aria-current={index === currentPage}
                                className={`h-2 rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${index === currentPage ? "w-6 primaryBg" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"}`}
                            />
                        ))}
                    </div>
                    <PagerArrow direction="next" label={t("next")} disabled={currentPage >= totalPages - 1 || isLoadingMore} onClick={() => handleGoToPage(currentPage + 1)} />
                </div>
            )}
        </div>
    );
};

export default CategoryTiles;
