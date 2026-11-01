import { createMediaResolver, getFileExtension, hasValue } from "./previewMedia.js";

const normalizeParameterTypes = (category) => {
  const types = category?.parameter_types;
  if (!types) return [];
  return Array.isArray(types) ? types : Object.values(types);
};

// The categories list carries parameter_types, a bare selectedCategory from an edit load may not
const resolveCategory = (selectedCategory, categories = []) => {
  if (!selectedCategory) return null;
  return categories.find((category) => category?.id === selectedCategory?.id) || selectedCategory;
};

const toParameterValue = (value) => {
  if (typeof File !== "undefined" && value instanceof File) return value.name;
  return Array.isArray(value) ? value.join(",") : value;
};

const buildParameters = (category, parameterFormData) =>
  normalizeParameterTypes(category)
    .filter((param) => hasValue(parameterFormData?.[param.id]))
    .map((param) => ({
      id: param.id,
      name: param.name,
      translated_name: param.translated_name,
      image: param.image,
      type_of_parameter: param.type_of_parameter,
      translated_option_value: param.translated_option_value,
      value: toParameterValue(parameterFormData[param.id]),
    }));

const buildFacilities = (facilities, facilityDistances) =>
  (facilities || [])
    .filter((facility) => hasValue(facilityDistances?.[facility.id]))
    .map((facility) => ({
      id: facility.id,
      name: facility.name,
      translated_name: facility.translated_name,
      image: facility.image,
      distance: Number(facilityDistances[facility.id]),
    }));

const buildDocuments = (documents, toUrl) =>
  (documents || [])
    .map((doc) => {
      const url = toUrl(doc);
      const fileName = doc?.name && !String(doc.name).startsWith("http") ? doc.name : String(url).split("/").pop();
      return { file: url, file_name: fileName, type: getFileExtension(fileName) || getFileExtension(url) };
    })
    .filter((doc) => doc.file);

// An empty or non-numeric price must stay "" so the formatter renders nothing instead of a free listing
const toPreviewPrice = (value) => {
  if (!hasValue(value) || !Number.isFinite(Number(value))) return "";
  return Number(value);
};

export const getPreviewCurrency = (currencies, currencyId) => {
  const currency = (currencies || []).find((item) => String(item?.id) === String(currencyId));
  return currency ? { code: currency.code, symbol: currency.symbol } : undefined;
};

export const buildPropertyPreview = ({
  propertyFormData = {},
  mediaFormData = {},
  parameterFormData = {},
  facilityDistances = {},
  facilities = [],
  categories = [],
  selectedCategory = null,
  selectedLocationAddress = {},
  currencies = [],
  seoFormData = {},
  translations = [],
  languages = [],
  defaultLangId = null,
}) => {
  const { toUrl, revoke } = createMediaResolver();
  const category = resolveCategory(selectedCategory, categories);
  const isCustomVideo = mediaFormData.videoType === "customVideo";

  const data = {
    // The real id exists only after submit; a dash keeps the banner's "ID :" label from looking broken
    id: "—",
    slug_id: propertyFormData.propertySlug || "",
    title: propertyFormData.propertyTitle || "",
    description: propertyFormData.propertyDescription || "",
    property_type: String(propertyFormData.propertyType || "sell").toLowerCase(),
    rent_duration: propertyFormData.rentDuration || "",
    price: toPreviewPrice(propertyFormData.propertyPrice),
    property_currency: getPreviewCurrency(currencies, propertyFormData.currency_id),
    is_premium: Boolean(propertyFormData.isPremiumProperty),
    category,
    address: selectedLocationAddress.formattedAddress || "",
    city: selectedLocationAddress.city || "",
    state: selectedLocationAddress.state || "",
    country: selectedLocationAddress.country || "",
    latitude: selectedLocationAddress.latitude || "",
    longitude: selectedLocationAddress.longitude || "",
    title_image: toUrl(mediaFormData.titleImages?.[0]),
    gallery: (mediaFormData.galleryImages || [])
      .map((image) => ({ image_url: toUrl(image) }))
      .filter((image) => image.image_url),
    video_link: isCustomVideo ? toUrl(mediaFormData.customVideo) : mediaFormData.videoLink || "",
    video_type: mediaFormData.videoType || "",
    documents: buildDocuments(mediaFormData.documents, toUrl),
    parameters: buildParameters(category, parameterFormData),
    assign_facilities: buildFacilities(facilities, facilityDistances),
    seo: {
      metaTitle: seoFormData.metaTitle || "",
      metaKeywords: seoFormData.metaKeywords || "",
      metaDescription: seoFormData.metaDescription || "",
      ogImage: toUrl(seoFormData.ogImage),
      // Pass through multilingual metadata for the preview tabs
      translations,
      languages,
      defaultLangId,
    },
  };

  return { data, revoke };
};


