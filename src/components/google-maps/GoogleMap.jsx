import React, { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic';
import { Circle, GoogleMap, Marker } from '@react-google-maps/api';
import { useSelector } from 'react-redux';
import { useTranslation } from '@/components/context/TranslationContext';
import { getMapDetailsApi } from '@/api/apiRoutes';
import { parsePlaceDetails, extractAddressParts } from '@/utils/googlePlaces';
import { isOpenStreetMapProvider } from '@/utils/mapProvider';
import toast from 'react-hot-toast';

const LeafletMapView = dynamic(() => import('../maps/LeafletMapView'), { ssr: false });

const Map = ({ onSelectLocation, latitude, longitude, showLabel = false, isDraggable = true, showOnlyRadius = false, showRadius = true, showMarker = true, country_id }) => {
    const t = useTranslation()
    const webSettings = useSelector(state => state.WebSetting?.data)
    const useOpenStreetMaps = isOpenStreetMapProvider(webSettings);
    const [isGoogleReady, setIsGoogleReady] = useState(false);
    const [location, setLocation] = useState({
        lat: latitude ? parseFloat(latitude) : parseFloat(webSettings?.latitude),
        lng: longitude ? parseFloat(longitude) : parseFloat(webSettings?.longitude),
        radius: 1
    });

    const [mapType, setMapType] = useState("roadmap");
    const mapRef = useRef(null);
    const [mapError, setMapError] = useState(null);
    const [selectedLocationAddress, setSelectedLocationAddress] = useState({
        city: "",
        state: "",
        country: "",
        formattedAddress: "",
        lat: latitude ? parseFloat(latitude) : parseFloat(webSettings?.latitude),
        lng: longitude ? parseFloat(longitude) : parseFloat(webSettings?.longitude),
    });

    useEffect(() => {
        // Update location on lat/lng change; use !== null/undefined checks (not truthy) so 0 coordinates are allowed
        if (latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined) {
            const newLat = parseFloat(latitude);
            const newLng = parseFloat(longitude);

            // Only update if the coordinates are valid numbers
            if (!isNaN(newLat) && !isNaN(newLng)) {
                setLocation(prev => {
                    return {
                        ...prev,
                        lat: newLat,
                        lng: newLng
                    }
                });
            }
        }
    }, [latitude, longitude]);

    const containerStyle = {
        width: "100%",
        height: "400px",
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

    const handleMarkerDragEnd = async (e) => {
        const { lat, lng } = e.latLng;
        const newLat = lat();
        const newLng = lng();

        // Always update the location coordinates first
        const updatedLocation = {
            ...location,
            lat: newLat,
            lng: newLng,
        };
        setLocation(updatedLocation);

        // Try to get reverse geocoding data
        const reverseGeocodedData = await performReverseGeocoding(newLat, newLng);
        if (reverseGeocodedData) {
            const { city, country, state, area, society, pincode, landmark, formattedAddress, latitude, longitude, snapped, snappedCountryName } = reverseGeocodedData;

            // When the backend snaps to the nearest admin-configured country, use its returned lat/lng — the clicked/dragged point may fall outside that country.
            const resolvedLat = snapped && !isNaN(latitude) ? latitude : newLat;
            const resolvedLng = snapped && !isNaN(longitude) ? longitude : newLng;

            if (snapped) {
                toast(`${t("locationSnappedToCountry")} ${snappedCountryName}`.trim());
            }

            const updatedLocationData = {
                city,
                state,
                country,
                area: area || "",
                society: society || "",
                pincode: pincode || "",
                landmark: landmark || "",
                formattedAddress,
                lat: resolvedLat,
                lng: resolvedLng,
                latitude: resolvedLat,
                longitude: resolvedLng
            };
            setSelectedLocationAddress(updatedLocationData);

            // Update local state
            setLocation(prev => ({ ...prev, lat: resolvedLat, lng: resolvedLng }));

            if (onSelectLocation) {
                onSelectLocation(updatedLocationData);
            }
        } else {
            // If reverse geocoding fails, still update coordinates
            console.warn("Using fallback coordinate data since reverse geocoding failed");
            const fallbackLocationData = {
                city: selectedLocationAddress.city || "",
                state: selectedLocationAddress.state || "",
                country: selectedLocationAddress.country || "",
                formattedAddress: selectedLocationAddress.formattedAddress || `${newLat}, ${newLng}`,
                lat: newLat,
                lng: newLng,
                latitude: newLat,
                longitude: newLng
            };
            setSelectedLocationAddress(fallbackLocationData);

            // Update local state
            setLocation(prev => ({ ...prev, lat: newLat, lng: newLng }));

            if (onSelectLocation) {
                onSelectLocation(fallbackLocationData);
            }
        }
    };

    const performReverseGeocoding = async (lat, lng) => {
        try {
            // Use the API instead of Google Geocoder
            const response = await getMapDetailsApi({
                latitude: lat.toString(),
                longitude: lng.toString(),
                place_id: "",
                country_id
            });
            if (response?.error === false) {
                const parsedDetails = parsePlaceDetails(response?.data, useOpenStreetMaps);

                if (parsedDetails) {
                    const { city, state, country, area, society, pincode, landmark } = extractAddressParts(parsedDetails.addressComponents);

                    return {
                        city: city || "",
                        country: country || "",
                        state: state || "",
                        area: area || parsedDetails.area || "",
                        society: society || parsedDetails.society || "",
                        pincode: pincode || parsedDetails.pincode || "",
                        landmark: landmark || parsedDetails.landmark || "",
                        formattedAddress: parsedDetails.formattedAddress || "",
                        latitude: parsedDetails.latitude,
                        longitude: parsedDetails.longitude,
                        snapped: parsedDetails.snapped,
                        snappedCountryName: parsedDetails.snappedCountryName
                    };
                } else {
                    console.error("No place details in API response");
                    return null;
                }
            } else {
                console.error("API Error:", response?.message);
                return null;
            }
        } catch (error) {
            console.error("Error performing reverse geocoding via API:", error);
            return null;
        }
    };

    return (
        <div>
            {mapError ?
                <div>{mapError}</div>
                :
                <div className="relative">
                    {showLabel && (
                        <p className="secondaryTextColor font-medium">
                            {t("map")} <span className="text-red-500">*</span>
                        </p>
                    )}
                    {useOpenStreetMaps ? (
                        <LeafletMapView
                            containerStyle={containerStyle}
                            center={location}
                            zoom={14}
                            radiusKm={showRadius ? location?.radius : 0}
                            circleColor={webSettings?.system_color}
                            markerDraggable={isDraggable}
                            showMarker={!showOnlyRadius && showMarker}
                            onMarkerDragEnd={isDraggable ? handleMarkerDragEnd : undefined}
                            onClick={isDraggable ? handleMarkerDragEnd : undefined}
                        />
                    ) : !isGoogleReady ? (
                        <div style={containerStyle} className="flex items-center justify-center bg-gray-100 text-sm text-gray-500">
                            {t("loading")}
                        </div>
                    ) : (
                        <GoogleMap
                        mapContainerStyle={containerStyle}
                        center={location}
                        zoom={14}
                        options={{
                            fullscreenControl: true,
                            streetViewControl: false,
                            cameraControl: false,
                        }}
                        onLoad={(map) => {
                            mapRef.current = map;
                            setMapType(map.getMapTypeId()); // initial type
                        }}
                        onMapTypeIdChanged={() => {
                            if (mapRef.current) {
                                setMapType(mapRef.current.getMapTypeId());
                            }
                        }}
                        onClick={isDraggable ? handleMarkerDragEnd : undefined}>
                        {showRadius && (
                            <Circle
                                center={{ lat: location.lat, lng: location.lng }}
                                radius={location?.radius * 1000}
                                options={{
                                    strokeColor: mapType === "hybrid" || mapType === "satellite" ? "#ffffff" : webSettings?.system_color,
                                    fillColor: mapType === "hybrid" || mapType === "satellite" ? "#ffffff" : webSettings?.system_color,
                                    strokeOpacity: 0.8,
                                    strokeWeight: 2,
                                    fillOpacity: 0.2,
                                }} />
                        )}
                        {!showOnlyRadius && showMarker && (
                            <Marker position={location} draggable={isDraggable} onDragEnd={isDraggable ? handleMarkerDragEnd : undefined} />
                        )}
                    </GoogleMap>
                    )}
                </div>
            }
        </div>
    )
}

export default Map
