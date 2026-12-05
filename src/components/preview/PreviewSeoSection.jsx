"use client";
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { HiOutlineMagnifyingGlass, HiOutlineShare } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";
import PreviewEmptyState from "./PreviewEmptyState";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import PreviewLinkCard from "./PreviewLinkCard";
import { findSeoTranslation, readListingText, readSeoMeta, resolveLinkPreview } from "@/utils/preview/seoTranslations";

// Host only, since that is what the unfurled card shows under the image
const getSiteDomain = () => {
  try {
    return new URL(process.env.NEXT_PUBLIC_WEB_URL || window.location.origin).hostname;
  } catch {
    return "";
  }
};

const PreviewSeoSection = ({ seo = {}, listing = {} }) => {
  const t = useTranslation();
  const reduxLanguages = useSelector((state) => state.LanguageSettings?.languages) || [];
  const defaultLangSetting = useSelector((state) => state.LanguageSettings?.default_language);
  const currentLanguage = useSelector((state) => state.LanguageSettings?.current_language);

  // System default language
  const defaultLanguage = useMemo(() => {
    if (defaultLangSetting) {
      const matched = reduxLanguages.find(
        (l) => l.code === defaultLangSetting || l.id === defaultLangSetting
      );
      if (matched) return matched;
    }
    if (currentLanguage?.id) return currentLanguage;
    return { id: "en", name: "English", code: "en" };
  }, [defaultLangSetting, reduxLanguages, currentLanguage]);

  // Combine default with all available languages
  const tabLanguages = useMemo(() => {
    const list = [defaultLanguage];
    reduxLanguages.forEach((lang) => {
      const isAlreadyIn = list.some(
        (l) => l.id === lang.id || l.code === lang.code
      );
      if (!isAlreadyIn) {
        list.push(lang);
      }
    });
    return list;
  }, [defaultLanguage, reduxLanguages]);

  const defaultLangKey = defaultLanguage.id || defaultLanguage.code || "default";
  const [activeTabKey, setActiveTabKey] = useState(defaultLangKey);

  // Active language object
  const activeLang = useMemo(() => {
    return (
      tabLanguages.find(
        (l) => String(l.id) === String(activeTabKey) || l.code === activeTabKey
      ) || tabLanguages[0]
    );
  }, [tabLanguages, activeTabKey]);

  // Meta for any language: the form's own fields for the default one, a translation row for the rest
  const getMetaFor = (lang) => {
    const isDefault = lang.id === defaultLanguage.id || lang.code === defaultLanguage.code;
    return readSeoMeta(isDefault ? seo : findSeoTranslation(seo.translations, lang));
  };

  const activeMeta = useMemo(() => getMetaFor(activeLang), [seo, activeLang, defaultLanguage]);

  const isDefaultActive = activeLang.id === defaultLanguage.id || activeLang.code === defaultLanguage.code;

  // Follows the active tab, so switching language shows what that language's shared link would look like
  const linkPreview = useMemo(
    () =>
      resolveLinkPreview({
        meta: activeMeta,
        translatedListing: isDefaultActive ? listing : readListingText(findSeoTranslation(seo.translations, activeLang)),
        listing,
      }),
    [activeMeta, isDefaultActive, listing, seo.translations, activeLang]
  );

  // Parse keywords into array for chip display
  const keywordsArray = useMemo(() => {
    if (!activeMeta.metaKeywords) return [];
    return activeMeta.metaKeywords
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
  }, [activeMeta.metaKeywords]);

  const hasAnyActiveFields = Boolean(
    activeMeta.metaTitle || activeMeta.metaDescription || keywordsArray.length > 0
  );

  return (
    <div className="bg-card border border-border shadow-card mb-7 flex flex-col rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="text-foreground border-b border-border text-base font-bold p-5 md:text-xl flex items-center gap-2">
        <HiOutlineMagnifyingGlass className="w-5 h-5 shrink-0 text-primary" />
        <span>{t("seoSettings")}</span>
      </div>

      {/* Language Tabs - only show when there are multiple languages */}
      {tabLanguages.length > 1 && (
        <div className="w-full border-b border-border p-3 sm:p-4 flex flex-wrap items-center gap-2 bg-muted/40">
          {tabLanguages.map((lang) => {
            const langKey = lang.id || lang.code;
            const isSelected = String(activeTabKey) === String(langKey) || activeTabKey === lang.code;

            return (
              <button
                key={langKey}
                type="button"
                onClick={() => setActiveTabKey(langKey)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card border border-border text-foreground hover:bg-muted"
                }`}
              >
                <span>{lang.name || lang.code}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Content for the selected language */}
      <div className="p-5 flex flex-col gap-5">
        {!hasAnyActiveFields ? (
          <PreviewEmptyState title={t("noSeoFound")} className="py-4" />
        ) : (
          <>
            {/* Meta Title */}
            {activeMeta.metaTitle ? (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold secondaryTextColor">
                  {t("metaTitle")}
                </span>
                <p className="text-sm leadColor font-medium break-words">
                  {activeMeta.metaTitle}
                </p>
              </div>
            ) : null}

            {/* Meta Description */}
            {activeMeta.metaDescription ? (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold secondaryTextColor">
                  {t("metaDescription")}
                </span>
                <p className="text-sm leadColor break-words whitespace-pre-wrap">
                  {activeMeta.metaDescription}
                </p>
              </div>
            ) : null}

            {/* Meta Keywords */}
            {keywordsArray.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold secondaryTextColor">
                  {t("metaKeywords")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {keywordsArray.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-full primaryBgLight12 primaryColor px-3 py-1 text-xs font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        {/* Link preview — the OG image is one image across languages, the text follows the active tab */}
        <div className="border-t newBorderColor pt-5 flex flex-col gap-2">
          <span className="text-sm font-semibold secondaryTextColor flex items-center gap-1.5">
            <HiOutlineShare className="w-3.5 h-3.5" />
            <span>{t("previewSocialSharingOgImage")}</span>
          </span>
          <PreviewLinkCard
            url={`${getSiteDomain()}${listing.path || ""}`}
            title={linkPreview.title}
            description={linkPreview.description}
            image={seo.ogImage || listing.image}
            imageAlt={t("ogImage")}
          />
        </div>
      </div>
    </div>
  );
};

export default PreviewSeoSection;
