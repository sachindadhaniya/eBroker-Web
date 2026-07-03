'use client';

import { MapPin, ArrowRight } from 'lucide-react';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { featuredIcon, premiumIcon } from '@/assets/svg';
import { useTranslation } from '../context/TranslationContext';
import { useSelector } from 'react-redux';
import { ReactSVG } from 'react-svg';
import { handlePackageCheck, isRTL, showLoginSwal } from '@/utils/helperFunction';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import { useRouter } from 'next/router';

const PremiumPropertyCard = ({ property, type = "" }) => {
    const router = useRouter();
    const t = useTranslation();
    const userId = useSelector((state) => state.User?.data?.id);
    const isUserProperty = userId && property?.added_by === userId;
    const webSettings = useSelector((state) => state.WebSetting?.data);
    const isRtl = isRTL();
    const imageUrl = property?.title_image || property?.image || webSettings?.web_placeholder_image;

    const handleClick = (e) => {
        e?.preventDefault();
        if (!userId) {
            return showLoginSwal(
                "oops",
                "plzLogFirsttoAccess",
                () => { },
                t
            );
        }
        if (type === "featured_projects_section") {
            router.push(`/project-details/${property?.slug_id}?lang=${router.query?.lang}`);
        } else if (type === "premium_projects_section") {
            handlePackageCheck(e, PackageTypes.PREMIUM_PROJECTS, router, property?.slug_id, property, isUserProperty, false, t, true);
        } else {
            handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, isUserProperty, false, t, true);
        }
    };

    const showPremiumBadge = property?.is_premium;
    const showFeaturedBadge = property?.promoted || property?.is_promoted;

    return (
        <div className="relative rounded-2xl overflow-hidden h-full p-4 bg-white hover:cursor-pointer" onClick={handleClick}>

            {/* Main image with outside rounded corners */}
            <div className="w-full h-full">
                <div className={`relative w-full h-full overflow-hidden rounded-br-2xl rounded-bl-2xl ${isRtl
                    ? "rounded-tl-2xl rounded-tr-[10px]"
                    : "rounded-tl-[10px] rounded-tr-2xl"
                    }`}
                >
                    <ImageWithPlaceholder
                        src={imageUrl}
                        alt={property?.title || 'Property'}
                        loading='lazy'
                        blurDataURL={property?.low_quality_title_image}
                        className={`w-full h-full aspect-[524/700] object-cover rounded-2xl`}
                    />

                    {/* Badge container with custom corner cut */}
                    {(showPremiumBadge || showFeaturedBadge) && (
                        <div className={`absolute top-0 z-10 flex items-center gap-2 bg-white py-2 px-2 ${isRtl
                            ? "right-0 rounded-bl-[10px]"
                            : "left-0 rounded-br-[10px]"
                            }`}
                        >
                            {/* Badges container */}
                            <div className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse" : ""}`}>
                                {showPremiumBadge ? (
                                    <span className="text-sm font-semibold p-1 rounded-md bg-[#F9EDD7] flex items-center gap-1 capitalize">
                                        {premiumIcon()}
                                        {t('premium')}
                                    </span>
                                ) : null}
                                {showFeaturedBadge && (
                                    <span className="bg-black text-white text-sm font-semibold p-1 rounded-md flex items-center gap-1">
                                        <span className="w-6 h-6">{featuredIcon()}</span>
                                        {t('featured')}
                                    </span>
                                )}
                            </div>

                            {/* Concave corners using box-shadow overlays */}
                            {!isRtl ? (
                                <>
                                    <div className="absolute top-full left-0 w-[20px] h-[20px] rounded-full bg-transparent shadow-[-10px_-10px_0_0_#fff] pointer-events-none" />
                                    <div className="absolute top-0 left-full w-[20px] h-[20px] rounded-full bg-transparent shadow-[-10px_-10px_0_0_#fff] pointer-events-none" />
                                </>
                            ) : (
                                <>
                                    <div className="absolute top-full right-0 w-[20px] h-[20px] rounded-full bg-transparent shadow-[10px_-10px_0_0_#fff] pointer-events-none" />
                                    <div className="absolute top-0 right-full w-[20px] h-[20px] rounded-full bg-transparent shadow-[10px_-10px_0_0_#fff] pointer-events-none" />
                                </>
                            )}
                        </div>
                    </div>

                    {/* RERA badge */}
                    {property?.certification_number && property?.certification_status === 'verified' && (
                        <div className="absolute top-2 right-2 z-10">
                            <span className="flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1.5 text-xs font-semibold text-white select-none shadow-sm shadow-emerald-950/20 backdrop-blur-sm">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                <span>RERA</span>
                            </span>
                        </div>
                    )}
                </div>

                {/* Floating white panel at bottom */}
                <div className="absolute bottom-0 left-0 right-0 bg-white rounded-2xl shadow-sm p-4 m-6 flex flex-col items-start lg:flex-row lg:items-end justify-between gap-2">
                    <div className='flex flex-col gap-1'>
                        <div className="flex items-center gap-2 bg-[#F5F5F4] rounded-md p-2 mb-3 w-fit">
                            <ReactSVG
                                src={property?.category?.image}
                                beforeInjection={(svg) => {
                                    svg.setAttribute(
                                        "style",
                                        `height: 100%; width: 100%;`,
                                    );
                                    svg.querySelectorAll("path").forEach((path) => {
                                        path.setAttribute(
                                            "style",
                                            `fill: var(--facilities-icon-color);`,
                                        );
                                    });
                                }}
                                className="w-5 h-5 flex items-center justify-center object-contain shrink-0"
                                alt={property?.category?.translated_name || property?.category?.name || 'category icon'}
                            />
                            <span className="line-clamp-1 text-sm font-bold leadColor">{property?.category?.translated_name || property?.category?.category || 'N/A'}</span>
                        </div>

                        <h3 className="text-base font-semibold" title={property?.translated_title || property?.title}>
                            {property?.translated_title || property?.title}
                        </h3>

                        <div className="flex items-center gap-2 text-gray-500">
                            <MapPin size={18} className="text-gray-400 flex-shrink-0" />
                            <p className="text-xs text-gray-500 truncate">
                                {`${property?.city || ''}${property?.city && property?.state ? ', ' : ''}${property?.state || ''}`}
                            </p>
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button
                            className="inline-flex items-center gap-1 px-6 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                            {t('seeDetails')}
                            <ArrowRight size={16} className={`flex-shrink-0 ${isRtl ? "rotate-180" : ""}`} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumPropertyCard;
