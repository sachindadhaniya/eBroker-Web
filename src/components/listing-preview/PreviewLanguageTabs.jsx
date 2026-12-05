"use client";
import { useContentLanguages } from "@/hooks/useContentLanguages";
import { useTranslation } from "@/components/context/TranslationContext";

const getLanguageKey = (lang) => (typeof lang === "object" ? lang.id || lang.code : lang);
const getLanguageLabel = (lang) => (typeof lang === "object" ? lang.name : lang);

// Same matching as PropertyContentLanguageCard so the preview and the form agree on which language is active
const isOtherLanguage = (lang, systemDefaultLanguage) => {
    if (!lang) return false;
    if (typeof lang === "object" && typeof systemDefaultLanguage === "object") {
        return lang.id !== systemDefaultLanguage.id && lang.code !== systemDefaultLanguage.code;
    }
    return lang !== systemDefaultLanguage;
};

const LanguagePill = ({ label, isActive, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        aria-pressed={isActive}
        className={`shrink-0 px-3.5 sm:px-4 h-9 sm:h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isActive ? "bg-primary text-primary-foreground shadow-sm" : "bg-card border border-border text-foreground hover:bg-muted"
        }`}
    >
        {label}
    </button>
);

const PreviewLanguageTabs = ({ languages, translations, selectedLanguage, onSelect }) => {
    const t = useTranslation();
    const { systemDefaultLanguage, allLanguages, isLanguageSelected, isDefaultLanguage } = useContentLanguages({
        selectedLanguage,
        languages,
        translations,
    });

    const others = allLanguages.filter((lang) => isOtherLanguage(lang, systemDefaultLanguage));
    if (!systemDefaultLanguage || others.length === 0) return null;

    const isOtherSelected = (lang) =>
        isLanguageSelected(lang) ||
        (typeof selectedLanguage === "object" && typeof lang === "object" && selectedLanguage?.name === lang.name);

    return (
        <div role="group" aria-label={t("contentLanguage")} className="flex gap-2 overflow-x-auto no-scrollbar sm:flex-wrap">
            <LanguagePill
                label={getLanguageLabel(systemDefaultLanguage)}
                isActive={isLanguageSelected(systemDefaultLanguage) || isDefaultLanguage(selectedLanguage)}
                onClick={() => onSelect(systemDefaultLanguage)}
            />
            {others.map((lang) => (
                <LanguagePill
                    key={getLanguageKey(lang)}
                    label={getLanguageLabel(lang)}
                    isActive={isOtherSelected(lang)}
                    onClick={() => onSelect(lang)}
                />
            ))}
        </div>
    );
};

export default PreviewLanguageTabs;
