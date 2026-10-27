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
  if (place.state) components.push({ long_name: place.state, short_name: place.state, types: ["administrative_area_level_1"] });
  if (place.country) components.push({ long_name: place.country, short_name: place.country, types: ["country"] });
  return components;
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

    return {
      placeId: result.place_id || "",
      formattedAddress: result.formatted_address || result.address || "",
      addressComponents: rawComponents.map((component) => ({
        longText: component.long_name || "",
        shortText: component.short_name || component.long_name || "",
        types: component.types || [],
      })),
      latitude: Number(result.geometry?.location?.lat ?? result.lat ?? result.latitude),
      longitude: Number(result.geometry?.location?.lng ?? result.lng ?? result.longitude),
      snapped: responseData?.snapped === true,
      snappedCountryName: responseData?.snapped_country_name || "",
    };
  }

  if (!responseData?.formattedAddress || !responseData?.location) return null;

  return {
    placeId: responseData.id || "",
    formattedAddress: responseData.formattedAddress || "",
    addressComponents: Array.isArray(responseData.addressComponents) ? responseData.addressComponents : [],
    latitude: Number(responseData.location.latitude),
    longitude: Number(responseData.location.longitude),
    snapped: responseData?.snapped === true,
    snappedCountryName: responseData?.snapped_country_name || "",
  };
};

/**
 * Reads city/state/country out of a parsed addressComponents array
 * (as produced by parsePlaceDetails, in either provider branch).
 */
// Google's new Places API often omits "locality" for sublocalities, campuses, and POIs (e.g. a business park), carrying only the broader administrative division — checked in priority order so the best match wins regardless of response order. administrative_area_level_1 is last resort (e.g. Tokyo has no component below that level, since Google models it as a prefecture); it's also used for `state`, so city and state can end up holding the same value, which beats leaving city blank.
const CITY_TYPE_PRIORITY = [
  "locality",
  "administrative_area_level_3",
  "administrative_area_level_2",
  "administrative_area_level_4",
  "administrative_area_level_1",
];

export const extractAddressParts = (addressComponents = []) => {
  const parts = { city: "", state: "", country: "" };
  if (!Array.isArray(addressComponents)) return parts;

  let cityPriority = CITY_TYPE_PRIORITY.length;

  for (const component of addressComponents) {
    const types = component?.types || [];
    const longText = component?.longText || "";

    const matchedCityPriority = CITY_TYPE_PRIORITY.findIndex((type) => types.includes(type));
    if (matchedCityPriority !== -1 && matchedCityPriority < cityPriority) {
      parts.city = longText;
      cityPriority = matchedCityPriority;
    }

    if (types.includes("administrative_area_level_1")) {
      parts.state = longText;
    } else if (types.includes("country")) {
      parts.country = longText;
    }
  }

  return parts;
};
