"use client";
import { useState } from "react";
import PreviewLanguageTabs from "./PreviewLanguageTabs";
import { SeoSummary } from "./PreviewSeoLocation";
import { usePreviewLanguageText } from "./usePreviewLanguageText";

// Own language state so the shared link preview can be checked in each language without moving the rest of the page; follows the page language until a tab is picked
const SeoLanguagePreview = ({ data, kind, languages, translations, selectedLanguage, onEditSeo, onAddOgFile }) => {
    const [pickedLanguage, setPickedLanguage] = useState(null);
    const language = pickedLanguage ?? selectedLanguage;
    const text = usePreviewLanguageText({ data, languages, translations, selectedLanguage: language });

    return (
        <div className="flex flex-col gap-3">
            <PreviewLanguageTabs languages={languages} translations={translations} selectedLanguage={language} onSelect={setPickedLanguage} />
            <SeoSummary meta={text.seo} kind={kind} slug={data.slug_id} title={text.title} ogImage={data.seo?.ogImage} onEditSeo={onEditSeo} onAddOgFile={onAddOgFile} />
        </div>
    );
};

export default SeoLanguagePreview;
