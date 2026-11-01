"use client";
import { useTranslation } from "@/components/context/TranslationContext";

// One empty-state look for every preview section, whether it sits in its own card or inside the SEO card
const PreviewEmptyState = ({ title, description, className = "" }) => {
  const t = useTranslation();

  return (
    <div className={`flex flex-col items-center justify-center gap-1 text-center ${className}`}>
      <h3 className="primaryColor text-base font-medium md:text-xl">{title || t("noDataFound")}</h3>
      <p className="text-sm font-normal secondryTextColor md:text-base">{description || t("previewNoDataHint")}</p>
    </div>
  );
};

export default PreviewEmptyState;
