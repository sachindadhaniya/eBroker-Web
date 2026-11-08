import React, { useEffect, useRef, useState } from 'react';
import { getMapDetailsApi } from '@/api/apiRoutes';
import { parsePlaceDetails, extractAddressParts } from '@/utils/googlePlaces';
import { useSelector } from 'react-redux';
import { useTranslation } from '@/components/context/TranslationContext';

let leafletPromise = null;
const loadLeafletAssets = () => {
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve) => {
        if (typeof window === 'undefined') return;
        if (window.L) {
            resolve(window.L);
            return;
        }

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);

        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
            resolve(window.L);
        };
        document.body.appendChild(script);
    });
    return leafletPromise;
};

const OSMMap = ({ onSelectLocation, latitude, longitude, showLabel = false, isDraggable = true, showOnlyRadius = false, radius = 1 }) => {
    const t = useTranslation();
    const webSettings = useSelector(state => state.WebSetting?.data);
    const systemColor = webSettings?.system_color || '#007bff';

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const circleRef = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);

    // Initial coordinates
    const initialLat = latitude ? parseFloat(latitude) : parseFloat(webSettings?.latitude || 0);
    const initialLng = longitude ? parseFloat(longitude) : parseFloat(webSettings?.longitude || 0);

    const [coords, setCoords] = useState({ lat: initialLat, lng: initialLng });

    useEffect(() => {
        loadLeafletAssets().then((L) => {
            if (!mapContainerRef.current) return;

            // Fix default icon path issue in Leaflet
            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            });

            // Initialize Map
            const map = L.map(mapContainerRef.current, {
                zoomControl: true,
                attributionControl: false
            }).setView([initialLat, initialLng], 14);
            mapRef.current = map;

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);

            // Add Circle
            const circle = L.circle([initialLat, initialLng], {
                radius: radius * 1000,
                color: systemColor,
                fillColor: systemColor,
                fillOpacity: 0.2,
                weight: 2
            }).addTo(map);
            circleRef.current = circle;

            // Add Marker
            if (!showOnlyRadius) {
                const marker = L.marker([initialLat, initialLng], { draggable: isDraggable }).addTo(map);
                markerRef.current = marker;

                marker.on('dragend', async (e) => {
                    const newLatLng = e.target.getLatLng();
                    const newLat = newLatLng.lat;
                    const newLng = newLatLng.lng;

                    setCoords({ lat: newLat, lng: newLng });

                    // Perform reverse geocoding
                    const reverseGeocodedData = await performReverseGeocoding(newLat, newLng);
                    if (reverseGeocodedData) {
                        const { city, country, state, area, society, pincode, landmark, formattedAddress } = reverseGeocodedData;
                        onSelectLocation({
                            lat: newLat,
                            lng: newLng,
                            latitude: newLat,
                            longitude: newLng,
                            city,
                            country,
                            state,
                            area: area || '',
                            society: society || '',
                            pincode: pincode || '',
                            landmark: landmark || '',
                            formattedAddress
                        });
                    } else {
                        onSelectLocation({
                            lat: newLat,
                            lng: newLng,
                            latitude: newLat,
                            longitude: newLng,
                            city: '',
                            country: '',
                            state: '',
                            area: '',
                            society: '',
                            pincode: '',
                            landmark: '',
                            formattedAddress: `${newLat.toFixed(6)}, ${newLng.toFixed(6)}`
                        });
                    }
                });
            }

            // Expose panTo for parent or click handling
            map.on('click', async (e) => {
                if (showOnlyRadius) return;
                const { lat, lng } = e.latlng;
                if (markerRef.current && isDraggable) {
                    markerRef.current.setLatLng([lat, lng]);
                    setCoords({ lat, lng });
                    map.panTo([lat, lng]);

                    const reverseGeocodedData = await performReverseGeocoding(lat, lng);
                    if (reverseGeocodedData) {
                        const { city, country, state, area, society, pincode, landmark, formattedAddress } = reverseGeocodedData;
                        onSelectLocation({
                            lat,
                            lng,
                            latitude: lat,
                            longitude: lng,
                            city,
                            country,
                            state,
                            area: area || '',
                            society: society || '',
                            pincode: pincode || '',
                            landmark: landmark || '',
                            formattedAddress
                        });
                    } else {
                        onSelectLocation({
                            lat,
                            lng,
                            latitude: lat,
                            longitude: lng,
                            city: '',
                            country: '',
                            state: '',
                            area: '',
                            society: '',
                            pincode: '',
                            landmark: '',
                            formattedAddress: `${lat.toFixed(6)}, ${lng.toFixed(6)}`
                        });
                    }
                }
            });

            setIsLoaded(true);
        });

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // Update position if lat/lng props change
    useEffect(() => {
        if (!isLoaded || !mapRef.current) return;
        const newLat = parseFloat(latitude || webSettings?.latitude || 0);
        const newLng = parseFloat(longitude || webSettings?.longitude || 0);
        if (!isNaN(newLat) && !isNaN(newLng)) {
            setCoords({ lat: newLat, lng: newLng });
            if (markerRef.current) {
                markerRef.current.setLatLng([newLat, newLng]);
            }
            if (circleRef.current) {
                circleRef.current.setLatLng([newLat, newLng]);
            }
            mapRef.current.setView([newLat, newLng], mapRef.current.getZoom());
        }
    }, [latitude, longitude, isLoaded]);

    // Update Circle Radius
    useEffect(() => {
        if (circleRef.current && isLoaded) {
            circleRef.current.setRadius(radius * 1000);
        }
    }, [radius, isLoaded]);

    const performReverseGeocoding = async (lat, lng) => {
        try {
            const response = await getMapDetailsApi({
                latitude: lat.toString(),
                longitude: lng.toString(),
                place_id: ""
            });
            if (response?.error === false && response?.data) {
                const parsedDetails = parsePlaceDetails(response.data, true);
                if (parsedDetails) {
                    const addressParts = extractAddressParts(parsedDetails.addressComponents);
                    return {
                        city: addressParts.city || "",
                        country: addressParts.country || "",
                        state: addressParts.state || "",
                        area: addressParts.area || parsedDetails.area || "",
                        society: addressParts.society || parsedDetails.society || "",
                        pincode: addressParts.pincode || parsedDetails.pincode || "",
                        landmark: addressParts.landmark || parsedDetails.landmark || "",
                        formattedAddress: parsedDetails.formattedAddress || "",
                        latitude: parsedDetails.latitude,
                        longitude: parsedDetails.longitude,
                        snapped: parsedDetails.snapped,
                        snappedCountryName: parsedDetails.snappedCountryName
                    };
                }
            }
            return null;
        } catch (error) {
            console.error("Error performing reverse geocoding via API:", error);
            return null;
        }
    };

    return (
        <div className="w-full h-full relative" style={{ minHeight: '350px' }}>
            {showLabel && (
                <p className="secondaryTextColor font-medium mb-1">
                    {t("map")} <span className="text-red-500">*</span>
                </p>
            )}
            <div ref={mapContainerRef} className="w-full h-full rounded-lg" style={{ height: '100%', minHeight: '350px' }} />
        </div>
    );
};

export default OSMMap;
