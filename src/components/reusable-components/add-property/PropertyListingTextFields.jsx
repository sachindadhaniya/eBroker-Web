import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { RiSparkling2Fill } from 'react-icons/ri'
import { useTranslation } from '@/components/context/TranslationContext'
import PropertyLanguagePills from '@/components/reusable-components/add-property/PropertyLanguagePills'

const inputClass = "w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:border-[color:var(--primary-color)] focus-visible:ring-0 transition-colors"

const RequiredMark = () => <span className="redColor font-medium">*</span>

// Pills + title + slug + description. The pills only switch the title/description; every other field of the step stays outside this block
const PropertyListingTextFields = ({
    languages,
    isSelected,
    isSelectedRequired,
    onSelectLanguage,
    titleValue,
    descriptionValue,
    slugValue,
    onTitleChange,
    onDescriptionChange,
    onSlugChange,
    showAiButton,
    canGenerate,
    isDescriptionGenerating,
    onGenerateDescription,
    // Defaults are the property form's; the project form overrides them (its ids are targets of the preview's edit jumps)
    titleId = "property-title",
    descriptionId = "property-description",
    slugId = "property-slug",
    slugName = "propertySlug",
    titleLabelKey = "title",
    descriptionLabelKey = "propertyDescription",
    titlePlaceholderKey = "propertyTitlePlaceholder",
    descriptionPlaceholderKey = "propertyDescriptionPlaceholder",
    slugPlaceholderKey = "propertySlugPlaceholder",
    isSlugRequired = true,
}) => {
    const t = useTranslation()
    return (
        <div className="w-full flex flex-col gap-4 sm:gap-6">
            <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-0.5">
                    <h4 className="brandColor text-base sm:text-lg font-bold leading-tight">{t("listingTextTitle")}</h4>
                    <p className="leadColor text-sm">{t("listingTextDesc")}</p>
                </div>
                <PropertyLanguagePills
                    languages={languages}
                    isSelected={isSelected}
                    onSelect={onSelectLanguage}
                />
            </div>

            <div className="w-full flex flex-col">
                <div className="flex items-center gap-1 mb-2">
                    <Label htmlFor={titleId} className="brandColor text-sm sm:text-base font-medium block">{t(titleLabelKey)}</Label>
                    {isSelectedRequired && <RequiredMark />}
                </div>
                <Input type="text" id={titleId} name="title" value={titleValue} onChange={onTitleChange} placeholder={t(titlePlaceholderKey)} className={inputClass} />
            </div>

            <div className="w-full flex flex-col">
                <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-1">
                        <Label htmlFor={descriptionId} className="brandColor text-sm sm:text-base font-medium block">{t(descriptionLabelKey)}</Label>
                        {isSelectedRequired && <RequiredMark />}
                    </div>
                    {showAiButton && (
                        <button
                            type="button"
                            disabled={isDescriptionGenerating || !canGenerate}
                            onClick={onGenerateDescription}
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
                        id={descriptionId}
                        name="description"
                        value={descriptionValue}
                        onChange={onDescriptionChange}
                        placeholder={t(descriptionPlaceholderKey)}
                        className="w-full min-h-[120px] p-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:border-[color:var(--primary-color)] focus-visible:ring-0 transition-colors resize-y"
                    />
                )}
            </div>

            <div className="w-full flex flex-col">
                <div className="flex items-center gap-1 mb-2">
                    <Label htmlFor={slugId} className="brandColor text-sm sm:text-base font-medium block">{t("urlSlug")}</Label>
                    {isSlugRequired && <RequiredMark />}
                </div>
                <Input type="text" id={slugId} name={slugName} value={slugValue} onChange={onSlugChange} placeholder={t(slugPlaceholderKey)} className={inputClass} />
                <p className="text-xs sm:text-sm leadColor opacity-70 mt-1">{t("autoGenerated")}</p>
            </div>
        </div>
    )
}

export default PropertyListingTextFields
