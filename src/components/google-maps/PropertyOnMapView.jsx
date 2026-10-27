import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import MapPropertyCard from '../cards/MapPropertyCard';
import { isOpenStreetMapProvider } from "@/utils/mapProvider";
import { isRentProperty } from "@/utils/helperFunction";

const LeafletPropertyOnMapView = dynamic(
    () => import("../maps/LeafletPropertyOnMapView"),
    { ssr: false }
);

const PropertyOnMapView = ({
    containerStyle,
    defaultCenter,
    zoom = 6,
    onLoad,
    onUnmount,
    onUnload,
    isMapLoaded,
    selectedProperty,
    handleMarkerClick,
    handleInfoWindowClose,
    iconConfig,
    data,
    isInteractive,
    onBoundsChange,
    programmaticMoveRef,
    extendProgrammaticMove
}) => {
    const webSettings = useSelector((state) => state.WebSetting?.data);
    const useOpenStreetMaps = isOpenStreetMapProvider(webSettings);
    const [isGoogleReady, setIsGoogleReady] = useState(false);

    useEffect(() => {
        if (useOpenStreetMaps) return;

        const updateGoogleReady = () => {
            setIsGoogleReady(Boolean(window.google?.maps));
        };

        updateGoogleReady();
        const interval = setInterval(updateGoogleReady, 100);
        return () => clearInterval(interval);
    }, [useOpenStreetMaps]);

    const createSvgDataUrl = (color) => {
        const svg = `<svg width="33" height="48" viewBox="0 0 33 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.397016 16.3714C0.443422 8.76289 6.18233 2.12459 13.7517 0.796928C22.3884 -0.719668 30.8756 5.06586 32.4431 13.8744C32.9123 16.5093 32.505 19.0216 31.6181 21.5033C30.128 25.6752 28.0448 29.5714 25.8276 33.3961C23.2289 37.8795 20.4084 42.2199 17.4384 46.4684C17.3508 46.591 17.2683 46.7186 17.1703 46.8361C16.7578 47.311 16.268 47.3161 15.8864 46.8208C15.5564 46.3969 15.2522 45.9476 14.948 45.5033C10.9519 39.682 7.16202 33.7433 3.99092 27.4318C2.67608 24.8071 1.47983 22.1314 0.778581 19.2718C0.54655 18.322 0.366078 17.362 0.397016 16.3816V16.3714Z" fill="${color}"/>
            <ellipse cx="16.5" cy="16.6473" rx="11.55" ry="11.4383" fill="white"/>
            <path d="M16.4793 21.7837C15.1541 21.7837 13.829 21.7837 12.5038 21.7837C11.7252 21.7837 11.4519 21.5386 11.4416 20.7625C11.4262 19.5165 11.4313 18.2705 11.4416 17.0297C11.4416 16.6722 11.421 16.4374 10.9415 16.4067C10.3846 16.371 10.1422 15.7735 10.4465 15.3088C10.529 15.1812 10.6424 15.0791 10.7507 14.9718C12.4058 13.3276 14.0662 11.6884 15.7265 10.0493C16.3349 9.45182 16.6804 9.44161 17.2733 10.0288C18.9491 11.6782 20.6146 13.3327 22.2904 14.982C22.5121 15.2016 22.708 15.4314 22.6771 15.7684C22.641 16.182 22.3987 16.4527 21.9965 16.4425C21.5582 16.4271 21.5479 16.6467 21.5479 16.9684C21.5582 18.2144 21.553 19.4603 21.5479 20.7012C21.5479 21.5335 21.2901 21.7837 20.4547 21.7837C19.1296 21.7837 17.8044 21.7837 16.4793 21.7837Z" fill="${color}"/>
        </svg>`;
        return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    };

    const googleRentIcon = useMemo(() => {
        if (!isGoogleReady) return null;
        return {
            url: createSvgDataUrl("#db9305"),
            scaledSize: new window.google.maps.Size(33, 48),
            anchor: new window.google.maps.Point(16, 48),
        };
    }, [isGoogleReady]);

    const googleSellIcon = useMemo(() => {
        if (!isGoogleReady) return null;
        return {
            url: createSvgDataUrl("#0186d8"),
            scaledSize: new window.google.maps.Size(33, 48),
            anchor: new window.google.maps.Point(16, 48),
        };
    }, [isGoogleReady]);

    // Make sure data is valid
    const validProperties = Array.isArray(data) ? data.filter(property =>
        property.latitude && property.longitude
    ) : [];

    if (useOpenStreetMaps) {
        return (
            <LeafletPropertyOnMapView
                containerStyle={containerStyle}
                defaultCenter={defaultCenter}
                zoom={zoom}
                onLoad={onLoad}
                onUnmount={onUnmount || onUnload}
                selectedProperty={selectedProperty}
                handleMarkerClick={handleMarkerClick}
                handleInfoWindowClose={handleInfoWindowClose}
                iconConfig={iconConfig}
                data={data}
                isInteractive={isInteractive}
                onBoundsChange={onBoundsChange}
                programmaticMoveRef={programmaticMoveRef}
                extendProgrammaticMove={extendProgrammaticMove}
            />
        );
    }

    if (!isGoogleReady) {
        return (
            <div style={containerStyle} className="flex items-center justify-center bg-gray-100 text-sm text-gray-500">
                Loading...
            </div>
        );
    }

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={defaultCenter}
            zoom={zoom}
            onLoad={onLoad}
            onUnmount={onUnmount}
            onClick={handleInfoWindowClose}
            options={{
                streetViewControl: false,
                mapTypeControl: false,
                gestureHandling: isInteractive ? 'auto' : 'none',
                zoomControl: isInteractive,
                scrollwheel: isInteractive,
                draggable: isInteractive,
                disableDoubleClickZoom: !isInteractive,
                fullscreenControl: true,
                styles: [
                    {
                        featureType: "administrative",
                        elementType: "labels.text.fill",
                        stylers: [{ color: "#444444" }]
                    },
                    {
                        featureType: "landscape",
                        elementType: "all",
                        stylers: [{ color: "#f2f2f2" }]
                    },
                    {
                        featureType: "poi",
                        elementType: "all",
                        stylers: [{ visibility: "off" }]
                    }
                ]
            }}
        >
            {/* Render markers */}
            {isMapLoaded && validProperties.map((property) => {
                // Convert latitude and longitude to numbers
                const position = {
                    lat: parseFloat(property.latitude),
                    lng: parseFloat(property.longitude)
                };

                return (
                    <div className="relative" key={property?.id}>
                        <Marker
                            key={property.id}
                            position={position}
                            onClick={() => handleMarkerClick(property)}
                            icon={isRentProperty(property) ? googleRentIcon : googleSellIcon}
                            zIndex={selectedProperty?.id === property.id ? 1000 : 1}
                            aria-label={`Marker for property ${property.title}`}
                            options={{
                                title: property.title,
                            }}
                        />
                        {/* Render InfoWindow if this property is selected */}
                        {selectedProperty?.id === property.id && (
                            <InfoWindow
                                position={position}
                                onCloseClick={handleInfoWindowClose}
                                options={{
                                    pixelOffset: isMapLoaded ? new window.google.maps.Size(0, -8) : undefined,
                                    maxWidth: 320,
                                    disableAutoPan: false,
                                    minHeight: 400,
                                    borderRadius: "16px",
                                }}
                            >
                                {/* InfoWindow content container */}
                                <div className="relative rounded-t-2xl p-0 m-0 gmaps-infowindow-content">
                                    <MapPropertyCard property={selectedProperty} />
                                    <span className="map-popup-tail" />
                                </div>
                            </InfoWindow>
                        )
                        }
                    </div>
                );
            })}
        </GoogleMap>
    );
};

export default PropertyOnMapView;
