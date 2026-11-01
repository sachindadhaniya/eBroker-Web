// Pure, React-free section checks shared by the step guard and the preview's edit modal; each returns an error message, or "" when valid
import { getRequiredListingLanguage, getListingTextError } from "../listingCountryHelpers.js";

const hasListingCountry = (country) => Boolean(country && country !== "all" && country?.id);

const locationError = ({ t, selectedLocationAddress: address, needsLocationPin }) => {
  if (!address.city) return t("cityIsRequired");
  if (!address.state) return t("stateIsRequired");
  if (!address.country) return t("countryIsRequired");
  if (!address.formattedAddress) return t("addressIsRequired");
  // An AI-suggested address has no confirmed pin, and a location without one is dropped on submit
  if (needsLocationPin) return t("aiConfirmLocationOnMap");
  return "";
};

const toList = (types) => (!types ? [] : Array.isArray(types) ? types : Object.values(types));

const facilitiesError = ({ t, selectedCategory, categories, parameterFormData }) => {
  if (!selectedCategory || categories.length === 0) return "";
  const category = categories.find((c) => c.id === selectedCategory?.id);
  const required = toList(category?.parameter_types).filter((p) => p.is_required === 1);
  for (const param of required) {
    const value = parameterFormData[param.id];
    if (value === undefined || value === "" || value === null) return `${t("pleaseFillRequiredField")} ${param.name}`;
  }
  return "";
};

const outdoorError = ({ t, facilities, facilityDistances }) => {
  for (const facility of facilities.filter((f) => f.is_required === 1)) {
    const distance = facilityDistances[facility.id];
    if (distance === undefined || distance === "" || distance === null) return `${t("distanceFor")} ${facility.name} ${t("isRequired")}`;
  }
  return "";
};

export const validatePropertySection = (section, ctx) => {
  const { t, propertyFormData: p, listingCountry, mediaFormData } = ctx;
  switch (section) {
    case "categories":
      return ctx.selectedCategory ? "" : t("pleaseSelectCategory");
    case "propertyDetails": {
      if (!hasListingCountry(listingCountry)) return t("pleaseSelectCountry") || t("countryIsRequired");
      if (!p.propertyPrice) return t("propertyPriceRequired");
      if (!p.currency_id) return t("currencyRequired");
      if (p.propertyType === "Rent" && !p.rentDuration) return t("rentDurationRequired");
      // Title/description are checked last, in the language the country requires (not always the system default)
      return getListingTextError({
        t,
        requiredLanguage: getRequiredListingLanguage({ listingCountry, languages: ctx.languages, defaultLanguageCode: ctx.defaultLanguage }),
        defaultLanguageCode: ctx.defaultLanguage,
        plainTitle: p.propertyTitle,
        plainDescription: p.propertyDescription,
        translations: ctx.translations || [],
      });
    }
    case "imagesVideo":
      return mediaFormData.titleImages.length === 0 ? t("titleImageRequired") : "";
    case "facilities":
      return facilitiesError(ctx);
    case "outdoorFacilities":
      return outdoorError(ctx);
    case "location":
      return locationError(ctx);
    default:
      return "";
  }
};

export const validateProjectSection = (section, ctx) => {
  const { t, projectFormData: p, listingCountry, mediaFormData, floorFormData } = ctx;
  switch (section) {
    case "categories":
      return ctx.selectedCategory ? "" : t("pleaseSelectCategory");
    case "projectDetails": {
      if (!hasListingCountry(listingCountry)) return t("pleaseSelectCountry") || t("countryIsRequired");
      // Title/description are checked in the language the country requires (not always the system default)
      return getListingTextError({
        t,
        requiredLanguage: getRequiredListingLanguage({ listingCountry, languages: ctx.languages, defaultLanguageCode: ctx.defaultLanguage }),
        defaultLanguageCode: ctx.defaultLanguage,
        plainTitle: p.projectTitle,
        plainDescription: p.projectDescription,
        translations: ctx.translations || [],
        titleRequiredKey: "projectTitleIsRequired",
        descriptionRequiredKey: "projectDescriptionIsRequired",
      });
    }
    case "imagesVideo":
      return mediaFormData.titleImage ? "" : t("projectTitleImageIsRequired");
    case "location":
      return locationError(ctx);
    case "floorDetails": {
      const index = floorFormData.findIndex((f) => f.floorTitle?.trim() && !f.floorImage);
      if (index === -1) return "";
      return `${t("floorImageIsRequired")}${floorFormData.length > 1 ? ` (#${index + 1})` : ""}`;
    }
    default:
      return "";
  }
};

export const findFirstInvalidSection = (order, validate, ctx) => {
  for (const section of order) {
    const message = validate(section, ctx);
    if (message) return { section, message };
  }
  return null;
};
