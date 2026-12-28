"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslation } from "@/components/context/TranslationContext";
import CustomLocationAutocomplete from "../location-search/CustomLocationAutocomplete";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getCategoriesApi, getFacilitiesForFilterApi } from "@/api/apiRoutes";
import {
  MdOutlineKeyboardArrowDown,
  MdOutlineKeyboardArrowUp,
} from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "@/components/ui/switch";
import { IoCloseOutline, IoFilterSharp } from "react-icons/io5";
import searchIcon from "@/assets/searchIcon.svg";
import Image from "next/image";
import { Checkbox } from "../ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import CardSvgIcon from "../cards/CardSvgIcon";
import { extractAddressParts } from "@/utils/googlePlaces";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FiLock, FiChevronDown } from "react-icons/fi";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useQuery } from "@tanstack/react-query";
import { categoriesFilterQueryDef, advancedFilterDataQueryDef } from "@/lib/siteQueries";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useListingTypes } from "@/hooks/useListingTypes";
/**
 * PropertySideFilter component for filtering properties by various criteria
 * Includes filters for property type, location, price range, and posting time
*/
const PropertySideFilter = ({
  showBorder = true,
  onFilterApply,
  handleClearFilter,
  handleCloseFilter,
  currentFilters,
  hideFilter = false,
  hideFilterType = "",
  citySlug,
  isMobileSheet = false,
  setIsFilterSheetOpen,
  locked = null,
  // Which way the amenities/nearby-places pickers open. The properties page sidebar has
  // free space to its right; a filter that slides in from the right passes "left", and
  // inside a sheet at phone width there is no horizontal room at all, so callers pass "top".
  popoverSide = "right",
  // For a panel that was itself opened by a "Smart Filters" action (properties-on-map).
  // Hides keywords, category, location and sell/rent, which that caller's own search row
  // already carries, and drops the Smart Filters accordion so its contents show directly
  // instead of sitting behind a second toggle. Hidden fields still round-trip through
  // currentFilters and the apply payload.
  smartFiltersOnly = false
}) => {
  const t = useTranslation();
  const router = useRouter();
  const slug = router?.query?.slug || "";
  const isFeaturedLocked = locked === "featured";
  const isPremiumLocked = locked === "premium";
  const isLocationLocked = locked === "location";
  const isCategoryLocked = locked === "category";
  const language = useSelector((state) => state?.LanguageSettings?.current_language)
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [filterPlaces, setFilterPlaces] = useState([]);

  const limit = 10;

  // Matches the locale key each page's GSSP prefetches this query under (see pages/properties/index.jsx), hitting that cache on mount instead of firing a new request; mounts twice per page (mobile sheet + desktop sidebar), and react-query dedup collapses both into one fetch.
  const activeLocale = useActiveLocale();
  const { listingTypes } = useListingTypes();
  const searchListingTypes = listingTypes.filter(
    (lt) => lt.show_in_search && lt.slug !== "sell" && lt.slug !== "rent"
  );
  const categoriesQuery = useQuery(categoriesFilterQueryDef(limit, activeLocale));
  const [categories, setCategories] = useState(() => categoriesQuery.data?.data || []);
  const [totalCategories, setTotalCategories] = useState(() => categoriesQuery.data?.total || 0);

  // Same mount-twice (mobile sheet + desktop sidebar) dedup fix as categoriesQuery above — see advancedFilterDataQueryDef's own comment for the prior bug.
  const advancedFilterDataQuery = useQuery(advancedFilterDataQueryDef(activeLocale));
  const [facilities, setFacilities] = useState(() => advancedFilterDataQuery.data?.data?.parameters || []);
  const [nearbyPlaces, setNearbyPlaces] = useState(() => advancedFilterDataQuery.data?.data?.nearby_facilities || []);

  // Source of truth for the "current location" formatted address shown when this filter is locked to a lat/lng-only nearby-properties link (no city/state/country, only coordinates — see getLocationLatLngFilter); same Redux slice that link's href was built from.
  const locationData = useSelector((state) => state.location);
  const webSettings = useSelector((state) => state.WebSetting?.data)
  const distanceSymbol = webSettings?.distance_option
  const distanceSymbolMap = {
    km: t('enterDistanceInKm'),
    m: t('enterDistanceInMeters'),
    mi: t('enterDistanceInMiles'),
    yd: t('enterDistanceInYards')
  }
  const distancePlaceholder = t(distanceSymbolMap[distanceSymbol]) || t('enterDistanceInkm')

  // Filter states
  const [keywords, setKeywords] = useState(""); // For search keywords
  const [propertyType, setPropertyType] = useState("All"); // 'All', 'Sell' or 'Rent' - default to 'All' for UI
  const [locationInput, setLocationInput] = useState({
    formatted_address: "",
    city: "",
    state: "",
    country: "",
  }); // For the input field
  // Coordinates behind a locked nearby-properties location filter — not editable via the input above, but must survive Apply/Clear like the locked featured/premium switches do.
  const [nearbyCoords, setNearbyCoords] = useState({
    latitude: undefined,
    longitude: undefined,
    radius: undefined,
  });
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [postedTime, setPostedTime] = useState("anytime"); // 'anytime', 'lastWeek', 'yesterday'
  const [isSmartFilterOpen, setIsSmartFilterOpen] = useState(false); // Smart filter toggle
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(false); // Amenities picker toggle, nested inside smart filter
  const [isNearbyPlacesOpen, setIsNearbyPlacesOpen] = useState(false); // Nearby places picker toggle, nested inside smart filter
  const [isFeatured, setIsFeatured] = useState(false); // Is Featured Property
  const [isPremium, setIsPremium] = useState(false); // Is Premium Property

  // Location input state
  const isRtl = useSSRSafeIsRTL()

  // RTL mirrors the layout, so left/right swap; top/bottom are unaffected.
  const isHorizontalSide = popoverSide === "left" || popoverSide === "right";
  const pickerSide = isHorizontalSide && isRtl
    ? (popoverSide === "right" ? "left" : "right")
    : popoverSide;
  // Caret points toward wherever the picker opens, instead of always flipping to face up.
  const caretOpenRotation =
    pickerSide === "right" ? "-rotate-90"
      : pickerSide === "left" ? "rotate-90"
        : "rotate-180";

  const amenitiesHoverTimer = useRef(null);
  const nearbyHoverTimer = useRef(null);
  const amenitiesRowRef = useRef(null);
  const amenitiesContentRef = useRef(null);
  const nearbyRowRef = useRef(null);
  const nearbyContentRef = useRef(null);

  // Hover-open needs a grace period on leave so the pointer can cross the gap between
  // the row and the portaled panel without it closing underneath them. Clicking still
  // toggles via PopoverTrigger, which is the only way in on touch.
  const HOVER_CLOSE_DELAY_MS = 180;

  // In the sheet the picker is modal, so a touch produces emulated enter/leave events that
  // fight the hover handlers and flicker the panel. There is no hover on touch anyway, so
  // the sheet relies on the trigger's click toggle only.
  const hoverEnabled = !isMobileSheet;

  const openAmenities = () => {
    if (!hoverEnabled) return;
    clearTimeout(amenitiesHoverTimer.current);
    amenitiesHoverTimer.current = null;
    setIsAmenitiesOpen(true);
  };

  const openNearbyPlaces = () => {
    if (!hoverEnabled) return;
    clearTimeout(nearbyHoverTimer.current);
    nearbyHoverTimer.current = null;
    setIsNearbyPlacesOpen(true);
  };

  // The panel is portaled out of the row, so its own enter/leave events are unreliable when
  // the pointer moves fast — it can land on a panel that has not mounted yet and get closed
  // under itself. Tracking the pointer at the document level while a picker is open decides
  // from where the pointer actually is instead of from which node happened to fire an event.
  useEffect(() => {
    if (!hoverEnabled || (!isAmenitiesOpen && !isNearbyPlacesOpen)) return;

    const watch = (timerRef, rowRef, contentRef, setOpen) => (target) => {
      const inside =
        rowRef.current?.contains(target) || contentRef.current?.contains(target);
      if (inside) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        return;
      }
      // Leave a pending close alone, otherwise every move outside restarts the grace period.
      if (timerRef.current) return;
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setOpen(false);
      }, HOVER_CLOSE_DELAY_MS);
    };

    const checkAmenities = watch(amenitiesHoverTimer, amenitiesRowRef, amenitiesContentRef, setIsAmenitiesOpen);
    const checkNearby = watch(nearbyHoverTimer, nearbyRowRef, nearbyContentRef, setIsNearbyPlacesOpen);

    const handlePointerMove = (event) => {
      const target = event.target;
      if (isAmenitiesOpen) checkAmenities(target);
      if (isNearbyPlacesOpen) checkNearby(target);
    };

    document.addEventListener("pointermove", handlePointerMove);
    return () => document.removeEventListener("pointermove", handlePointerMove);
  }, [hoverEnabled, isAmenitiesOpen, isNearbyPlacesOpen]);

  useEffect(() => () => {
    clearTimeout(amenitiesHoverTimer.current);
    clearTimeout(nearbyHoverTimer.current);
  }, []);

  // Handle place selection from custom autocomplete
  const handlePlaceSelect = (placeData, placeDetails) => {
    if (placeData) {
      // Get the place data
      if (placeData.address_components?.length) {
        const { city, state, country } = extractAddressParts(placeData.address_components);
        setLocationInput({
          formatted_address: placeData.formatted_address,
          city,
          state,
          country,
        });
      } else {
        // Fallback to formatted address
        setLocationInput({
          formatted_address: placeData.formatted_address,
          city: "",
          state: "",
          country: "",
        });
      }
    }
  };
  // Handle manual input change
  const handleLocationInputChange = (e) => {
    setLocationInput({
      ...locationInput,
      [e.target.name]: e.target.value,
    });
    // If user clears the input, also clear the locationInput value
    if (!e.target.value) {
      setLocationInput({
        formatted_address: "",
        city: "",
        state: "",
        country: "",
      });
    }
  };

  // Handle apply filter button click
  const handleApplyFilter = () => {
    const customListingType = searchListingTypes.find((lt) => lt.slug === propertyType);
    const filters = {
      keywords: keywords,
      // Preserve legacy Sell/Rent property_type; send listing_type + listing_type_id for custom types
      ...(propertyType === "Sell" || propertyType === "Rent" ? { property_type: propertyType } : {}),
      ...(customListingType ? {
        listing_type: customListingType.slug,
        listing_type_id: customListingType.id,
      } : {}),
      category_id: selectedCategory === "all" ? "" : selectedCategory,
      city: locationInput.city,
      state: citySlug ? "" : locationInput.state,
      country: citySlug ? "" : locationInput.country,
      ...(nearbyCoords.latitude && nearbyCoords.longitude && {
        latitude: nearbyCoords.latitude,
        longitude: nearbyCoords.longitude,
        radius: nearbyCoords.radius,
      }),
      min_price: minPrice ? minPrice.toString() : "",
      max_price: maxPrice ? maxPrice.toString() : "",
      posted_since: postedTime === "anytime" ? "" : postedTime,
      amenities: selectedFacilities,
      promoted: isFeatured,
      is_premium: isPremium ? "1" : "",
      // Checked places with no distance typed yet would otherwise be sent as 0 km and match nothing.
      nearbyPlaces: (filterPlaces || []).filter((p) => p.value !== "" && p.value !== null)
    };

    Object.entries(filters).forEach(([key, value]) => {
      if (value === "" || value === undefined) {
        delete filters[key];
      }
    });

    if (Number(minPrice) > Number(maxPrice)) {
      toast.error(t("minPriceGreaterThanMaxPrice"));
      return;
    }

    if (onFilterApply) {
      onFilterApply(filters);
    }
    // Close sheet if handleCloseFilter function is provided (optional)
    if (handleCloseFilter) {
      handleCloseFilter();
    }
  };
  const [isCategoriesFetched, setIsCategoriesFetched] = useState(() => !!categoriesQuery.data);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  // Page 1 (offset 0) is owned by categoriesQuery above (SSR-prefetched, react-query-deduped); this stays a plain imperative fetch appended to local state, same pattern as PropertyList.jsx's "load more" (page 1 via useQuery, further pages imperative).
  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const res = await getCategoriesApi({ limit: limit, offset: offset });
      if (res?.data) {
        setCategories((prevCategories) => [...prevCategories, ...res.data]);
        if (res.total !== undefined) {
          setTotalCategories(res.total);
        }
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Resyncs local state when categoriesQuery's data changes (language change or refetch), only while still on page 1 — once "load more" has appended further pages, a background refetch here would silently drop them.
  useEffect(() => {
    if (offset > 0 || !categoriesQuery.data) return;
    setCategories(categoriesQuery.data?.data || []);
    setTotalCategories(categoriesQuery.data?.total || 0);
    setIsCategoriesFetched(true);
  }, [categoriesQuery.data, offset]);

  const handleNearbyPlaceToggle = (placeId) => {
    const id = Number(placeId);

    setFilterPlaces((prevPlaces) => {
      const exists = prevPlaces.some((p) => p.id === id);
      if (exists) return prevPlaces.filter((p) => p.id !== id);
      return [...prevPlaces, { id, value: "" }];
    });
  };

  const handleNearbyPlaceDistanceChange = (placeId, value) => {
    const id = Number(placeId);
    setFilterPlaces((prevPlaces) =>
      prevPlaces.map((p) => (p.id === id ? { ...p, value } : p))
    );
  };

  // A place can be checked before its distance is typed, so an empty value is kept here
  // (and dropped at apply time) instead of being treated as an unselected place.
  const normalizeNearbyPlaces = (places = []) => {
    if (!Array.isArray(places)) return [];

    return places
      .map((place) => {
        const id = Number(place?.id);
        if (Number.isNaN(id)) return null;

        const rawValue = place?.value ?? place?.distance ?? "";
        const value = Number(rawValue);

        return { id, value: rawValue === "" || Number.isNaN(value) ? "" : value };
      })
      .filter(Boolean);
  };


  // Page 1 is owned by categoriesQuery/the resync effect above; this only runs for "load more" (offset set to a multiple of limit > 0) — pagination is otherwise unchanged from before page 1 moved to react-query.
  useEffect(() => {
    if (offset === 0) return;
    fetchCategories();
  }, [offset, language]);

  // Update selectedCategory when categories are fetched or currentFilters changes
  useEffect(() => {
    if (isCategoriesFetched && categories?.length > 0) {
      if (currentFilters?.category_id) {
        setSelectedCategory(parseInt(currentFilters.category_id));
      } else if (currentFilters?.category_slug_id) {
        const matchedCategory = categories.find(
          (c) => c.slug_id === currentFilters.category_slug_id
        );
        if (matchedCategory) {
          setSelectedCategory(matchedCategory.id);
        } else {
          setSelectedCategory("all");
        }
      } else {
        setSelectedCategory("all");
      }
    }
  }, [isCategoriesFetched, categories, currentFilters?.category_id, currentFilters?.category_slug_id]);

  useEffect(() => {
    if (!advancedFilterDataQuery.data || advancedFilterDataQuery.data?.error) return;
    setFacilities(advancedFilterDataQuery.data.data?.parameters || []);
    setNearbyPlaces(advancedFilterDataQuery.data.data?.nearby_facilities || []);
  }, [advancedFilterDataQuery.data]);

  useEffect(() => {
    if (currentFilters) {
      const hasLocationData = currentFilters.city || currentFilters.state || currentFilters.country;
      const formattedAddress = [
        currentFilters.city,
        currentFilters.state,
        currentFilters.country,
      ].filter(Boolean).join(", ");

      setKeywords(currentFilters.keywords || "");


      // Handle property_type & dynamic listing_type mapping: default to "All" for UI if empty or not specified
      const mappedPropertyType =
        currentFilters.listing_type
          ? currentFilters.listing_type
          : currentFilters.property_type === "Sell"
            ? "Sell"
            : currentFilters.property_type === "Rent"
              ? "Rent"
              : "All"; // Default to "All" for UI when empty or not specified
      setPropertyType(mappedPropertyType);

      // Only update location input if there's actual location data
      if (hasLocationData) {
        setLocationInput({
          formatted_address: formattedAddress,
          city: currentFilters.city || "",
          state: currentFilters.state || "",
          country: currentFilters.country || "",
        });
      } else if (isLocationLocked && currentFilters.latitude && currentFilters.longitude) {
        // Locked nearby-properties link carries only lat/lng/radius, no city/state/country (see getLocationLatLngFilter) — fall back to the same Redux location the link's coordinates were built from so the field isn't blank while locked.
        setLocationInput({
          formatted_address: locationData?.formatted_address || t("selectedLocation"),
          city: locationData?.city || "",
          state: locationData?.state || "",
          country: locationData?.country || "",
        });
      } else {
        setLocationInput({
          formatted_address: "",
          city: "",
          state: "",
          country: "",
        });
      }

      setNearbyCoords({
        latitude: currentFilters.latitude,
        longitude: currentFilters.longitude,
        radius: currentFilters.radius,
      });

      setMinPrice(currentFilters.min_price || "");
      setMaxPrice(currentFilters.max_price || "");
      setPostedTime(currentFilters.posted_since || "anytime");
      const processedAmenities = currentFilters?.amenities || [];
      const processedNearbyPlaces = normalizeNearbyPlaces(
        currentFilters?.nearby_places || currentFilters?.nearbyPlaces || []
      );

      // Set filterPlaces from currentFilters if available
      setFilterPlaces(processedNearbyPlaces);

      setSelectedFacilities(processedAmenities);
      setIsFeatured(currentFilters.promoted == "1" || false);
      setIsPremium(currentFilters.is_premium == "1" || false);
    }
  }, [currentFilters]);

  const handleLoadMore = () => {
    setOffset(offset + limit);
  };
  // Determine if there are more categories to load
  const hasMoreCategories = categories.length < totalCategories;

  // categoriesLoading only tracks the imperative "load more" fetch (offset > 0); page 1 can also still be loading (e.g. not-yet-SSR-migrated page or static export with no prefetched cache) — without this the dropdown would flash "No categories found" instead of "Loading".
  const isCategoriesLoadingUI = categoriesLoading || (offset === 0 && categoriesQuery.isLoading && !categoriesQuery.data);

  // Check if any filters have been applied
  const hasAnyFilterApplied = () => {
    // Determine the default category value based on categories availability
    const defaultCategoryValue = categories?.length > 0 ? "all" : "no-categories-found";

    // Common filters that users can modify
    const hasCommonFilters = (
      keywords !== "" ||
      propertyType !== "All" ||
      (selectedCategory !== defaultCategoryValue && !isCategoryLocked) ||
      locationInput?.formatted_address !== "" ||
      minPrice !== "" ||
      maxPrice !== "" ||
      postedTime !== "anytime" ||
      selectedFacilities.length > 0 ||
      filterPlaces.length > 0
    );

    // Active switches that are NOT locked
    const hasActiveNonLockedSwitches = (
      (isFeatured && !isFeaturedLocked) ||
      (isPremium && !isPremiumLocked)
    );

    return hasCommonFilters || hasActiveNonLockedSwitches;
  };

  // Handle clear filter button click
  const handleClearFilterClick = () => {
    // First reset all local filter states
    handleClearFilter?.();
    setKeywords("");
    setPropertyType("All");

    // Set category to appropriate default based on availability
    if (!isCategoryLocked) {
      const updatedSelectedCategory = categories?.length > 0 ? "all" : "no-categories-found";
      setSelectedCategory(updatedSelectedCategory);
    }
    if (!isLocationLocked) {
      setLocationInput({
        formatted_address: "",
        city: "",
        state: "",
        country: "",
      });
      setNearbyCoords({ latitude: undefined, longitude: undefined, radius: undefined });
    }
    setMinPrice("");
    setMaxPrice("");
    setPostedTime("anytime");
    setSelectedFacilities([]);
    setFilterPlaces([]);

    if (!isFeaturedLocked) {
      setIsFeatured(false);
    }
    if (!isPremiumLocked) {
      setIsPremium(false);
    }
  };

  // Amenity types that get their own standalone filter field + value control.
  // text/textarea (and anything else not listed) are passed as id only, no value UI.
  const FACILITY_TYPES_WITH_UI = ["number", "dropdown", "checkbox", "radiobutton", "radiobox"];

  const getItemId = (item) => (typeof item === "object" && item !== null ? item.id : item);
  const getItemValue = (item) => (typeof item === "object" && item !== null ? item.value : undefined);

  // Normalizes type_values (plain strings or {value, translations} objects) paired with
  // translated_option_value (parallel array of {value, translated}) into {value, label} options.
  const getFacilityOptions = (facility) => {
    const rawValues = facility?.type_values || [];
    const translatedValues = facility?.translated_option_value || [];
    return rawValues.map((rv, idx) => {
      const rawValue = typeof rv === "object" && rv !== null ? rv.value : rv;
      const label = translatedValues[idx]?.translated || rawValue;
      return { value: rawValue, label };
    });
  };

  const handleFacilityToggle = (facilityId) => {
    const facility = facilities.find(f => f.id == facilityId);

    if (!facility) return; // safeguard if not found

    setSelectedFacilities((prevSelected) => {
      const exists = prevSelected.some(item => getItemId(item) == facilityId);

      if (exists) {
        return prevSelected.filter(item => getItemId(item) != facilityId);
      }

      const id = parseInt(facilityId);
      if (facility.type_of_parameter === "checkbox") {
        return [...prevSelected, { id, value: [] }];
      }
      if (FACILITY_TYPES_WITH_UI.includes(facility.type_of_parameter)) {
        return [...prevSelected, { id, value: "" }];
      }
      // text/textarea/other: id only
      return [...prevSelected, { id }];
    });
  };

  const handleFacilityValueChange = (facilityId, value) => {
    setSelectedFacilities((prevSelected) =>
      prevSelected.map((item) =>
        getItemId(item) == facilityId ? { ...item, value } : item
      )
    );
  };

  const handleFacilityCheckboxOptionToggle = (facilityId, optionValue) => {
    setSelectedFacilities((prevSelected) =>
      prevSelected.map((item) => {
        if (getItemId(item) != facilityId) return item;
        const current = Array.isArray(item.value) ? item.value : [];
        const exists = current.includes(optionValue);
        return {
          ...item,
          value: exists
            ? current.filter((v) => v !== optionValue)
            : [...current, optionValue],
        };
      })
    );
  };

  const handleFacilityNumberChange = (facilityId, delta) => {
    setSelectedFacilities((prevSelected) =>
      prevSelected.map((item) => {
        if (getItemId(item) != facilityId) return item;
        const next = Math.max(0, (parseInt(item.value) || 0) + delta);
        return { ...item, value: next.toString() };
      })
    );
  };

  // Check if any filters are applied
  const isAnyFilterApplied = hasAnyFilterApplied();

  // Selected amenities that render their own value field; text/textarea and other types are id-only.
  const selectedAmenityFields = selectedFacilities
    .map((item) => ({ item, facility: facilities.find(f => f.id === getItemId(item)) }))
    .filter(({ facility }) => facility && FACILITY_TYPES_WITH_UI.includes(facility.type_of_parameter));

  return (
    <div className={`flex ${isMobileSheet ? "h-full justify-around" : "h-fit"} flex-col overflow-hidden rounded-2xl ${showBorder ? "border border-border bg-card text-card-foreground shadow-card" : ""}`}>
      {/* Header */}
      <div className={`flex items-center justify-between ${showBorder ? "border-b border-border" : ""} p-3 sm:p-4`}>
        <h2 className="text-lg font-medium sm:text-xl">{t("filter")}</h2>
        <div className="flex items-center gap-2">
          {isAnyFilterApplied && !isMobileSheet && !citySlug && <button
            onClick={handleClearFilterClick}
            className="text-xs font-medium sm:text-sm text-destructive hover:text-destructive/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
            disabled={!isAnyFilterApplied}
          >
            {t("clearFilter")}
          </button>}
          {isMobileSheet && (
            <button
              onClick={() => setIsFilterSheetOpen(false)}
              className="w-9 h-9 primaryBackgroundBg leadColor rounded-xl flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" >
              <IoCloseOutline size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-grow overflow-y-auto">
        {/* Callers whose own search row already carries these hide them here */}
        {!smartFiltersOnly && (
          <>
          {/* Keywords Filter */}
          <div className="mb-4 mt-3 px-3 sm:mb-6 sm:mt-4 sm:px-4">
            <h3 className="mb-1.5 text-sm font-medium sm:mb-2 sm:text-base">
              {t("keywords")}
            </h3>
            <input
              type="text"
              placeholder={t("enterSearchKeywords")}
              className="primaryBackgroundBg leadColor newBorderColor w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm focus:outline-none sm:px-4 sm:py-3 sm:text-base"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="mb-4 px-3 sm:mb-6 sm:px-4">
            <h3 className="mb-1.5 text-sm font-medium sm:mb-2 sm:text-base flex items-center gap-1.5">
              {t("category")}
              {isCategoryLocked && <FiLock className="text-xs text-muted-foreground" />}
            </h3>
            <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={isCategoryLocked}>
              <SelectTrigger className="primaryBackgroundBg leadColor newBorderColor !h-full w-full border-[1.5px] !px-3 !py-2.5 text-sm focus:outline-none focus:ring-0 sm:!px-4 sm:!py-3 sm:text-base !shadow-none">
                <SelectValue
                  placeholder={
                    isCategoriesLoadingUI
                      ? t("loading")
                      : categories?.length > 0
                        ? t("all")
                        : t("noCategoriesFound")
                  }
                />
              </SelectTrigger>
              <SelectContent className="max-w-min">
                {isCategoriesLoadingUI ? (
                  <SelectItem value="loading" disabled>
                    {t("loading")}
                  </SelectItem>
                ) : categories?.length > 0 ? (
                  <>
                    <SelectItem value="all">{t("all")}</SelectItem>
                    {categories.map((category) => (
                      <SelectItem
                        key={category.id || category.category_id}
                        value={category.id || category.category_id}
                        className="text-wrap"
                      >
                        {category?.translated_name || category.name || category.category}
                      </SelectItem>
                    ))}

                    {/* Load more button only if there are more categories */}
                    {hasMoreCategories && (
                      <div className="px-2 py-1.5 text-center">
                        <button
                          onClick={handleLoadMore}
                          disabled={loading}
                          className="text-xs text-primary hover:underline focus:outline-none sm:text-sm"
                        >
                          {loading ? t("loading") : t("loadMore")}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <SelectItem value="no-categories-found" disabled>
                    {t("noCategoriesFound")}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Location Filter */}
          <div className="mb-4 px-3 sm:mb-6 sm:px-4">
            <h3 className="mb-1.5 text-sm font-medium sm:mb-2 sm:text-base flex items-center gap-1.5">
              {t("location")}
              {isLocationLocked && <FiLock className="text-xs text-muted-foreground" />}
            </h3>
            <CustomLocationAutocomplete
              value={citySlug ? citySlug : locationInput?.formatted_address || ""}
              onChange={handleLocationInputChange}
              onPlaceSelect={handlePlaceSelect}
              placeholder={t("enterLocation")}
              className="primaryBackgroundBg leadColor newBorderColor w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm focus:outline-none sm:px-4 sm:py-3 sm:text-base"
              disabled={citySlug || isLocationLocked ? true : false}
              showFindMyLocation={!isLocationLocked}
              debounceMs={1000}
              maxResults={10}
              inputProps={{
                name: "formatted_address"
              }}
            />
          </div>

          {/* Property Type Filter (Sell/Rent) */}
          <div className="mb-4 px-3 sm:mb-6 sm:px-4">
            <h3 className="mb-1.5 text-sm font-medium sm:mb-2 sm:text-base">
              {t("sellOrRent")}
            </h3>
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger className="primaryBackgroundBg leadColor newBorderColor !h-auto w-full border-[1.5px] !px-3 !py-2.5 text-sm focus:outline-none focus:ring-0 sm:!px-4 sm:!py-3 sm:text-base !shadow-none">
                <SelectValue placeholder={t("all")} />
              </SelectTrigger>
              <SelectContent className="max-w-min">
                <SelectItem value="All">{t("all")}</SelectItem>
                <SelectItem value="Sell">{t("sell")}</SelectItem>
                <SelectItem value="Rent">{t("rent")}</SelectItem>
                {searchListingTypes.map((lt) => (
                  <SelectItem key={lt.slug} value={lt.slug}>
                    {lt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          </>
        )}

        {/* Property Feature Toggles */}
        <div className="border-t">
          {/* Featured Property */}
          {!(hideFilter && hideFilterType === "featured-properties" && !isFeaturedLocked) ? (
            <div className="flex min-h-[62px] items-center justify-between border-b p-3 sm:p-4">
              <span className="text-sm font-medium sm:text-base">
                {t("isFeaturedProperty")}
              </span>
              <div className="flex items-center gap-2">
                {isFeaturedLocked && <FiLock className="text-sm" />}
                <Switch
                  className={`data-[state=checked]:primaryBg h-4 w-8 rounded-2xl transition-colors duration-300 sm:h-5 sm:w-10 [&>span]:h-2.5 [&>span]:w-2.5 ${isRtl ? "data-[state=checked]:[&>span]:-translate-x-4" : "data-[state=checked]:[&>span]:translate-x-4"} sm:[&>span]:h-3 sm:[&>span]:w-3 ${isRtl ? "sm:data-[state=checked]:[&>span]:-translate-x-5" : "sm:data-[state=checked]:[&>span]:translate-x-5"}`}
                  checked={isFeatured}
                  onCheckedChange={setIsFeatured}
                  disabled={slug === "featured-properties" || isFeaturedLocked}
                />
              </div>
            </div>
          ) : null}

          {/* Premium Property */}
          {!(hideFilter && hideFilterType === "premium-properties" && !isPremiumLocked) ? (
            <div className="flex min-h-[62px] items-center justify-between p-3 sm:p-4">
              <span className="text-sm font-medium sm:text-base">
                {t("isPremiumProperty")}
              </span>
              <div className="flex items-center gap-2">
                {isPremiumLocked && <FiLock className="text-sm" />}
                <Switch
                  className={`data-[state=checked]:primaryBg h-4 w-8 rounded-2xl transition-colors duration-300 sm:h-5 sm:w-10 [&>span]:h-2.5 [&>span]:w-2.5 ${isRtl ? "data-[state=checked]:[&>span]:-translate-x-4" : "data-[state=checked]:[&>span]:translate-x-4"} sm:[&>span]:h-3 sm:[&>span]:w-3 ${isRtl ? "sm:data-[state=checked]:[&>span]:-translate-x-5" : "sm:data-[state=checked]:[&>span]:translate-x-5"}`}
                  checked={isPremium}
                  onCheckedChange={setIsPremium}
                  disabled={isPremiumLocked}
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* Smart Filter Collapsible — already expanded when the panel itself is the smart filter */}
        <div className={`${smartFiltersOnly ? "" : "border-t border-border"} p-3 sm:p-4`}>
          {!smartFiltersOnly && (
            <button
              onClick={() => setIsSmartFilterOpen(!isSmartFilterOpen)}
              className="brandBorder hover:brandBg group flex w-full items-center justify-between rounded-xl border-[1.5px] px-3 py-2.5 sm:px-5 sm:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center">
                <div className="me-2">
                  <IoFilterSharp className="text-base group-hover:fill-white sm:text-lg" />
                </div>
                <span className="text-sm font-medium group-hover:text-primary-foreground sm:text-base">
                  {t("smartFilters")}
                </span>
              </div>
              {!isSmartFilterOpen ? (
                <MdOutlineKeyboardArrowDown className="h-5 w-5 group-hover:fill-white sm:h-7 sm:w-7" />
              ) : (
                <MdOutlineKeyboardArrowUp className="h-5 w-5 group-hover:fill-white sm:h-7 sm:w-7" />
              )}
            </button>
          )}

          {/* Smart Filter Content */}
          <AnimatePresence initial={false}>
            {(smartFiltersOnly || isSmartFilterOpen) && (
              <motion.div
                key="smart-filter-content"
                initial="collapsed"
                animate="open"
                exit="collapsed"
                variants={{
                  open: { opacity: 1, height: "auto", marginTop: smartFiltersOnly ? "0px" : "16px" },
                  collapsed: { opacity: 0, height: 0, marginTop: "0px" },
                }}
                transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                className="overflow-hidden px-0.5 sm:px-1"
              >
                {/* Property Budget */}
                <div className="mb-4 sm:mb-5">
                  <h3 className="mb-2 text-sm font-medium sm:mb-3 sm:text-base">
                    {t("propertyBudget")}
                  </h3>
                  <div className="grid lg:grid-cols-2 gap-2 sm:gap-3">
                    <input
                      type="number"
                      placeholder={t("minPrice")}
                      className="newBorderColor primaryBackgroundBg w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm focus:outline-none sm:px-4 sm:py-3 sm:text-base"
                      value={minPrice}
                      min={0}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <input
                      type="number"
                      placeholder={t("maxPrice")}
                      className="newBorderColor primaryBackgroundBg w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm focus:outline-none sm:px-4 sm:py-3 sm:text-base"
                      value={maxPrice}
                      min={parseInt(minPrice || 0) + 1}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                </div>

                {/* Posted Since */}
                <div className="mb-4 sm:mb-5">
                  <h3 className="mb-2 text-sm font-medium sm:mb-3 sm:text-base">
                    {t("postedSince")}
                  </h3>
                  <Select value={postedTime} onValueChange={setPostedTime}>
                    <SelectTrigger className="!shadow-none primaryBackgroundBg leadColor newBorderColor !h-auto w-full border-[1.5px] !px-3 !py-2.5 text-sm focus:outline-none focus:ring-0 sm:!px-4 sm:!py-3 sm:text-base">
                      <SelectValue placeholder={t("anytime")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="anytime">{t("anytime")}</SelectItem>
                      <SelectItem value="yesterday">{t("yesterday")}</SelectItem>
                      <SelectItem value="lastWeek">{t("lastWeek")}</SelectItem>
                      <SelectItem value="lastMonth">{t("lastMonth")}</SelectItem>
                      <SelectItem value="last3Months">{t("last3Months")}</SelectItem>
                      <SelectItem value="last6Months">{t("last6Months")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Amenities (nested collapsible) */}
                {facilities?.length > 0 &&
                  <div
                    ref={amenitiesRowRef}
                    onMouseEnter={openAmenities}
                    className="newBorderColor mb-4 rounded-lg border-[1.5px] p-3 sm:mb-5"
                  >
                    <Popover open={isAmenitiesOpen} onOpenChange={setIsAmenitiesOpen} modal={isMobileSheet}>
                      <PopoverTrigger asChild>
                        <button className="flex w-full items-center justify-between gap-2">
                          <h3 className="text-sm font-medium sm:text-base">
                            {t("amenities")}
                            {selectedFacilities?.length > 0 ? ` (${selectedFacilities.length})` : ""}
                          </h3>
                          <FiChevronDown
                            className={`brandColor h-4 w-4 transition-transform duration-200 ${isAmenitiesOpen ? caretOpenRotation : ""}`}
                          />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        ref={amenitiesContentRef}
                        side={pickerSide}
                        align="start"
                        sideOffset={6}
                        collisionPadding={8}
                        onOpenAutoFocus={(e) => e.preventDefault()}
                        onMouseEnter={openAmenities}
                        className="max-h-[min(24rem,var(--radix-popover-content-available-height))] w-[30rem] max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain p-3 pointer-events-auto touch-pan-y"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-2 sm:gap-x-3 sm:gap-y-3">
                          {facilities.map((facility) => {
                            const isChecked = selectedFacilities?.some(item => getItemId(item) === facility.id) || false;

                            return (
                              <label
                                key={facility.id}
                                htmlFor={`facility-${facility.id}`}
                                className={`flex cursor-pointer items-center gap-2`}
                              >
                                <Checkbox
                                  id={`facility-${facility.id}`}
                                  checked={isChecked}
                                  onCheckedChange={() =>
                                    handleFacilityToggle(facility.id)
                                  }
                                  className="data-[state=checked]:primaryBg h-4 w-4 rounded hover:cursor-pointer sm:h-5 sm:w-5"
                                />
                                <span
                                  className={` line-clamp-3
                                    ${isChecked
                                      ? "primaryColor text-xs font-medium sm:text-sm"
                                      : "text-xs text-muted-foreground sm:text-sm"
                                    }`}
                                >
                                  {facility.translated_name || facility.name}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </PopoverContent>
                    </Popover>
                    {/* Checked amenities render their value field inside the same outline */}
                    {selectedAmenityFields.length > 0 && (
                      <div className="newBorderColor mt-3 flex flex-col gap-3 border-t pt-3 sm:gap-4">
                        {selectedAmenityFields.map(({ item, facility }) => {
                          const facilityId = facility.id;
                          const facilityName = facility.translated_name || facility.name;
                          const value = getItemValue(item);
                          const options = getFacilityOptions(facility);
                          const isChipType = facility.type_of_parameter === "checkbox" || facility.type_of_parameter === "radiobutton" || facility.type_of_parameter === "radiobox";

                          return (
                            <div key={facilityId} className="flex flex-col gap-2">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  <CardSvgIcon
                                    src={facility.image}
                                    className="flex h-5 w-5 flex-shrink-0 items-center justify-center"
                                    alt={facilityName}
                                  />
                                  <span className="truncate text-sm font-medium sm:text-base">
                                    {facilityName}
                                  </span>
                                </div>

                                <div className="flex flex-shrink-0 items-center gap-1.5">
                                  {facility.type_of_parameter === "number" && (
                                    <div className="newBorderColor primaryBackgroundBg flex w-28 items-center justify-between rounded-lg border-[1.5px] p-1">
                                      <button
                                        type="button"
                                        onClick={() => handleFacilityNumberChange(facilityId, -1)}
                                        aria-label={`${facilityName} -`}
                                        className="flex h-7 w-7 items-center justify-center rounded-md bg-card text-card-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                      >
                                        -
                                      </button>
                                      <span className="text-sm">{value || 0}</span>
                                      <button
                                        type="button"
                                        onClick={() => handleFacilityNumberChange(facilityId, 1)}
                                        aria-label={`${facilityName} +`}
                                        className="flex h-7 w-7 items-center justify-center rounded-md bg-card text-card-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                      >
                                        +
                                      </button>
                                    </div>
                                  )}

                                  {facility.type_of_parameter === "dropdown" && (
                                    <Select
                                      value={value || ""}
                                      onValueChange={(v) => handleFacilityValueChange(facilityId, v)}
                                    >
                                      <SelectTrigger className="leadColor newBorderColor primaryBackgroundBg !h-auto w-28 border-[1.5px] !px-3 !py-2 text-sm focus:outline-none focus:ring-0 !shadow-none">
                                        <SelectValue placeholder={t("select")} />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {options.map((opt) => (
                                          <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handleFacilityToggle(facilityId)}
                                    aria-label={`${t("remove")} ${facilityName}`}
                                    className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    <IoCloseOutline size={16} />
                                  </button>
                                </div>
                              </div>

                              {isChipType && (
                                <div className="flex flex-wrap gap-2">
                                  {options.map((opt) => {
                                    const isActive = facility.type_of_parameter === "checkbox"
                                      ? Array.isArray(value) && value.includes(opt.value)
                                      : value === opt.value;

                                    return (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                          facility.type_of_parameter === "checkbox"
                                            ? handleFacilityCheckboxOptionToggle(facilityId, opt.value)
                                            : handleFacilityValueChange(facilityId, opt.value)
                                        }
                                        className={`min-w-12 rounded-full border-[1.5px] px-3 py-1.5 text-center text-xs transition-colors sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive ? "primaryBg border-transparent text-primary-foreground" : "newBorderColor primaryBackgroundBg leadColor"}`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>}
                {/* Nearby Places (nested collapsible, same pattern as amenities) */}
                {nearbyPlaces?.length > 0 && (
                  <div
                    ref={nearbyRowRef}
                    onMouseEnter={openNearbyPlaces}
                    className="newBorderColor mb-4 rounded-lg border-[1.5px] p-3 sm:mb-5"
                  >
                    <Popover open={isNearbyPlacesOpen} onOpenChange={setIsNearbyPlacesOpen} modal={isMobileSheet}>
                      <PopoverTrigger asChild>
                        <button className="flex w-full items-center justify-between gap-2">
                          <h3 className="text-start text-sm font-medium capitalize sm:text-base">
                            {t("nearbyPlaces")} {t('withInDistanceKm')}
                            {filterPlaces?.length > 0 ? ` (${filterPlaces.length})` : ""}
                          </h3>
                          <FiChevronDown
                            className={`brandColor h-4 w-4 flex-shrink-0 transition-transform duration-200 ${isNearbyPlacesOpen ? caretOpenRotation : ""}`}
                          />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        ref={nearbyContentRef}
                        side={pickerSide}
                        align="start"
                        sideOffset={6}
                        collisionPadding={8}
                        onOpenAutoFocus={(e) => e.preventDefault()}
                        onMouseEnter={openNearbyPlaces}
                        className="max-h-[min(24rem,var(--radix-popover-content-available-height))] w-96 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain p-3 pointer-events-auto touch-pan-y"
                      >
                        <div className="grid grid-cols-2 gap-x-2 gap-y-2 sm:gap-x-4 sm:gap-y-3">
                          {nearbyPlaces.map((place) => {
                            const isChecked = filterPlaces?.some(fp => fp.id === place.id) || false;

                            return (
                              <label
                                key={place.id}
                                htmlFor={`place-${place.id}`}
                                className="flex cursor-pointer items-center gap-2"
                              >
                                <Checkbox
                                  id={`place-${place.id}`}
                                  checked={isChecked}
                                  onCheckedChange={() => handleNearbyPlaceToggle(place.id)}
                                  className="data-[state=checked]:primaryBg h-4 w-4 rounded hover:cursor-pointer sm:h-5 sm:w-5"
                                />
                                <span
                                  className={` line-clamp-3
                                    ${isChecked
                                      ? "primaryColor text-xs font-medium sm:text-sm"
                                      : "text-xs text-muted-foreground sm:text-sm"
                                    }`}
                                >
                                  {place.translated_name || place.name}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </PopoverContent>
                    </Popover>

                    {/* Checked places get their distance input inside the same outline */}
                    {filterPlaces.length > 0 && (
                      <div className="newBorderColor mt-3 flex flex-col gap-3 border-t pt-3">
                        {filterPlaces.map((selectedPlace) => {
                          const place = nearbyPlaces.find(np => np.id === selectedPlace.id);
                          if (!place) return null;

                          const placeName = place.translated_name || place.name;

                          return (
                            <div key={place.id} className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`place-distance-${place.id}`}
                                className="min-w-0 truncate text-sm font-medium sm:text-base"
                              >
                                {placeName}
                              </label>
                              <div className="flex flex-shrink-0 items-center gap-1.5">
                                <input
                                  type="number"
                                  id={`place-distance-${place.id}`}
                                  min={0}
                                  value={selectedPlace.value ?? ""}
                                  className="newBorderColor primaryBackgroundBg w-28 rounded-lg border-[1.5px] px-3 py-2 text-sm focus:outline-none"
                                  placeholder={distancePlaceholder}
                                  onChange={(e) => handleNearbyPlaceDistanceChange(place.id, e.target.value)}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleNearbyPlaceToggle(place.id)}
                                  aria-label={`${t("remove")} ${placeName}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <IoCloseOutline size={16} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer / Search Button */}
      <div className="flex items-center gap-2 justify-between mt-auto p-3 sm:p-4">
        {/* In mobile-sheet mode, show Clear Filter alongside the search button */}
        {isMobileSheet && isAnyFilterApplied && (
          <button
            onClick={handleClearFilterClick}
            className="flex-shrink-0 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs font-medium text-destructive hover:bg-destructive/15 transition-colors sm:px-4 sm:py-3 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("clearFilter")}
          </button>
        )}
        <button
          onClick={handleApplyFilter}
          className="brandBg hover:primaryBg flex w-full items-center justify-center rounded-xl py-2.5 text-primary-foreground sm:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Image
            src={searchIcon}
            alt="search"
            className="me-1.5 h-4 w-4 sm:me-2 sm:h-5 sm:w-5"
          />
          <span className="text-sm sm:text-base">{t("search")}</span>
        </button>
      </div>
    </div>
  );
};

export default PropertySideFilter;
