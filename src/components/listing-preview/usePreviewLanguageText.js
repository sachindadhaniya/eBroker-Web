import { useContentLanguages } from "@/hooks/useContentLanguages";
import { findSeoTranslation, readSeoMeta } from "@/utils/preview/seoTranslations";

// The default language lives in the form's own fields, every other language in a translation row
export const usePreviewLanguageText = ({ data, languages, translations, selectedLanguage }) => {
    const { isDefaultLanguage, getTranslationValue } = useContentLanguages({ selectedLanguage, languages, translations });
    const isDefault = !selectedLanguage || isDefaultLanguage(selectedLanguage);

    if (isDefault) {
        return { title: data.title, description: data.description, seo: readSeoMeta(data.seo) };
    }
    return {
        title: getTranslationValue(selectedLanguage, "title"),
        description: getTranslationValue(selectedLanguage, "description"),
        seo: readSeoMeta(findSeoTranslation(data.seo?.translations, selectedLanguage)),
    };
};
