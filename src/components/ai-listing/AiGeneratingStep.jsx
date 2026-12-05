"use client";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";

const AiGeneratingStep = () => {
    const t = useTranslation();
    return (
        <div role="status" aria-live="polite" className="w-full min-h-96 py-10 sm:py-12 flex flex-col items-center justify-center gap-2.5 text-center">
            <div className="aiOrb relative w-20 h-20 sm:w-24 sm:h-24 mb-3.5 rounded-full primaryBg text-white flex items-center justify-center" aria-hidden="true">
                <span className="aiOrbRing absolute inset-0 rounded-full border-2 primaryBorderColor" />
                <span className="aiOrbRing aiOrbRingDelayed absolute inset-0 rounded-full border-2 primaryBorderColor" />
                <HiOutlineSparkles className="w-8 h-8 sm:w-9 sm:h-9" />
            </div>
            <h2 className="brandColor text-lg sm:text-xl font-bold leading-tight">{t("aiGeneratingTitle")}</h2>
            <p className="leadColor text-xs sm:text-sm font-medium max-w-md">{t("aiGeneratingDesc")}</p>
            <div className="relative w-3/4 max-w-64 h-1.5 mt-3.5 rounded-full primaryBgLight12 overflow-hidden" aria-hidden="true">
                <span className="aiLoadBar absolute inset-y-0 start-0 w-2/5 rounded-full primaryBg" />
            </div>
        </div>
    );
};

export default AiGeneratingStep;
