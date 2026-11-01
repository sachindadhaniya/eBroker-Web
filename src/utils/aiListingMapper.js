// Turns a /ai/generate-listing response into plain, partial form-state objects; no React, no store, so it can be checked with node alone

const hasValue = (value) => value !== null && value !== undefined && value !== "";

const pick = (source, map) => {
  const out = {};
  Object.entries(map).forEach(([from, to]) => {
    if (hasValue(source?.[from])) out[to] = source[from];
  });
  return out;
};

const TEXT_FIELDS = {
  title: "title",
  description: "description",
  meta_title: "metaTitle",
  meta_description: "metaDescription",
  meta_keywords: "metaKeywords"
};

// language_id -> text fields. The plain title/description/meta_* belong to base_language_id (or the default language when no country was sent); each translations[<id>] belongs to that id
const collectLanguageEntries = ({ listing, baseLanguageId, languages, defaultLanguageCode }) => {
  const defaultLanguageId = (languages || []).find((lang) => lang.code === defaultLanguageCode)?.id;
  const baseId = hasValue(baseLanguageId) ? Number(baseLanguageId) : defaultLanguageId;
  const entries = {};
  if (hasValue(baseId)) {
    const base = pick(listing, TEXT_FIELDS);
    if (Object.keys(base).length > 0) entries[baseId] = base;
  }
  Object.entries(listing?.translations || {}).forEach(([id, fields]) => {
    const entry = pick(fields, TEXT_FIELDS);
    if (Object.keys(entry).length > 0) entries[Number(id)] = { ...(entries[Number(id)] || {}), ...entry };
  });
  return { entries, defaultLanguageId, baseId };
};

// The site's default language fills the form's plain fields (the base entry stands in when the default language can't be found in the list); every other language becomes a translations entry
const splitLanguageEntries = (args) => {
  const { entries, defaultLanguageId, baseId } = collectLanguageEntries(args);
  const plainId = hasValue(defaultLanguageId) ? defaultLanguageId : baseId;
  const plain = hasValue(plainId) ? entries[plainId] || null : null;
  const translations = Object.entries(entries)
    .filter(([id]) => Number(id) !== Number(plainId))
    .map(([id, entry]) => ({
      language_id: Number(id),
      title: entry.title || "",
      description: entry.description || "",
      metaTitle: entry.metaTitle || "",
      metaDescription: entry.metaDescription || "",
      metaKeywords: entry.metaKeywords || ""
    }));
  return { plain, translations };
};

const findCategory = (categories, categoryId) =>
  hasValue(categoryId) ? (categories || []).find((c) => String(c.id) === String(categoryId)) || null : null;

const seoFromPlain = (plain) => pick(plain || {}, { metaTitle: "metaTitle", metaDescription: "metaDescription", metaKeywords: "metaKeywords" });

const toParameterTypes = (category) => {
  const types = category?.parameter_types;
  if (!types) return [];
  return Array.isArray(types) ? types : Object.values(types);
};

// Checkbox values come back as a string and the form keeps an array; every other type keeps the string
export const mapParameters = (parameters, category) => {
  const typesById = new Map(toParameterTypes(category).map((p) => [String(p.id), p]));
  const out = {};
  (parameters || []).forEach((param) => {
    const type = typesById.get(String(param?.id));
    if (!type || !hasValue(param?.value)) return;
    out[param.id] = type.type_of_parameter === "checkbox"
      ? String(param.value).split(",").map((v) => v.trim()).filter(Boolean)
      : String(param.value);
  });
  return out;
};

const mapDistances = (nearbyPlaces) => {
  const out = {};
  (nearbyPlaces || []).forEach((place) => {
    if (hasValue(place?.id) && hasValue(place?.distance)) out[place.id] = Number(place.distance);
  });
  return out;
};

// The user's own category and sell/rent or project-status choices are the source of truth; whatever the AI returned for them is ignored
const applyPropertyBasics = (draft, categories, basics) => {
  if (!basics) return draft;
  const hasCategory = hasValue(basics.categoryId);
  const category = hasCategory ? findCategory(categories, basics.categoryId) : draft.category;
  const propertyFormData = { ...draft.propertyFormData };
  if (basics.propertyType) {
    propertyFormData.propertyType = basics.propertyType;
    if (basics.propertyType === "Rent") propertyFormData.rentDuration = basics.rentDuration || propertyFormData.rentDuration;
    else delete propertyFormData.rentDuration;
  }
  const categoryChanged = hasCategory && String(basics.categoryId) !== String(draft.categoryId);
  return {
    ...draft,
    category,
    categoryId: hasCategory ? basics.categoryId : draft.categoryId,
    propertyFormData,
    // AI parameters were picked for its own category; mapParameters keeps only the ids the user's category has
    parameterFormData: categoryChanged ? mapParameters(draft.rawParameters, category) : draft.parameterFormData
  };
};

const applyProjectBasics = (draft, categories, basics) => {
  if (!basics) return draft;
  const hasCategory = hasValue(basics.categoryId);
  const projectFormData = { ...draft.projectFormData };
  if (basics.projectType) projectFormData.projectType = basics.projectType;
  return {
    ...draft,
    category: hasCategory ? findCategory(categories, basics.categoryId) : draft.category,
    categoryId: hasCategory ? basics.categoryId : draft.categoryId,
    projectFormData
  };
};

export const mapPropertyListing = ({ response, categories, languages, defaultLanguageCode, slugify, basics }) => {
  const listing = response?.listing || {};
  const { plain, translations } = splitLanguageEntries({
    listing,
    baseLanguageId: response?.base_language_id,
    languages,
    defaultLanguageCode
  });
  const category = findCategory(categories, listing.category_id);
  const propertyFormData = {};
  if (plain?.title) propertyFormData.propertyTitle = plain.title;
  // With text only in the country's base language there is no plain title, and the slug must still have something to come from
  const slugSource = plain?.title
    || translations.find((row) => Number(row.language_id) === Number(response?.base_language_id) && row.title)?.title
    || translations.find((row) => row.title)?.title;
  if (slugSource) propertyFormData.propertySlug = slugify ? slugify(slugSource) : "";
  if (plain?.description) propertyFormData.propertyDescription = plain.description;
  if (listing.property_type === 0 || listing.property_type === 1) {
    propertyFormData.propertyType = listing.property_type === 1 ? "Rent" : "Sell";
    if (listing.property_type === 1 && hasValue(listing.rentduration)) propertyFormData.rentDuration = listing.rentduration;
  }
  if (hasValue(listing.price)) propertyFormData.propertyPrice = String(listing.price);
  return applyPropertyBasics({
    category,
    categoryId: listing.category_id,
    rawParameters: listing.parameters,
    propertyFormData,
    seoFormData: seoFromPlain(plain),
    translations,
    parameterFormData: mapParameters(listing.parameters, category),
    facilityDistances: mapDistances(listing.nearby_places),
    location: pick(listing, { city: "city", state: "state", country: "country", address: "formattedAddress" }),
    currencyCode: response?.currency_code || ""
  }, categories, basics);
};

export const mapProjectListing = ({ response, categories, languages, defaultLanguageCode, slugify, basics }) => {
  const listing = response?.listing || {};
  const { plain, translations } = splitLanguageEntries({
    listing,
    baseLanguageId: response?.base_language_id,
    languages,
    defaultLanguageCode
  });
  const projectFormData = {};
  if (plain?.title) projectFormData.projectTitle = plain.title;
  // With text only in the country's base language there is no plain title, and the slug must still have something to come from
  const slugSource = plain?.title
    || translations.find((row) => Number(row.language_id) === Number(response?.base_language_id) && row.title)?.title
    || translations.find((row) => row.title)?.title;
  if (slugSource) projectFormData.projectSlug = slugify ? slugify(slugSource) : "";
  if (plain?.description) projectFormData.projectDescription = plain.description;
  if (listing.type === "upcoming" || listing.type === "under_construction") projectFormData.projectType = listing.type;
  return applyProjectBasics({
    category: findCategory(categories, listing.category_id),
    categoryId: listing.category_id,
    projectFormData,
    seoFormData: seoFromPlain(plain),
    translations,
    location: pick(listing, { city: "city", state: "state", country: "country", location: "formattedAddress" })
  }, categories, basics);
};
