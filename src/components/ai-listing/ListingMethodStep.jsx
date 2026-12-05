"use client";
import { FiArrowRight, FiInfo, FiList } from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";

// methodCard/methodIcon/methodArrow fill with the primary color on hover and keyboard focus (see globals.css), so neither method looks pre-selected
const MethodCard = ({ Icon, iconClassName, title, badge, description, meta, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="methodCard w-full h-full bg-card text-card-foreground rounded-2xl border border-border shadow-card p-4 sm:p-5 flex flex-col items-start gap-3 text-start transition-all cursor-pointer hover:border-primary hover:shadow-card-hover focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
        <span className="flex items-center gap-3 w-full">
            <span className={`methodIcon w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${iconClassName}`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex flex-1 min-w-0 flex-wrap items-center gap-2 text-foreground text-base sm:text-lg font-bold leading-tight">
                {title}
                {badge}
            </span>
            <span className="methodArrow w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 bg-muted text-muted-foreground transition-colors">
                <FiArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </span>
        </span>
        <span className="text-muted-foreground text-sm sm:text-base font-medium leading-relaxed">{description}</span>
        <span className="primaryColor text-xs sm:text-sm font-bold leading-relaxed">{meta}</span>
    </button>
);

const ListingMethodStep = ({ entityType, manualStepCount, onChooseAi, onChooseManual }) => {
    const t = useTranslation();
    const isProject = entityType === "project";
    return (
        <div className="w-full flex flex-col gap-3 sm:gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-stretch">
                <MethodCard
                    Icon={HiOutlineSparkles}
                    iconClassName="primaryBgLight12 primaryColor"
                    title={t("generateWithAi")}
                    badge={
                        <span className="inline-flex items-center primaryBgLight12 primaryColor rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide">
                            {t("newLabel")}
                        </span>
                    }
                    description={isProject ? t("aiMethodAiDescProject") : t("aiMethodAiDescProperty")}
                    meta={isProject ? t("aiMethodAiMetaProject") : t("aiMethodAiMetaProperty")}
                    onClick={onChooseAi}
                />
                <MethodCard
                    Icon={FiList}
                    iconClassName="bg-muted text-muted-foreground"
                    title={t("listManually")}
                    description={t("aiMethodManualDesc")}
                    meta={`${manualStepCount} ${t("stepsIncludingPreview")}`}
                    onClick={onChooseManual}
                />
            </div>
            <p className="flex items-start gap-1.5 text-muted-foreground text-xs sm:text-sm font-medium">
                <FiInfo className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{t("aiMethodSubtitle")}</span>
            </p>
        </div>
    );
};

export default ListingMethodStep;
