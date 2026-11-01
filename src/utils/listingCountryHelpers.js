// Returns the listing country's required language, or null when the default language already covers it
export const getListingRequiredLanguage = ({
  listingCountry,
  languages = [],
  defaultLanguageCode,
}) => {
  if (!listingCountry) return null;
  const countryLanguageCode = listingCountry?.language_code;
  if (!countryLanguageCode || countryLanguageCode === defaultLanguageCode) return null;
  return languages.find((lang) => lang.code === countryLanguageCode) || null;
};

const languageKeys = (lang) => (typeof lang === "object" ? [lang?.id, lang?.code] : [lang, lang]);

// Languages come as objects ({ id, code }) or as a bare id/code string, so compare on either
export const isSameLanguage = (a, b) => {
  if (!a || !b) return false;
  const [aId, aCode] = languageKeys(a);
  const [bId, bCode] = languageKeys(b);
  return (aId != null && String(aId) === String(bId)) || (aCode != null && String(aCode) === String(bCode));
};

// The language the listing text must be written in: the country's language when it is enabled, else the system default
export const getRequiredListingLanguage = ({ listingCountry, languages = [], defaultLanguageCode }) => {
  const country = listingCountry && listingCountry !== "all" ? listingCountry : null;
  const byId = country?.language_id != null ? languages.find((lang) => String(lang.id) === String(country.language_id)) : null;
  const byCode = country?.language_code ? languages.find((lang) => lang.code === country.language_code) : null;
  return byId || byCode || languages.find((lang) => lang.code === defaultLanguageCode) || null;
};

const hasText = (value) => Boolean(String(value ?? "").trim());

// "" when valid. The default language lives in the plain fields; any other language lives in its translation row
export const getListingTextError = ({
  t,
  requiredLanguage,
  defaultLanguageCode,
  plainTitle,
  plainDescription,
  translations = [],
  titleRequiredKey = "propertyTitleRequired",
  descriptionRequiredKey = "propertyDescriptionRequired",
}) => {
  const isDefaultRequired = !requiredLanguage || requiredLanguage.code === defaultLanguageCode;
  if (isDefaultRequired) {
    if (!hasText(plainTitle)) return t(titleRequiredKey);
    if (!hasText(plainDescription)) return t(descriptionRequiredKey);
    return "";
  }
  const row = translations.find((tr) => isSameLanguage({ id: tr.language_id }, { id: requiredLanguage.id }));
  if (!hasText(row?.title)) return `${t("titleRequiredInLanguage")} ${requiredLanguage.name}`.trim();
  if (!hasText(row?.description)) return `${t("descriptionRequiredInLanguage")} ${requiredLanguage.name}`.trim();
  return "";
};

// The title written for a language: the default language reads the plain field, any other reads its translation row
export const getListingTitleForLanguage = ({ language, defaultLanguageCode, plainTitle, translations = [] }) => {
  if (!language || language.code === defaultLanguageCode) return String(plainTitle ?? "").trim();
  const row = translations.find((tr) => isSameLanguage({ id: tr.language_id }, { id: language.id }));
  return String(row?.title ?? "").trim();
};
