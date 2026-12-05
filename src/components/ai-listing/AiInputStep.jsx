"use client";
import { FiArrowLeft } from "react-icons/fi";
import { HiOutlineExclamationCircle, HiOutlinePencilSquare, HiOutlineSparkles, HiOutlineSquares2X2 } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";
import CategoryTiles from "./CategoryTiles";
import { AiPromptField, AiSectionCard, AiTypeChoice, PROMPT_MIN_LENGTH } from "./AiInputSections";
import { AiLocationChip } from "./AiPromptParts";

// Type always has a default, so only these can block; order matches the screen top to bottom
const getMissingHint = ({ entityType, selectedCategory, typeValue, rentDuration, promptLength }) => {
    if (!selectedCategory) return "aiHintCategory";
    if (entityType === "property" && typeValue === "Rent" && !rentDuration) return "aiHintRentDuration";
    if (promptLength < PROMPT_MIN_LENGTH) return "aiHintPrompt";
    return "";
};

const GenerateFooter = ({ isGenerating, hintKey, onBack, onGenerate }) => {
    const t = useTranslation();
    const isBlocked = Boolean(hintKey);
    return (
        <div className="w-full flex flex-col gap-2">
            {hintKey && (
                <p className="redColorText text-xs sm:text-sm font-medium flex items-center justify-end gap-1.5" role="status">
                    <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t(hintKey)}</span>
                </p>
            )}
            <div className="w-full flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    disabled={isGenerating}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-border bg-card text-foreground font-medium text-sm sm:text-base flex items-center justify-center gap-1.5 hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <FiArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" aria-hidden="true" />
                    <span>{t("back")}</span>
                </button>
                <button
                    type="button"
                    onClick={onGenerate}
                    disabled={isGenerating || isBlocked}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 brandBg rounded-xl text-white text-sm sm:text-base font-medium flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <HiOutlineSparkles className={`w-4 h-4 sm:w-5 sm:h-5 ${isGenerating ? "animate-pulse" : ""}`} aria-hidden="true" />
                    <span>{isGenerating ? t("generating") : t("aiGenerate")}</span>
                </button>
            </div>
        </div>
    );
};

const AiInputStep = ({
    entityType,
    categories,
    isCategoriesLoading,
    hasMoreCategories,
    isLoadingMoreCategories,
    onLoadMoreCategories,
    selectedCategory,
    onSelectCategory,
    typeValue,
    onChangeType,
    rentDuration,
    onChangeRentDuration,
    prompt = "",
    onChangePrompt,
    isPromptContextChanged = false,
    locationText = "",
    onChangeLocation,
    isGenerating,
    onGenerate,
    onBack,
}) => {
    const t = useTranslation();
    const hintKey = getMissingHint({ entityType, selectedCategory, typeValue, rentDuration, promptLength: prompt.trim().length });

    const handleGenerate = () => {
        if (isGenerating || hintKey) return;
        onGenerate({ prompt: prompt.trim() });
    };

    return (
        <div className="w-full flex flex-col gap-4 sm:gap-6">
            <AiSectionCard Icon={HiOutlineSquares2X2} title={t("aiBasicsTitle")} description={t("aiBasicsDesc")}>
                <CategoryTiles
                    categories={categories}
                    isLoading={isCategoriesLoading}
                    selectedCategory={selectedCategory}
                    onSelect={onSelectCategory}
                    hasMore={hasMoreCategories}
                    isLoadingMore={isLoadingMoreCategories}
                    onLoadMore={onLoadMoreCategories}
                />
                <AiTypeChoice
                    entityType={entityType}
                    typeValue={typeValue}
                    onChangeType={onChangeType}
                    rentDuration={rentDuration}
                    onChangeRentDuration={onChangeRentDuration}
                />
            </AiSectionCard>

            <AiSectionCard
                Icon={HiOutlinePencilSquare}
                title={entityType === "project" ? t("aiDescribeProject") : t("aiDescribeProperty")}
                description={t("aiDescribeDesc")}
            >
                <AiLocationChip locationText={locationText} onChangeLocation={onChangeLocation} disabled={isGenerating} />
                <AiPromptField entityType={entityType} prompt={prompt} onChange={onChangePrompt} disabled={isGenerating} />
                {isPromptContextChanged && (
                    <p className="redColorText text-xs sm:text-sm font-medium flex items-start gap-1.5" role="status">
                        <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t("aiPromptContextChanged")}</span>
                    </p>
                )}
            </AiSectionCard>

            <GenerateFooter isGenerating={isGenerating} hintKey={hintKey} onBack={onBack} onGenerate={handleGenerate} />
        </div>
    );
};

export default AiInputStep;
