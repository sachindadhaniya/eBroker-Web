import React from 'react'
import { HiOutlineTranslate } from 'react-icons/hi'
import { useTranslation } from '@/components/context/TranslationContext'

const PropertyContentLanguageCard = ({
    selectedLanguage,
    setSelectedLanguage,
    systemDefaultLanguage,
    allLanguages = [],
    isDefaultLanguage,
    isLanguageSelected,
}) => {
    const t = useTranslation()

    return (
        <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
            {/* Header */}
            <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                    <HiOutlineTranslate className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                </div>
                <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                    <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                        {t("contentLanguage")}
                    </h3>
                    <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                        {t("contentLanguageDesc")}
                    </p>
                </div>
            </div>

            {/* Language Chips */}
            <div className="w-full p-3 sm:p-4 grid grid-cols-2 sm:flex sm:flex-row sm:flex-wrap gap-2 sm:gap-2.5 items-stretch sm:items-center">
                {/* Default system language */}
                {systemDefaultLanguage && (
                    <button
                        type="button"
                        key={typeof systemDefaultLanguage === 'object' ? systemDefaultLanguage.id || systemDefaultLanguage.code : systemDefaultLanguage}
                        onClick={() => setSelectedLanguage(systemDefaultLanguage)}
                        className={`w-full sm:w-auto px-4 py-2 rounded-xl text-sm sm:text-base font-medium transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isLanguageSelected(systemDefaultLanguage) || isDefaultLanguage(selectedLanguage)
                                ? "brandBg text-primary-foreground"
                                : "bg-background border newBorderColor brandColor hover:bg-muted"
                        }`}
                    >
                        {typeof systemDefaultLanguage === 'object' ? systemDefaultLanguage.name : systemDefaultLanguage}
                    </button>
                )}

                {/* Other available languages */}
                {allLanguages
                    .filter(lang => {
                        if (!lang) return false
                        if (typeof lang === 'object' && typeof systemDefaultLanguage === 'object') {
                            return lang.id !== systemDefaultLanguage.id && lang.code !== systemDefaultLanguage.code
                        }
                        return lang !== systemDefaultLanguage
                    })
                    .map(language => {
                        const isSelected = isLanguageSelected(language) ||
                            (typeof selectedLanguage === 'object' &&
                                typeof language === 'object' &&
                                selectedLanguage.name === language.name)
                        return (
                            <button
                                type="button"
                                key={typeof language === 'object' ? language.id || language.code : language}
                                onClick={() => setSelectedLanguage(language)}
                                className={`w-full sm:w-auto px-4 py-2 rounded-xl text-sm sm:text-base font-medium transition-colors cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                    isSelected
                                        ? "brandBg text-primary-foreground"
                                        : "bg-background border newBorderColor brandColor hover:bg-muted"
                                }`}
                            >
                                {typeof language === 'object' ? language.name : language}
                            </button>
                        )
                    })}
            </div>
        </div>
    )
}

export default PropertyContentLanguageCard
