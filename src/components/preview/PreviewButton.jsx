"use client";
import { FiEye } from "react-icons/fi";
import { useTranslation } from "@/components/context/TranslationContext";

const PreviewButton = ({ onClick, disabled = false }) => {
  const t = useTranslation();

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg border brandBorder brandColor text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 hover:bg-neutral-50 transition-colors disabled:opacity-50 cursor-pointer"
    >
      <FiEye className="w-4 h-4 brandColor" />
      <span>{t("preview")}</span>
    </button>
  );
};

export default PreviewButton;
