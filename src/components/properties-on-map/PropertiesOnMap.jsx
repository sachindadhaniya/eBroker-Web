"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { useTranslation } from "../context/TranslationContext";
import SearchBox from "../mainswiper/SearchBox";
import PropertySideFilter from "../pagescomponents/PropertySideFilter";
import { Sheet, SheetContent } from "@/components/ui/sheet";
// Depends on window.google / the Maps script loader — stays client-only; the rest of this component (data fetching, list rendering) touches no browser globals and can render server-side.
const PropertyOnMapView = dynamic(() => import("../google-maps/PropertyOnMapView"), { ssr: false });
const SplitScreenMapSearch = dynamic(() => import("../search/SplitScreenMapSearch"), { ssr: false });
import mapIcon from "@/assets/mapIcon.svg";
import { useSelector } from "react-redux";
import { getPostedSinceString, generateBase64FilterUrl, decodeBase64FilterUrl } from "@/utils/helperFunction";
import { PropertyCardSkeleton } from "../skeletons";
import MapPropertyCard from "../cards/MapPropertyCard";
import { useQuery } from "@tanstack/react-query";
import { propertyOnMapQueryDef } from "@/lib/propertyMapQueries";
import { useSSRSafeLocation } from "@/hooks/useSSRSafeLocation";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useIsMobile } from "@/hooks/use-mobile";

const PropertiesOnMap = () => {
  const t = useTranslation();
  const router = useRouter();
  const { lang } = router?.query || {};
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const language = useActiveLocale();
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const activeCountryId = activeCountry?.id;
  const location = useSSRSafeLocation();
  const isRtl = useSSRSafeIsRTL();
  const isMobile = useIsMobile();

  // Country "All" + user has a set location — focus map on that location.
  const hasUserLocation = !activeCountryId
    && location?.isLocationSet
    && Number(location.latitude)
    && Number(location.longitude);
  // Specific country selected — focus map on that country instead of the world-view default, so only that area's properties are fetched.
  const hasCountryFocus = Boolean(activeCountryId)
    && Number(activeCountry?.latitude)
    && Number(activeCountry?.longitude);

  // Map focus target: user location under "All", else selected country, else default.
  const focusCenter = useMemo(() => {
    if (hasUserLocation) return { lat: Number(location.latitude), lng: Number(location.longitude) };
    if (hasCountryFocus) return { lat: Number(activeCountry.latitude), lng: Number(activeCountry.longitude) };
    return null;
  }, [hasUserLocation, hasCountryFocus, location?.latitude, location?.longitude, activeCountry?.latitude, activeCountry?.longitude]);

  const focusZoom = hasUserLocation ? 12 : hasCountryFocus ? 7 : 6;
  // No real country bounding box available — approximate with a fixed radius.
  const focusRadiusKm = hasUserLocation ? (Number(location.radius) || 1) : hasCountryFocus ? 300 : null;

  // Map states
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showSplitClusterMap, setShowSplitClusterMap] = useState(false);
  const [map, setMap] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [bounds, setBounds] = useState(null);
  // Skip the first `bounds_changed` event — already covered by the mount fetch.
  const hasMapIdledOnceRef = useRef(false);
  const boundsDebounceRef = useRef(null);
  const abortControllerRef = useRef(null);
  // Marker click opens an InfoWindow/Popup, which auto-pans the map to fit it — that pan fires bounds_changed/moveend same as a user drag. The InfoWindow/Popup content (MapPropertyCard) also loads an image async, and Google/Leaflet re-pan a SECOND time once it resizes — so a single "clear after one idle/moveend" guard gets caught out by that second pan. Instead this is a sliding window: every skipped pan event pushes the clear-timeout out further, so it only clears once no more programmatic pans have fired for a full second.
  const isProgrammaticMoveRef = useRef(false);
  const programmaticMoveTimeoutRef = useRef(null);
  const scheduleProgrammaticMoveClear = () => {
    if (programmaticMoveTimeoutRef.current) clearTimeout(programmaticMoveTimeoutRef.current);
    programmaticMoveTimeoutRef.current = setTimeout(() => {
      isProgrammaticMoveRef.current = false;
      programmaticMoveTimeoutRef.current = null;
    }, 1000);
  };

  // Property list states
  const [sortBy, setSortBy] = useState("default");

  // Initializes filters from the base64-encoded `filters` URL param — same encode/decode scheme as Search.jsx and PropertyList.jsx.
  const initializeFiltersFromURL = useCallback(() => {
    const query = router?.query || {};

    if (query.filters) {
      try {
        const decodedFilters = decodeBase64FilterUrl(decodeURIComponent(query.filters));
        return {
          propertyType: decodedFilters.property_type === 0 ? 'Sell' : decodedFilters.property_type === 1 ? 'Rent' : 'All',
          selectedCategory: decodedFilters.category_id || '',
          keywords: decodedFilters.search || '',
          city: decodedFilters.location?.city || '',
          state: decodedFilters.location?.state || '',
          country: decodedFilters.location?.country || '',
          minPrice: decodedFilters.price?.min_price || '',
          maxPrice: decodedFilters.price?.max_price || '',
          postedSince: getPostedSinceString(decodedFilters.posted_since) || 'anytime',
          amenities: Array.isArray(decodedFilters.parameters) ? decodedFilters.parameters : [],
          nearbyPlaces: Array.isArray(decodedFilters.nearby_places) ? decodedFilters.nearby_places : [],
          isFeatured: decodedFilters.flags?.promoted === 1,
          isPremium: decodedFilters.flags?.get_all_premium_properties === 1,
          showAdvancedFilters: false,
        };
      } catch (error) {
        console.error("Error decoding filters from URL:", error);
        // Fall back to default filters if decoding fails
      }
    }

    return {
      propertyType: query.property_type?.charAt(0).toUpperCase() + query.property_type?.slice(1) || 'All',
      selectedCategory: query.category_id || '',
      keywords: query.keywords || '',
      city: query.city || '',
      state: query.state || '',
      country: query.country || '',
      minPrice: query.min_price || '',
      maxPrice: query.max_price || '',
      postedSince: getPostedSinceString(query.posted_since) || 'anytime',
      amenities: [],
      nearbyPlaces: [],
      isFeatured: query.promoted === "true" || query.promoted === "1" || false,
      isPremium: query.is_premium === "true" || query.is_premium === "1" || false,
      showAdvancedFilters: false
    };
  }, [router.query]);

  // SearchBox state management - initialize from URL
  const [propertyType, setPropertyType] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [keywords, setKeywords] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [postedSince, setPostedSince] = useState('anytime');
  const [amenities, setAmenities] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Filters actually sent to the API — a snapshot taken only on mount/URL change and on Search/Clear, never on every keystroke. The fields above (city, keywords, ...) are live "draft" state bound to the SearchBox inputs; apiParams reads from this instead, so typing no longer fires a request per character — only Search, Clear, or the URL changing does.
  const [appliedFilters, setAppliedFilters] = useState(initializeFiltersFromURL);

  // Initialize filters from URL parameters when component mounts or URL changes
  useEffect(() => {
    if (router?.isReady) {
      const urlFilters = initializeFiltersFromURL();
      setPropertyType(urlFilters.propertyType);
      setSelectedCategory(urlFilters.selectedCategory);
      setKeywords(urlFilters.keywords);
      setCity(urlFilters.city);
      setState(urlFilters.state);
      setCountry(urlFilters.country);
      setMinPrice(urlFilters.minPrice);
      setMaxPrice(urlFilters.maxPrice);
      setPostedSince(urlFilters.postedSince);
      setAmenities(urlFilters.amenities);
      setNearbyPlaces(urlFilters.nearbyPlaces);
      setIsFeatured(Boolean(urlFilters.isFeatured));
      setIsPremium(Boolean(urlFilters.isPremium));
      setShowAdvancedFilters(urlFilters.showAdvancedFilters);
      setAppliedFilters(urlFilters);
    }
  }, [router?.isReady, router?.query?.filters, initializeFiltersFromURL]);

  // Container style for the map
  const containerStyle = {
    width: "100%",
    height: "100%",
    borderRadius: "0.5rem",
  };

  // Map center — focused location/country, else web-settings default (or null if unset).
  const defaultCenter = useMemo(() => {
    if (focusCenter) return focusCenter;
    const lat = Number(webSettings?.latitude);
    const lng = Number(webSettings?.longitude);
    if (
      webSettings?.latitude != null &&
      webSettings?.longitude != null &&
      Number.isFinite(lat) &&
      Number.isFinite(lng)
    ) {
      return { lat, lng };
    }
    return null;
  }, [focusCenter, webSettings]);

  // Analytic ne/sw bounds for the focus, until the live map viewport replaces it.
  const locationBounds = useMemo(() => {
    if (!focusCenter || !focusRadiusKm) return null;
    const latDelta = focusRadiusKm / 111;
    const lngDelta = focusRadiusKm / (111 * Math.max(Math.cos((focusCenter.lat * Math.PI) / 180), 0.000001));
    return {
      north_east: { lat: focusCenter.lat + latDelta, lng: focusCenter.lng + lngDelta },
      south_west: { lat: focusCenter.lat - latDelta, lng: focusCenter.lng - lngDelta },
    };
  }, [focusCenter, focusRadiusKm]);

  // Map icon configuration
  const iconConfig = useMemo(() => {
    if (!mapIcon?.src) return null;
    return {
      url: mapIcon.src,
      width: 33,
      height: 48,
    };
  }, [mapIcon?.src]);

  // Leaflet has no `bounds_changed`/`addListener` API (Google-only), so LeafletPropertyOnMapView reports viewport changes through this callback instead — same normalized {north_east, south_west} shape as the Google effect below, so fetchProperties doesn't care which provider is active.
  const handleBoundsChange = useCallback((newBounds) => {
    setBounds(newBounds);
  }, []);

  // Handle marker click on map
  const handleMarkerClick = (property) => {
    isProgrammaticMoveRef.current = true;
    scheduleProgrammaticMoveClear();
    setSelectedProperty(property);
  };

  useEffect(() => {
    return () => {
      if (programmaticMoveTimeoutRef.current) clearTimeout(programmaticMoveTimeoutRef.current);
    };
  }, []);

  // Handle info window close
  const handleInfoWindowClose = () => {
    setSelectedProperty(null);
  };

  // Load callback function for map
  const onLoad = useCallback((map) => {
    setMap(map);
    setIsMapLoaded(true);
  }, []);

  // Unload callback function for map
  const onUnload = useCallback(() => {
    setMap(null);
    setIsMapLoaded(false);
  }, []);

  // GoogleMap `center`/`zoom` only set the initial view — pan/zoom live on focus change.
  useEffect(() => {
    if (!map || !focusCenter || !defaultCenter) return;
    if (typeof map.panTo === 'function') map.panTo(defaultCenter);
    if (typeof map.setZoom === 'function') map.setZoom(focusZoom);
  }, [map, focusCenter, defaultCenter, focusZoom]);

  // Track the visible map viewport (area-bound search). `bounds_changed` fires continuously while dragging/zooming, so the bounds read is debounced 800ms after the last change — fires once interaction stops, not per frame.
  useEffect(() => {
    if (!map) return;

    hasMapIdledOnceRef.current = false;
    const listener = map.addListener("bounds_changed", () => {
      // Skip the initial `bounds_changed` fired right after load/center — already covered by the mount-triggered fetch below.
      if (!hasMapIdledOnceRef.current) {
        hasMapIdledOnceRef.current = true;
        return;
      }

      // Skip the auto-pan Google fires from opening a marker's InfoWindow — not a user-driven viewport change. Extend the ignore window, since this pan may still be settling (e.g. a second re-pan once the InfoWindow's image loads and resizes it).
      if (isProgrammaticMoveRef.current) {
        scheduleProgrammaticMoveClear();
        return;
      }

      if (boundsDebounceRef.current) {
        clearTimeout(boundsDebounceRef.current);
      }
      boundsDebounceRef.current = setTimeout(() => {
        const mapBounds = map.getBounds();
        if (!mapBounds) return;
        const northEast = mapBounds.getNorthEast();
        const southWest = mapBounds.getSouthWest();
        setBounds({
          north_east: { lat: northEast.lat(), lng: northEast.lng() },
          south_west: { lat: southWest.lat(), lng: southWest.lng() },
        });
      }, 800);
    });

    return () => {
      if (window.google?.maps?.event) {
        window.google.maps.event.removeListener(listener);
      }
      if (boundsDebounceRef.current) {
        clearTimeout(boundsDebounceRef.current);
      }
    };
  }, [map]);

  // Shared filter encoder — same base64 shape PropertyList.jsx produces, used both for the address-bar URL and the API `filters` param, so there's one source of truth instead of two manual builders.
  const encodeFilters = useCallback((f) => generateBase64FilterUrl({
    property_type: f.propertyType === 'All' ? '' : f.propertyType,
    category_id: f.selectedCategory,
    city: f.city,
    state: f.state,
    country: f.country,
    min_price: f.minPrice,
    max_price: f.maxPrice,
    posted_since: f.postedSince,
    keywords: f.keywords,
    amenities: f.amenities,
    nearbyPlaces: f.nearbyPlaces,
    promoted: f.isFeatured ?? f.promoted,
    is_premium: f.isPremium ?? f.is_premium,
    bounds: f.bounds,
  }), []);

  // Updates URL with current filter state, base64-encoded the same way Search.jsx does.
  const updateURLWithFilters = useCallback((newFilters) => {
    if (!router?.isReady) return;

    const base64Filters = encodeFilters(newFilters);

    try {
      if (base64Filters) {
        const encodedFilters = encodeURIComponent(base64Filters);
        router.push(
          {
            pathname: `/properties-on-map/`,
            query: { filters: encodedFilters, lang },
          },
          `/properties-on-map/?filters=${encodedFilters}&lang=${lang}`
        );
      } else {
        router.push(
          {
            pathname: `/properties-on-map/`,
            query: { lang },
          },
          `/properties-on-map/?lang=${lang}`
        );
      }
    } catch (error) {
      console.error("Error updating URL with filters:", error);
    }
  }, [router, lang, encodeFilters]);

  // Built from appliedFilters (not live SearchBox state) + bounds, so filter apply or map pan reactively refetches via queryKey change.
  const apiParams = {
    filters: encodeFilters({ ...appliedFilters, bounds: bounds || locationBounds }),
  };

  const propertyOnMapQuery = useQuery(propertyOnMapQueryDef(apiParams, { activeLanguage: language, activeCountryId }));

  // Backend returns every property within the current bounds in one response — no offset/limit pagination to slice client-side. Slicing here previously fed the map a partial list, hiding markers (e.g. rent properties) that fell outside the first page.
  const properties = propertyOnMapQuery.data?.data || [];

  // Sort properties
  const handleSortChange = (value) => {
    setSortBy(value);
    // Implement sorting logic here if needed
  };

  // SearchBox handlers - only update local state, not URL
  const handlePropertyTypeChange = (value) => {
    setPropertyType(value);
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(parseInt(value));
  };

  const handleKeywordsChange = (value) => {
    setKeywords(value);
  };

  const handleCityChange = (value) => {
    setCity(value);
  };

  const handleStateChange = (value) => {
    setState(value);
  };

  const handleCountryChange = (value) => {
    setCountry(value);
  };

  const handleShowAdvancedFiltersChange = (value) => {
    setShowAdvancedFilters(value);
  };

  const handleApplyFilters = () => {
    // Prevent default form submission behavior
    setShowAdvancedFilters(false);

    const filtersToApply = {
      propertyType,
      selectedCategory,
      keywords,
      city,
      state,
      country,
      minPrice,
      maxPrice,
      postedSince,
      amenities,
      nearbyPlaces,
      isFeatured,
      isPremium,
    };

    // Deliberately does NOT setAppliedFilters here — the URL-driven effect above is the only thing that sets appliedFilters. Doing it here too would double-fetch (once immediately, once when router.push lands) — same bug already fixed in PropertyList.jsx/ProjectListing.jsx/ViewAllPropertyListing.jsx/ViewAllProjectListing.jsx.
    updateURLWithFilters({
      ...filtersToApply,
      showAdvancedFilters: false
    });
  };

  // PropertySideFilter seeds its own state from this and resets whenever the object identity
  // changes, so it has to stay memoized or every keystroke elsewhere would wipe the sheet.
  // Shape matches what that component reads, including the "1"/"" promoted/is_premium strings.
  const sideFilterCurrentFilters = useMemo(() => ({
    keywords,
    property_type: propertyType === 'All' ? '' : propertyType,
    category_id: selectedCategory || '',
    city,
    state,
    country,
    min_price: minPrice,
    max_price: maxPrice,
    posted_since: postedSince === 'anytime' ? '' : postedSince,
    amenities,
    nearbyPlaces,
    promoted: isFeatured ? "1" : "",
    is_premium: isPremium ? "1" : "",
  }), [keywords, propertyType, selectedCategory, city, state, country, minPrice, maxPrice, postedSince, amenities, nearbyPlaces, isFeatured, isPremium]);

  // PropertySideFilter strips empty values from its payload, so every field needs a fallback.
  const handleSideFilterApply = (filters) => {
    const next = {
      propertyType: filters.property_type || 'All',
      selectedCategory: filters.category_id || '',
      keywords: filters.keywords || '',
      city: filters.city || '',
      state: filters.state || '',
      country: filters.country || '',
      minPrice: filters.min_price || '',
      maxPrice: filters.max_price || '',
      postedSince: filters.posted_since || 'anytime',
      amenities: filters.amenities || [],
      nearbyPlaces: filters.nearbyPlaces || [],
      isFeatured: Boolean(filters.promoted),
      isPremium: filters.is_premium === "1",
    };

    setPropertyType(next.propertyType);
    setSelectedCategory(next.selectedCategory);
    setKeywords(next.keywords);
    setCity(next.city);
    setState(next.state);
    setCountry(next.country);
    setMinPrice(next.minPrice);
    setMaxPrice(next.maxPrice);
    setPostedSince(next.postedSince);
    setAmenities(next.amenities);
    setNearbyPlaces(next.nearbyPlaces);
    setIsFeatured(next.isFeatured);
    setIsPremium(next.isPremium);
    setShowAdvancedFilters(false);

    // Same as handleApplyFilters: the URL-driven effect owns appliedFilters, so don't set it here.
    updateURLWithFilters({ ...next, showAdvancedFilters: false });
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      propertyType: 'All',
      selectedCategory: '',
      keywords: '',
      city: '',
      state: '',
      country: '',
      minPrice: '',
      maxPrice: '',
      postedSince: 'anytime',
      amenities: [],
      nearbyPlaces: [],
      isFeatured: false,
      isPremium: false,
      showAdvancedFilters: false
    };
    setPropertyType(clearedFilters.propertyType);
    setSelectedCategory(clearedFilters.selectedCategory);
    setKeywords(clearedFilters.keywords);
    setCity(clearedFilters.city);
    setState(clearedFilters.state);
    setCountry(clearedFilters.country);
    setMinPrice(clearedFilters.minPrice);
    setMaxPrice(clearedFilters.maxPrice);
    setPostedSince(clearedFilters.postedSince);
    setAmenities(clearedFilters.amenities);
    setNearbyPlaces(clearedFilters.nearbyPlaces);
    setIsFeatured(false);
    setIsPremium(false);
    setShowAdvancedFilters(clearedFilters.showAdvancedFilters);
    // Deliberately does NOT setAppliedFilters — same reasoning as handleApplyFilters above.

    router.push(
      {
        pathname: `/properties-on-map/`,
        query: { lang },
      },
      `/properties-on-map/?lang=${lang}`
    );
  };
  return (
    <div className="min-h-screen">
      <NewBreadcrumb
        title={t("propertiesOnMap")}
        items={[{ href: "/properties-on-map", label: t("propertiesOnMap") }]}
      />

      {/* Search Box with props */}
      <div className="shadow-soft-md">
        <SearchBox
          externalSmartFilters
          propertyType={propertyType}
          selectedCategory={selectedCategory}
          keywords={keywords}
          city={city}
          state={state}
          country={country}
          minPrice={minPrice}
          maxPrice={maxPrice}
          showAdvancedFilters={showAdvancedFilters}
          onPropertyTypeChange={handlePropertyTypeChange}
          onCategoryChange={handleCategoryChange}
          onKeywordsChange={handleKeywordsChange}
          onCityChange={handleCityChange}
          onStateChange={handleStateChange}
          onCountryChange={handleCountryChange}
          onShowAdvancedFiltersChange={handleShowAdvancedFiltersChange}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
          className="xl:!px-0"
        />
      </div>

      {/* Smart Filters opens the full side filter — a bottom sheet on phones, a sidebar above that */}
      <Sheet open={showAdvancedFilters} onOpenChange={setShowAdvancedFilters}>
        <SheetContent
          side={isMobile ? "bottom" : (isRtl ? "left" : "right")}
          className={`flex flex-col !p-0 [&>button]:hidden ${isMobile ? "h-[85vh] w-full rounded-t-2xl" : "h-full w-full"}`}
        >
          <div className="h-full overflow-y-auto no-scrollbar p-2">
            <PropertySideFilter
              showBorder={false}
              onFilterApply={handleSideFilterApply}
              handleClearFilter={handleClearFilters}
              currentFilters={sideFilterCurrentFilters}
              isMobileSheet={showAdvancedFilters}
              setIsFilterSheetOpen={setShowAdvancedFilters}
              // Bottom sheet has no side room; the sidebar opens from the right, so pickers go left.
              popoverSide={isMobile ? "top" : "left"}
              // The Smart Filters button opened this, so skip the duplicate search-row fields
              // and the second Smart Filters toggle inside.
              smartFiltersOnly
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content - Map and Property Listings */}
      <div className="">
        <div className="container mx-auto px-4 mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => setShowSplitClusterMap((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-soft-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showSplitClusterMap ? "Standard Map View" : "Interactive Cluster & Compare Map"}
          </button>
        </div>
        {showSplitClusterMap && (
          <div className="container mx-auto px-4 mb-6">
            <SplitScreenMapSearch initialCity={city || ""} />
          </div>
        )}
        <div className="flex flex-col gap-6 xl:flex-row">
          {/* Map Section - Left side on desktop */}
          <div className="h-[500px] xl:h-[1318px] w-full overflow-hidden rounded-2xl xl:rounded-none border border-border shadow-card xl:min-w-[52%] 2xl:min-w-[57%] relative">
            <PropertyOnMapView
              containerStyle={containerStyle}
              defaultCenter={defaultCenter}
              zoom={focusZoom}
              onLoad={onLoad}
              onUnload={onUnload}
              isMapLoaded={isMapLoaded}
              selectedProperty={selectedProperty}
              handleMarkerClick={handleMarkerClick}
              handleInfoWindowClose={handleInfoWindowClose}
              iconConfig={iconConfig}
              data={properties}
              isInteractive={true}
              onBoundsChange={handleBoundsChange}
              programmaticMoveRef={isProgrammaticMoveRef}
              extendProgrammaticMove={scheduleProgrammaticMoveClear}
            />
          </div>

          {/* Property Listings - Right side on desktop */}
          <div className="container px-3  mt-10">
            {/* Heading and Sort */}
            <div className="h-full w-full">

              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                  {t("propertylisting")}
                </h2>
              </div>
                {/* <div className="flex items-center">
                <span className="mr-2 text-sm">{t("sortBy")}:</span>
                <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="h-9 w-[140px]">
                <SelectValue placeholder={t("default")} />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="default">{t("default")}</SelectItem>
                <SelectItem value="price_low">
                {t("priceLowToHigh")}
                </SelectItem>
                <SelectItem value="price_high">
                {t("priceHighToLow")}
                </SelectItem>
                    <SelectItem value="newest">{t("newest")}</SelectItem>
                    </SelectContent>
                    </Select>
              </div> */}

              {/* Property Cards */}
              <div className="md:max-h-[1260px] w-full xl:max-w-[620px] items-center justify-center md:justify-normal overflow-y-auto lg:me-[50px] xl:me-[140px]">
                {propertyOnMapQuery.isLoading ? (
                  // Loading skeletons
                  <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <PropertyCardSkeleton key={index} />
                    ))}
                  </div>
                ) : properties.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-2">
                    {properties.map((property, index) => (
                      <div
                        key={index}
                        className={`flex justify-center`}
                        onClick={() => handleMarkerClick(property)}
                      >
                        <MapPropertyCard property={property} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <p className="text-muted-foreground">{t("noPropertiesFound")}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertiesOnMap;
