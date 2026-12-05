"use client";
import { useRef } from "react";
import { HiMapPin, HiOutlinePhoto } from "react-icons/hi2";
import { useTranslation } from "@/components/context/TranslationContext";
import { buildListingPath } from "@/utils/preview/listingPath";
import Map from "@/components/google-maps/GoogleMap";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import { InfoGrid } from "./PreviewSections";

const WEB_HOST = String(process.env.NEXT_PUBLIC_WEB_URL || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");

// Read-only copy of the Location step's map; without coordinates it centres on the site default and shows no marker
const MapBlock = ({ address, latitude, longitude }) => {
    const hasPin = Boolean(latitude && longitude);
    return (
        <div className="flex flex-col gap-2">
            <div className="w-full h-56 sm:h-72 lg:h-80 rounded-xl overflow-hidden border newBorderColor">
                <Map
                    latitude={latitude}
                    longitude={longitude}
                    showLabel={false}
                    showRadius={false}
                    showMarker={hasPin}
                    isDraggable={false}
                    onSelectLocation={() => {}}
                />
            </div>
            {address && (
                <p className="flex items-start gap-1.5 leadColor text-xs sm:text-sm font-medium break-words">
                    <HiMapPin className="w-4 h-4 mt-0.5 primaryColor shrink-0" aria-hidden="true" />
                    <span>{address}</span>
                </p>
            )}
        </div>
    );
};

export const LocationSummary = ({ address, city, state, country, area, society, pincode, landmark, latitude, longitude }) => {
    const t = useTranslation();
    const parts = [
        { key: "society", label: t("societyApartment") && t("societyApartment") !== "societyApartment" ? t("societyApartment") : "Society/Apartment", value: society },
        { key: "area", label: t("areaLocality") && t("areaLocality") !== "areaLocality" ? t("areaLocality") : "Area/Locality", value: area },
        { key: "city", label: t("cityVillage") && t("cityVillage") !== "cityVillage" ? t("cityVillage") : "City/Village", value: city },
        { key: "pincode", label: t("zipPinCode") && t("zipPinCode") !== "zipPinCode" ? t("zipPinCode") : "Zip/Pin Code", value: pincode },
        { key: "landmark", label: t("landmark") && t("landmark") !== "landmark" ? t("landmark") : "Landmark", value: landmark },
        { key: "state", label: t("state") || "State", value: state },
        { key: "country", label: t("country") || "Country", value: country },
    ].filter((part) => part.value);
    return (
        <div className="flex flex-col gap-3">
            <MapBlock address={address} latitude={latitude} longitude={longitude} />
            {parts.length > 0 && <InfoGrid items={parts} />}
        </div>
    );
};

// Mirrors how a search engine lists the page; shows only the meta fields, since whether they exist is the admin's AI "Generate SEO details" choice and the preview must not invent them
export const SeoSummary = ({ meta, kind = "property", slug = "", title = "", ogImage = "", onEditSeo, onAddOgFile }) => {
    const t = useTranslation();
    const ogInputRef = useRef(null);
    // Opens the file picker straight away; without a file handler it falls back to the SEO editor
    const handleAddOgClick = () => (onAddOgFile ? ogInputRef.current?.click() : onEditSeo?.());
    const handleOgFileChange = (event) => {
        const file = event.target.files?.[0];
        // Reset so picking the same file again still fires a change
        event.target.value = "";
        if (file) onAddOgFile(file);
    };
    const keywords = (meta.metaKeywords || "").split(",").map((k) => k.trim()).filter(Boolean);
    const shownTitle = meta.metaTitle;
    const shownDescription = meta.metaDescription;
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col rounded-xl border newBorderColor overflow-hidden min-w-0">
                {ogImage ? (
                    <ImageWithPlaceholder src={ogImage} alt={t("ogImage")} className="w-full h-40 sm:h-52 object-cover" />
                ) : onEditSeo && (
                    <div className="m-3 sm:m-4 mb-0 sm:mb-0 rounded-xl border-2 border-dashed primaryBorderColor primaryBackgroundBg p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-start">
                        <span className="w-12 h-12 rounded-2xl primaryBgLight12 primaryColor flex items-center justify-center shrink-0">
                            <HiOutlinePhoto className="w-6 h-6" aria-hidden="true" />
                        </span>
                        <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <span className="brandColor text-sm sm:text-base font-bold">{t("ogImageNudgeTitle")}</span>
                            <span className="leadColor text-xs sm:text-sm font-medium">{t("ogImageNudgeDesc")}</span>
                        </span>
                        <button
                            type="button"
                            onClick={handleAddOgClick}
                            className="shrink-0 bg-primary text-primary-foreground rounded-xl px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("ogImageNudgeAction")}
                        </button>
                        <input ref={ogInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleOgFileChange} aria-hidden="true" tabIndex={-1} />
                    </div>
                )}
                <div className="flex flex-col gap-1 p-3 sm:p-4 min-w-0">
                <span className="text-success text-xs truncate" dir="ltr">{`${WEB_HOST}${buildListingPath(kind, slug, title)}`}</span>
                {shownTitle && <span className="text-primary text-sm sm:text-base font-semibold truncate">{shownTitle}</span>}
                {shownDescription && <p className="leadColor text-xs sm:text-sm line-clamp-2 break-words">{shownDescription}</p>}
                {!shownTitle && !shownDescription && onEditSeo && (
                    <div className="flex flex-col mt-1">
                        <span className="min-w-0 flex flex-col gap-0.5">
                            <span className="brandColor text-sm font-bold">{t("seoMetaNudgeTitle")}</span>
                            <span className="leadColor text-xs sm:text-sm font-medium">{t("seoMetaNudgeDesc")}</span>
                        </span>
                    </div>
                )}
                </div>
            </div>
            {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {keywords.map((keyword, index) => (
                        <span key={`${keyword}-${index}`} className="primaryBgLight12 primaryColor rounded-lg px-2.5 py-1 text-xs font-medium">
                            {keyword}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};
