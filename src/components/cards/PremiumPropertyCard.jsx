'use client';

import { useRef, useState } from 'react';
import { MapPin, ArrowRight } from 'lucide-react';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { featuredIcon, premiumIcon } from '@/assets/svg';
import { useTranslation } from '../context/TranslationContext';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { webSettingsQueryDef } from '@/lib/siteQueries';
import CardSvgIcon from './CardSvgIcon';
import { handlePackageCheck, showLoginSwal, resolveLocalizedUrl } from '@/utils/helperFunction';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import { useRouter } from 'next/router';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

const PremiumPropertyCard = ({ property, type = "" }) => {
    const [isHovered, setIsHovered] = useState(false);
    const cardRef = useRef(null);
    const router = useRouter();
    const t = useTranslation();
    const userId = useSelector((state) => state.User?.data?.id);
    const isUserProperty = userId && property?.added_by === userId;
    // SSR-prefetched query first, persisted Redux only as a fallback — a raw Redux read here would diverge between server and the client's first render.
    const webSettingsQuery = useQuery(webSettingsQueryDef());
    const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
    const webSettings = webSettingsQuery.data || webSettingsFromRedux;
    const isRtl = useSSRSafeIsRTL();
    const imageUrl = property?.title_image || property?.image || webSettings?.web_placeholder_image;

    const handleClick = (e) => {
        e?.preventDefault();
        if (!userId) {
            setIsHovered(false);
            if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
            }
            return showLoginSwal(
                "oops",
                "plzLogFirsttoAccess",
                () => {
                    // The pointer never leaves the card while SweetAlert is open, so onMouseEnter won't fire again once it closes.
                    requestAnimationFrame(() => {
                        setIsHovered(cardRef.current?.matches(':hover') ?? false);
                        if (cardRef.current) {
                            cardRef.current.scrollTop = 0;
                        }
                    });
                },
                t
            );
        }
        if (type === "featured_projects_section") {
            router.push(resolveLocalizedUrl(`/project-details/${property?.slug_id}`, router));
        } else if (type === "premium_projects_section") {
            handlePackageCheck(e, PackageTypes.PREMIUM_PROJECTS, router, property?.slug_id, property, isUserProperty, false, t, true);
        } else {
            handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, isUserProperty, false, t, true);
        }
    };

    const showPremiumBadge = property?.is_premium;
    const showFeaturedBadge = property?.promoted || property?.is_promoted;

    return (
        <div
            ref={cardRef}
            className="group relative h-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40"
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onScroll={(e) => {
                e.currentTarget.scrollTop = 0;
            }}
        >
            {/* Main image with outside rounded corners */}
            {/* <div className="w-full h-full"> */}
            <div className={`relative w-full aspect-[355/270] overflow-hidden bg-slate-100 dark:bg-slate-800 rounded-br-2xl rounded-bl-2xl ${isRtl
                ? "rounded-tl-2xl rounded-tr-[0px]"
                : "rounded-tl-[0px] rounded-tr-2xl"
                }`}
            >
                <ImageWithPlaceholder
                    src={imageUrl}
                    alt={property?.title || 'Property'}
                    loading='lazy'
                    blurDataURL={property?.low_quality_title_image}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />

                {/* Badge container with custom corner cut */}
                {(showPremiumBadge || showFeaturedBadge) && (
                    <div className={`absolute top-0 z-10 flex items-center gap-2 bg-white dark:bg-slate-900 py-2 px-2 ${isRtl
                        ? "right-0 rounded-bl-[10px]"
                        : "left-0 rounded-br-[10px]"
                        }`}
                    >
                        {/* Badges container */}
                        <div className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse" : ""}`}>
                            {showPremiumBadge ? (
                                <span className="text-xs font-semibold px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/30 flex items-center gap-1 capitalize">
                                    {premiumIcon()}
                                    {t('premium')}
                                </span>
                            ) : null}
                            {showFeaturedBadge && (
                                <span className="bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold px-2 py-1 rounded-md flex items-center gap-1">
                                    <span className="w-4 h-4">{featuredIcon()}</span>
                                    {t('featured')}
                                </span>
                            )}
                        </div>


                        {/* Concave corners using box-shadow overlays */}
                        {!isRtl ? (
                            <>
                                <div className="absolute top-full left-0 w-[20px] h-[20px] rounded-full bg-transparent shadow-[-10px_-10px_0_0_#ffffff] dark:shadow-[-10px_-10px_0_0_#0f172a] pointer-events-none" />
                                <div className="absolute top-0 left-full w-[20px] h-[20px] rounded-full bg-transparent shadow-[-10px_-10px_0_0_#ffffff] dark:shadow-[-10px_-10px_0_0_#0f172a] pointer-events-none" />
                            </>
                        ) : (
                            <>
                                <div className="absolute top-full right-0 w-[20px] h-[20px] rounded-full bg-transparent shadow-[10px_-10px_0_0_#ffffff] dark:shadow-[10px_-10px_0_0_#0f172a] pointer-events-none" />
                                <div className="absolute top-0 right-full w-[20px] h-[20px] rounded-full bg-transparent shadow-[10px_-10px_0_0_#ffffff] dark:shadow-[10px_-10px_0_0_#0f172a] pointer-events-none" />
                            </>
                        )}
                    </div>
                )}
            </div>


            {/* Details rise from the bottom of the image on hover. */}
            <div className={`absolute inset-x-3 bottom-3 z-20 flex justify-between gap-3 rounded-b-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 p-3.5 transition-all duration-500 ease-out flex-row items-end ${isHovered
                ? 'translate-y-0 opacity-100'
                : 'translate-y-[calc(85%+0.75rem)] opacity-0 lg:translate-y-[calc(100%+0.75rem)]'
                }`}>
                <div className='flex flex-col gap-1 min-w-0'>
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg py-1 px-2 mb-1.5 w-fit">
                        <CardSvgIcon
                            src={property?.category?.image}
                            alt={property?.category?.translated_name || property?.category?.name || 'category icon'}
                        />
                        <span className="line-clamp-1 text-xs font-semibold text-slate-700 dark:text-slate-200">{property?.category?.translated_name || property?.category?.category || 'N/A'}</span>
                    </div>

                    <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 line-clamp-1" title={property?.translated_title || property?.title}>
                        {property?.translated_title || property?.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0">
                        <MapPin size={14} className="text-slate-400 dark:text-slate-500 flex-shrink-0" />
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {[property?.society, property?.area, property?.city, property?.state, property?.country].filter(Boolean).join(", ") || property?.address || ""}
                        </p>
                    </div>
                </div>
                <div className="flex justify-end shrink-0">
                    <button
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-xs font-semibold whitespace-nowrap"
                    >
                        {t('seeDetails')}
                        <ArrowRight size={14} className={`flex-shrink-0 ${isRtl ? "rotate-180" : ""}`} />
                    </button>
                </div>
            </div>
            {/* </div> */}
        </div>
    );
};

export default PremiumPropertyCard;
