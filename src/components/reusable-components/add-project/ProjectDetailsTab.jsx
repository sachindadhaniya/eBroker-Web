<<<<<<< HEAD
import { useMemo, useState } from 'react'
=======
import { useEffect, useMemo } from 'react'
>>>>>>> stage/pre-merge-working-tree
import { useTranslation } from '@/components/context/TranslationContext'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import ProjectTypeRadio from './ProjectTypeRadio'
import SelectedCategoryCard from '@/components/reusable-components/add-property/SelectedCategoryCard'
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder'
import { useSelector } from 'react-redux'
import { getListingRequiredLanguage } from '@/utils/listingCountryHelpers'
import { RiSparkling2Fill } from 'react-icons/ri'
import { HiOutlineLanguage, HiOutlineBuildingOffice2 } from 'react-icons/hi2'
import { Skeleton } from '@/components/ui/skeleton'
import { isGeminiAiEnabled } from '@/utils/helperFunction'

const ProjectDetailsTab = ({
    selectedCategory,
    handleRemoveCategory,
    handleUpdateProjectForm,
    projectFormData,
    handleCheckRequiredFields,
    isEditing = false,
    disableCategoryChange = false,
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
    const t = useTranslation();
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

    // The country the user picked to list under (from the "list in" dropdown); null when "All" is active in the header
    const selectedListingCountry = listingCountry !== "all" ? listingCountry : null;
>>>>>>> stage/pre-merge-working-tree

    const systemDefaultLanguage = useMemo(() => {
        if (defaultLanguage) {
            const defaultLang = availableLanguages.find(lang =>
                lang.code === defaultLanguage || lang.id === defaultLanguage
            );
            if (defaultLang) return defaultLang;
        }

        if (currentLanguage && currentLanguage.id) {
            return currentLanguage;
        }

        return { id: "English", name: "English", code: "en" };
    }, [defaultLanguage, currentLanguage, availableLanguages]);

    const allLanguages = useMemo(() => {
        const languageMap = new Map();

        if (currentLanguage && currentLanguage.id) {
            languageMap.set(currentLanguage.code || currentLanguage.id, currentLanguage);
        }

        const defaultKey = systemDefaultLanguage.code || systemDefaultLanguage.id;
        if (!languageMap.has(defaultKey)) {
            languageMap.set(defaultKey, systemDefaultLanguage);
        }

        availableLanguages.forEach(lang => {
            if (!languageMap.has(lang.code)) {
                languageMap.set(lang.code, lang);
            }
        });

        languages.forEach(lang => {
            const key = typeof lang === 'object' ? (lang.code || lang.id) : lang;
            if (!languageMap.has(key)) {
                languageMap.set(key, lang);
            }
        });

        return Array.from(languageMap.values());
    }, [systemDefaultLanguage, currentLanguage, availableLanguages, languages]);

    const countryRequiredLanguage = useMemo(() => {
        return getListingRequiredLanguage({
            listingCountry: selectedListingCountry,
            languages: allLanguages,
            defaultLanguageCode: defaultLanguage
        });
    }, [selectedListingCountry, allLanguages, defaultLanguage]);

    const currentTranslation = useMemo(() => {
        if (!selectedLanguage) return null;
        const targetId = typeof selectedLanguage === 'object' ? selectedLanguage.id : selectedLanguage;
        const targetCode = typeof selectedLanguage === 'object' ? selectedLanguage.code : selectedLanguage;

        return translations.find(tr =>
            tr.language_id === targetId ||
            tr.language_code === targetCode ||
            tr.language === targetCode
        ) || null;
    }, [selectedLanguage, translations]);

    const isLanguageSelected = (lang) => {
        if (!selectedLanguage) return false;
        if (typeof selectedLanguage === 'object' && typeof lang === 'object') {
            return (
                (selectedLanguage.id && lang.id && selectedLanguage.id === lang.id) ||
                (selectedLanguage.code && lang.code && selectedLanguage.code === lang.code) ||
                (selectedLanguage.name && lang.name && selectedLanguage.name === lang.name)
            );
        }
        if (typeof selectedLanguage === 'string' && typeof lang === 'object') {
            return selectedLanguage === lang.id || selectedLanguage === lang.code || selectedLanguage === lang.name;
        }
        if (typeof selectedLanguage === 'object' && typeof lang === 'string') {
            return selectedLanguage.id === lang || selectedLanguage.code === lang || selectedLanguage.name === lang;
        }
        return selectedLanguage === lang;
    };

    const isDefaultLanguage = (lang) => {
        if (!lang) return false;
        if (typeof lang === 'object' && typeof systemDefaultLanguage === 'object') {
            return (
                (lang.id && systemDefaultLanguage.id && lang.id === systemDefaultLanguage.id) ||
                (lang.code && systemDefaultLanguage.code && lang.code === systemDefaultLanguage.code) ||
                (lang.name && systemDefaultLanguage.name && lang.name === systemDefaultLanguage.name)
            );
        }
        if (typeof lang === 'string' && typeof systemDefaultLanguage === 'object') {
            return (
                lang === systemDefaultLanguage.id ||
                lang === systemDefaultLanguage.code ||
                lang === systemDefaultLanguage.name ||
                lang === "English"
            );
        }
        return lang === systemDefaultLanguage;
    };

    const isCountryRequiredLanguage = (lang) => {
        if (!countryRequiredLanguage || !lang) return false;
        if (typeof lang === 'object') {
            return lang.code === countryRequiredLanguage.code || lang.id === countryRequiredLanguage.id;
        }
        return lang === countryRequiredLanguage.code || lang === countryRequiredLanguage.id;
    };

    const isRequiredLanguage = (lang) => {
        if (countryRequiredLanguage) return isCountryRequiredLanguage(lang) || isDefaultLanguage(lang);
        return isDefaultLanguage(lang);
    };

    const handleFieldChange = (e, fieldName) => {
        if (e && e.target) {
            const { name, value } = e.target;
            if (isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) {
                if (name === "title" || fieldName === "title") {
                    handleUpdateProjectForm({
                        target: {
                            name: "projectTitle",
                            value: value
                        }
                    });
                } else if (name === "description" || fieldName === "description") {
                    handleUpdateProjectForm({
                        target: {
                            name: "projectDescription",
                            value: value
                        }
                    });
                } else {
                    handleUpdateProjectForm(e);
                }
            } else {
                handleMultiLangChange(selectedLanguage, fieldName || name, value);
            }
        }
    };

    return (
        <div className="flex flex-col gap-4 sm:gap-6 w-full">
            {/* Section 1: Content Language Card */}
            <div className="w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineLanguage className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("contentLanguage")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("contentLanguageDesc")}
                        </p>
                    </div>
                </div>

                {/* Content: Language Tabs */}
                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6 items-start">
                    {/* Language Pills */}
                    <div className="w-full grid grid-cols-2 sm:flex sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 items-stretch sm:items-center">
                        {allLanguages.map((language) => {
                            const isSelected = isLanguageSelected(language) ||
                                (isDefaultLanguage(language) && isDefaultLanguage(selectedLanguage));
                            const langName = typeof language === 'object' ? language.name : language;

                            return (
                                <button
                                    key={typeof language === 'object' ? language.id || language.code : language}
                                    type="button"
                                    onClick={() => setSelectedLanguage(language)}
                                    className={`w-full sm:w-auto px-4 py-2 rounded-lg border text-sm sm:text-base font-medium transition-colors cursor-pointer text-center ${
                                        isSelected
                                            ? "brandBg border-transparent text-white"
                                            : "bg-white newBorderColor brandColor hover:bg-neutral-50"
                                    }`}
                                >
                                    <span>{langName}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Section 2: Basic Information Card */}
            <div className="w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                            <HiOutlineBuildingOffice2 className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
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
                </div>

                {/* Content: Form Fields */}
                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6 items-start">
                    {/* Selected Category Frame */}
                    {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && selectedCategory && (
                        <div className="w-full">
                            <SelectedCategoryCard
                                selectedCategory={selectedCategory}
                                handleRemoveCategory={handleRemoveCategory}
                                isEditing={isEditing}
                                disableCategoryChange={disableCategoryChange}
                            />
                        </div>
                    )}

                    {/* Project Status/Type Toggle (Upcoming / Under Construction) */}
                    {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && (
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1">
                                <Label className="brandColor text-sm sm:text-base font-medium block">
                                    {t("projectType")}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                                <ProjectTypeRadio
                                    value="upcoming"
                                    name="projectType"
                                    checked={projectFormData.projectType === "upcoming"}
                                    onChange={(e) => handleUpdateProjectForm(e)}
                                    label={t("upcoming")}
                                />
                                <ProjectTypeRadio
                                    value="under_construction"
                                    name="projectType"
                                    checked={projectFormData.projectType === "under_construction"}
                                    onChange={(e) => handleUpdateProjectForm(e)}
                                    label={t("underConstruction")}
                                />
                            </div>
                        </div>
                    )}

                    {/* Project Title & URL Slug */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full items-start">
                        {/* Title */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1">
                                <Label htmlFor="projectTitle" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("projectTitle")}
                                </Label>
                                {isRequiredLanguage(selectedLanguage) && (
                                    <span className="redColor font-medium">*</span>
                                )}
                            </div>
                            <Input
                                id="projectTitle"
                                name="title"
                                value={
                                    isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage
                                        ? projectFormData.projectTitle
                                        : currentTranslation?.title || ""
                                }
                                onChange={(e) => handleFieldChange(e, "title")}
                                placeholder={t("projectTitlePlaceholder")}
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>

                        {/* URL Slug (for default language) */}
                        {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) ? (
                            <div className="flex flex-col gap-2 w-full">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="projectSlug" className="brandColor text-sm sm:text-base font-medium block">
                                        {t("urlSlug")}
                                    </Label>
                                    <span className="leadColor text-xs font-medium">
                                        {t("autoGenerated")}
                                    </span>
                                </div>
                                <Input
                                    id="projectSlug"
                                    name="projectSlug"
                                    value={projectFormData.projectSlug || ""}
                                    onChange={(e) => handleUpdateProjectForm(e)}
                                    placeholder={t("projectSlugPlaceholder")}
                                    className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                                />
                            </div>
                        ) : null}
                    </div>

                    {/* Project Description */}
                    <div className="flex flex-col gap-2 w-full">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-1">
                                <Label htmlFor="projectDescription" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("description")}
                                </Label>
                                {isRequiredLanguage(selectedLanguage) && (
                                    <span className="redColor font-medium">*</span>
                                )}
                            </div>

                            {isGeminiAiEnabled(webSettings) && (
                                <button
                                    type="button"
                                    disabled={isDescriptionGenerating || !projectFormData?.projectTitle?.trim()}
                                    onClick={handleGenerateAIDescription}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg primaryBgLight08 primaryColor hover:opacity-90 text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    <RiSparkling2Fill className="w-4 h-4 sm:w-5 sm:h-5 primaryColor" />
                                    <span>{isDescriptionGenerating ? t("generating") : t("generateWithAI")}</span>
                                </button>
                            )}
                        </div>

                        {isDescriptionGenerating ? (
                            <Skeleton className="min-h-[140px] w-full primaryBackgroundBg border newBorderColor rounded-lg" />
                        ) : (
                            <Textarea
                                id="projectDescription"
                                name="description"
                                value={
                                    isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage
                                        ? projectFormData.projectDescription
                                        : currentTranslation?.description || ""
                                }
                                onChange={(e) => handleFieldChange(e, "description")}
                                placeholder={t("projectDescriptionPlaceholder")}
                                className="w-full min-h-[140px] p-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors resize-y"
                            />
                        )}
<<<<<<< HEAD
                </div>

                {/* List-in Country (for default language) */}
                {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && (
                    <div className="w-full flex flex-col col-span-1 md:col-span-2">
                        <div className="flex items-center gap-1 mb-2">
                            <Label htmlFor="listing-country" className="font-medium text-sm sm:text-base block text-gray-800">
                                {t("listInCountry")} <span className="text-red-500">*</span>
                            </Label>
                        </div>
                        <Select
                            value={listingCountry !== "all" ? String(listingCountry?.id) : ""}
                            onValueChange={(value) => {
                                const country = countries.find(c => String(c.id) === value);
                                if (country) setListingCountry(country);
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
                )}

                {/* RERA Certification Section */}
                {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && (
                    <div className="border-t pt-6 mt-4 col-span-1 md:col-span-2 space-y-4">
                        <h3 className="font-semibold text-base text-gray-800">{t("certificationDetails") || "Certification Details"}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="project-certification-number" className="font-medium mb-2 block text-gray-800">
                                    {t("certificationNumber") || "Certification Number"}
                                </Label>
                                <Input
                                    type="text"
                                    id="project-certification-number"
                                    value={projectFormData.certificationNumber || ""}
                                    name="certificationNumber"
                                    onChange={(e) => handleUpdateProjectForm(e)}
                                    placeholder={t("enterCertificationNumber") || "Enter Certification Number"}
                                    className="w-full px-3 py-2 primaryBackgroundBg rounded-md focus:outline-none focus:border-none focus:border-transparent"
                                />
                            </div>
                            <div>
                                <Label htmlFor="project-certification-status" className="font-medium mb-2 block text-gray-800">
                                    {t("certificationStatus") || "Certification Status"}
                                </Label>
                                <select
                                    id="project-certification-status"
                                    value={projectFormData.certificationStatus || "unverified"}
                                    name="certificationStatus"
                                    onChange={(e) => handleUpdateProjectForm(e)}
                                    className="w-full px-3 py-2 primaryBackgroundBg rounded-md focus:outline-none focus:border-none focus:border-transparent text-sm border-0 h-10"
                                >
                                    <option value="unverified">{t("unverified") || "Unverified"}</option>
                                    <option value="verified">{t("verified") || "Verified"}</option>
                                    <option value="rejected">{t("rejected") || "Rejected"}</option>
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="project-certification-url" className="font-medium mb-2 block text-gray-800">
                                    {t("certificationUrl") || "Certification URL"}
                                </Label>
                                <Input
                                    type="url"
                                    id="project-certification-url"
                                    value={projectFormData.certificationUrl || ""}
                                    name="certificationUrl"
                                    onChange={(e) => handleUpdateProjectForm(e)}
                                    placeholder={t("enterCertificationUrl") || "Enter Certification URL"}
                                    className="w-full px-3 py-2 primaryBackgroundBg rounded-md focus:outline-none focus:border-none focus:border-transparent"
                                />
                            </div>
                        </div>
=======
>>>>>>> stage/pre-merge-working-tree
                    </div>

                    {/* List-in Country (for default language) */}
                    {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && (
                        <div className="w-full sm:w-1/2 md:w-1/3 flex flex-col gap-2">
                            <div className="flex items-center gap-1">
                                <Label htmlFor="listing-country" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("listInCountry")}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Select
                                value={listingCountry !== "all" ? String(listingCountry?.id) : ""}
                                onValueChange={(value) => {
                                    const country = countries.find(c => String(c.id) === value);
                                    if (country) setListingCountry(country);
                                }}
                            >
                                <SelectTrigger id="listing-country" className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor focus:outline-none focus:primaryBorderColor transition-colors">
                                    <SelectValue placeholder={t("selectCountry") || t("listInCountry") || "Select Country"} />
                                </SelectTrigger>
                                <SelectContent className="bg-white border newBorderColor rounded-lg shadow-lg">
                                    {countries.map((country) => (
                                        <SelectItem key={country.id} value={String(country.id)} className="hover:bg-neutral-50 cursor-pointer">
                                            {country.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Premium Project Switch (for default language) */}
                    {(isDefaultLanguage(selectedLanguage) || selectedLanguage === activeLanguage) && (
                        <div className="w-full pt-2 border-t newBorderColor flex items-center justify-between">
                            <div className="flex flex-col gap-0.5">
                                <Label htmlFor="isPremiumProject" className="brandColor text-sm sm:text-base font-bold block cursor-pointer">
                                    {t("premiumProject")}
                                </Label>
                                <p className="leadColor text-xs sm:text-sm font-medium">
                                    {t("premiumProjectDesc")}
                                </p>
                            </div>
                            <Switch
                                id="isPremiumProject"
                                name="isPremiumProject"
                                checked={Boolean(projectFormData.isPremiumProject)}
                                onCheckedChange={(checked) =>
                                    handleUpdateProjectForm({
                                        target: {
                                            name: "isPremiumProject",
                                            type: "checkbox",
                                            checked: checked
                                        }
                                    })
                                }
                                className="data-[state=checked]:!primaryBg data-[state=unchecked]:!bg-[#d1d5db] [&>span]:data-[state=unchecked]:!translate-x-0 [&>span]:data-[state=checked]:!translate-x-4 rtl:[&>span]:data-[state=unchecked]:!translate-x-0 rtl:[&>span]:data-[state=checked]:!-translate-x-4 shadow-none"
                            />
                        </div>
                    )}
                </div>
            </div>

            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => handleCheckRequiredFields("projectDetails", "imagesVideo")}
                        className="px-10 py-5"
                    >
                        {isEditing ? t("save") : t("next")}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default ProjectDetailsTab;