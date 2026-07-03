import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import MapPropertyCard from '../cards/MapPropertyCard';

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

const OSMPropertyOnMapView = ({
    containerStyle,
    defaultCenter,
    onLoad,
    onUnmount,
    isMapLoaded,
    selectedProperty,
    handleMarkerClick,
    handleInfoWindowClose,
    iconConfig,
    data,
    isInteractive
}) => {
    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const popupElRef = useRef(null);
    const [LInstance, setLInstance] = useState(null);
    const [markers, setMarkers] = useState([]);

    if (!popupElRef.current && typeof window !== 'undefined') {
        popupElRef.current = document.createElement('div');
    }

    const validProperties = Array.isArray(data) ? data.filter(property =>
        property.latitude && property.longitude
    ) : [];

    useEffect(() => {
        loadLeafletAssets().then((L) => {
            setLInstance(L);
            if (!mapContainerRef.current) return;

            // Fix default icon path issue in Leaflet
            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            });

            const centerLat = parseFloat(defaultCenter?.lat || 0);
            const centerLng = parseFloat(defaultCenter?.lng || 0);

            const map = L.map(mapContainerRef.current, {
                zoomControl: isInteractive,
                scrollWheelZoom: isInteractive,
                doubleClickZoom: isInteractive,
                dragging: isInteractive,
                attributionControl: false
            }).setView([centerLat, centerLng], 12);
            mapRef.current = map;

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);

            if (onLoad) {
                onLoad(map);
            }
        });

        return () => {
            if (mapRef.current) {
                if (onUnmount) onUnmount();
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // Update Center
    useEffect(() => {
        if (mapRef.current && defaultCenter?.lat && defaultCenter?.lng) {
            mapRef.current.setView([parseFloat(defaultCenter.lat), parseFloat(defaultCenter.lng)], mapRef.current.getZoom());
        }
    }, [defaultCenter]);

    // Handle Markers
    useEffect(() => {
        if (!mapRef.current || !LInstance) return;

        // Clear existing markers
        markers.forEach(m => m.remove());
        const newMarkers = [];

        validProperties.forEach((property) => {
            const lat = parseFloat(property.latitude);
            const lng = parseFloat(property.longitude);

            if (!isNaN(lat) && !isNaN(lng)) {
                // Create marker
                const marker = LInstance.marker([lat, lng]).addTo(mapRef.current);
                
                marker.on('click', () => {
                    handleMarkerClick(property);
                    
                    // Bind popup to the container
                    if (popupElRef.current) {
                        marker.bindPopup(popupElRef.current, {
                            maxWidth: 320,
                            minWidth: 280,
                            className: 'osm-custom-popup'
                        }).openPopup();
                    }
                });

                newMarkers.push(marker);
            }
        });

        setMarkers(newMarkers);
    }, [data, LInstance]);

    // Close popup if selectedProperty is null
    useEffect(() => {
        if (!selectedProperty && mapRef.current) {
            mapRef.current.closePopup();
        }
    }, [selectedProperty]);

    return (
        <div style={containerStyle} className="relative">
            <div ref={mapContainerRef} className="w-full h-full rounded-lg" style={{ height: '100%' }} />
            {selectedProperty && popupElRef.current && ReactDOM.createPortal(
                <div className="rounded-t-2xl p-0 m-0 gmaps-infowindow-content">
                    <MapPropertyCard property={selectedProperty} />
                </div>,
                popupElRef.current
            )}
        </div>
    );
};

export default OSMPropertyOnMapView;
