'use client';

import { useTranslation } from '../context/TranslationContext';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import CustomLink from "../context/CustomLink";
import { addFavouritePropertyApi } from "@/api/apiRoutes";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { FiHeart } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';

import { useFormatPriceAbbreviated, handlePackageCheck, resolveLocalizedUrl } from '@/utils/helperFunction';
import { getListingCurrencyCode, getListingCurrencySymbol } from '@/utils/listingCurrencyHelpers';
import { useFormatPrice } from '@/hooks/useFormatPrice';

import { featuredIcon } from '@/assets/svg';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import CardSvgIcon from './CardSvgIcon';


const MapPropertyCard = ({ property, removeCard = null }) => {
    const t = useTranslation();
    const formatPriceAbbreviated = useFormatPriceAbbreviated();
    const isUserLoggedIn = useAuthStatus();
    const router = useRouter();
    const { lang } = router?.query;
    const { formatPrice } = useFormatPrice();
    const userData = useSelector((state) => state.User?.data);
    const isUserProperty = userData && property?.added_by === userData?.id;

    const [isLiked, setIsLiked] = useState(Boolean(property?.is_favourite));
    const [isLoading, setIsLoading] = useState(false);
    const [isDisliked, setIsDisliked] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);

    // Handle Like
    const handleLike = async (e) => {
        e?.preventDefault();
        e?.stopPropagation();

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
                toast.success(t(res.message));
            } else {
                // Revert on failure
                setIsLiked(false);
                toast.error(res.message);
            }
        } catch (error) {
            // Revert on error
            setIsLiked(false);
            console.error("Error adding to favorites:", error);
            toast.error(t((error?.message) || t("errorAddingToFavorites")));
        } finally {
            setIsLoading(false);
        }
    };

    // Handle Dislike
    const handleDislike = async (e) => {
        e?.preventDefault();
        e?.stopPropagation();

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
                toast.success(t(res.message));
                // If we're in favorites view, remove the card
                if (removeCard) {
                    removeCard(property?.id);
                }
            } else {
                // Revert on failure
                setIsLiked(true);
                setIsDisliked(false);
                toast.error(res.message);
            }
        } catch (error) {
            // Revert on error
            setIsLiked(true);
            setIsDisliked(false);
            console.error("Error removing from favorites:", error);
            toast.error(t(error?.message) || t("errorRemovingFromFavorites"));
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
        if (property?.is_premium) {
            handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, isUserProperty, false, t);
        } else if (isUserProperty) {
            router?.push(resolveLocalizedUrl(`/my-property/${property.slug_id}`, router));
        } else {
            router.push(resolveLocalizedUrl(`/property-details/${property.slug_id}`, router));
        }
    };


    return (
        <div className="group w-full h-fit bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-slate-300/90 dark:hover:border-slate-700">
            {/* Property Image */}
            {/* Image & Favorite Button */}
            <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                <CustomLink
                    href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`}
                    aria-label={property.title}
                    className="block"
                    onClick={handlePropertyClick}
                    tabIndex={-1}
                >
                    <ImageWithPlaceholder
                        src={property.title_image}
                        alt={property.title}
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/15 opacity-60 transition-opacity duration-300 ease-in-out group-hover:opacity-80"></div>
                </CustomLink>

                <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
                    {property.promoted && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/80 dark:bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md ring-1 ring-white/15 shadow-sm">
                            <div className="h-3.5 w-3.5">{featuredIcon()}</div>
                            {t("featured")}
                        </span>
                    )}
                    {!property.promoted && <div></div>}

                    <button
                        onClick={isLiked ? handleDislike : handleLike}
                        disabled={isLoading}
                        aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
                        className={`flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/55 text-white backdrop-blur-md ring-1 ring-white/20 transition-all duration-200 hover:bg-slate-900/80 ${isLoading ? "cursor-not-allowed opacity-50" : "hover:scale-105"}`}
                    >
                        {isLiked ? (
                            <FaHeart className="text-sm text-rose-500" />
                        ) : (
                            <FiHeart className="text-sm text-white" />
                        )}
                    </button>
                </div>

                <span className="absolute bottom-3 left-3 rtl:left-auto rtl:right-3 flex items-center gap-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10">
                    <CardSvgIcon
                        src={property?.category?.image}
                        alt={property?.category?.translated_name || property?.category?.name || 'category icon'}
                    />
                    <span className="line-clamp-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {property.category?.translated_name || property.category?.category}
                    </span>
                </span>
            </div>


            {/* Property details */}
            <div className="">
                <div className="space-y-1">
                    {/* Title and rent tag */}
                    <div className="p-3.5 pb-2.5 flex flex-col gap-1">

                        <div className="flex justify-between items-start gap-2">
                            <h3 className="font-bold tracking-tight text-base text-slate-900 dark:text-slate-100 truncate">
                                {property?.translated_title || property?.title}
                            </h3>
                            {property.property_type && (
                                <span
                                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${property.property_type === "sell" ? "primarySellBg primarySellText dark:bg-cyan-500/15 dark:text-cyan-300" : "primaryRentBg primaryRentText dark:bg-amber-500/15 dark:text-amber-300"}`}
                                >
                                    {t(property.property_type)}
                                </span>
                            )}
                        </div>

                        {/* Location */}
                        <p
                            className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate"
                            itemProp="addressLocality"
                        >{[property?.society, property?.area, property?.city, property?.state, property?.country].filter(Boolean).join(", ") || property?.address || ""}</p>
                    </div>

                    {/* Divider */}
                    <hr className="border-slate-100 dark:border-slate-800/80" />

                    {/* Price and details button */}
                    <div className="flex justify-between items-center px-3.5 py-2.5">
                        <span
                            className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
                            itemProp="price"
                            content={property?.price}
                        >
                            {property?.price

                                ? formatPrice(property?.price.toString(), getListingCurrencyCode(property), getListingCurrencySymbol(property))

                                : ""}
                        </span>
                        <CustomLink href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`} title={property?.translated_title || property?.title} onClick={handlePropertyClick}>
                            <div className="border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-3 text-center text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                {t("details")}
                            </div>
                        </CustomLink>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MapPropertyCard; 