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
