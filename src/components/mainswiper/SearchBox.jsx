import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Label } from "@/components/ui/label";
import {
    Drawer,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { useTranslation } from '../context/TranslationContext';

import { getAdvancedFilterDataApi, getCategoriesApi } from '@/api/apiRoutes';
import { useRouter } from 'next/router';
import { FaRegClock } from 'react-icons/fa';
import { BiMapPin } from 'react-icons/bi';

import { IoClose, IoFilterSharp } from 'react-icons/io5';
import searchIcon from '@/assets/searchIcon.svg';
import Image from 'next/image';
import CustomLocationAutocomplete from '../location-search/CustomLocationAutocomplete';
import { extractAddressParts } from '@/utils/googlePlaces';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { categoriesFilterQueryDef } from '@/lib/siteQueries';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { useListingTypes } from '@/hooks/useListingTypes';
import { isPgListingType } from '@/utils/listingTypes';

const SearchBox = ({
    // Props for external state management - using flat structure (new)
    propertyType = 'All',
    selectedCategory = '',
    keywords = '',
    city = '',
    state = '',
    country = '',
    minPrice = '',
    maxPrice = '',
    postedSince = 'anytime',
    showAdvancedFilters = false,

    // Handler functions for flat structure (new)
    onPropertyTypeChange,
    onCategoryChange,
    onKeywordsChange,
    onCityChange,
    onStateChange,
    onCountryChange,
    onPostedSinceChange,
    onShowAdvancedFiltersChange,
    onApplyFilters,
    onClearFilters,

    // Legacy props for backward compatibility (old nested structure)
    locationInput = '',
    locationData = { formatted_address: '', city: '', state: '', country: '' },
    filters = { min_price: '', max_price: '', posted_since: 'anytime', amenities: [], nearbyPlaces: [] },
    onLocationInputChange,
    onLocationDataChange,

    // Optional props for customization
    showSearchButton = true,
    showFiltersButton = true,
    // When true, the Smart Filters control only reports the click through
    // onShowAdvancedFiltersChange and the parent renders the filter panel itself
    // (properties-on-map opens PropertySideFilter in a sheet). When false, the mobile
    // filter icon opens this box's own drawer of sell/rent, category and location.
    externalSmartFilters = false,
    className = ''
}) => {
    const t = useTranslation();
    const router = useRouter();
    const limit = 10;

    // Same queryKey Layout.jsx's fetchCategories uses on mount/language change (categoriesFilterQueryDef, limit 10) — this component renders alongside Layout on the homepage and previously fired its own independent get_categories request every load; sharing the key lets react-query dedupe them into one network call.
    const activeLocale = useActiveLocale();
    const categoriesQuery = useQuery(categoriesFilterQueryDef(limit, activeLocale));
    const { listingTypes } = useListingTypes();
    const extraSearchListingTypes = listingTypes.filter(
        (lt) => lt.show_in_search && lt.slug !== 'sell' && lt.slug !== 'rent'
    );

    // --- State for categories and facilities ---
    const [categories, setCategories] = useState(() => categoriesQuery.data?.data || []);
    const [offset, setOffset] = useState(0);
    const [hasMoreCategories, setHasMoreCategories] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isMobileView, setIsMobileView] = useState(false);
    const [activeIntentTab, setActiveIntentTab] = useState(propertyType === 'Rent' ? 'rent' : 'buy');

    // Track data loading state

    // Google Maps integration - removed, using custom autocomplete
    // const [mapsLoaded, setMapsLoaded] = useState(false);
    // const [mapsLoadError, setMapsLoadError] = useState(null);
    // const [loadingMaps, setLoadingMaps] = useState(true);
    // const autocompleteRef = useRef(null);

    // Resolve values with backward compatibility - new flat structure takes precedence
    const resolvedCity = city || locationData?.city || '';
    const resolvedState = state || locationData?.state || '';
    const resolvedCountry = country || locationData?.country || '';
    const resolvedMinPrice = minPrice || filters?.min_price || '';
    const resolvedMaxPrice = maxPrice || filters?.max_price || '';
    const resolvedLocationInput = locationInput || '';

    // Resolve handlers with backward compatibility
    const resolvedOnCityChange = onCityChange || ((value) => onLocationDataChange?.({ ...locationData, city: value }));
    const resolvedOnStateChange = onStateChange || ((value) => onLocationDataChange?.({ ...locationData, state: value }));
    const resolvedOnCountryChange = onCountryChange || ((value) => onLocationDataChange?.({ ...locationData, country: value }));
    const resolvedOnLocationInputChange = onLocationInputChange || (() => { });


    // Page 1 (offset 0) is owned by categoriesQuery above, deduped with Layout.jsx's fetchQuery for the same key; this stays a plain imperative fetch appended to local state for further pages only, same "page 1 via useQuery, further pages imperative" pattern as PropertySideFilter/ProjectSideFilter and PropertyList.jsx's own "load more".
    const fetchCategories = useCallback(async (currentOffset) => {
        if (currentOffset === 0) return;

        setIsLoadingMore(true);
        try {
            const response = await getCategoriesApi({
                limit: limit,
                offset: currentOffset
            });

            const newCategories = response?.data || [];
            const totalFromServer = response?.total;

            let nextCategoriesLength = 0;
            setCategories(prev => {
                const updated = [...prev, ...newCategories];
                nextCategoriesLength = updated.length;
                return updated;
            });

            if (typeof totalFromServer === 'number') {
                setHasMoreCategories(nextCategoriesLength < totalFromServer);
            } else {
                setHasMoreCategories(newCategories.length === limit);
            }

        } catch (error) {
            console.error("Error fetching categories:", error);
            setHasMoreCategories(false);
        } finally {
            setIsLoadingMore(false);
        }
    }, [limit]);

    // Resyncs local state whenever categoriesQuery's data changes (a genuine language change/new queryKey, or a background refetch) — only while still on page 1, since once "load more" has appended further pages, a background refetch here would otherwise silently drop them.
    useEffect(() => {
        if (offset > 0 || !categoriesQuery.data) return;
        const data = categoriesQuery.data?.data || [];
        const total = categoriesQuery.data?.total;
        setCategories(data);
        setHasMoreCategories(typeof total === 'number' ? data.length < total : data.length === limit);
    }, [categoriesQuery.data, offset, limit]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 767px)');
        const handleMediaChange = (event) => setIsMobileView(event.matches);

        setIsMobileView(mediaQuery.matches);
        mediaQuery.addEventListener('change', handleMediaChange);

        return () => mediaQuery.removeEventListener('change', handleMediaChange);
    }, []);

    // Handler for the 'Load More' button
    const handleLoadMoreCategories = async (event) => {
        // Prevent the select dropdown from closing when clicking the button
        event.stopPropagation();
        event.preventDefault();

        if (isLoadingMore || !hasMoreCategories) return;

        const nextOffset = offset + limit;
        setOffset(nextOffset);
        await fetchCategories(nextOffset);
    };

    // Handle place selection from custom autocomplete
    const handlePlaceSelect = (placeData, placeDetails) => {
        if (placeData) {
            const { city, state, country } = extractAddressParts(placeData.address_components);
            // Call the external handlers with flat structure
            resolvedOnCityChange(city);
            resolvedOnStateChange(state);
            resolvedOnCountryChange(country);
            // Also call legacy handler for backward compatibility
            resolvedOnLocationInputChange(placeData.formatted_address);
        }
    };

    // --- Options --- 
    const propertyTypeOptions = ['All', 'Sell', 'Rent'];

    // --- Handlers --- 
    const handleClearFiltersInternal = () => {
        // Call external clear handler
        onClearFilters?.();
    };

    const handleApplyFiltersInternal = () => {
        // Call external apply handler
        if (resolvedMinPrice !== '' && resolvedMaxPrice !== '' && Number(resolvedMinPrice) > Number(resolvedMaxPrice)) {
            toast.error(t("minPriceGreaterThanMaxPrice"));
            return;
        }
        onApplyFilters?.();
    };

    const renderFilterActions = () => (
        <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={handleClearFiltersInternal} className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl focus-visible:ring-2 focus-visible:ring-ring">
                {t('clear')}
            </Button>
            <Button onClick={handleApplyFiltersInternal} className="bg-primary text-primary-foreground hover:bg-primary/90 px-5 rounded-xl shadow-soft-xs focus-visible:ring-2 focus-visible:ring-ring">
                {t('applyFilter')}
            </Button>
        </div>
    );

    const renderBasicFilterFields = () => (
        <>
            {/* Property Type Select (Sell/Rent/All) */}
            <div className="lg:col-span-1">
                <Label htmlFor="propertyType" className="block text-sm font-medium text-foreground mb-1.5">{t('sellOrRent')}</Label>
                <Select value={propertyType} onValueChange={onPropertyTypeChange}>
                    <SelectTrigger id="propertyType" className="!shadow-none w-full bg-muted/60 dark:bg-muted/40 border border-input rounded-xl h-11 text-foreground focus-visible:ring-2 focus-visible:ring-ring text-sm md:text-base">
                        <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                        {propertyTypeOptions.map(option => (
                            <SelectItem key={option} value={option}>{t(option?.toLowerCase())}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            {/* Category Select */}
            <div className="lg:col-span-1">
                <Label htmlFor="category" className="block text-sm font-medium text-foreground mb-1.5">{t('category')}</Label>
                <Select value={selectedCategory} onValueChange={onCategoryChange}>
                    <SelectTrigger id="category" className="!shadow-none w-full bg-muted/60 dark:bg-muted/40 border border-input rounded-xl h-11 text-foreground focus-visible:ring-2 focus-visible:ring-ring text-sm md:text-base">
                        <SelectValue placeholder={t('selectCategory')} />
                    </SelectTrigger>
                    <SelectContent className='max-w-min'>
                        {/* Map existing categories */}
                        {categories?.length > 0 ? categories?.map(option => (
                            <SelectItem key={option?.id} value={option?.id}>{option?.translated_name || option?.category}</SelectItem>
                        )) : (
                            <SelectItem value="no-category-found" disabled>{t('noCategoriesFound')}</SelectItem>
                        )}
                        {/* 'Load More' button section */}
                        {hasMoreCategories && (
                            <div className="p-2 text-center border-t border-border mt-1">
                                <Button
                                    variant="link"
                                    onClick={handleLoadMoreCategories}
                                    disabled={isLoadingMore}
                                    className="text-sm h-auto p-0 disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center"
                                >
                                    {isLoadingMore ? (t('loading') || 'Loading...') : (t('loadMore') || 'Load More')}
                                </Button>
                            </div>
                        )}
                    </SelectContent>
                </Select>
            </div>
            {/* Location Input - Custom Autocomplete */}
            <div className="lg:col-span-1">
                <Label htmlFor="location" className="block text-sm font-medium text-foreground mb-1.5">{t('location') || 'Location'}</Label>
                <div className="relative">
                    <CustomLocationAutocomplete
                        value={resolvedCity || resolvedState || resolvedCountry || resolvedLocationInput || ''}
                        onChange={(e) => resolvedOnCityChange(e.target.value)}
                        onPlaceSelect={handlePlaceSelect}
                        placeholder={t('enterLocation')}
                        className="!shadow-none w-full text-sm md:text-base bg-muted/60 dark:bg-muted/40 border border-input text-foreground placeholder:text-muted-foreground rounded-xl h-11 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        debounceMs={1000}
                        maxResults={10}
                    />
                </div>
            </div>
        </>
    );

    return (
        // Outer container relative for positioning the dropdown
        <div className="relative w-full container">
            {/* --- Top Row Filters Container --- */}
            <div
                className={`bg-card text-card-foreground border border-border rounded-2xl shadow-card ${className} p-4 md:p-6 w-full relative z-10 transition-all duration-300 ease-in-out`}
            >
                {/* 99acres-Style Intent Tabs Row */}
                <div data-hero-tabs className="flex items-center overflow-x-auto no-scrollbar border-b border-border pb-2.5 mb-4 gap-1.5 sm:gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveIntentTab('buy');
                            onPropertyTypeChange?.('Sell');
                        }}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${(activeIntentTab === 'buy' || propertyType === 'Sell' || propertyType === '0') ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                    >
                        {t('buy') || 'Buy'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveIntentTab('rent');
                            onPropertyTypeChange?.('Rent');
                        }}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${(activeIntentTab === 'rent' || propertyType === 'Rent' || propertyType === '1') ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                    >
                        {t('rent') || 'Rent'}
                    </button>
                    {extraSearchListingTypes.map((lt) => (
                        <button
                            key={lt.slug}
                            type="button"
                            onClick={() => {
                                setActiveIntentTab(lt.slug);
                                if (isPgListingType(lt)) {
                                    router.push('/pg-coliving');
                                } else {
                                    onPropertyTypeChange?.(lt.base_type === 1 ? 'Rent' : 'Sell');
                                }
                            }}
                            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeIntentTab === lt.slug ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                        >
                            {lt.name}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => {
                            setActiveIntentTab('newLaunch');
                            onPostedSinceChange?.('lastMonth');
                        }}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeIntentTab === 'newLaunch' ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                    >
                        <span>{t('newLaunch') || 'New Launch'}</span>
                        <span className="ms-1 text-destructive font-bold">*</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveIntentTab('commercial');
                            const comm = categories.find(c => (c.category || c.translated_name || '').toLowerCase().includes('commercial'));
                            if (comm) onCategoryChange?.(comm.id);
                            else onKeywordsChange?.('Commercial');
                        }}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeIntentTab === 'commercial' ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                    >
                        {t('commercial') || 'Commercial'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveIntentTab('plots');
                            const plot = categories.find(c => (c.category || c.translated_name || '').toLowerCase().includes('plot') || (c.category || c.translated_name || '').toLowerCase().includes('land'));
                            if (plot) onCategoryChange?.(plot.id);
                            else onKeywordsChange?.('Plot');
                        }}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeIntentTab === 'plots' ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                    >
                        {t('plotLand') || 'Plots/Land'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveIntentTab('projects');
                            router.push('/projects');
                        }}
                        className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-t-lg transition-all relative whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeIntentTab === 'projects' ? 'text-primary border-b-2 border-primary font-bold bg-primary/5 dark:bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                    >
                        {t('projects') || 'Projects'}
                    </button>
                </div>

                {/* Mobile compact search row */}
                <div className="flex md:hidden items-center gap-2">
                    <Input
                        id="mobileKeywords"
                        type="text"
                        placeholder={t('enterKeywords')}
                        className="!shadow-none min-w-0 flex-1 text-sm bg-muted/60 dark:bg-muted/40 border border-input text-foreground placeholder:text-muted-foreground rounded-xl h-11 focus-visible:ring-2 focus-visible:ring-ring"
                        value={keywords}
                        onChange={(e) => onKeywordsChange?.(e.target.value)}
                    />
                    {showFiltersButton && (
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11 w-11 shrink-0 border-border text-foreground border-[1.5px] brandBorder rounded-xl p-0 hover:brandBg hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() => onShowAdvancedFiltersChange?.(!showAdvancedFilters)}
                            aria-label={t('smartFilters')}
                            aria-expanded={showAdvancedFilters}
                        >
                            <IoFilterSharp size={20} />
                        </Button>
                    )}
                    {showSearchButton && (
                        <button
                            type="button"
                            onClick={handleApplyFiltersInternal}
                            className="h-11 w-11 shrink-0 brandBg text-white flex items-center justify-center hover:primaryBg rounded-xl shadow-soft-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={t('search')}
                        >
                            <Image src={searchIcon} width={20} height={20} className='w-5 h-5' alt='searchButton' />
                        </button>
                    )}
                </div>
                {/* Grid for top row inputs/buttons */}
                {/* Column count tracks the field count so the row fills the width: sell/rent,
                    category, location, keywords and search, plus Smart Filters when present. */}
                <div data-hero-fields className={`hidden md:grid md:grid-cols-3 gap-4 items-end ${externalSmartFilters ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
                    {renderBasicFilterFields()}
                    {/* Keywords Input */}
                    <div className="lg:col-span-1">
                        <Label htmlFor="keywords" className="block text-sm font-medium text-foreground mb-1.5">{t('keywords') || 'Keywords'}</Label>
                        <Input
                            id="keywords"
                            type="text"
                            placeholder={t('enterKeywords')}
                            className="!shadow-none w-full text-sm md:text-base bg-muted/60 dark:bg-muted/40 border border-input text-foreground placeholder:text-muted-foreground rounded-xl h-11 focus-visible:ring-2 focus-visible:ring-ring"
                            value={keywords}
                            onChange={(e) => onKeywordsChange?.(e.target.value)}
                        />
                    </div>
                    {/* Conditional Filters/Cancel Button */}
                    {showFiltersButton && externalSmartFilters && (
                        <div className="lg:col-span-1">
                            <Button
                                variant="outline"
                                className="w-full h-11 border-border text-foreground border-[1.5px] brandBorder rounded-xl flex items-center justify-center gap-2 hover:brandBg hover:text-white text-sm md:text-base focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => onShowAdvancedFiltersChange?.(!showAdvancedFilters)}
                                aria-expanded={showAdvancedFilters}
                            >
                                {showAdvancedFilters ? (
                                    <><IoClose size={18} /> {t('cancel') || 'Cancel'}</>
                                ) : (
                                    <><IoFilterSharp size={18} /> {t('smartFilters')}</>
                                )}
                            </Button>
                        </div>
                    )}
                    {/* Search Button */}
                    {showSearchButton && (
                        <div className="lg:col-span-1">
                            <button
                                onClick={handleApplyFiltersInternal}
                                className="w-full h-11 brandBg text-white flex items-center justify-center gap-2 hover:primaryBg text-sm md:text-base rtl:flex-row-reverse rounded-xl shadow-soft-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Image src={searchIcon} width={20} height={20} className='w-5 h-5' alt='searchButton' />
                                <div>{t('search')}</div>
                            </button>
                        </div>
                    )}
                </div>

                {/* 99acres-Style Recent Searches & Continue Browsing Section */}
                <div data-hero-shortcuts className="mt-4 pt-3 border-t border-border hidden md:flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-muted-foreground font-medium">{t('recentSearches') || 'Recent searches:'}</span>
                        <button
                            type="button"
                            onClick={() => {
                                if (resolvedCity) {
                                    resolvedOnCityChange(resolvedCity);
                                }
                                onKeywordsChange?.('3 BHK');
                                onPropertyTypeChange?.('Sell');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted hover:bg-muted/80 text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <FaRegClock className="text-muted-foreground" size={11} />
                            <span>{resolvedCity ? `Buy in ${resolvedCity}, 3 BHK` : '3 BHK for Sale'}</span>
                        </button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-muted-foreground font-medium">{t('continueBrowsing') || 'Continue browsing...'}</span>
                        {['3 BHK', '2 BHK', 'Villa', 'Plot'].map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => {
                                    onKeywordsChange?.(tag);
                                    onPropertyTypeChange?.('Sell');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/15 text-primary font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <BiMapPin size={11} />
                                <span>{resolvedCity ? `${tag} in ${resolvedCity}` : `Buy ${tag}`}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <Drawer open={isMobileView && showAdvancedFilters && !externalSmartFilters} onOpenChange={onShowAdvancedFiltersChange}>
                <DrawerContent className="h-[50vh] md:hidden bg-card text-card-foreground border-border">
                    <DrawerHeader className="shrink-0 border-b border-border pb-3">
                        <DrawerTitle>{t('smartFilters')}</DrawerTitle>
                    </DrawerHeader>
                    <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4">
                        <div className="grid grid-cols-1 gap-4">
                            {renderBasicFilterFields()}
                        </div>
                    </div>
                    <DrawerFooter className="shrink-0 border-t border-border bg-card px-4 py-3">
                        {renderFilterActions()}
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

        </div>
    );
};

export default SearchBox;
