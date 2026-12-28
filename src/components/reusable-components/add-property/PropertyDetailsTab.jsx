import { useEffect, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import ListingTypeSelect from '@/components/forms/ListingTypeSelect'
import PgInventoryFields from '@/components/forms/PgInventoryFields'
import PropertyRentDuration from '@/components/reusable-components/add-property/PropertyRentDuration'
import { useListingTypes } from '@/hooks/useListingTypes'
import { resolvePropertyListingType } from '@/utils/listingTypes'
import PropertyListingTextFields from '@/components/reusable-components/add-property/PropertyListingTextFields'
import SelectedCategoryCard from '@/components/reusable-components/add-property/SelectedCategoryCard'
import { useTranslation } from '@/components/context/TranslationContext'
import { useSelector } from 'react-redux'
import { isGeminiAiEnabled, generateSlug } from '@/utils/helperFunction'
import { isSameLanguage } from '@/utils/listingCountryHelpers'
import { getCurrencies } from '@/api/apiRoutes'
import { HiOutlineInformationCircle } from 'react-icons/hi2'
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';
import { useContentLanguages } from '@/hooks/useContentLanguages';
import { useRequiredListingLanguage } from '@/hooks/useRequiredListingLanguage';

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
    listingCountry = "all",
    setListingCountry,
    hideFooter = false,
    hideCategory = false,
    hideListingCountry = false,
    pgData = null,
    onPgDataChange = null
}) => {
    const t = useTranslation()
    const isRtl = useSSRSafeIsRTL()
    const { listingTypes } = useListingTypes()
    const selectedListingType = resolvePropertyListingType(
        {
            listing_type_id: propertyFormData.listing_type_id,
            listing_type: propertyFormData.listing_type,
            property_type: propertyFormData.propertyType,
        },
        listingTypes
    )
    const showRentDuration =
        Boolean(propertyFormData.enable_rent_duration) ||
        Boolean(selectedListingType?.enable_rent_duration) ||
        propertyFormData.propertyType?.toLowerCase() === "rent"
    const showPgInventoryHint =
        Boolean(propertyFormData.enable_pg_inventory) ||
        Boolean(selectedListingType?.enable_pg_inventory)
    const webSettings = useSelector(state => state.WebSetting?.data) || {}
    const countries = useSelector(state => state.CountrySettings?.countries) || []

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

    // The country the user picked to list under (from the "list in" dropdown); null when "All" is active in the header
    const selectedListingCountry = listingCountry !== "all" ? listingCountry : null

    // The currency the country locks to — the picked country's mapped currency, or webSettings' system default currency when "All" is picked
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

    // Match by id first, then by code (covers a currency_id not lining up with get-currencies' own id for the same currency, or "All" having no id at all) — avoids listing the same currency twice
    const matchedEnforcedCurrency = targetCurrency
        ? currencies.find(currency => targetCurrency.id != null && currency.id === targetCurrency.id)
            || currencies.find(currency => targetCurrency.code && currency.code === targetCurrency.code)
        : null
    // get-currencies may not list the currency at all — synthesize it from the target's own fields so the dropdown still shows something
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

    // Currency is always locked — to the picked country's mapped currency, or the system default for "All"
    useEffect(() => {
        if (!enforcedCurrencyId) return
        if (propertyFormData.currency_id === enforcedCurrencyId) return
        handleUpdatePropertyForm({
            target: { name: "currency_id", value: enforcedCurrencyId }
        })
    }, [enforcedCurrencyId])

    const { systemDefaultLanguage, allLanguages, isDefaultLanguage, getTranslationValue } = useContentLanguages({ selectedLanguage, languages, translations })

    // Same pill order as the SEO tab's language card: the system default first, then the rest
    const orderedLanguages = [systemDefaultLanguage, ...allLanguages.filter((lang) => !isSameLanguage(lang, systemDefaultLanguage))].filter(Boolean)

    const requiredLanguage = useRequiredListingLanguage({ listingCountry, languages: allLanguages, setSelectedLanguage })

    const showPremiumToggle = webSettings?.show_premium_toggle !== "0"

    const isSelectedRequired = isSameLanguage(selectedLanguage, requiredLanguage)

    const handleTitleChange = (e) => {
        const { value } = e.target
        if (isDefaultLanguage(selectedLanguage)) {
            handleUpdatePropertyForm({ target: { name: "propertyTitle", value } })
            return
        }
        handleMultiLangChange(selectedLanguage, "title", value)
        // With no default-language title the slug has nothing to come from, so it follows the required language's title (Add only: an existing slug must not change)
        if (!isEditing && isSelectedRequired && !propertyFormData.propertyTitle?.trim()) {
            handleUpdatePropertyForm({ target: { name: "propertySlug", value: generateSlug(value) } })
        }
    }

    const handleDescriptionChange = (e) => {
        const { value } = e.target
        if (isDefaultLanguage(selectedLanguage)) {
            handleUpdatePropertyForm({ target: { name: "propertyDescription", value } })
            return
        }
        handleMultiLangChange(selectedLanguage, "description", value)
    }

    const currentTitle = isDefaultLanguage(selectedLanguage) ? propertyFormData.propertyTitle : getTranslationValue(selectedLanguage, "title")
    const currentDescription = isDefaultLanguage(selectedLanguage) ? propertyFormData.propertyDescription : getTranslationValue(selectedLanguage, "description")

    return (
        <div className="flex flex-col gap-4 sm:gap-6 w-full">
            <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineInformationCircle className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">{t("basicInformation")}</h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">{t("basicInformationDesc")}</p>
                    </div>
                </div>

                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6">
                    {/* Country first: it decides the currency and the language the listing text is required in */}
                    {!hideListingCountry && (
                        <div className="w-full flex flex-col">
                            <div className="flex items-center gap-1 mb-2">
                                <Label htmlFor="listing-country" className="brandColor text-sm sm:text-base font-medium block">{t("listInCountry")}</Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Select
                                value={listingCountry !== "all" ? String(listingCountry?.id) : ""}
                                onValueChange={(value) => {
                                    const country = countries.find(c => String(c.id) === value)
                                    if (country) setListingCountry(country)
                                }}
                            >
                                <SelectTrigger id="listing-country" className="w-full h-12 px-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor focus:ring-0 focus:border-[color:var(--primary-color)] focus-visible:ring-0">
                                    <SelectValue placeholder={t("selectCountry") || t("listInCountry") || "Select Country"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {countries.map((country) => (
                                        <SelectItem key={country.id} value={String(country.id)}>{country.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs sm:text-sm leadColor opacity-70 mt-1">{t("listInCountryLanguageDesc")}</p>
                        </div>
                    )}

                    {!hideCategory && selectedCategory && (
                        <div className="w-full">
                            <SelectedCategoryCard selectedCategory={selectedCategory} handleRemoveCategory={handleRemoveCategory} isEditing={isEditing} />
                        </div>
                    )}

                    <div className="flex flex-col gap-2 w-full">
                        <ListingTypeSelect
                            listingTypes={listingTypes}
                            value={propertyFormData.listing_type_id || selectedListingType?.id || propertyFormData.listing_type || selectedListingType?.slug}
                            label={t("listingType") || t("propertyType") || "Listing Type"}
                            onChange={(selection) => {
                                handleUpdatePropertyForm(null, "listing_type_id", selection.listing_type_id)
                                handleUpdatePropertyForm(null, "listing_type", selection.slug)
                                handleUpdatePropertyForm(null, "enable_pg_inventory", selection.enable_pg_inventory)
                                handleUpdatePropertyForm(null, "enable_rent_duration", selection.enable_rent_duration)
                                handleUpdatePropertyForm(null, "propertyType", selection.base_type === 1 ? "Rent" : "Sell")
                            }}
                        />
                        {showPgInventoryHint && onPgDataChange && (
                            <div className="mt-2">
                                <PgInventoryFields value={pgData} onChange={onPgDataChange} />
                            </div>
                        )}
                        {showPgInventoryHint && !onPgDataChange && (
                            <p className="text-xs text-muted-foreground">
                                {t("pgListingTypeHint") || "PG / Co-Living inventory options are enabled for this listing type."}
                            </p>
                        )}
                    </div>

                    {showRentDuration && (
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1">
                                <span className="brandColor text-sm sm:text-base font-medium">{t("selectRentDuration")}</span>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <PropertyRentDuration value={propertyFormData.rentDuration} onChange={(value, name) => handleUpdatePropertyForm(value, name)} name="rentDuration" />
                        </div>
                    )}

                    <PropertyListingTextFields
                        languages={orderedLanguages}
                        isSelected={(lang) => isSameLanguage(selectedLanguage, lang)}
                        isSelectedRequired={isSelectedRequired}
                        onSelectLanguage={setSelectedLanguage}
                        titleValue={currentTitle}
                        descriptionValue={currentDescription}
                        slugValue={propertyFormData.propertySlug}
                        onTitleChange={handleTitleChange}
                        onDescriptionChange={handleDescriptionChange}
                        onSlugChange={(e) => handleUpdatePropertyForm(e)}
                        showAiButton={isGeminiAiEnabled(webSettings)}
                        canGenerate={Boolean(currentTitle?.trim())}
                        isDescriptionGenerating={isDescriptionGenerating}
                        onGenerateDescription={handleGenerateAIDescription}
                    />

                    {/* Aligned to the bottom so the premium box lines up with the price input, which has a label above it */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full items-end">
                    <div className={`w-full flex flex-col ${showPremiumToggle ? "" : "md:col-span-2"}`}>
                        <div className="flex items-center gap-1 mb-2">
                            <Label htmlFor="property-price" className="brandColor text-sm sm:text-base font-medium block">{t("price")}</Label>
                            <span className="redColor font-medium">*</span>
                        </div>
                        <div className="w-full h-12 flex items-center primaryBackgroundBg border newBorderColor rounded-lg overflow-hidden focus-within:border-[color:var(--primary-color)] transition-colors">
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

                    {showPremiumToggle && (
                        <div className="w-full flex flex-col">
                            <div className="w-full h-12 px-4 primaryBackgroundBg border newBorderColor rounded-lg flex items-center justify-between">
                                <span className="brandColor text-sm sm:text-base font-medium">{t("premiumListing")}</span>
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
            </div>

            {!hideFooter && (
                <div className="flex justify-end">
                    <Button onClick={() => handleCheckRequiredFields("propertyDetails", "imagesVideo")} className="px-10 py-5">
                        {isEditing ? t("save") : t("next")}
                    </Button>
                </div>
            )}
        </div>
    )
}

export default PropertyDetailsTab
