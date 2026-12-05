import { useMemo, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { FaTimes } from 'react-icons/fa'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useTranslation } from '@/components/context/TranslationContext'
import TagInput from './TagInput'
import Image from 'next/image'
import { RiSparkling2Fill, RiImageAddLine } from 'react-icons/ri'
import { HiOutlineMagnifyingGlass, HiOutlineShare } from 'react-icons/hi2'
import { useSelector } from 'react-redux'
import { isGeminiAiEnabled } from '@/utils/helperFunction'
import PropertyContentLanguageCard from './PropertyContentLanguageCard'
import { useContentLanguages } from '@/hooks/useContentLanguages'

// SEODetailsTab Component
const SEODetailsTab = ({
    showLoader,
    handleSubmit,
    handleSaveAsDraft,
    submitButtonText,
    handleTabChange,
    seoFormData,
    handleFillSeoFormData,
    handleSeoImageUpload,
    isEditing = false,
    isProperty = true,
    setIsRemoveOgImage,
    handleGenerateAIMetaData,
    isMetaDataGenerating,
    hideFooter = false,
    selectedLanguage,
    setSelectedLanguage,
    languages = [],
    translations = [],
    handleMultiLangChange
}) => {
    const t = useTranslation();
    const webSettings = useSelector((state) => state.WebSetting?.data);

    const onDropOgImage = useCallback((acceptedFiles) => {
        if (acceptedFiles && acceptedFiles.length > 0) {
            if (isEditing && handleSeoImageUpload) {
                handleSeoImageUpload(acceptedFiles[0]);
            } else {
                handleFillSeoFormData(null, "ogImage", acceptedFiles[0]);
            }
        }
    }, [isEditing, handleSeoImageUpload, handleFillSeoFormData]);

    const removeOgImage = () => {
        handleFillSeoFormData(null, "ogImage", null);
        setIsRemoveOgImage?.(true);
    };

    const {
        getRootProps: getOgImageRootProps,
        getInputProps: getOgImageInputProps,
        isDragActive: isOgImageDragActive
    } = useDropzone({
        onDrop: onDropOgImage,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp']
        },
        multiple: false
    });

    const ogImageFile = seoFormData?.ogImage;

    const ogImagePreviewUrl = useMemo(() => {
        if (!ogImageFile) return null;
        if (typeof ogImageFile === 'string') return ogImageFile;
        if (ogImageFile instanceof File) return URL.createObjectURL(ogImageFile);
        return ogImageFile?.url || null;
    }, [ogImageFile]);

    const { systemDefaultLanguage, allLanguages, isDefaultLanguage, isLanguageSelected, getTranslationValue } = useContentLanguages({ selectedLanguage, languages, translations });

    const hasLanguageSwitcher = Boolean(setSelectedLanguage && handleMultiLangChange);
    // Default language keeps writing the plain meta_* fields; other languages go through translations[]
    const isTranslating = hasLanguageSwitcher && !isDefaultLanguage(selectedLanguage);

    const getMetaValue = (field) => (isTranslating ? getTranslationValue(selectedLanguage, field) : seoFormData[field] || "");

    const handleMetaChange = (e) => {
        if (!isTranslating) return handleFillSeoFormData(e);
        handleMultiLangChange(selectedLanguage, e.target.name, e.target.value);
    };

    const handleKeywordsChange = (newTags) => {
        const value = newTags.join(',');
        if (isTranslating) return handleMultiLangChange(selectedLanguage, "metaKeywords", value);
        handleFillSeoFormData(null, "metaKeywords", value);
    };

    // Parse keywords into array for tag display
    const metaKeywords = getMetaValue("metaKeywords");
    const keywordsArray = useMemo(() => {
        return metaKeywords
            ? metaKeywords.split(',').filter(k => k.trim().length > 0)
            : [];
    }, [metaKeywords]);

    return (
        <div className="flex flex-col gap-6 w-full">
            {hasLanguageSwitcher && (
                <PropertyContentLanguageCard
                    selectedLanguage={selectedLanguage}
                    setSelectedLanguage={setSelectedLanguage}
                    systemDefaultLanguage={systemDefaultLanguage}
                    allLanguages={allLanguages}
                    isDefaultLanguage={isDefaultLanguage}
                    isLanguageSelected={isLanguageSelected}
                    title={t("seoLanguage")}
                    description={t("seoLanguageDesc")}
                />
            )}

            {/* Section 1: Property Visibility Card */}
            <div className="w-full bg-card text-card-foreground shadow-card rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                            <HiOutlineMagnifyingGlass className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                        </div>
                        <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                            <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                                {isProperty ? t("propertyVisibility") : t("projectVisibility")}
                            </h3>
                            <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                                {isProperty ? t("propertyVisibilityDesc") : t("projectVisibilityDesc")}
                            </p>
                        </div>
                    </div>

                    {isGeminiAiEnabled(webSettings) && (
                        <button
                            type="button"
                            disabled={isMetaDataGenerating}
                            onClick={handleGenerateAIMetaData}
                            className="flex items-center gap-2 px-3 py-2 border primaryBorderColor rounded-xl primaryBgLight08 font-medium text-sm primaryColor hover:opacity-90 transition-opacity cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <RiSparkling2Fill className="primaryColor w-4 h-4" />
                            <span>{isMetaDataGenerating ? t("generating") : t("generateWithAI")}</span>
                        </button>
                    )}
                </div>

                {/* Content: Form Fields */}
                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6 items-start">
                    {/* Meta Title */}
                    <div className="flex flex-col gap-2 w-full">
                        <Label htmlFor="metaTitle" className="brandColor text-sm sm:text-base font-medium block">
                            {t("metaTitle")}
                        </Label>
                        <Input
                            type="text"
                            id="metaTitle"
                            value={getMetaValue("metaTitle")}
                            name="metaTitle"
                            maxLength={255}
                            onChange={handleMetaChange}
                            placeholder={isProperty ? t("propertyMetaTitlePlaceholder") : t("projectMetaTitlePlaceholder")}
                            className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-xl text-base md:text-base brandColor placeholder:leadColor placeholder:text-base focus:outline-none focus:border-[color:var(--primary-color)] focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                        />
                    </div>

                    {/* Meta Keywords */}
                    <div className="flex flex-col gap-2 w-full">
                        <Label htmlFor="metaKeywords" className="brandColor text-sm sm:text-base font-medium block">
                            {t("metaKeywords")}
                        </Label>
                        <TagInput
                            tags={keywordsArray}
                            setTags={handleKeywordsChange}
                            name="metaKeywords"
                            placeholder={t("typeAndPressEnter")}
                            showHelper={false}
                        />
                    </div>

                    {/* Meta Description */}
                    <div className="flex flex-col gap-2 w-full">
                        <Label htmlFor="metaDescription" className="brandColor text-sm sm:text-base font-medium block">
                            {t("metaDescription")}
                        </Label>
                        <Textarea
                            id="metaDescription"
                            value={getMetaValue("metaDescription")}
                            name="metaDescription"
                            maxLength={255}
                            onChange={handleMetaChange}
                            placeholder={isProperty ? t("propertyMetaDescriptionPlaceholder") : t("projectMetaDescriptionPlaceholder")}
                            className="w-full min-h-[120px] p-4 primaryBackgroundBg border newBorderColor rounded-xl text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:border-[color:var(--primary-color)] focus-visible:ring-2 focus-visible:ring-ring transition-colors resize-y"
                        />
                    </div>
                </div>
            </div>

            {/* Section 2: Social sharing Card */}
            <div className="w-full bg-card text-card-foreground shadow-card rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineShare className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("socialSharing")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("socialSharingDesc")}
                        </p>
                    </div>
                </div>

                {/* Content: OG Image Dropzone */}
                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-2 items-start">
                    <div className="w-full md:w-[380px] flex flex-col gap-2">
                        <div className="flex items-center justify-between w-full">
                            <Label className="brandColor text-sm sm:text-base font-medium block">
                                {t("ogImage")}
                            </Label>
                            <span className="leadColor text-xs sm:text-sm font-medium">
                                1200x630
                            </span>
                        </div>

                        {ogImagePreviewUrl ? (
                            <div className="w-full space-y-2">
                                <div className="relative rounded-xl overflow-hidden w-full border newBorderColor">
                                    <Image
                                        src={ogImagePreviewUrl}
                                        alt="og-preview"
                                        className="w-full h-[150px] object-cover"
                                        width={380}
                                        height={150}
                                    />
                                    <button
                                        type="button"
                                        className="absolute top-2 end-2 bg-black/80 hover:bg-black rounded-full p-1.5 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            removeOgImage();
                                        }}
                                    >
                                        <FaTimes size={12} />
                                    </button>
                                    <div className="absolute bottom-0 start-0 end-0 bg-black/60 text-white text-xs px-3 py-1.5 flex justify-between items-center">
                                        <span className="truncate max-w-[70%] font-medium">{ogImageFile?.name || t("file")}</span>
                                        <span>{ogImageFile?.size && Math.round(ogImageFile.size / 1024) + " KB"}</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div
                                {...getOgImageRootProps()}
                                className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-primary/60 min-h-[135px] ${
                                    isOgImageDragActive ? 'primaryBorderColor primaryBgLight08' : ''
                                }`}
                            >
                                <input {...getOgImageInputProps()} name="ogImage" />
                                <RiImageAddLine className="w-6 h-6 primaryColor shrink-0" />
                                <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                                    <span className="opacity-80">{t("dragAndDropOr")} </span>
                                    <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation Buttons (if not hidden) */}
            {!hideFooter && (
                <div className="flex justify-end gap-3 flex-wrap mt-4">
                    {handleSaveAsDraft && (
                        <Button
                            type="button"
                            onClick={handleSaveAsDraft}
                            variant="outline"
                            className="px-8 py-5"
                            disabled={showLoader}
                        >
                            {showLoader ? t("loading") : t("saveAsDraft")}
                        </Button>
                    )}
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        className="px-10 py-5"
                        disabled={showLoader}
                    >
                        {showLoader ? (
                            <div className="flex items-center justify-center">
                                <svg className="animate-spin -ms-1 me-3 h-5 w-5 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {t("loading")}
                            </div>
                        ) : (
                            submitButtonText || (isProperty && isEditing ? t("updateProperty") : isProperty && !isEditing ? t("submitProperty") : !isProperty && isEditing ? t("updateProject") : t("submitProject"))
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default SEODetailsTab