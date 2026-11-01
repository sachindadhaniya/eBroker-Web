"use client";
import { HiOutlineMapPin } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";

export const AiLocationChip = ({ locationText, onChangeLocation, disabled }) => {
    const t = useTranslation();
    if (!locationText) return null;
    return (
        <div className="w-full primaryBackgroundBg rounded-xl p-3 flex items-center gap-3">
            <HiOutlineMapPin className="w-5 h-5 primaryColor shrink-0" aria-hidden="true" />
            <div className="flex-1 min-w-0 flex flex-col">
                <span className="leadColor text-xs">{t("aiLocationFromPrevious")}</span>
                <span className="brandColor text-sm sm:text-base font-semibold break-words">{locationText}</span>
            </div>
            <button
                type="button"
                onClick={onChangeLocation}
                disabled={disabled}
                className="primaryColor text-sm font-semibold shrink-0 hover:underline disabled:opacity-50 cursor-pointer"
            >
                {t("change")}
            </button>
        </div>
    );
};
