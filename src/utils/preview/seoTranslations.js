// A translation row may identify its language by id, by code in language_id, or by language_code, so all three are tried
export const matchesLanguage = (item, lang) => {
  if (!item || !lang) return false;
  // An id-less language must not match rows that simply lack language_id
  const idMatches = lang.id !== undefined && lang.id !== null && String(item.language_id) === String(lang.id);
  const codeMatches = Boolean(lang.code) && [item.language_id, item.language_code, item.language].includes(lang.code);
  return idMatches || codeMatches;
};

export const findSeoTranslation = (translations, lang) =>
  (translations || []).find((item) => matchesLanguage(item, lang));

// Rows from the form use camelCase, rows loaded from the API use snake_case
export const readSeoMeta = (item) => ({
  metaTitle: item?.metaTitle || item?.meta_title || "",
  metaDescription: item?.metaDescription || item?.meta_description || "",
  metaKeywords: item?.metaKeywords || item?.meta_keywords || "",
});

export const hasSeoMeta = (meta) => Boolean(meta.metaTitle || meta.metaDescription || meta.metaKeywords);

export const readListingText = (item) => ({
  title: item?.title || "",
  description: item?.description || "",
});

// What a crawler unfurls for a language: its SEO meta first, then that language's own listing text, then the default-language listing text
export const resolveLinkPreview = ({ meta, translatedListing, listing }) => ({
  title: meta?.metaTitle || translatedListing?.title || listing?.title || "",
  description: meta?.metaDescription || translatedListing?.description || listing?.description || "",
});
