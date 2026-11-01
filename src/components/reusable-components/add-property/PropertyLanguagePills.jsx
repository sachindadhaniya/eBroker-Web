import { useTranslation } from "@/components/context/TranslationContext"

const getKey = (lang) => (typeof lang === "object" ? lang.id || lang.code : lang)
const getLabel = (lang) => (typeof lang === "object" ? lang.name : lang)

const PropertyLanguagePills = ({ languages = [], isSelected, onSelect }) => {
    const t = useTranslation()

    return (
        <div role="group" aria-label={t("contentLanguage")} className="w-full flex flex-nowrap gap-2 overflow-x-auto no-scrollbar sm:flex-wrap">
            {languages.map((lang) => {
                const selected = isSelected(lang)
                return (
                    <button
                        key={getKey(lang)}
                        type="button"
                        onClick={() => onSelect(lang)}
                        aria-pressed={selected}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 sm:px-4 h-9 sm:h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer border ${
                            selected ? "brandBg text-white border-transparent" : "bg-white brandColor hover:bg-neutral-50 newBorderColor"
                        }`}
                    >
                        <span>{getLabel(lang)}</span>
                    </button>
                )
            })}
        </div>
    )
}

export default PropertyLanguagePills
