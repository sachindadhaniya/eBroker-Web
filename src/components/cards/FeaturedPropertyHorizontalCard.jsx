import { useEffect, useState } from 'react';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '../context/TranslationContext';

import { useFormatPriceAbbreviated, getDisplayValueForOption, isNonEmptyParameter, handlePackageCheck } from '@/utils/helperFunction';
import { getListingCurrencyCode, getListingCurrencySymbol } from '@/utils/listingCurrencyHelpers';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

import Swal from 'sweetalert2';
import { addFavouritePropertyApi } from '@/api/apiRoutes';
import toast from 'react-hot-toast';
import { FaHeart } from 'react-icons/fa';
import { FiHeart } from 'react-icons/fi';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import CustomLink from '../context/CustomLink';
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import CardSvgIcon from './CardSvgIcon';

const FeaturedPropertyHorizontalCard = ({ property, removeCard = null }) => {
    const t = useTranslation();
    const formatPriceAbbreviated = useFormatPriceAbbreviated();
    const router = useRouter();
    const { lang } = router?.query;
    const userData = useSelector((state) => state.User?.data);
    const { formatPrice } = useFormatPrice();
    const isUserProperty = property?.added_by == userData?.id;
    const isUserLoggedIn = useAuthStatus();
    const isRtl = useSSRSafeIsRTL();
    const validParameters = property?.parameters
        ?.filter((elem) => isNonEmptyParameter(elem))
        .slice(0, 4);


    // Initialize states with proper type conversion
    const [isLiked, setIsLiked] = useState(Boolean(property?.is_favourite));
    const [isLoading, setIsLoading] = useState(false);
    const [isDisliked, setIsDisliked] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);

    // Handle Like
    const handleLike = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isLoading) return;

        if (!isUserLoggedIn) {
            Swal.fire({
                title: t("plzLogFirst"),
                icon: "warning",
                allowOutsideClick: true,
                showCancelButton: false,
                customClass: {
                    confirmButton: "Swal-confirm-buttons",
                    cancelButton: "Swal-cancel-buttons",
                },
                confirmButtonText: t("ok"),
            }).then((result) => {
                if (result.isConfirmed) {
                    setShowLoginModal(true);
                }
            });
            return;
        }

        try {
            setIsLoading(true);
            // Optimistically update UI
            setIsLiked(true);
            setIsDisliked(false);

            const res = await addFavouritePropertyApi({
                property_id: property?.id,
                type: "1", // Add to favorites
            });

            if (res.error === false) {
                toast.success(t(res?.message));
            } else {
                // Revert on failure
                setIsLiked(false);
                toast.error(res.message);
            }
        } catch (error) {
            // Revert on error
            setIsLiked(false);
            console.error("Error adding to favorites:", error);
            toast.error(t(error?.message) || t("errorAddingToFavorites"));
        } finally {
            setIsLoading(false);
        }
    };

    // Handle Dislike
    const handleDislike = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isLoading) return;

        try {
            setIsLoading(true);
            // Optimistically update UI
            setIsLiked(false);
            setIsDisliked(true);

            const res = await addFavouritePropertyApi({
                property_id: property?.id,
                type: "0", // Remove from favorites
            });

            if (res.error === false) {
                toast.success(t(res?.message));
                // If we're in favorites view, remove the card
                if (removeCard) {
                    removeCard(property?.id);
                }
            } else {
                // Revert on failure
                setIsLiked(true);
                setIsDisliked(false);
                toast.error(t(res?.message));
            }
        } catch (error) {
            // Revert on error
            setIsLiked(true);
            setIsDisliked(false);
            console.error("Error removing from favorites:", error);
            toast.error(t(error.message) || t("errorRemovingFromFavorites"));
        } finally {
            setIsLoading(false);
        }
    };

    // Update states when property changes
    useEffect(() => {
        // Convert to boolean and update state
        setIsLiked(Boolean(property?.is_favourite));
        setIsDisliked(false);
    }, [property?.is_favourite]);

    const handlePropertyClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isUserLoggedIn) {
            Swal.fire({
                title: t("plzLogFirst"),
                icon: "warning",
                allowOutsideClick: true,
                showCancelButton: false,
                customClass: {
                    confirmButton: "Swal-confirm-buttons",
                    cancelButton: "Swal-cancel-buttons",
                },
                confirmButtonText: t("ok"),
            }).then((result) => {
                if (result.isConfirmed) {
                    setShowLoginModal(true);
                }
            });
            return;
        }
        handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, isUserProperty, false, t, true);
    };
    return (
        <div
            onClick={handlePropertyClick}
            className="group brandBg dark:bg-slate-900 rounded-2xl overflow-hidden border border-white/10 dark:border-slate-800 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-950/20 transition-all duration-300 ease-out flex flex-col sm:flex-row p-3 sm:p-4 md:p-5 lg:p-4 xl:p-5 2xl:p-6 gap-4 sm:gap-5 md:gap-6 lg:gap-4 xl:gap-5 2xl:gap-6 cursor-pointer"
        >
            <div className="relative w-full sm:w-[200px] md:w-[260px] lg:w-[225px] xl:w-[260px] 2xl:w-[340px] shrink-0 overflow-hidden rounded-2xl bg-slate-800" >
                <CustomLink onClick={handlePropertyClick} href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`} aria-label={property?.translated_title || property?.title}>
                    <ImageWithPlaceholder
                        src={property?.title_image}
                        alt={property?.translated_title || property?.title}
                        className="w-full h-full object-cover rounded-2xl aspect-[340/279] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        loading='lazy'
                    />
                </CustomLink>
                <div className='bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-700 dark:text-slate-200 absolute bottom-3 left-3 rtl:left-auto rtl:right-3 px-2.5 py-1.5 font-semibold text-xs rounded-lg flex items-center gap-1.5 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10'>
                    <CardSvgIcon
                        src={property?.category?.image}
                        alt={property?.category?.translated_name || property?.category?.name || 'parameter icon'}
                        allElements={false}
                    />
                    {property?.category?.translated_name || property?.category?.category}
                </div>
                <button
                    onClick={isLiked ? handleDislike : handleLike}
                    disabled={isLoading}
                    aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
                    className={`absolute top-3 right-3 rtl:right-auto rtl:left-3 bg-slate-900/55 hover:bg-slate-900/80 text-white h-8 w-8 rounded-full flex items-center justify-center ring-1 ring-white/20 transition-all duration-200 backdrop-blur-md ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                >
                    {isLiked ? (
                        <FaHeart className="text-sm text-rose-500" />
                    ) : (
                        <FiHeart className="text-sm text-white" />
                    )}
                </button>
            </div>

            <div className="p-2 sm:p-3 md:p-4 lg:p-2 xl:p-3 2xl:p-4 flex flex-col flex-grow min-w-0">
                <div className="flex justify-between items-center mb-3 gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        {property?.promoted ? (
                            <span className="bg-white/95 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                                <div className="w-3.5 h-3.5 !fill-black">
                                    <svg width="100%" height="100%" viewBox="0 0 16 16" fill="none">
                                        <path d="M8 0.5C3.8645 0.5 0.5 3.8645 0.5 8C0.5 12.1355 3.8645 15.5 8 15.5C12.1355 15.5 15.5 12.1355 15.5 8C15.5 3.8645 12.1355 0.5 8 0.5ZM7.25 12.5V8.75H4.25L8.75 3.5V7.25H11.75L7.25 12.5Z" fill="black" />
                                    </svg>
                                </div>
                                {t('featured')}
                            </span>
                        ) : null}
                        {(property?.is_free_tier == 1 || property?.role_context === "owner") && (
                            <span className="bg-emerald-600/90 text-white text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm ring-1 ring-white/15">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse"></span>
                                {t("Zero Brokerage • Owner")}
                            </span>
                        )}
                        {!property?.promoted && !(property?.is_free_tier == 1 || property?.role_context === "owner") && <div></div>}
                    </div>

                    {property?.property_type && (
                        <span className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${property?.property_type === 'sell' ? 'primarySellBg primarySellText dark:bg-cyan-500/20 dark:text-cyan-300' : 'primaryRentBg primaryRentText dark:bg-amber-500/20 dark:text-amber-300'}`}>
                            {t(property?.property_type)}
                        </span>
                    )}
                </div>

                <h3 className="text-lg font-bold tracking-tight text-white mb-1" title={property?.title}>
                    <CustomLink
                        onClick={handlePropertyClick}
                        href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`}
                        className="hover:text-slate-200 transition-colors line-clamp-1"
                    >
                        {property?.translated_title || property?.title}
                    </CustomLink>
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 mb-4 truncate">
                    {[property?.society, property?.area, property?.city, property?.state, property?.country].filter(Boolean).join(", ") || property?.address || ""}
                </p>

                <div className="flex items-center text-sm text-white mb-4 gap-3">
                    {validParameters?.length > 0 && (
                        <TooltipProvider delayDuration={100}>
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-y-2 text-xs text-slate-100 w-full">
                                {validParameters.map((parameter, index) => (
                                    <Tooltip key={parameter.id || index}>
                                        <TooltipTrigger asChild>
                                            <div
                                                className="flex items-center justify-start gap-1.5 px-1 sm:px-2 cursor-default"
                                            >
                                                <div className="bg-white/15 p-1.5 flex items-center justify-center rounded-lg">
                                                    <CardSvgIcon
                                                        src={parameter.image}
                                                        alt={parameter.translated_name || parameter.name || 'parameter icon'}
                                                        color="var(--featured-animated-color)"
                                                    />
                                                </div>
                                                <span className="truncate font-medium">
                                                    {getDisplayValueForOption(parameter) || parameter?.translated_name || parameter?.name}
                                                </span>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent side={isRtl ? "right" : "left"} className="bg-white text-slate-900">
                                            <p>{parameter.translated_name || parameter.name}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>
                        </TooltipProvider>
                    )}
                </div>

                <div className="flex items-center justify-between mt-auto pt-3 sm:pt-4 border-t border-white/10">
                    <div>
                        <p className="text-xs text-slate-300 mb-0.5">{t('price')}</p>

                        <span className="text-xl font-extrabold tracking-tight text-white">{formatPrice(property?.price, getListingCurrencyCode(property), getListingCurrencySymbol(property))}</span>

                    </div>
                    <CustomLink
                        href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`}
                        className="flex items-center justify-center shrink-0 border border-white/30 text-white/80 group-hover:bg-white group-hover:text-slate-900 w-9 h-9 lg:w-9 lg:h-9 xl:w-10 xl:h-10 2xl:w-11 2xl:h-11 rounded-full transition-all duration-300 ease-out"
                        aria-label={t('viewPropertyDetails')}
                        onClick={handlePropertyClick}
                    >
                        <ArrowRight size={16} className="flex-shrink-0 lg:w-3.5 lg:h-3.5 xl:w-4 xl:h-4 2xl:w-[18px] 2xl:h-[18px] rtl:rotate-180" />
                        <span className="sr-only">{t('viewPropertyDetails')}</span>
                    </CustomLink>
                </div>
            </div>
        </div>

    );
};

export default FeaturedPropertyHorizontalCard;