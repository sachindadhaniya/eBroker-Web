import { useTranslation } from '@/components/context/TranslationContext'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import ProjectTypeRadio from './ProjectTypeRadio'
import SelectedCategoryCard from '@/components/reusable-components/add-property/SelectedCategoryCard'
import PropertyListingTextFields from '@/components/reusable-components/add-property/PropertyListingTextFields'
import { useSelector } from 'react-redux'
import { isSameLanguage } from '@/utils/listingCountryHelpers'
import { HiOutlineBuildingOffice2 } from 'react-icons/hi2'
import { isGeminiAiEnabled, generateSlug } from '@/utils/helperFunction'
import { useContentLanguages } from '@/hooks/useContentLanguages'
import { useRequiredListingLanguage } from '@/hooks/useRequiredListingLanguage'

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
    listingCountry = "all",
    setListingCountry,
    hideFooter = false,
    hideCategory = false,
    hideListingCountry = false
}) => {
    const t = useTranslation();
    const webSettings = useSelector(state => state.WebSetting?.data) || {}
    const countries = useSelector(state => state.CountrySettings?.countries) || []

    const { systemDefaultLanguage, allLanguages, isDefaultLanguage, getTranslationValue } = useContentLanguages({ selectedLanguage, languages, translations })

    // Same pill order as the SEO tab's language card: the system default first, then the rest
    const orderedLanguages = [systemDefaultLanguage, ...allLanguages.filter((lang) => !isSameLanguage(lang, systemDefaultLanguage))].filter(Boolean)

    const requiredLanguage = useRequiredListingLanguage({ listingCountry, languages: allLanguages, setSelectedLanguage })

    const isSelectedRequired = isSameLanguage(selectedLanguage, requiredLanguage)

    const handleTitleChange = (e) => {
        const { value } = e.target
        if (isDefaultLanguage(selectedLanguage)) {
            handleUpdateProjectForm({ target: { name: "projectTitle", value } })
            return
        }
        handleMultiLangChange(selectedLanguage, "title", value)
        // With no default-language title the slug has nothing to come from, so it follows the required language's title (Add only: an existing slug must not change)
        if (!isEditing && isSelectedRequired && !projectFormData.projectTitle?.trim()) {
            handleUpdateProjectForm({ target: { name: "projectSlug", value: generateSlug(value) } })
        }
    }

    const handleDescriptionChange = (e) => {
        const { value } = e.target
        if (isDefaultLanguage(selectedLanguage)) {
            handleUpdateProjectForm({ target: { name: "projectDescription", value } })
            return
        }
        handleMultiLangChange(selectedLanguage, "description", value)
    }

    const currentTitle = isDefaultLanguage(selectedLanguage) ? projectFormData.projectTitle : getTranslationValue(selectedLanguage, "title")
    const currentDescription = isDefaultLanguage(selectedLanguage) ? projectFormData.projectDescription : getTranslationValue(selectedLanguage, "description")

    return (
        <div className="flex flex-col gap-4 sm:gap-6 w-full">
            <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                            <HiOutlineBuildingOffice2 className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                        </div>
                        <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                            <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">{t("basicInformation")}</h3>
                            <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">{t("basicInformationDesc")}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6 items-start">
                    {/* Country first: it decides the language the listing text is required in */}
                    {!hideListingCountry && (
                        <div className="w-full flex flex-col gap-2">
                            <div className="flex items-center gap-1">
                                <Label htmlFor="listing-country" className="brandColor text-sm sm:text-base font-medium block">{t("listInCountry")}</Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Select
                                value={listingCountry !== "all" ? String(listingCountry?.id) : ""}
                                onValueChange={(value) => {
                                    const country = countries.find(c => String(c.id) === value);
                                    if (country) setListingCountry(country);
                                }}
                            >
                                <SelectTrigger id="listing-country" className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-xl text-sm sm:text-base brandColor focus:outline-none focus:border-[color:var(--primary-color)] focus-visible:ring-0 transition-colors">
                                    <SelectValue placeholder={t("selectCountry") || t("listInCountry") || "Select Country"} />
                                </SelectTrigger>
                                <SelectContent className="bg-popover text-popover-foreground border newBorderColor rounded-2xl shadow-card">
                                    {countries.map((country) => (
                                        <SelectItem key={country.id} value={String(country.id)} className="hover:bg-muted cursor-pointer">
                                            {country.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs sm:text-sm leadColor opacity-70">{t("listInCountryLanguageDesc")}</p>
                        </div>
                    )}

                    {!hideCategory && selectedCategory && (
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
                    <div className="flex flex-col gap-2 w-full">
                        <div className="flex items-center gap-1">
                            <Label className="brandColor text-sm sm:text-base font-medium block">{t("projectType")}</Label>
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

                    <PropertyListingTextFields
                        languages={orderedLanguages}
                        isSelected={(lang) => isSameLanguage(selectedLanguage, lang)}
                        isSelectedRequired={isSelectedRequired}
                        onSelectLanguage={setSelectedLanguage}
                        titleValue={currentTitle}
                        descriptionValue={currentDescription}
                        slugValue={projectFormData.projectSlug || ""}
                        onTitleChange={handleTitleChange}
                        onDescriptionChange={handleDescriptionChange}
                        onSlugChange={(e) => handleUpdateProjectForm(e)}
                        showAiButton={isGeminiAiEnabled(webSettings)}
                        canGenerate={Boolean(currentTitle?.trim())}
                        isDescriptionGenerating={isDescriptionGenerating}
                        onGenerateDescription={handleGenerateAIDescription}
                        titleId="projectTitle"
                        descriptionId="projectDescription"
                        slugId="projectSlug"
                        slugName="projectSlug"
                        titleLabelKey="projectTitle"
                        descriptionLabelKey="description"
                        titlePlaceholderKey="projectTitlePlaceholder"
                        descriptionPlaceholderKey="projectDescriptionPlaceholder"
                        slugPlaceholderKey="projectSlugPlaceholder"
                        isSlugRequired={false}
                    />

                    {/* RERA Compliance & Registration (§ 6 & § 10) */}
                    <div className="w-full flex flex-col gap-2 pt-2 border-t newBorderColor">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="reraNumber" className="brandColor text-sm sm:text-base font-bold flex items-center gap-1.5">
                                <span>{t("RERA Registration Number")}</span>
                                <span className="text-xs font-normal text-success bg-success/10 px-2 py-0.5 rounded-md border border-success/20">
                                    {t("RERA Compliant")}
                                </span>
                            </Label>
                        </div>
                        <p className="leadColor text-xs sm:text-sm font-medium">
                            {t("Enter state RERA registration number (e.g. PR/GJ/..., P521000...) to show verified badge and state portal link.")}
                        </p>
                        <input
                            type="text"
                            id="reraNumber"
                            name="reraNumber"
                            placeholder="e.g. PR/GJ/AHMEDABAD/AUDA/RAA00001/010117"
                            value={projectFormData.reraNumber || ""}
                            onChange={(e) => handleUpdateProjectForm({ target: { name: "reraNumber", value: e.target.value } })}
                            className="w-full px-3 py-2 border newBorderColor bg-background rounded-xl text-sm brandColor placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>

                    {/* Premium Project Switch */}
                    <div className="w-full pt-2 border-t newBorderColor flex items-center justify-between">
                        <div className="flex flex-col gap-0.5">
                            <Label htmlFor="isPremiumProject" className="brandColor text-sm sm:text-base font-bold block cursor-pointer">
                                {t("premiumProject")}
                            </Label>
                            <p className="leadColor text-xs sm:text-sm font-medium">{t("premiumProjectDesc")}</p>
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
