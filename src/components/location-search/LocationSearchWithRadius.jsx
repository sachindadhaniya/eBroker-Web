"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { GoogleMap, Marker, Circle } from "@react-google-maps/api";
import CustomLocationAutocomplete from "./CustomLocationAutocomplete";
import { useDispatch, useSelector } from "react-redux";
import { setLocationAction, clearLocationAction } from "@/redux/slices/locationSlice";
import toast from "react-hot-toast";
import { useTranslation } from "@/components/context/TranslationContext";
import { parsePlaceDetails, extractAddressParts } from "@/utils/googlePlaces";
import { getMapDetailsApi } from "@/api/apiRoutes";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { MdOutlineMyLocation } from "react-icons/md";
import { isOpenStreetMapProvider } from "@/utils/mapProvider";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

const LeafletMapView = dynamic(() => import("../maps/LeafletMapView"), { ssr: false });

const mapContainerStyle = {
    width: "100%",
    height: "100%",
    borderRadius: "0.5rem",
};

const getDefaultCoords = (webSettings) => {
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
};

const LocationSearchWithRadius = ({ isOpen, onClose }) => {
    const t = useTranslation();
    const dispatch = useDispatch();
    const isMobile = useIsMobile();
    const isRtl = useSSRSafeIsRTL();
    const webSettings = useSelector(state => state.WebSetting?.data);
    const useOpenStreetMaps = isOpenStreetMapProvider(webSettings);
    const systemSettings = webSettings || {};
    const currentLocation = useSelector(state => state.location);
    const activeCountry = useSelector(state => state.CountrySettings?.active_country);
    const minRadius = systemSettings?.min_radius ?? 0;
    const maxRadius = systemSettings?.max_radius ?? 50;

    const [hasLocation, setHasLocation] = useState(false);
    const [isFetchingAddress, setIsFetchingAddress] = useState(false);
    const [searchInput, setSearchInput] = useState("");
    const [radius, setRadius] = useState(minRadius);
    const [mapKey, setMapKey] = useState(0);
    const [isUserTyping, setIsUserTypingState] = useState(false);
    // Mirrored in a ref so async callbacks (find-my-location, map click, marker drag) read the latest value instead of a stale closure.
    const isUserTypingRef = useRef(false);
    const setIsUserTyping = (value) => {
        isUserTypingRef.current = value;
        setIsUserTypingState(value);
    };
    const defaultCoords = getDefaultCoords(webSettings);
    const [location, setLocation] = useState(
        defaultCoords ? { lat: defaultCoords.lat, lng: defaultCoords.lng, radius: minRadius } : null
    );
    const [address, setAddress] = useState("");
    const [showTooltip, setShowTooltip] = useState(false);
    const [tooltipPosition, setTooltipPosition] = useState("0%");
    const [selectedLocation, setSelectedLocation] = useState(
        currentLocation ||
        (defaultCoords
            ? {
                lat: defaultCoords.lat,
                lng: defaultCoords.lng,
                address: "",
                city: "",
                state: "",
                country: "",
                radius: minRadius
            }
            : null)
    );
    const [map, setMap] = useState(null);
    const sliderRef = useRef(null);
    const mapRef = useRef(null);
    const tooltipRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const [mapType, setMapType] = useState("roadmap");
    const [isGoogleReady, setIsGoogleReady] = useState(false);
    const [mapZoom, setMapZoom] = useState(12);

    const updateSliderUI = (value) => {
        if (!sliderRef.current) return;

        const percent = ((value - minRadius) / (maxRadius - minRadius)) * 100;

        // Set the progress percentage - CSS handles the direction
        sliderRef.current.style.setProperty("--range-progress", `${percent}%`);

        if (tooltipRef.current) {
            const sliderWidth = sliderRef.current.offsetWidth;
            const thumbWidth = 20;

            // Calculate tooltip position based on text direction
            let left;
            if (isRtl) {
                // For RTL, position from right side
                left = ((100 - percent) / 100) * (sliderWidth - thumbWidth) + thumbWidth / 2;
            } else {
                // For LTR, position from left side (original logic)
                left = (percent / 100) * (sliderWidth - thumbWidth) + thumbWidth / 2;
            }

            tooltipRef.current.style.left = `${left}px`;
        }
    };

    // API-based reverse geocoding for address lookup
    async function fetchAddressFromCoordinates(lat, lng) {
        setIsFetchingAddress(true);
        const numLat = Number(lat);
        const numLng = Number(lng);
        const hasValidCoords = !isNaN(numLat) && !isNaN(numLng);
        const coordFallback = hasValidCoords ? `${numLat.toFixed(6)}, ${numLng.toFixed(6)}` : `${lat ?? ""}, ${lng ?? ""}`.trim();
        try {
            const response = await getMapDetailsApi({
                latitude: lat.toString(),
                longitude: lng.toString(),
                place_id: ""
            });

            const parsedDetails = response?.error === false
                ? parsePlaceDetails(response?.data, useOpenStreetMaps)
                : null;

            if (parsedDetails) {
                const formattedAddress = parsedDetails.formattedAddress || coordFallback;

                setAddress(formattedAddress);
                // Only update searchInput if user is not actively typing
                if (!isUserTypingRef.current) {
                    setSearchInput(formattedAddress);
                }

                const { city, state, country } = extractAddressParts(parsedDetails.addressComponents);

                // Backend snaps out-of-country points to the nearest allowed location — its returned lat/lng is authoritative when snapped.
                const resolvedLat = parsedDetails.snapped && !isNaN(parsedDetails.latitude) ? parsedDetails.latitude : parseFloat(lat);
                const resolvedLng = parsedDetails.snapped && !isNaN(parsedDetails.longitude) ? parsedDetails.longitude : parseFloat(lng);

                if (parsedDetails.snapped) {
                    toast(`${t("locationSnappedToCountry")} ${parsedDetails.snappedCountryName}`.trim());
                    setLocation({ lat: resolvedLat, lng: resolvedLng, radius });
                    if (!useOpenStreetMaps && (map || mapRef.current)) {
                        const mapInstance = map || mapRef.current;
                        mapInstance.panTo({ lat: resolvedLat, lng: resolvedLng });
                    }
                }

                const locationData = {
                    lat: resolvedLat,
                    lng: resolvedLng,
                    address: formattedAddress,
                    city,
                    state,
                    country,
                    place_id: parsedDetails.placeId || "",
                    radius: radius
                };

                setSelectedLocation(locationData);
                setHasLocation(true);
                return locationData;
            } else {
                // Fallback to coordinates if API fails
                const fallbackAddress = coordFallback;
                setAddress(fallbackAddress);
                // Only update searchInput if user is not actively typing
                if (!isUserTypingRef.current) {
                    setSearchInput(fallbackAddress);
                }
                setSelectedLocation({
                    lat,
                    lng,
                    address: fallbackAddress,
                    city: "",
                    state: "",
                    country: "",
                    radius: radius
                });
                setHasLocation(true);
            }
        } catch (error) {
            console.error("Error fetching address from coordinates:", error?.message);
            setIsUserTyping(false);
        } finally {
            setIsFetchingAddress(false);
        }
    }

    // Handle place selection from custom autocomplete
    const handlePlaceSelect = (placeData, placeDetails) => {
        if (placeData) {
            const lat = placeData.latitude;
            const lng = placeData.longitude;
            const { city, state, country } = extractAddressParts(placeData.address_components);

            setLocation({ lat, lng, radius });
            setAddress(placeData.formatted_address);
            setSearchInput(placeData.formatted_address);
            setSelectedLocation({ lat, lng, address: placeData.formatted_address, city, state, country, radius });
            setHasLocation(true);
            // Reset typing state since place was selected
            setIsUserTyping(false);

            if (!useOpenStreetMaps && (map || mapRef.current)) {
                const mapInstance = map || mapRef.current;
                mapInstance.panTo({ lat, lng });
                mapInstance.setZoom(14);
            }
        }
    };

    // Map click handler
    const handleMapClick = async (event) => {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();

        // Update location state immediately
        setLocation({ lat, lng, radius });
        setHasLocation(true);

        // Fetch address details using the API
        await fetchAddressFromCoordinates(lat, lng);

        // Update map center to clicked position
        if (!useOpenStreetMaps && (map || mapRef.current)) {
            const mapInstance = map || mapRef.current;
            mapInstance.panTo({ lat, lng });
        }
    };

    // Marker drag handler
    const handleMarkerDragEnd = async (event) => {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();

        // Update location state immediately
        setLocation({ lat, lng, radius });
        setHasLocation(true);

        // Fetch address details using the API
        await fetchAddressFromCoordinates(lat, lng);

        // Update map center to marker position
        if (map || mapRef.current) {
            const mapInstance = map || mapRef.current;
            mapInstance.panTo({ lat, lng });
        }
    };

    // Find my location handler
    // const handleFindMyLocation = () => {
    //     if (navigator.geolocation) {
    //         navigator.geolocation.getCurrentPosition(
    //             async (position) => {
    //                 const lat = position.coords.latitude;
    //                 const lng = position.coords.longitude;

    //                 // Update location state immediately
    //                 setLocation({ lat, lng });

    //                 // Fetch address details using the API
    //                 await fetchAddressFromCoordinates(lat, lng);

    //                 // Update map view
    //                 if (map || mapRef.current) {
    //                     const mapInstance = map || mapRef.current;
    //                     mapInstance.panTo({ lat, lng });
    //                     mapInstance.setZoom(14);
    //                 }
    //             },
    //             () => {
    //                 toast.error(t("locationAccessDenied"));
    //             },
    //             {
    //                 enableHighAccuracy: true,
    //                 timeout: 10000,
    //                 maximumAge: 0,
    //             },
    //         );
    //     } else {
    //         toast.error(t("geolocationNotSupported"));
    //     }
    // };
    const handleFindMyLocation = async () => {
        if (!("geolocation" in navigator)) {
            toast.error(t("geolocationNotSupported"));
            return;
        }

        try {
            // 1️⃣ Check permission explicitly
            if ("permissions" in navigator) {
                const status = await navigator.permissions.query({ name: "geolocation" });

                if (status.state === "denied") {
                    toast.error(t("locationAccessDenied"));
                    return;
                }
            }

            // 2️⃣ Get position as Promise
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                });
            });

            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // 3️⃣ Reset typing state so fetchAddressFromCoordinates updates the search input
            setIsUserTyping(false);

            // 4️⃣ Update state
            setLocation({ lat, lng, radius });

            await fetchAddressFromCoordinates(lat, lng);

            // 5️⃣ Update map
            if (!useOpenStreetMaps && (map || mapRef.current)) {
                const mapInstance = map || mapRef.current;
                mapInstance.panTo({ lat, lng });
                mapInstance.setZoom(14);
            }
        } catch (error) {
            // 6️⃣ Only show toast for REAL permission denial
            if (error?.code === 1) {
                toast.error(t("locationAccessDenied"));
            } else {
                console.warn("Temporary geolocation failure:", error);
                toast.error(t("locationUnavailable"));
            }
        }
    };

    // Slider change handler
    // const handleRadiusChange = (e) => {
    //     setRadius(Number(e.target.value));
    //     setTooltipPosition(calculateTooltipPosition(e.target.value));
    // };

    // Clear handler
    const handleClear = () => {
        // Dispatch clearLocationAction to reset Redux location state to empty
        dispatch(clearLocationAction());

        // Reset local component state
        const coords = getDefaultCoords(webSettings);
        setLocation(coords ? { lat: coords.lat, lng: coords.lng, radius: minRadius } : null);
        setSelectedLocation(
            coords
                ? {
                    lat: coords.lat,
                    lng: coords.lng,
                    address: "",
                    city: "",
                    state: "",
                    country: "",
                    radius: minRadius
                }
                : null
        );
        setSearchInput("");
        setAddress("");
        setHasLocation(false);
        setRadius(minRadius);
        setShowTooltip(false);
        setIsUserTyping(false);
        updateSliderUI(minRadius);

        // Close the dialog
        onClose();
    };

    // Save handler
    const handleSaveLocation = async () => {
        if (!hasLocation || !selectedLocation.lat || !selectedLocation.lng || !selectedLocation.address) {
            toast.error(t("pleaseSelectLocation"));
            return;
        }

        try {
            const locationData = {
                formatted_address: selectedLocation.address || '',
                latitude: selectedLocation.lat,
                longitude: selectedLocation.lng,
                city: selectedLocation.city || '',
                state: selectedLocation.state || '',
                country: selectedLocation.country || '',
                radius: radius
            };

            // Save the location data
            dispatch(setLocationAction(locationData));
            onClose();
        } catch (error) {
            console.error('Error saving location:', error);
            toast.error(t("locationSaveError"));
        }
    };

    useEffect(() => {
        if (useOpenStreetMaps) return;

        const updateGoogleReady = () => {
            setIsGoogleReady(Boolean(window.google?.maps));
        };

        updateGoogleReady();
        const interval = setInterval(updateGoogleReady, 100);
        return () => clearInterval(interval);
    }, [useOpenStreetMaps]);

    // Decide the map's default center/zoom in priority order: 1) an explicitly saved user location, 2) the active country's center (resolved by Header when the country dropdown changes), 3) the website's default lat/lng.
    useEffect(() => {
        if (!isOpen) return;

        // Google Maps' center prop only takes effect on the map's initial mount, not later prop changes — every other location-setting handler here (handlePlaceSelect, handleMapClick, fetchAddressFromCoordinates) already pans imperatively for that reason. This effect used to only update local state, leaving the map graphic stuck while the search input and header showed the correct saved location.
        const panTo = (lat, lng, zoom) => {
            if (useOpenStreetMaps) return;
            const mapInstance = map || mapRef.current;
            if (!mapInstance) return;
            mapInstance.panTo({ lat, lng });
            mapInstance.setZoom(zoom);
        };

        if (currentLocation?.latitude && currentLocation?.longitude && (currentLocation?.formatted_address || currentLocation?.city)) {
            const lat = parseFloat(currentLocation.latitude);
            const lng = parseFloat(currentLocation.longitude);
            setLocation({ lat, lng, radius: currentLocation.radius || minRadius });
            setSelectedLocation({
                lat,
                lng,
                address: currentLocation.formatted_address || "",
                city: currentLocation.city || "",
                state: currentLocation.state || "",
                country: currentLocation.country || "",
                radius: currentLocation.radius || minRadius
            });
            setSearchInput(currentLocation.formatted_address || "");
            setHasLocation(true);
            setMapZoom(14);
            panTo(lat, lng, 14);
            return;
        }

        setHasLocation(false);

        if (activeCountry?.id && activeCountry?.latitude && activeCountry?.longitude) {
            const lat = Number(activeCountry.latitude);
            const lng = Number(activeCountry.longitude);
            setLocation({ lat, lng, radius: minRadius });
            setSelectedLocation({
                lat,
                lng,
                address: "",
                city: "",
                state: "",
                country: activeCountry.name || "",
                radius: minRadius
            });
            setSearchInput("");
            setMapZoom(5);
            panTo(lat, lng, 5);
            return;
        }

        const coords = getDefaultCoords(webSettings);
        setLocation(coords ? { lat: coords.lat, lng: coords.lng, radius: minRadius } : null);
        setSelectedLocation(
            coords
                ? {
                    lat: coords.lat,
                    lng: coords.lng,
                    address: "",
                    city: "",
                    state: "",
                    country: "",
                    radius: minRadius
                }
                : null
        );
        setSearchInput("");
        setMapZoom(12);
        if (coords) {
            panTo(coords.lat, coords.lng, 12);
        }
    }, [currentLocation, activeCountry, webSettings, isOpen, minRadius, useOpenStreetMaps, map]);

    useEffect(() => {
        if (isOpen) {
            // Increment key every time the dialog opens so LeafletMapView fully remounts on a fresh DOM node, preventing the _leaflet_events crash.
            setMapKey(prev => prev + 1);

            const radiusValue = currentLocation?.radius || minRadius;
            setRadius(radiusValue);
            // Use setTimeout to ensure DOM elements are ready
            setTimeout(() => {
                updateSliderUI(radiusValue);
            }, 0);
        }
    }, [isOpen, currentLocation?.radius, minRadius]);

    // Additional effect to ensure slider UI is updated when modal content is rendered
    useEffect(() => {
        if (isOpen && sliderRef.current) {
            updateSliderUI(radius);
        }
    }, [isOpen, radius]);

    // Prevent autocomplete input from auto-focusing on mobile when modal opens
    useEffect(() => {
        if (isOpen && isMobile) {
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                const autocompleteInput = document.querySelector('input[placeholder*="' + t("enterLocation") + '"]');
                if (autocompleteInput) {
                    autocompleteInput.blur();
                    // Clear any user interaction flags when modal opens
                    delete autocompleteInput.dataset.userClicked;
                }
            }, 100);
        }
    }, [isOpen, isMobile, t]);

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
        }
    };

    // Handle search input changes while tracking typing state
    const handleSearchInputChange = (e) => {
        setIsUserTyping(true);
        const val = e.target.value;
        setSearchInput(val);
        if (!val.trim()) {
            setHasLocation(false);
            setAddress("");
            setSelectedLocation(prev => ({
                ...prev,
                address: "",
                city: "",
                state: "",
                country: ""
            }));
        }

        // Clear typing state after user stops typing
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
            setIsUserTyping(false);
        }, 1000); // 1 second delay after stopping typing
    };

    const handleRadiusChange = (e) => {
        const value = Number(e.target.value);
        setRadius(value);
        updateSliderUI(value);
    };

    useEffect(() => {
        updateSliderUI(radius);
        const handleResize = () => updateSliderUI(radius);
        window.addEventListener("resize", handleResize);
        return () => {
            window.removeEventListener("resize", handleResize);
            // Cleanup typing timeout
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, [radius, minRadius, maxRadius]);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            // Only close if explicitly clicking outside or pressing escape
            if (!open) {
                onClose();
            }
        }}>
            <DialogContent
                className="md:max-w-2xl p-0 rounded-2xl bg-card text-card-foreground border-border max-h-screen overflow-y-auto custom-scrollbar"
                onPointerDownOutside={(e) => {
                    // Prevent closing when clicking on the autocomplete dropdown
                    if (e.target.closest('.pac-container')) {
                        e.preventDefault();
                    }
                }}
                onOpenAutoFocus={(e) => {
                    // Prevent auto-focus on mobile devices to avoid keyboard popup
                    if (isMobile) {
                        e.preventDefault();
                    }
                }}>
                <DialogHeader className={`text-start space-y-4 px-5 pt-5 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <DialogTitle>{t("selectLocation")}</DialogTitle>
                    <DialogDescription className="mt-2">
                        {t("locationDescription")}
                    </DialogDescription>
                </DialogHeader>

                <div className="p-4">
                    {/* Search and Find My Location */}
                    <div className="flex justify-center bg-muted/60 items-center border border-border rounded-xl p-1.5 mb-4 relative z-[9999]">
                        <div className="w-full">
                            <CustomLocationAutocomplete
                                value={searchInput}
                                onChange={handleSearchInputChange}
                                onPlaceSelect={handlePlaceSelect}
                                placeholder={t("enterLocation")}
                                className="w-full flex-grow rounded-s-xl bg-transparent text-foreground placeholder:text-muted-foreground px-2.5 py-2 focus:outline-none border-0"
                                showFindMyLocation={false}
                                debounceMs={1000}
                                maxResults={10}
                                inputProps={{
                                    onKeyDown: handleKeyPress,
                                    onClick: (e) => e.stopPropagation(),
                                    autoFocus: false,
                                    autoComplete: "off",
                                    onFocus: (e) => {
                                        // Mark user as actively typing when focused
                                        setIsUserTyping(true);
                                        // Prevent focus on mobile devices unless explicitly clicked
                                        if (isMobile && !e.target.dataset.userClicked) {
                                            e.target.blur();
                                        }
                                    },
                                    onBlur: (e) => {
                                        // Clear typing state when input loses focus
                                        setTimeout(() => setIsUserTyping(false), 100);
                                    },
                                    onMouseDown: (e) => {
                                        // Mark that user explicitly clicked the input
                                        e.target.dataset.userClicked = "true";
                                    },
                                    onTouchStart: (e) => {
                                        // Mark that user explicitly touched the input
                                        e.target.dataset.userClicked = "true";
                                    }
                                }}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleFindMyLocation}
                            disabled={isFetchingAddress}
                            className={`flex items-center text-nowrap justify-center px-3 py-2 primaryBg text-white rounded-xl hover:opacity-90 gap-2 font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isFetchingAddress ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            <MdOutlineMyLocation className={`fill-white ${isFetchingAddress ? 'animate-pulse' : ''}`} />
                            {!isMobile ? t("findMyLocation") : null}
                        </button>
                    </div>

                    {/* Map */}
                    <div className="mb-4">
                        <div className="relative rounded-2xl border border-border overflow-hidden h-[13rem] md:h-[21rem]" >
                            {isFetchingAddress && (
                                <div className="absolute top-3 end-3 z-[1000] flex items-center justify-center h-8 md:w-10 w-8 md:h-10 rounded-full bg-card/90 shadow-soft-md backdrop-blur-sm border border-border pointer-events-none">
                                    <svg className="animate-spin h-4 md:h-6 w-4 md:w-6 primaryColor" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            )}
                            {useOpenStreetMaps ? (
                                <LeafletMapView
                                    key={mapKey}
                                    containerStyle={mapContainerStyle}
                                    center={location}
                                    zoom={mapZoom}
                                    radiusKm={hasLocation ? radius : 0}
                                    circleColor={webSettings?.system_color}
                                    markerDraggable
                                    showMarker={hasLocation}
                                    onClick={handleMapClick}
                                    onMarkerDragEnd={handleMarkerDragEnd}
                                />
                            ) : !isGoogleReady ? (
                                <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">
                                    {t("loading")}
                                </div>
                            ) : !(selectedLocation?.lat != null && selectedLocation?.lng != null) && !(location?.lat != null && location?.lng != null) ? (
                                <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">
                                    Location not set. Search above to view the map.
                                </div>
                            ) : (
                                <GoogleMap
                                    key={mapKey}
                                    mapContainerStyle={mapContainerStyle}
                                    center={selectedLocation || location}
                                    zoom={mapZoom}
                                    onLoad={(map) => {
                                        mapRef.current = map;
                                        setMap(map);
                                        setMapType(map.getMapTypeId()); // initial type
                                    }}
                                    onClick={handleMapClick}
                                    options={{
                                        draggable: true,
                                        fullscreenControl: false,
                                        cameraControl: false,
                                        streetViewControl: false
                                    }}
                                    onMapTypeIdChanged={() => {
                                        if (mapRef.current) {
                                            setMapType(mapRef.current.getMapTypeId());
                                        }
                                    }}

                                >
                                    {hasLocation ? (
                                        <>
                                            <Marker
                                                position={location}
                                                draggable={true}
                                                onDragEnd={handleMarkerDragEnd}
                                            />
                                            <Circle
                                                center={location}
                                                radius={radius * 1000}
                                                options={{
                                                    strokeColor: mapType === "hybrid" || mapType === "satellite" ? "#ffffff" : webSettings?.system_color,
                                                    fillColor: mapType === "hybrid" || mapType === "satellite" ? "#ffffff" : webSettings?.system_color,
                                                    strokeOpacity: 0.8,
                                                    strokeWeight: 2,
                                                    fillOpacity: 0.2,
                                                }}
                                            />
                                        </>
                                    ) : null}
                                </GoogleMap>
                            )}
                        </div>
                    </div>

                    {/* KM Range Slider */}
                    <div className="mb-3 bg-muted/50 border border-border px-4 py-3 rounded-xl">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-foreground">{t("kmRange")}</h3>
                        </div>
                        <div className="relative w-full" dir={isRtl ? "rtl" : "ltr"}>
                            <div className="relative w-full">
                                {/* Tooltip */}
                                <div
                                    ref={tooltipRef}
                                    className={`absolute -top-12 z-10 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-200 ${showTooltip ? 'opacity-100 visible' : 'opacity-0 invisible'
                                        }`}
                                >
                                    <div className="bg-black text-white text-sm font-semibold px-3 py-1 rounded">
                                        {radius} {t("km")}
                                    </div>
                                    <div className="w-3 h-3 bg-black rotate-45 mt-[-6px]" />
                                </div>

                                {/* Slider */}
                                <input
                                    ref={sliderRef}
                                    type="range"
                                    min={minRadius}
                                    max={maxRadius}
                                    value={radius}
                                    onChange={handleRadiusChange}
                                    className="w-full h-3 appearance-none bg-transparent location-slider"
                                    onMouseEnter={() => setShowTooltip(true)}
                                    onMouseLeave={() => setShowTooltip(false)}
                                    onMouseDown={() => setShowTooltip(true)}
                                    onMouseUp={() => setShowTooltip(false)}
                                    onTouchStart={() => setShowTooltip(true)}
                                    onTouchEnd={() => setShowTooltip(false)}
                                    onFocus={() => setShowTooltip(true)}
                                    onBlur={() => setShowTooltip(false)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter className={`!flex-row gap-2 px-4 pb-4 ${isRtl ? 'justify-start' : 'justify-end'}`}>
                    <button
                        onClick={handleClear}
                        className="px-5 py-2 rounded-xl border border-border text-foreground hover:bg-muted font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("clear")}
                    </button>
                    <button
                        onClick={handleSaveLocation}
                        className="px-5 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 font-semibold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("saveLocation")}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default LocationSearchWithRadius;
