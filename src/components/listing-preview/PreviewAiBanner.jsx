"use client";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";

const PreviewAiBanner = ({ filledCount = 0, hasTitleImage = false }) => {
    const t = useTranslation();
    // Once the only blocker (title image) is gone, the banner switches from "review" to "ready"
    const message = hasTitleImage ? t("aiPreviewReady") : t("aiPreviewFilled").replace("{{count}}", filledCount);
    return (
        <div role="status" className="flex items-start gap-2.5 sm:gap-3 rounded-xl primaryBgLight12 brandColor px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm">
            <HiOutlineSparkles className="w-4 h-4 sm:w-5 sm:h-5 primaryColor shrink-0" aria-hidden="true" />
            <p className="min-w-0">{message}</p>
        </div>
    );
};

export default PreviewAiBanner;
