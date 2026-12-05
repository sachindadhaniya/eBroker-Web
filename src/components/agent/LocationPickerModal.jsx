"use client";

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CustomLocationAutocomplete from '../location-search/CustomLocationAutocomplete';
import Map from '../google-maps/GoogleMap';
import { useTranslation } from '../context/TranslationContext';
import { parsePlaceDetails, extractAddressParts } from '@/utils/googlePlaces';
import { isOpenStreetMapProvider } from '@/utils/mapProvider';
import toast from 'react-hot-toast';
import { AiOutlineClose } from "react-icons/ai";
import { MdOutlineMyLocation } from "react-icons/md";
import { getMapDetailsApi } from '@/api/apiRoutes';

const LocationPickerModal = ({ isOpen, onClose, onLocationSelect, initialLocation, country_id = null }) => {
    const t = useTranslation();
    const webSettings = useSelector((state) => state.WebSetting?.data);
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState({
        location: initialLocation?.location || '',
        latitude: initialLocation?.latitude || null,
        longitude: initialLocation?.longitude || null,
        city: initialLocation?.city || '',
        state: initialLocation?.state || '',
        country: initialLocation?.country || ''
    });

    // Update state when initialLocation changes
    useEffect(() => {
        if (initialLocation) {
            setSelectedLocation({
                location: initialLocation.location || '',
                latitude: initialLocation.latitude || null,
                longitude: initialLocation.longitude || null,
                city: initialLocation.city || '',
                state: initialLocation.state || '',
                country: initialLocation.country || ''
            });
        }
    }, [initialLocation]);

    // Fetch address from coordinates using API
    const fetchAddressFromCoordinates = async (lat, lng) => {
        setIsLoadingLocation(true);
        const numLat = Number(lat);
        const numLng = Number(lng);
        const hasValidCoords = !isNaN(numLat) && !isNaN(numLng) && lat !== null && lat !== undefined && lat !== "";
        const fallbackAddress = hasValidCoords ? `${numLat.toFixed(6)}, ${numLng.toFixed(6)}` : `${lat ?? ""}, ${lng ?? ""}`.trim();

        try {
            const response = await getMapDetailsApi({
                latitude: (hasValidCoords ? numLat : lat).toString(),
                longitude: (hasValidCoords ? numLng : lng).toString(),
                place_id: "",
                country_id
            });

            const parsedDetails = response?.error === false
                ? parsePlaceDetails(response?.data, isOpenStreetMapProvider(webSettings))
                : null;

            if (parsedDetails) {
                const { city, state, country } = extractAddressParts(parsedDetails.addressComponents);
                const formattedAddress = parsedDetails.formattedAddress || fallbackAddress;

                setSelectedLocation({
                    location: formattedAddress,
                    city: city || '',
                    state: state || '',
                    country: country || '',
                    latitude: hasValidCoords ? numLat : lat,
                    longitude: hasValidCoords ? numLng : lng
                });

                return { address: formattedAddress, city, state, country };
            } else {
                setSelectedLocation({
                    location: fallbackAddress,
                    city: '',
                    state: '',
                    country: '',
                    latitude: hasValidCoords ? numLat : lat,
                    longitude: hasValidCoords ? numLng : lng
                });
                return { address: fallbackAddress };
            }
        } catch (error) {
            console.error("Error fetching address from coordinates:", error);
            setSelectedLocation({
                location: fallbackAddress,
                city: '',
                state: '',
                country: '',
                latitude: hasValidCoords ? numLat : lat,
                longitude: hasValidCoords ? numLng : lng
            });
            return { address: fallbackAddress };
        } finally {
            setIsLoadingLocation(false);
        }
    };

    // Find my location handler
    const handleFindMyLocation = async () => {
        if (!("geolocation" in navigator)) {
            toast.error(t("geolocationNotSupported"));
            return;
        }

        setIsLoadingLocation(true);

        try {
            // Check permission explicitly
            if ("permissions" in navigator) {
                const status = await navigator.permissions.query({ name: "geolocation" });

                if (status.state === "denied") {
                    toast.error(t("locationAccessDenied"));
                    setIsLoadingLocation(false);
                    return;
                }
            }

            // Get position as Promise
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                });
            });

            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // Update state and fetch address
            await fetchAddressFromCoordinates(lat, lng);

        } catch (error) {
            // Handle errors
            if (error?.code === 1) {
                toast.error(t("locationAccessDenied"));
            } else {
                console.warn("Temporary geolocation failure:", error);
                toast.error(t("locationUnavailable"));
            }
        } finally {
            setIsLoadingLocation(false);
        }
    };

    const handlePlaceSelect = (placeData) => {
        try {
            if (placeData) {
                const { city, state, country } = extractAddressParts(placeData.address_components);
                const formattedAddress = placeData.formatted_address;
                const lat = placeData.latitude;
                const lng = placeData.longitude;

                if (lat && lng) {
                    setSelectedLocation({
                        location: formattedAddress,
                        city: city,
                        state: state,
                        country: country,
                        latitude: lat,
                        longitude: lng
                    });
                }
            }
        } catch (error) {
            console.error("Error selecting place:", error);
            toast.error(t("locationError"));
        }
    };

    const handleMapLocationSelect = (locationData) => {
        try {
            setSelectedLocation({
                location: locationData.formattedAddress || selectedLocation.location,
                city: locationData.city || selectedLocation.city,
                state: locationData.state || selectedLocation.state,
                country: locationData.country || selectedLocation.country,
                latitude: locationData.lat,
                longitude: locationData.lng
            });
        } catch (error) {
            console.error("Error selecting map location:", error);
            toast.error(t("locationError"));
        }
    };

    const handleConfirm = () => {
        if (selectedLocation.latitude && selectedLocation.longitude) {
            onLocationSelect(selectedLocation);
            onClose();
        } else {
            toast.error(t("pleaseSelectLocation"));
        }
    };

    const handleCancel = () => {
        // Reset to initial location on cancel
        if (initialLocation) {
            setSelectedLocation({
                location: initialLocation.location || '',
                latitude: initialLocation.latitude || null,
                longitude: initialLocation.longitude || null,
                city: initialLocation.city || '',
                state: initialLocation.state || '',
                country: initialLocation.country || ''
            });
        }
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                onInteractOutside={(e) => e.preventDefault()}
                className="md:max-w-2xl p-0 bg-card border border-border rounded-2xl shadow-card max-h-full overflow-y-auto custom-scrollbar [&>button]:hidden"
            >
                <DialogHeader className="w-full">
                    <DialogTitle className="flex w-full items-center justify-between border-b border-border p-3 sm:p-4 md:p-6 text-foreground">
                        <div className="truncate text-base font-semibold sm:text-xl md:text-2xl">
                            {t("selectLocation")}
                        </div>
                        <AiOutlineClose
                            className="bg-muted text-foreground font-bold rounded-xl h-6 w-6 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring p-1 md:p-2 hover:cursor-pointer sm:h-7 sm:w-7 md:h-10 md:w-10"
                            onClick={handleCancel}
                            aria-label="Close"
                            tabIndex="0"
                            onKeyDown={(e) => e.key === 'Enter' && handleCancel()}
                        />
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        {t("selectLocationDescription")}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 p-4 sm:p-6">
                    {/* Search Location */}
                    <div>
                        <label className="text-sm text-foreground mb-2 block font-medium" htmlFor="locationSearch">{t("searchLocation")}</label>
                        <div className="flex justify-center bg-muted/50 items-center border border-input rounded-xl p-1 relative">
                            <div className="w-full">
                                <CustomLocationAutocomplete
                                    value={selectedLocation.location}
                                    onChange={(e) => setSelectedLocation(prev => ({ ...prev, location: e.target.value }))}
                                    onPlaceSelect={handlePlaceSelect}
                                    placeholder={t("searchLocation")}
                                    className="w-full flex-grow rounded-s-xl bg-transparent text-foreground px-2 py-2 focus:outline-none border-0"
                                    showFindMyLocation={false}
                                    debounceMs={1000}
                                    maxResults={10}
                                    country_id={country_id}
                                    inputProps={{
                                        name: "locationSearch",
                                        id: "locationSearch",
                                        autoComplete: "off"
                                    }}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleFindMyLocation}
                                disabled={isLoadingLocation}
                                className={`flex items-center text-nowrap justify-center px-2.5 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isLoadingLocation ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                aria-label={t("findMyLocation")}
                                tabIndex="0"
                            >
                                <MdOutlineMyLocation className={`fill-current ${isLoadingLocation ? 'animate-pulse' : ''
                                    }`} />
                                <span className="hidden sm:inline">{t("findMyLocation")}</span>
                            </button>
                        </div>
                    </div>

                    {/* Map */}
                    <div>
                        <label className="text-sm text-foreground mb-2 block font-medium">{t("dragMarkerToSelectLocation")}</label>
                        <div className="relative rounded-xl overflow-hidden h-[13rem] md:h-[21rem] border border-border">
                            {isLoadingLocation && (
                                <div className="absolute top-3 end-3 z-[1000] flex items-center justify-center h-8 w-8 rounded-full bg-card/90 shadow-md backdrop-blur-sm border border-border pointer-events-none">
                                    <svg className="animate-spin h-4 w-4 text-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            )}
                            <Map
                                onSelectLocation={handleMapLocationSelect}
                                latitude={selectedLocation.latitude}
                                longitude={selectedLocation.longitude}
                                showLabel={false}
                                isDraggable={true}
                                showOnlyRadius={false}
                                showRadius={false}
                                country_id={country_id}
                            />
                        </div>
                    </div>

                    {/* Selected Location Display
                    {selectedLocation.location && (
                        <div className="p-3 sm:p-4 bg-muted/50 rounded-xl border border-border">
                            <p className="text-sm font-medium mb-1 text-foreground">{t("selectedLocation")}:</p>
                            <p className="text-sm text-muted-foreground">{selectedLocation.location}</p>
                        </div>
                    )} */}
                </div>

                <DialogFooter className="gap-2 sm:gap-0 p-4 sm:p-3 pt-0 border-t border-border">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        className="h-10 sm:h-11 px-4 sm:px-6 rounded-xl border-input hover:bg-muted transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("cancel")}
                    </Button>
                    <Button
                        type="button"
                        onClick={handleConfirm}
                        className="h-10 sm:h-11 px-6 sm:px-8 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("ok")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default LocationPickerModal;
