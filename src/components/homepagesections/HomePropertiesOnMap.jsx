'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import mapIcon from '@/assets/mapIcon.svg';
import mapPreview from '@/assets/map.png';
import { useSelector } from 'react-redux';
import CustomLink from '../context/CustomLink';
import { MdArrowForward } from 'react-icons/md';
import { useTranslation } from '../context/TranslationContext';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

const PropertyOnMapView = dynamic(
    () => import('../google-maps/PropertyOnMapView'),
    { ssr: false }
);

const containerStyle = {
    width: '100%',
    height: '600px',
    borderRadius: '1rem'
};

const HomePropertiesOnMap = ({
    translated_title,
    title = "Find Homes, Apartments & More with Real-Time Listings on the Map",
    data = [],
    label = "exploreOnMap",
}) => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();

    const [selectedProperty, setSelectedProperty] = useState(null);
    const [map, setMap] = useState(null);
    const [isMapLoaded, setIsMapLoaded] = useState(false);
    const [isMapInteractive, setIsMapInteractive] = useState(false);
    const [showMap, setShowMap] = useState(false);

    const location = useSelector(state => state.location);
    const activeCountry = useSelector(state => state.CountrySettings?.active_country);

    const webSettings = useSelector(state => {
        if (!state?.WebSetting) return null;
        return state.WebSetting.data;
    });

    const defaultCenter = useMemo(() => ({
        lat: Number(location?.latitude || activeCountry?.latitude || webSettings?.latitude),
        lng: Number(location?.longitude || activeCountry?.longitude || webSettings?.longitude),
    }), [
        location?.latitude,
        location?.longitude,
        activeCountry?.latitude,
        activeCountry?.longitude,
        webSettings?.latitude,
        webSettings?.longitude
    ]);

    // GoogleMap's `center` prop only sets the initial view, so a country switch needs a manual panTo on the mounted instance (Leaflet already recenters via its own ChangeView effect).
    useEffect(() => {
        if (map && typeof map.panTo === 'function') {
            map.panTo(defaultCenter);
        }
    }, [map, defaultCenter]);

    const iconConfig = useMemo(() => ({
        url: mapIcon.src,
        width: 33,
        height: 48,
    }), []);

    const handleMarkerClick = useCallback((property) => {
        setSelectedProperty(property);
    }, []);

    const handleInfoWindowClose = useCallback(() => {
        setSelectedProperty(null);
    }, []);

    const onLoad = useCallback((loadedMap) => {
        setMap(loadedMap);
        setIsMapLoaded(true);
    }, []);

    const onUnmount = useCallback(() => {
        setMap(null);
        setIsMapLoaded(false);
    }, []);

    if (!data?.length) return null;

    return (
        <div className="relative bg-slate-950 text-white">
            <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center h-full">
                        <div className="flex flex-wrap items-center justify-between w-full gap-3">
                            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold max-w-xl mb-0">
                                {translated_title || title}
                            </h2>

                            <div className="flex items-center gap-4">
                                <CustomLink
                                    href="/properties-on-map"
                                    className="hidden md:flex justify-center items-center gap-2 bg-white text-slate-900 border border-white/20 hover:bg-white/90 rounded-xl px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg font-semibold shadow-soft-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    {t(label)}
                                    <MdArrowForward className={isRtl ? "rotate-180" : ""} />
                                </CustomLink>
                            </div>
                        </div>
                    </div>

                    <div className="w-full min-h-[400px] md:h-[600px] rounded-2xl border border-white/15 overflow-hidden relative shadow-soft-lg"
                        onMouseLeave={() => {
                            handleInfoWindowClose();
                        }}>
                        {!showMap && (
                            <>
                                <ImageWithPlaceholder
                                    src={mapPreview}
                                    alt={t("clickToActivateMap")}
                                    width={1600}
                                    height={900}
                                    priority
                                    className="absolute inset-0 h-full w-full object-cover scale-105 blur-xl brightness-75"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-0 z-10 flex items-center justify-center bg-black/15 px-4 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                                    onClick={() => {
                                        setShowMap(true);
                                        setIsMapInteractive(true);
                                    }}
                                    aria-label={t("clickToActivateMap")}
                                >
                                    <span className="text-base font-semibold px-6 py-3.5 brandBg text-white rounded-xl shadow-soft-md hover:primaryBg transition-colors">
                                        {t("clickToActivateMap")}
                                    </span>
                                </button>
                            </>
                        )}

                        {showMap && (
                            <PropertyOnMapView
                                containerStyle={containerStyle}
                                defaultCenter={defaultCenter}
                                onLoad={onLoad}
                                onUnmount={onUnmount}
                                isMapLoaded={isMapLoaded}
                                selectedProperty={selectedProperty}
                                handleMarkerClick={handleMarkerClick}
                                handleInfoWindowClose={handleInfoWindowClose}
                                iconConfig={iconConfig}
                                data={data}
                                isInteractive={isMapInteractive}
                            />
                        )}
                    </div>
                </div>

                <CustomLink
                    href="/properties-on-map"
                    className="flex mt-6 md:mt-8 xl:mt-12 md:hidden w-fit mx-auto justify-center items-center gap-2 bg-white text-slate-900 border border-white/20 hover:bg-white/90 rounded-xl px-4 py-2.5 text-sm sm:text-base font-semibold shadow-soft-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    {t(label)}
                    <MdArrowForward className={isRtl ? "rotate-180" : ""} />
                </CustomLink>
            </div>
        </div>
    );
};

export default HomePropertiesOnMap;
