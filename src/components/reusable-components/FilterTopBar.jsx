"use client"
import React from 'react'
import { FiGrid, FiList } from 'react-icons/fi'
import { FaFilter } from 'react-icons/fa'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useTranslation } from '@/components/context/TranslationContext'
import { Button } from '@/components/ui/button'
import { IoFilterSharp } from 'react-icons/io5'

const FilterTopBar = ({
    itemCount = 0,
    totalItems = 0,
    viewType = 'grid',
    setViewType,
    sortBy = 'newest',
    setSortBy,
    onOpenFilters,
    showFilterButton = true,
    showItemCount = true,
    showSortBy = true,
    showViewToggle = true,
}) => {
    // Translation hook for localization
    const t = useTranslation()

    // Handle sort change
    const handleSortChange = (value) => {
        setSortBy(value)
    }

    return (
        <div className="w-full flex flex-wrap justify-between items-center gap-3 py-2 text-card-foreground mb-3">
            {/* Left side: Property Count */}
            {showItemCount && (
                <div className="text-foreground font-medium">
                    <span className="text-base md:text-xl tracking-tight font-bold">
                        {itemCount > 0
                            ? `${t("showing")} 1-${itemCount} ${t("of")} ${totalItems} ${t("results")}`
                            : t("noResultsFound") || "No results found"
                        }
                    </span>
                </div>
            )}

            {/* Right side: Filter Button, Sort and View Type */}
            <div className="flex flex-wrap sm:justify-end items-center gap-2">
                {/* Filter Button - Visible based on prop */}
                {showFilterButton && onOpenFilters && (
                    <Button
                        variant="outline"
                        onClick={onOpenFilters}
                        className="flex items-center gap-2 xl:hidden rounded-xl"
                        aria-label={t("filterProperties")}
                    >
                        <IoFilterSharp className="w-4 h-4" />
                        <span>{t("filter")}</span>
                    </Button>
                )}

                {/* Sort By Dropdown */}
                {showSortBy && (
                    <div className="flex justify-evenly items-center gap-3 min-w-[120px]">
                        <span className="hidden md:inline text-sm text-nowrap brandColor font-medium">
                            {t("sortBy")} :
                        </span>
                        <Select value={sortBy} onValueChange={handleSortChange}>
                            <SelectTrigger aria-label={t('sortBy')} className="w-fit max-w-[190px] flex gap-2 bg-background rounded-lg">
                                <SelectValue placeholder={t("sortBy")} />
                            </SelectTrigger>
                            <SelectContent className='max-w-max'>
                                <SelectItem value="newest">{t("newest")}</SelectItem>
                                <SelectItem value="oldest">{t("oldest")}</SelectItem>
                                <SelectItem value="price_high">{t("priceHighToLow")}</SelectItem>
                                <SelectItem value="price_low">{t("priceLowToHigh")}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {/* View Type Switcher */}
                {showViewToggle && (
                    <div className="flex items-center gap-1 p-1 rounded-xl border border-brand/20 bg-blue-50/60 dark:bg-slate-900">
                        <button
                            className={`p-2 rounded-lg group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all ${
                              viewType === 'grid'
                                ? 'bg-brand text-white shadow-sm'
                                : 'bg-transparent text-slate-500 hover:bg-brand/10 hover:text-brand'
                            }`}
                            aria-pressed={viewType === 'grid'}
                            onClick={() => setViewType('grid')}
                            aria-label={t("gridView") || "Grid View"}
                        >
                            <FiGrid className='w-5 h-5' />
                        </button>
                        <button
                            className={`p-2 rounded-lg group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all ${
                              viewType === 'list'
                                ? 'bg-brand text-white shadow-sm'
                                : 'bg-transparent text-slate-500 hover:bg-brand/10 hover:text-brand'
                            }`}
                            aria-pressed={viewType === 'list'}
                            onClick={() => setViewType('list')}
                            aria-label={t("listView") || "List View"}
                        >
                            <FiList className='w-5 h-5' />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default FilterTopBar