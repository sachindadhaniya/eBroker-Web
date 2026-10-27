<<<<<<< HEAD
import { getListingRequiredLanguage } from "./listingCountryHelpers.js";
=======
import { getListingRequiredLanguage } from "./listingCountryHelpers";
>>>>>>> stage/pre-merge-working-tree

/**
 * Helper to extract title and description translation for a specific language
 */
const getTranslationForLanguage = (translations, rawTranslations, targetLang) => {
  if (!targetLang) return null;

  if (Array.isArray(translations) && translations.length > 0) {
    const found = translations.find(
      (tr) =>
        tr.language_id === targetLang.id ||
        tr.language_id === targetLang.code ||
        String(tr.language_id) === String(targetLang.id) ||
        String(tr.language_id) === String(targetLang.code)
    );
    if (found && (found.title || found.description)) {
      return {
        title: found.title || "",
        description: found.description || "",
      };
    }
  }

  if (Array.isArray(rawTranslations) && rawTranslations.length > 0) {
    let title = "";
    let description = "";

    rawTranslations.forEach((item) => {
      const match =
        item.language_id === targetLang.id ||
        item.language_id === targetLang.code ||
        String(item.language_id) === String(targetLang.id) ||
        String(item.language_id) === String(targetLang.code);

      if (match) {
        if (item.title !== undefined) title = item.title;
        if (item.description !== undefined) description = item.description;
        if (item.key === "title" || item.field_type === "title") title = item.value || "";
        if (item.key === "description" || item.field_type === "description") description = item.value || "";
      }
    });

    if (title || description) {
      return { title, description };
    }
  }

  return null;
};

/**
 * Determines the first incomplete step for Property edit / draft workflows.
 * Tab sequence:
 * 1. "categories"
 * 2. "propertyDetails"
 * 3. "imagesVideo"
 * 4. "facilities"
 * 5. "outdoorFacilities"
 * 6. "location"
 * 7. "seoSettings"
 */
export const getFirstIncompletePropertyStep = ({
  propertyData,
  selectedCategory,
  categories = [],
  facilities = [],
  propertyFormData,
  mediaFormData,
  parameterFormData,
  facilityDistances,
  selectedLocationAddress,
  translations = [],
  listingCountry,
  languages = [],
  defaultLanguage,
  countries = [],
  isDraft = false,
}) => {
  // 1. Categories
  const category = selectedCategory || propertyData?.category;
  if (!category || !category.id) {
    return "categories";
  }

  // 2. Property Details
  const title = propertyFormData?.propertyTitle || propertyData?.title;
  const price = propertyFormData?.propertyPrice || propertyData?.price;
  const currencyId = propertyFormData?.currency_id || propertyData?.currency_id;
  const description = propertyFormData?.propertyDescription || propertyData?.description;
  const propertyType =
    propertyFormData?.propertyType ||
    (propertyData?.property_type === "1" || propertyData?.property_type?.toLowerCase() === "rent" ? "Rent" : "Sell");
  const rentDuration = propertyFormData?.rentDuration || propertyData?.rentduration;

  if (!title || !title.toString().trim()) return "propertyDetails";
  if (price === undefined || price === null || price === "" || isNaN(Number(price))) return "propertyDetails";
  if (!currencyId) return "propertyDetails";
  if (!description || !description.toString().trim()) return "propertyDetails";
  if (propertyType === "Rent" && (!rentDuration || !rentDuration.toString().trim())) return "propertyDetails";

  // Multilingual check for propertyDetails
  const matchedCountry =
    listingCountry !== "all"
      ? listingCountry
      : propertyData?.country_id
      ? countries.find((c) => c.id === propertyData.country_id)
      : null;

  const requiredLangObj = getListingRequiredLanguage({
    listingCountry: matchedCountry,
    languages,
    defaultLanguageCode: defaultLanguage,
  });

  if (requiredLangObj) {
    const activeTranslation = getTranslationForLanguage(
      translations,
      propertyData?.translations,
      requiredLangObj
    );
    if (
      !activeTranslation?.title?.toString().trim() ||
      !activeTranslation?.description?.toString().trim()
    ) {
      return "propertyDetails";
    }
  }

  // 3. Images & Video
  const titleImages =
    mediaFormData?.titleImages && mediaFormData.titleImages.length > 0
      ? mediaFormData.titleImages
      : propertyData?.title_image
      ? [propertyData.title_image]
      : [];
  if (!titleImages || titleImages.length === 0) {
    return "imagesVideo";
  }

  // 4. Facilities (Category Parameters)
  const categoryObj =
    categories && categories.length > 0
      ? categories.find((cat) => cat.id === category.id) || category
      : category;
  if (categoryObj && categoryObj.parameter_types) {
    let requiredParameters = [];
    if (typeof categoryObj.parameter_types === "object" && !Array.isArray(categoryObj.parameter_types)) {
      requiredParameters = Object.values(categoryObj.parameter_types).filter((param) => param.is_required === 1);
    } else if (Array.isArray(categoryObj.parameter_types)) {
      requiredParameters = categoryObj.parameter_types.filter((param) => param.is_required === 1);
    }

    const currentParams = parameterFormData || {};
    for (const param of requiredParameters) {
      const value = currentParams[param.id];
      let hasParamValue = value !== undefined && value !== "" && value !== null;
      if (!hasParamValue && propertyData?.parameters && Array.isArray(propertyData.parameters)) {
        const found = propertyData.parameters.find((p) => p.id === param.id);
        if (found && found.value !== undefined && found.value !== "" && found.value !== null) {
          hasParamValue = true;
        }
      }
      if (!hasParamValue) {
        return "facilities";
      }
    }
  }

  // 5. Outdoor Facilities
  if (facilities && facilities.length > 0) {
    const requiredFacilities = facilities.filter((facility) => facility.is_required === 1);
    const currentDistances = facilityDistances || {};
    for (const facility of requiredFacilities) {
      const distance = currentDistances[facility.id];
      let hasDistance = distance !== undefined && distance !== "" && distance !== null;
      if (!hasDistance && propertyData?.assign_facilities && Array.isArray(propertyData.assign_facilities)) {
        const found = propertyData.assign_facilities.find(
          (f) => f.facility_id === facility.id || f.id === facility.id
        );
        if (found && found.distance !== undefined && found.distance !== "" && found.distance !== null) {
          hasDistance = true;
        }
      }
      if (!hasDistance) {
        return "outdoorFacilities";
      }
    }
  }

  // 6. Location
  const city = selectedLocationAddress?.city || propertyData?.city;
  const state = selectedLocationAddress?.state || propertyData?.state;
  const country = selectedLocationAddress?.country || propertyData?.country;
  const address = selectedLocationAddress?.formattedAddress || propertyData?.address;
  const latitude = selectedLocationAddress?.latitude ?? propertyData?.latitude;
  const longitude = selectedLocationAddress?.longitude ?? propertyData?.longitude;

  if (!city || !city.toString().trim()) return "location";
  if (!state || !state.toString().trim()) return "location";
  if (!country || !country.toString().trim()) return "location";
  if (!address || !address.toString().trim()) return "location";
  if (
    latitude === undefined ||
    latitude === null ||
    latitude === "" ||
    isNaN(Number(latitude)) ||
    longitude === undefined ||
    longitude === null ||
    longitude === "" ||
    isNaN(Number(longitude))
  ) {
    return "location";
  }

  // 7. SEO Settings
  if (isDraft) {
    return "seoSettings";
  }
  return "propertyDetails";
};

/**
 * Determines the first incomplete step for Project edit / draft workflows.
 * Tab sequence:
 * 1. "projectDetails"
 * 2. "imagesVideo"
 * 3. "location"
 * 4. "floorDetails"
 * 5. "seoSettings"
 */
export const getFirstIncompleteProjectStep = ({
  projectData,
  projectFormData,
  mediaFormData,
  selectedLocationAddress,
  floorFormData,
  selectedCategory,
  translations = [],
  listingCountry,
  languages = [],
  defaultLanguage,
  countries = [],
  isDraft = false,
}) => {
  // 1. Project Details
  const title = projectFormData?.projectTitle || projectData?.title;
  const description = projectFormData?.projectDescription || projectData?.description;
  const category = selectedCategory || projectData?.category;

  if (!category || !category.id) return "projectDetails";
  if (!title || !title.toString().trim()) return "projectDetails";
  if (!description || !description.toString().trim()) return "projectDetails";

  // Multilingual check
  const matchedCountry =
    listingCountry !== "all"
      ? listingCountry
      : projectData?.country_id
      ? countries.find((c) => c.id === projectData.country_id)
      : null;

  const requiredLangObj = getListingRequiredLanguage({
    listingCountry: matchedCountry,
    languages,
    defaultLanguageCode: defaultLanguage,
  });

  if (requiredLangObj) {
    const activeTranslation = getTranslationForLanguage(
      translations,
      projectData?.translations,
      requiredLangObj
    );
    if (
      !activeTranslation?.title?.toString().trim() ||
      !activeTranslation?.description?.toString().trim()
    ) {
      return "projectDetails";
    }
  }

  // 2. Images & Video
  const titleImage = mediaFormData?.titleImage || projectData?.image || projectData?.title_image;
  if (!titleImage) return "imagesVideo";

  // 3. Location
  const city = selectedLocationAddress?.city || projectData?.city;
  const state = selectedLocationAddress?.state || projectData?.state;
  const country = selectedLocationAddress?.country || projectData?.country;
  const address =
    selectedLocationAddress?.formattedAddress || projectData?.location || projectData?.address;
  const latitude = selectedLocationAddress?.latitude ?? projectData?.latitude;
  const longitude = selectedLocationAddress?.longitude ?? projectData?.longitude;

  if (!city || !city.toString().trim()) return "location";
  if (!state || !state.toString().trim()) return "location";
  if (!country || !country.toString().trim()) return "location";
  if (!address || !address.toString().trim()) return "location";
  if (
    latitude === undefined ||
    latitude === null ||
    latitude === "" ||
    isNaN(Number(latitude)) ||
    longitude === undefined ||
    longitude === null ||
    longitude === "" ||
    isNaN(Number(longitude))
  ) {
    return "location";
  }

  // 4. Floor Details
  const plans = floorFormData && floorFormData.length > 0 ? floorFormData : projectData?.plans || [];
  if (plans && plans.length > 0) {
    for (const plan of plans) {
      const planTitle = plan.floorTitle || plan.title;
      const planImage = plan.floorImage || plan.document;
      if (planTitle && planTitle.toString().trim() && !planImage) {
        return "floorDetails";
      }
    }
  }

  // 5. SEO Settings
  if (isDraft) {
    return "seoSettings";
  }
  return "projectDetails";
};
