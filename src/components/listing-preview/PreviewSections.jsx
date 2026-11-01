"use client";
import { useEffect, useRef, useState } from "react";
import { FiFileText, FiVideo } from "react-icons/fi";
import { HiOutlineMapPin } from "react-icons/hi2";
import { LuBath, LuBedDouble, LuSquare } from "react-icons/lu";
import { useTranslation } from "@/components/context/TranslationContext";

export const CategoryChip = ({ category }) => {
    const name = category?.translated_name || category?.category;
    if (!name) return null;
    return (
        <span className="inline-flex items-center h-7 px-2.5 rounded-md primaryBackgroundBg brandColor text-xs font-semibold">
            {name}
        </span>
    );
};

export const TypeBadge = ({ label, className = "" }) => {
    if (!label) return null;
    return <span className={`inline-flex items-center h-7 px-2.5 rounded-md text-xs font-bold ${className}`}>{label}</span>;
};

export const AddressLine = ({ address }) => (
    <p className="flex items-start gap-1.5 leadColor text-xs sm:text-sm">
        <HiOutlineMapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span className="min-w-0 break-words">{address}</span>
    </p>
);

// Matched on the English name too, since translated names can be in any script
const findParam = (parameters, pattern) =>
    parameters.find((param) => pattern.test(param.name || "") || pattern.test(param.translated_name || ""));

const StatsRow = ({ parameters = [] }) => {
    const t = useTranslation();
    const bed = findParam(parameters, /bed/i);
    const bath = findParam(parameters, /bath/i);
    const area = findParam(parameters, /built/i) || findParam(parameters, /area/i);
    const stats = [
        bed && { key: "bed", Icon: LuBedDouble, label: `${bed.value} ${t("beds")}` },
        bath && { key: "bath", Icon: LuBath, label: `${bath.value} ${t("baths")}` },
        area && { key: "area", Icon: LuSquare, label: area.value },
    ].filter(Boolean);
    if (stats.length === 0) return null;
    return (
        <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-3 border-t newBorderColor">
            {stats.map(({ key, Icon, label }) => (
                <li key={key} className="inline-flex items-center gap-1.5 brandColor text-xs sm:text-sm font-semibold">
                    <Icon className="w-4 h-4 leadColor shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                </li>
            ))}
        </ul>
    );
};

export const DetailsSummary = ({ title, price, address, parameters }) => {
    const t = useTranslation();
    return (
        <div className="flex flex-col gap-2 sm:gap-3">
            <h2 className={`text-xl sm:text-2xl lg:text-3xl font-bold leading-tight break-words ${title ? "brandColor" : "leadColor"}`}>
                {title || t("notAdded")}
            </h2>
            {price && <p className="primaryColor text-xl sm:text-2xl lg:text-3xl font-bold">{price}</p>}
            {address && <AddressLine address={address} />}
            <StatsRow parameters={parameters} />
        </div>
    );
};

// Clamped on mobile only, so a long AI description doesn't push the other sections far down the page
export const TextBlock = ({ text }) => {
    const t = useTranslation();
    const textRef = useRef(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isOverflowing, setIsOverflowing] = useState(false);

    useEffect(() => {
        const element = textRef.current;
        if (!element) return;
        const measure = () => {
            // Only measurable while clamped; once expanded the last result is kept so the "Show Less" button stays
            if (!isExpanded) setIsOverflowing(element.scrollHeight > element.clientHeight + 1);
        };
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [text, isExpanded]);

    return (
        <div className="flex flex-col items-start gap-1.5">
            <p ref={textRef} className={`leadColor text-sm leading-relaxed whitespace-pre-line break-words ${isExpanded ? "" : "line-clamp-4 sm:line-clamp-none"}`}>
                {text}
            </p>
            {isOverflowing && (
                <button
                    type="button"
                    onClick={() => setIsExpanded((prev) => !prev)}
                    aria-expanded={isExpanded}
                    className="sm:hidden primaryColor text-sm font-semibold cursor-pointer"
                >
                    {isExpanded ? t("showLess") : t("showMore")}
                </button>
            )}
        </div>
    );
};

export const InfoGrid = ({ items }) => (
    <dl className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
        {items.map((item) => (
            <div key={item.key} className="primaryBackgroundBg rounded-xl p-3 flex flex-col gap-0.5 min-w-0">
                <dt className="leadColor text-xs">{item.label}</dt>
                <dd className="brandColor text-sm sm:text-base font-bold break-words">{item.value}</dd>
            </div>
        ))}
    </dl>
);

export const DistanceList = ({ items, unit }) => {
    const t = useTranslation();
    return (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
            {items.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5 primaryBackgroundBg rounded-xl px-3 py-2.5 text-sm">
                    <HiOutlineMapPin className="w-4 h-4 leadColor shrink-0" aria-hidden="true" />
                    <span className="flex-1 min-w-0 brandColor truncate">{item.translated_name || item.name}</span>
                    <span className="primaryColor font-bold shrink-0">
                        {item.distance} {unit ? t(item.distance > 1 ? `${unit}s` : unit) : ""}
                    </span>
                </li>
            ))}
        </ul>
    );
};

const MediaRow = ({ Icon, label, value }) => {
    const t = useTranslation();
    return (
        <div className="flex items-center gap-2.5 text-sm">
            <Icon className="w-4 h-4 brandColor shrink-0" aria-hidden="true" />
            <span className="brandColor font-medium shrink-0">{label}</span>
            <span className="flex-1 min-w-0 truncate text-end leadColor">{value || t("notAdded")}</span>
        </div>
    );
};

export const MediaSummary = ({ videoValue, documentNames = [] }) => {
    const t = useTranslation();
    return (
        <div className="flex flex-col gap-3">
            <MediaRow Icon={FiVideo} label={t("video")} value={videoValue} />
            <MediaRow Icon={FiFileText} label={t("documents")} value={documentNames.length ? String(documentNames.length) : ""} />
            {documentNames.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {documentNames.map((name, index) => (
                        <li key={`${name}-${index}`} className="max-w-full truncate primaryBackgroundBg brandColor rounded-lg px-2.5 py-1 text-xs">
                            {name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

// A URL-only document (already uploaded) shows its file name, not the whole link
export const toFileName = (value) => String(value || "").split("/").pop();
