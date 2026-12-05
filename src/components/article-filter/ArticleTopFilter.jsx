"use client"

import React, { useState } from 'react'
import { FiGrid, FiList } from 'react-icons/fi'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useTranslation } from '@/components/context/TranslationContext'

const ArticleTopFilter = ({
    itemCount = 16,
    totalItems = 53,
    viewType = 'grid',
    setViewType,
    sortBy = 'newest',
    setSortBy,
}) => {
    // Translation hook for localization
    const t = useTranslation()

    // Handle sort change
    const handleSortChange = (value) => {
        setSortBy(value)
    }

    return (
        <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 p-4 bg-card text-card-foreground rounded-2xl shadow-card border border-border">
            {/* Left side: Property Count */}
            <div className="text-foreground font-medium">
                {itemCount > 0
                    ? `${itemCount} ${t("propertiesFound") || "Properties Found"} ${totalItems > itemCount ? `${t("of") || "of"} ${totalItems}` : ''}`
                    : t("noPropertiesFoundShort") || "No properties found"
                }
            </div>

            {/* Right side: Sort and View Type */}
            <div className="flex items-center gap-4">
                {/* Sort By Dropdown */}
                <div className="min-w-[140px]">
                    <Select value={sortBy} onValueChange={handleSortChange}>
                        <SelectTrigger className="w-full rounded-xl border-input bg-background text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                            <SelectValue placeholder={t("sortBy") || "Sort By"} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">{t("newest") || "Newest"}</SelectItem>
                            <SelectItem value="oldest">{t("oldest") || "Oldest"}</SelectItem>
                            <SelectItem value="price_high">{t("priceHighToLow") || "Price: High to Low"}</SelectItem>
                            <SelectItem value="price_low">{t("priceLowToHigh") || "Price: Low to High"}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* View Type Switcher */}
                <div className="flex items-center rounded-xl border border-border bg-muted/40 overflow-hidden">
                    <button
                        type="button"
                        className={`p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${viewType === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                        onClick={() => setViewType('grid')}
                        aria-label={t("gridView") || "Grid View"}
                    >
                        <FiGrid size={18} />
                    </button>
                    <button
                        type="button"
                        className={`p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${viewType === 'list' ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                        onClick={() => setViewType('list')}
                        aria-label={t("listView") || "List View"}
                    >
                        <FiList size={18} />
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ArticleTopFilter