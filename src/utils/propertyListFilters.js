import { getPostedSinceString } from "@/utils/helperFunction";

const decodeBase64FilterUrl = (string) => {
  const decodedString = atob(string);
  return JSON.parse(decodedString);
};

// Pure, SSR-safe filter resolution shared by PropertyList.jsx (client) and the properties/*, properties/city/[slug], properties/category/[slug] getServerSideProps functions (server). Given identical inputs both sides observe (URL query, page context, and Redux state guaranteed empty/default on server and client's first hydration render — see Global Constraints in the phase-3a plan), this always returns the same filters object, so the react-query key built from it matches between SSR prefetch and client hydration.
export const buildPropertyListFilters = ({
  query = {},
  isCityPage = false,
  citySlug = "",
  isCategoryPage = false,
  categorySlug = "",
  lockedFilter = null,
  locationData = {},
}) => {
  const locked = lockedFilter || (isCityPage ? "location" : null);

  const queryListingType = query.listing_type ? String(query.listing_type).trim() : "";
  const queryListingTypeId = query.listing_type_id ? String(query.listing_type_id).trim() : "";

  if (query.filters) {
    try {
      const decodedFilters = decodeBase64FilterUrl(decodeURIComponent(query.filters));
      return {
        property_type: decodedFilters.property_type === 0 ? "Sell" : decodedFilters.property_type === 1 ? "Rent" : "",
        listing_type: decodedFilters.listing_type || queryListingType || "",
        listing_type_id: decodedFilters.listing_type_id ? String(decodedFilters.listing_type_id) : queryListingTypeId || "",
        category_id: decodedFilters.category_id || "",
        category_slug_id: decodedFilters.category_slug_id || (isCategoryPage ? categorySlug || "" : ""),
        city: decodedFilters.location?.city || (isCityPage ? citySlug || "" : ""),
        state: isCityPage ? "" : (decodedFilters.location?.state || ""),
        country: isCityPage ? "" : (decodedFilters.location?.country || ""),
        min_price: decodedFilters.price?.min_price || "",
        max_price: decodedFilters.price?.max_price || "",
        posted_since: getPostedSinceString(decodedFilters.posted_since),
        promoted: decodedFilters.flags?.promoted === 1,
        keywords: decodedFilters.search || "",
        amenities: decodedFilters.parameters || [],
        nearby_places: decodedFilters.nearby_places || [],
        is_premium: decodedFilters.flags?.get_all_premium_properties === 1,
        latitude: isCityPage ? undefined : (decodedFilters.location?.latitude || undefined),
        longitude: isCityPage ? undefined : (decodedFilters.location?.longitude || undefined),
        radius: isCityPage ? undefined : (decodedFilters.location?.radius || undefined),
        most_viewed: decodedFilters.flags?.most_views === 1 ? "1" : "",
        most_liked: decodedFilters.flags?.most_liked === 1 ? "1" : "",
        admin_curated: decodedFilters.flags?.admin_curated === 1 ? "1" : "",
      };
    } catch (error) {
      console.error("Error decoding filters from URL:", error);
      // Fall through to defaults below, matching PropertyList.jsx's existing behavior
    }
  }

  return {
    property_type: "",
    listing_type: queryListingType,
    listing_type_id: queryListingTypeId,
    category_id: "",
    category_slug_id: isCategoryPage ? categorySlug || "" : "",
    city: isCityPage ? (citySlug || "") : (locked === "location" && locationData?.city ? locationData.city : ""),
    state: isCityPage ? "" : (locked === "location" && locationData?.state ? locationData.state : ""),
    country: isCityPage ? "" : (locked === "location" && locationData?.country ? locationData.country : ""),
    min_price: "",
    max_price: "",
    posted_since: "",
    promoted: locked === "featured",
    keywords: "",
    amenities: [],
    nearby_places: [],
    is_premium: locked === "premium",
    latitude: (isCityPage || locked !== "location") ? undefined : locationData?.latitude,
    longitude: (isCityPage || locked !== "location") ? undefined : locationData?.longitude,
    radius: (isCityPage || locked !== "location") ? undefined : (locationData?.radius ? parseInt(locationData.radius) : undefined),
    most_viewed: locked === "most_viewed" ? "1" : "",
    most_liked: locked === "most_liked" ? "1" : "",
    admin_curated: locked === "curated" ? "1" : "",
  };
};
