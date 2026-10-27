import { useEffect, useMemo, useState } from 'react'
<<<<<<< HEAD
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder'
=======
>>>>>>> stage/pre-merge-working-tree
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import PropertyTypeRadio from '@/components/reusable-components/add-property/PropertyTypeRadio'
import PropertyRentDuration from '@/components/reusable-components/add-property/PropertyRentDuration'
import PropertyContentLanguageCard from '@/components/reusable-components/add-property/PropertyContentLanguageCard'
import SelectedCategoryCard from '@/components/reusable-components/add-property/SelectedCategoryCard'
import { useTranslation } from '@/components/context/TranslationContext'
import { useSelector } from 'react-redux'
<<<<<<< HEAD
import { isRTL } from '@/utils/helperFunction'
=======
import { isGeminiAiEnabled } from '@/utils/helperFunction'
import { getListingRequiredLanguage } from '@/utils/listingCountryHelpers'
>>>>>>> stage/pre-merge-working-tree
import { getCurrencies } from '@/api/apiRoutes'
import { RiSparkling2Fill } from 'react-icons/ri'
import { HiOutlineInformationCircle } from 'react-icons/hi2'
import { Skeleton } from '@/components/ui/skeleton'
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

// Property Details Tab Component
const PropertyDetailsTab = ({
    selectedCategory,
    handleRemoveCategory,
    handleUpdatePropertyForm,
    propertyFormData,
    handleCheckRequiredFields,
    isEditing = false,
    selectedLanguage,
    setSelectedLanguage,
    languages = [],
    translations = [],
    handleMultiLangChange,
    handleGenerateAIDescription,
    isDescriptionGenerating,
<<<<<<< HEAD
    listingCountry: propListingCountry,
    setListingCountry: propSetListingCountry,
=======
    listingCountry = "all",
    setListingCountry,
    hideFooter = false
>>>>>>> stage/pre-merge-working-tree
}) => {
    const t = useTranslation()
    const isRtl = useSSRSafeIsRTL()
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language)
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language)
    const currentLanguage = useSelector(state => state.LanguageSettings?.current_language) || {}
    const availableLanguages = useSelector(state => state.LanguageSettings?.languages) || []
    const webSettings = useSelector(state => state.WebSetting?.data) || {}
<<<<<<< HEAD
    const activeCountry = useSelector(state => state.CountrySettings?.active_country)
    const countries = useSelector(state => state.CountrySettings?.countries) || []

    const [internalListingCountry, setInternalListingCountry] = useState(() => {
        if (activeCountry?.id && countries.length > 0) {
            return countries.find(c => c.id === activeCountry.id || String(c.id) === String(activeCountry.id)) || "all"
        }
        return "all"
    })

    const listingCountry = propListingCountry !== undefined ? propListingCountry : internalListingCountry
    const setListingCountry = propSetListingCountry || setInternalListingCountry

=======
    const countries = useSelector(state => state.CountrySettings?.countries) || []

>>>>>>> stage/pre-merge-working-tree
    const [currencies, setCurrencies] = useState([])

    useEffect(() => {
        const loadCurrencies = async () => {
            try {
                const response = await getCurrencies()
                setCurrencies(response?.data || [])
            } catch (error) {
                console.error("Failed to fetch currencies:", error)
            }
        }
        loadCurrencies()
    }, [])

<<<<<<< HEAD
    const selectedListingCountry = listingCountry !== "all" ? listingCountry : null

=======
    // The country the user picked to list under (from the "list in" dropdown); null when "All" is active in the header
    const selectedListingCountry = listingCountry !== "all" ? listingCountry : null

    // The currency the country locks to — the picked country's mapped currency, or webSettings' system default currency when "All" is picked
>>>>>>> stage/pre-merge-working-tree
    const targetCurrency = selectedListingCountry
        ? {
            id: selectedListingCountry.currency_id,
            code: selectedListingCountry.currency_code,
            symbol: selectedListingCountry.currency_symbol,
            name: selectedListingCountry.currency_code
        }
        : (webSettings?.selected_currency_data
            ? {
                id: undefined,
                code: webSettings.selected_currency_data.code,
                symbol: webSettings.selected_currency_data.symbol,
                name: webSettings.selected_currency_data.name
            }
            : null)

<<<<<<< HEAD
=======
    // Match by id first, then by code (covers a currency_id not lining up with get-currencies' own id for the same currency, or "All" having no id at all) — avoids listing the same currency twice
>>>>>>> stage/pre-merge-working-tree
    const matchedEnforcedCurrency = targetCurrency
        ? currencies.find(currency => targetCurrency.id != null && currency.id === targetCurrency.id)
            || currencies.find(currency => targetCurrency.code && currency.code === targetCurrency.code)
        : null
<<<<<<< HEAD
=======
    // get-currencies may not list the currency at all — synthesize it from the target's own fields so the dropdown still shows something
>>>>>>> stage/pre-merge-working-tree
    const fallbackEnforcedCurrency = !matchedEnforcedCurrency && targetCurrency
        ? {
            id: targetCurrency.id ?? `unlisted-${targetCurrency.code || "currency"}`,
            code: targetCurrency.code || "",
            symbol: targetCurrency.symbol || "",
            name: targetCurrency.name || targetCurrency.code || ""
        }
        : null
    const enforcedCurrency = matchedEnforcedCurrency || fallbackEnforcedCurrency
    const enforcedCurrencyId = enforcedCurrency?.id

<<<<<<< HEAD
=======
    // Currency is always locked — to the picked country's mapped currency, or the system default for "All"
>>>>>>> stage/pre-merge-working-tree
    useEffect(() => {
        if (!enforcedCurrencyId) return
        if (propertyFormData.currency_id === enforcedCurrencyId) return
        handleUpdatePropertyForm({
            target: { name: "currency_id", value: enforcedCurrencyId }
        })
    }, [enforcedCurrencyId])
<<<<<<< HEAD

=======
>>>>>>> stage/pre-merge-working-tree

    // Determine the system default language (could be English or any other language)
    const systemDefaultLanguage = useMemo(() => {
        // Try to find the default language object in available languages
        if (defaultLanguage) {
            const defaultLang = availableLanguages.find(lang =>
                lang.code === defaultLanguage || lang.id === defaultLanguage
            )
            if (defaultLang) return defaultLang
        }

        // If current language exists, use it
        if (currentLanguage && currentLanguage.id) {
            return currentLanguage
        }

        // Fallback to English if nothing else is available
        return { id: "English", name: "English", code: "en" }
    }, [defaultLanguage, currentLanguage, availableLanguages])

    // Combine system languages with any additional languages passed as props
    const allLanguages = useMemo(() => {
        // Use Map to ensure uniqueness
        const languageMap = new Map()

        // First add current language from Redux if it exists and has required properties
        if (currentLanguage && currentLanguage.id) {
            languageMap.set(currentLanguage.code || currentLanguage.id, currentLanguage)
        }

        // Add system default language if not already added
        const defaultKey = systemDefaultLanguage.code || systemDefaultLanguage.id
        if (!languageMap.has(defaultKey)) {
            languageMap.set(defaultKey, systemDefaultLanguage)
        }

        // Add languages from Redux state
        availableLanguages.forEach(lang => {
            // Skip if we already have this language
            if (!languageMap.has(lang.code)) {
                languageMap.set(lang.code, lang)
            }
        })

        // Add any additional languages from props that aren't already included
        languages.forEach(lang => {
            const key = typeof lang === 'object' ? (lang.code || lang.id) : lang
            if (key && !languageMap.has(key)) {
                languageMap.set(key, lang)
            }
        })

        return Array.from(languageMap.values())
    }, [currentLanguage, systemDefaultLanguage, availableLanguages, languages])

    // The language the resolved listing country requires content in — null when no country is picked or it maps to the system default (already required below)
    const countryRequiredLanguage = useMemo(() => getListingRequiredLanguage({
        listingCountry: selectedListingCountry,
        languages: allLanguages,
        defaultLanguageCode: defaultLanguage
    }), [selectedListingCountry, allLanguages, defaultLanguage])

    // Find the current translation for the selected language
    const findTranslation = (languageId) => {
        return translations.find(item => {
            if (typeof languageId === 'object') {
                return item.language_id === languageId.id;
            }
            return item.language_id === languageId;
        });
    };

    // Get value for a specific field in the selected language
    const getTranslationValue = (languageId, field) => {
        const translation = findTranslation(languageId);
        return translation ? translation[field] || "" : "";
    };

    // Determine if a language is selected
    const isLanguageSelected = (lang) => {
        if (typeof selectedLanguage === 'object' && typeof lang === 'object') {
            return selectedLanguage.id === lang.id;
        }
        if (typeof selectedLanguage === 'string' && typeof lang === 'string') {
            return selectedLanguage === lang;
        }
        return false;
    };

    // Check if a language is the default language
    const isDefaultLanguage = (lang) => {
        // Handle case when lang is undefined
        if (!lang) return false;

        // Handle object comparison
        if (typeof lang === 'object' && typeof systemDefaultLanguage === 'object') {
            // Compare by id, code, or name for flexibility
            return (
                (lang.id && systemDefaultLanguage.id && lang.id === systemDefaultLanguage.id) ||
                (lang.code && systemDefaultLanguage.code && lang.code === systemDefaultLanguage.code) ||
                (lang.name && systemDefaultLanguage.name && lang.name === systemDefaultLanguage.name)
            )
        }

        // Handle string comparison
        if (typeof lang === 'string' && typeof systemDefaultLanguage === 'object') {
            return (
                lang === systemDefaultLanguage.id ||
                lang === systemDefaultLanguage.code ||
                lang === systemDefaultLanguage.name ||
                lang === "English" // For backward compatibility
            )
        }

        // Direct comparison
        return lang === systemDefaultLanguage
    }

    // Check if a language matches the country-resolved required language
    const isCountryRequiredLanguage = (lang) => {
        if (!countryRequiredLanguage || !lang) return false;
        if (typeof lang === 'object') {
            return lang.code === countryRequiredLanguage.code || lang.id === countryRequiredLanguage.id;
        }
        return lang === countryRequiredLanguage.code || lang === countryRequiredLanguage.id;
    }

    // System default language AND selected country's associated language are both required
    const isRequiredLanguage = (lang) => {
        return isDefaultLanguage(lang) || isCountryRequiredLanguage(lang);
    }

    // Wrapper for handleUpdatePropertyForm to handle default language fields correctly
    const handleFieldChange = (e, fieldName) => {
        // For standard form events (input, textarea)
        if (e && e.target) {
            const { name, value } = e.target;

            // If this is the default language, update the main property fields
            if (isDefaultLanguage(selectedLanguage)) {
                if (name === "title") {
                    // Update both title and generate slug
                    handleUpdatePropertyForm({
                        target: {
                            name: "propertyTitle",
                            value: value
                        }
                    });
                } else if (name === "description") {
                    // Update description
                    handleUpdatePropertyForm({
                        target: {
                            name: "propertyDescription",
                            value: value
                        }
                    });
                } else {
                    // Pass through other field changes
                    handleUpdatePropertyForm(e);
                }
            } else {
                // For non-default languages, use the translation handler
                handleMultiLangChange(selectedLanguage, fieldName || name, value);
            }
        }
    };

    return (
        <div className="flex flex-col gap-4 sm:gap-6 w-full">
            {/* Frame 1: Content Language Card */}
            <PropertyContentLanguageCard
                selectedLanguage={selectedLanguage}
                setSelectedLanguage={setSelectedLanguage}
                systemDefaultLanguage={systemDefaultLanguage}
                allLanguages={allLanguages}
                isDefaultLanguage={isDefaultLanguage}
                isLanguageSelected={isLanguageSelected}
            />

            {/* Frame 2: Basic Information Card */}
            <div className="w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineInformationCircle className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("basicInformation")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("basicInformationDesc")}
                        </p>
                    </div>
                </div>

                {/* Form Fields Content */}
                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6">
                    {/* Selected Category Frame */}
                    {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && selectedCategory && (
                        <div className="w-full">
                            <SelectedCategoryCard
                                selectedCategory={selectedCategory}
                                handleRemoveCategory={handleRemoveCategory}
                                isEditing={isEditing}
                            />
                        </div>
                    )}

                    {/* Row 1: Listing Type (Sale / Rent) - Only for default language */}
                    {isDefaultLanguage(selectedLanguage) && (
                        <div className="flex flex-col sm:flex-row gap-4 w-full">
                            <PropertyTypeRadio
                                value="Sell"
                                name="propertyType"
                                checked={propertyFormData.propertyType?.toLowerCase() === "sell"}
                                onChange={(e, name, val) => handleUpdatePropertyForm(e, name, val)}
                                label={t("sell")}
                            />
                            <PropertyTypeRadio
                                value="Rent"
                                name="propertyType"
                                checked={propertyFormData.propertyType?.toLowerCase() === "rent"}
                                onChange={(e, name, val) => handleUpdatePropertyForm(e, name, val)}
                                label={t("rent")}
                            />
                        </div>
                    )}

                    {/* Row 2: Rent Duration - Only when Rent is selected and default language */}
                    {isDefaultLanguage(selectedLanguage) && propertyFormData.propertyType?.toLowerCase() === "rent" && (
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1">
                                <span className="brandColor text-sm sm:text-base font-medium">
                                    {t("selectRentDuration")}
                                </span>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <PropertyRentDuration
                                value={propertyFormData.rentDuration}
                                onChange={(value, name) => handleUpdatePropertyForm(value, name)}
                                name="rentDuration"
                            />
                        </div>
                    )}

                    {/* Row 3: Title & URL Slug */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full">
                        {/* Title */}
                        <div className="w-full flex flex-col">
                            <div className="flex items-center gap-1 mb-2">
                                <Label htmlFor="property-title" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("title")}
                                </Label>
                                {isRequiredLanguage(selectedLanguage) && (
                                    <span className="redColor font-medium">*</span>
                                )}
                            </div>
                            <Input
                                type="text"
                                id="property-title"
                                value={isDefaultLanguage(selectedLanguage)
                                    ? propertyFormData.propertyTitle
                                    : getTranslationValue(selectedLanguage, "title")}
                                name="title"
                                onChange={(e) => handleFieldChange(e, "title")}
                                placeholder={t("propertyTitlePlaceholder")}
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>

                        {/* URL Slug (Default language only) */}
                        {isDefaultLanguage(selectedLanguage) ? (
                            <div className="w-full flex flex-col">
                                <div className="flex items-center gap-1 mb-2">
                                    <Label htmlFor="property-slug" className="brandColor text-sm sm:text-base font-medium block">
                                        {t("urlSlug")}
                                    </Label>
                                    <span className="redColor font-medium">*</span>
                                </div>
                                <Input
                                    type="text"
                                    id="property-slug"
                                    value={propertyFormData.propertySlug}
                                    name="propertySlug"
                                    onChange={(e) => handleUpdatePropertyForm(e)}
                                    placeholder={t("propertySlugPlaceholder")}
                                    className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                                />
                                <p className="text-xs sm:text-sm leadColor opacity-70 mt-1">
                                    {t("autoGenerated")}
                                </p>
                            </div>
                        ) : (
                            <div className="hidden md:block" />
                        )}
                    </div>
<<<<<<< HEAD
                    {/* Price and other fields - Only show for default language */}
                    {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && (
                        <div className="flex gap-3 flex-col lg:flex-row">
                            {/* List in Country */}
                            <div className="flex w-full flex-col lg:flex-1">
                                <Label htmlFor="listing-country" className="font-medium mb-2 block text-gray-800">
                                    {t("listInCountry")} <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={listingCountry !== "all" ? String(listingCountry?.id) : ""}
                                    onValueChange={(value) => {
                                        const country = countries.find(c => String(c.id) === value)
                                        if (country) setListingCountry(country)
                                    }}
                                >
                                    <SelectTrigger id="listing-country" className="w-full h-10 px-3 primaryBackgroundBg border-0 rounded-md text-sm text-gray-800 focus:ring-0">
                                        <SelectValue placeholder={t("selectCountry") || t("listInCountry") || "Select Country"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {countries.map((country) => (
                                            <SelectItem key={country.id} value={String(country.id)}>
                                                {country.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-gray-500 mt-1">
                                    {t("listInCountryDesc")}
                                </p>
                            </div>

                            {/* Price */}
                            <div className="flex w-full flex-col lg:flex-1">
                                <Label htmlFor="property-price" className="font-medium mb-2 block text-gray-800">
                                    {t("price")} <span className="text-red-500">*</span>
                                </Label>
                                <div className="w-full h-10 flex items-center primaryBackgroundBg rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-primary">
                                    <span className="h-full px-3 flex items-center justify-center text-sm font-medium text-gray-700 border-r rtl:border-r-0 rtl:border-l border-gray-200 shrink-0">
                                        {enforcedCurrency?.symbol || ""}
                                    </span>
                                    <Input
                                        type="number"
                                        id="property-price"
                                        value={propertyFormData.propertyPrice}
                                        name="propertyPrice"
                                        onChange={(e) => handleUpdatePropertyForm(e)}
                                        placeholder={t("enterPropertyPrice")}
                                        onInput={(e) => {
                                            if (e.target.value <= 0) {
                                                e.target.value = null
                                            }
                                        }}
                                        className="w-full px-3 py-2 border-0 bg-transparent rounded-none focus:outline-none focus:border-none focus-visible:ring-0"
                                    />
                                </div>
=======

                    {/* Row 4: Description with AI Generate Action */}
                    <div className="w-full flex flex-col">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-1">
                                <Label htmlFor="property-description" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("propertyDescription")}
                                </Label>
                                {isRequiredLanguage(selectedLanguage) && (
                                    <span className="redColor font-medium">*</span>
                                )}
>>>>>>> stage/pre-merge-working-tree
                            </div>

                            {isGeminiAiEnabled(webSettings) && (
                                <button
                                    type="button"
                                    disabled={isDescriptionGenerating || !propertyFormData.propertyTitle?.trim()}
                                    onClick={handleGenerateAIDescription}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg primaryBgLight08 primaryColor hover:opacity-90 text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    <RiSparkling2Fill className="w-4 h-4 sm:w-5 sm:h-5 primaryColor" />
                                    <span>{isDescriptionGenerating ? t("generating") : t("generateWithAI")}</span>
                                </button>
                            )}
                        </div>

                        {isDescriptionGenerating ? (
                            <Skeleton className="h-[120px] w-full primaryBackgroundBg border newBorderColor rounded-lg" />
                        ) : (
                            <Textarea
                                id="property-description"
                                value={isDefaultLanguage(selectedLanguage)
                                    ? propertyFormData.propertyDescription
                                    : getTranslationValue(selectedLanguage, "description")}
                                name="description"
                                onChange={(e) => handleFieldChange(e, "description")}
                                placeholder={t("propertyDescriptionPlaceholder")}
                                className="w-full min-h-[120px] p-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors resize-y"
                            />
                        )}
                    </div>

                    {/* Row 5: List in country & Price - Only for default language */}
                    {isDefaultLanguage(selectedLanguage) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full items-start">
                            {/* List in country */}
                            <div className="w-full flex flex-col">
                                <div className="flex items-center gap-1 mb-2">
                                    <Label htmlFor="listing-country" className="brandColor text-sm sm:text-base font-medium block">
                                        {t("listInCountry")}
                                    </Label>
                                    <span className="redColor font-medium">*</span>
                                </div>
                                <Select
                                    value={listingCountry !== "all" ? String(listingCountry?.id) : ""}
                                    onValueChange={(value) => {
                                        const country = countries.find(c => String(c.id) === value)
                                        if (country) setListingCountry(country)
                                    }}
                                >
                                    <SelectTrigger id="listing-country" className="w-full h-12 px-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor focus:ring-0 focus:primaryBorderColor">
                                        <SelectValue placeholder={t("selectCountry") || t("listInCountry") || "Select Country"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {countries.map((country) => (
                                            <SelectItem key={country.id} value={String(country.id)}>
                                                {country.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs sm:text-sm leadColor opacity-70 mt-1">
                                    {t("listInCountryDesc")}
                                </p>
                            </div>

                            {/* Price */}
                            <div className="w-full flex flex-col">
                                <div className="flex items-center gap-1 mb-2">
                                    <Label htmlFor="property-price" className="brandColor text-sm sm:text-base font-medium block">
                                        {t("price")}
                                    </Label>
                                    <span className="redColor font-medium">*</span>
                                </div>
                                <div className="w-full h-12 flex items-center primaryBackgroundBg border newBorderColor rounded-lg overflow-hidden focus-within:primaryBorderColor transition-colors">
                                    <span className="h-full px-4 flex items-center justify-center brandColor text-sm sm:text-base font-medium border-r rtl:border-r-0 rtl:border-l newBorderColor shrink-0">
                                        {enforcedCurrency?.symbol || ""}
                                    </span>
                                    <Input
                                        type="number"
                                        id="property-price"
                                        value={propertyFormData.propertyPrice}
                                        name="propertyPrice"
                                        onChange={(e) => handleUpdatePropertyForm(e)}
                                        placeholder={t("propertyPricePlaceholder")}
                                        onInput={(e) => {
                                            if (e.target.value <= 0) {
                                                e.target.value = null
                                            }
                                        }}
                                        onWheel={(e) => e.target.blur()}
                                        className="flex-1 min-w-0 h-full px-4 py-3 bg-transparent border-0 rounded-none text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus-visible:ring-0 transition-colors"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Row 6: Premium listing - Only for default language */}
                    {isDefaultLanguage(selectedLanguage) && webSettings?.show_premium_toggle !== "0" && (
                        <div className="w-full flex flex-col">
                            <div className="w-full h-12 px-4 primaryBackgroundBg border newBorderColor rounded-lg flex items-center justify-between">
                                <span className="brandColor text-sm sm:text-base font-medium">
                                    {t("premiumListing")}
                                </span>
                                <Switch
                                    checked={Boolean(propertyFormData.isPremiumProperty)}
                                    name="isPremiumProperty"
                                    onCheckedChange={(checked) => handleUpdatePropertyForm(null, "isPremiumProperty", checked)}
                                    className="data-[state=checked]:!primaryBg data-[state=unchecked]:!bg-[#d1d5db] [&>span]:data-[state=unchecked]:!translate-x-0 [&>span]:data-[state=checked]:!translate-x-4 rtl:[&>span]:data-[state=unchecked]:!translate-x-0 rtl:[&>span]:data-[state=checked]:!-translate-x-4 shadow-none"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Next Button (used if hideFooter is false) */}
            {!hideFooter && (
                <div className="flex justify-end">
                    <Button
                        onClick={() => handleCheckRequiredFields("propertyDetails", "imagesVideo")}
                        className="px-10 py-5"
                    >
                        {isEditing ? t("save") : t("next")}
                    </Button>
                </div>
            )}
        </div>
    )
}

export default PropertyDetailsTab