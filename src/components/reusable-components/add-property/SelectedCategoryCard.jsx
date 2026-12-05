import React from 'react';
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder';
import { useTranslation } from '@/components/context/TranslationContext';

const SelectedCategoryCard = ({
    selectedCategory,
    handleRemoveCategory,
    isEditing = false,
    disableCategoryChange = false,
}) => {
    const t = useTranslation();
    if (!selectedCategory) return null;

    const canChange = !isEditing && !disableCategoryChange && Boolean(handleRemoveCategory);

    return (
        <div
            className={`w-fit primaryBgLight12 border primaryBorderColor p-2 rounded-xl flex items-center gap-4 ${
                canChange ? "cursor-pointer hover:opacity-95 transition-opacity" : ""
            }`}
            onClick={canChange ? handleRemoveCategory : undefined}
            title={canChange ? t("changeCategory") : undefined}
        >
            <div className="w-12 h-12 rounded-xl primaryBg flex items-center justify-center shrink-0">
                <div className="w-6 h-6 flex items-center justify-center">
                    <ImageWithPlaceholder
                        src={selectedCategory.image}
                        alt={selectedCategory.translated_name || selectedCategory.category}
                        className="w-6 h-6 object-contain brightness-0 invert"
                    />
                </div>
            </div>
            <div className="flex flex-col gap-1 items-start justify-center pe-3">
                <span className="text-xs sm:text-sm font-medium leading-[18px] leadColor uppercase tracking-wider">
                    {t("category")}
                </span>
                <span className="text-sm sm:text-base font-bold leading-[19px] brandColor">
                    {selectedCategory.translated_name || selectedCategory.category}
                </span>
            </div>
        </div>
    );
};

export default SelectedCategoryCard;
