/**
 * Parses Google's new Places API autocomplete response into a flat, uniform
 * suggestion list. OSM keeps its existing (legacy-shaped) response untouched.
 */
export const parsePlaceSuggestions = (responseData, isOpenStreetMaps = false) => {
  if (isOpenStreetMaps) {
    const predictions = responseData?.predictions;
    if (!Array.isArray(predictions)) return [];

    return predictions.map((prediction) => ({
      placeId: prediction.place_id || "",
      text: prediction.description || "",
      mainText: prediction.structured_formatting?.main_text || prediction.description || "",
      secondaryText: prediction.structured_formatting?.secondary_text || "",
      types: prediction.types || [],
      lat: prediction.lat ?? null,
      lng: prediction.lng ?? null,
    }));
  }

  const suggestions = responseData?.suggestions;
  if (!Array.isArray(suggestions)) return [];

  return suggestions
    .map((suggestion) => suggestion?.placePrediction)
    .filter(Boolean)
    .map((placePrediction) => ({
      placeId: placePrediction.placeId || "",
      text: placePrediction.text?.text || "",
      mainText: placePrediction.structuredFormat?.mainText?.text || placePrediction.text?.text || "",
      secondaryText: placePrediction.structuredFormat?.secondaryText?.text || "",
      types: placePrediction.types || [],
    }));
};

// OSM place-details responses don't always carry address_components; this mirrors the pre-migration fallback that built them from flat city/state/country fields.
const buildLegacyAddressComponents = (place = {}) => {
  const components = [];
  if (place.city) components.push({ long_name: place.city, short_name: place.city, types: ["locality"] });
  if (place.area) components.push({ long_name: place.area, short_name: place.area, types: ["sublocality", "sublocality_level_1"] });
  if (place.society) components.push({ long_name: place.society, short_name: place.society, types: ["premise", "subpremise"] });
  if (place.pincode) components.push({ long_name: place.pincode, short_name: place.pincode, types: ["postal_code"] });
  if (place.landmark) components.push({ long_name: place.landmark, short_name: place.landmark, types: ["route"] });
  if (place.state) components.push({ long_name: place.state, short_name: place.state, types: ["administrative_area_level_1"] });
  if (place.country) components.push({ long_name: place.country, short_name: place.country, types: ["country"] });
  return components;
};

const cleanGeoText = (value) => {
  if (typeof value !== "string") return "";
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (!trimmed || trimmed.toLowerCase() === "null" || trimmed.toLowerCase() === "undefined") {
    return "";
  }
  return trimmed;
};

/**
 * Validates a latitude/longitude pair, rejecting (0, 0) placeholders and out-of-range values.
 */
export const validateCoordinates = (rawLat, rawLng) => {
  if (rawLat === null || rawLng === null || rawLat === "" || rawLng === "") {
    return { valid: false, latitude: null, longitude: null };
  }
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { valid: false, latitude: null, longitude: null };
  }
  if (Math.abs(lat) < 0.00001 && Math.abs(lng) < 0.00001) {
    return { valid: false, latitude: null, longitude: null };
  }
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { valid: false, latitude: null, longitude: null };
  }
  return { valid: true, latitude: lat, longitude: lng };
};

/**
 * Parses Google's new Places API place-details response into a flat, uniform
 * shape. OSM keeps its existing (legacy-shaped) response untouched.
 */
export const parsePlaceDetails = (responseData, isOpenStreetMaps = false) => {
  if (isOpenStreetMaps) {
    const result = responseData?.result;
    if (!result) return null;

    const rawComponents = result.address_components?.length
      ? result.address_components
      : buildLegacyAddressComponents(result);

    const coords = validateCoordinates(
      result.geometry?.location?.lat ?? result.lat ?? result.latitude,
      result.geometry?.location?.lng ?? result.lng ?? result.longitude
    );

    return {
      placeId: result.place_id || "",
      formattedAddress: cleanGeoText(result.formatted_address || result.address || ""),
      addressComponents: rawComponents.map((component) => ({
        longText: cleanGeoText(component.long_name || ""),
        shortText: cleanGeoText(component.short_name || component.long_name || ""),
        types: component.types || [],
      })),
      latitude: coords.valid ? coords.latitude : null,
      longitude: coords.valid ? coords.longitude : null,
      area: cleanGeoText(result.area || ""),
      society: cleanGeoText(result.society || ""),
      pincode: cleanGeoText(result.pincode || ""),
      landmark: cleanGeoText(result.landmark || ""),
      snapped: responseData?.snapped === true,
      snappedCountryName: cleanGeoText(responseData?.snapped_country_name || ""),
    };
  }

  if (!responseData?.formattedAddress || !responseData?.location) return null;

  const coords = validateCoordinates(
    responseData.location.latitude,
    responseData.location.longitude
  );

  return {
    placeId: responseData.id || "",
    formattedAddress: cleanGeoText(responseData.formattedAddress || ""),
    addressComponents: Array.isArray(responseData.addressComponents) ? responseData.addressComponents : [],
    latitude: coords.valid ? coords.latitude : null,
    longitude: coords.valid ? coords.longitude : null,
    area: "",
    society: "",
    pincode: "",
    landmark: "",
    snapped: responseData?.snapped === true,
    snappedCountryName: cleanGeoText(responseData?.snapped_country_name || ""),
  };
};

/**
 * Reads city/state/country/area/society/pincode/landmark out of a parsed addressComponents array
 * (as produced by parsePlaceDetails, in either provider branch).
 */
const CITY_TYPE_PRIORITY = [
  "locality",
  "administrative_area_level_3",
  "administrative_area_level_2",
  "administrative_area_level_4",
];

export const extractAddressParts = (addressComponents = []) => {
  const parts = {
    city: "",
    state: "",
    country: "",
    area: "",
    society: "",
    pincode: "",
    landmark: "",
  };
  if (!Array.isArray(addressComponents)) return parts;

  let cityPriority = CITY_TYPE_PRIORITY.length;

  for (const component of addressComponents) {
    const types = component?.types || [];
    const longText = cleanGeoText(component?.longText || component?.long_name || "");
    if (!longText) continue;

    const matchedCityPriority = CITY_TYPE_PRIORITY.findIndex((type) => types.includes(type));
    if (matchedCityPriority !== -1 && matchedCityPriority < cityPriority) {
      parts.city = longText;
      cityPriority = matchedCityPriority;
    }

    if (types.includes("administrative_area_level_1")) {
      parts.state = longText;
    } else if (types.includes("country")) {
      parts.country = longText;
    } else if (types.includes("postal_code")) {
      parts.pincode = longText;
    } else if (types.includes("sublocality_level_1") || types.includes("sublocality") || types.includes("neighborhood")) {
      if (!parts.area) parts.area = longText;
    } else if (types.includes("premise") || types.includes("subpremise") || types.includes("point_of_interest") || types.includes("establishment")) {
      if (!parts.society) parts.society = longText;
    } else if (types.includes("route") || types.includes("landmark")) {
      if (!parts.landmark) parts.landmark = longText;
    }
  }

  return parts;
};
