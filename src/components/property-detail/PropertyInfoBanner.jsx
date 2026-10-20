import React from "react";
import { FaBed, FaBath, FaRulerCombined } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { useTranslation } from "../context/TranslationContext";
import { capitalizeFirstLetter, formatPriceAbbreviated, getDisplayValueForOption, truncate } from "@/utils/helperFunction";
import Image from "next/image";
import { LuMapPin } from "react-icons/lu";
import { IoMdTime } from "react-icons/io";
import { ReactSVG } from "react-svg";

const PropertyInfoBanner = ({ property }) => {
  const t = useTranslation();

  return (
    <div className="cardBg rounded-xl p-4 shadow-sm md:p-4 lg:p-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-2 border-b pb-2 md:gap-6">
        {/* Left side - Title and Location */}
        <div className="flex flex-col gap-3 w-full">
          <span className="block md:hidden leadColor text-sm font-medium">{t("propertyId")} : {property?.id}</span>
          <div className="mb-2 flex items-center gap-2 md:gap-4">
            <div className="primaryBackgroundBg flex items-center justify-center rounded-lg px-4 py-2">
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
                className="brandColor h-5 w-5 rounded-full object-cover"
                alt={property?.category?.translated_name || property?.category?.name || 'category icon'}
              />
              {property?.category?.category && (
                <span className="leadColor ml-2 text-sm font-semibold">
                  {property?.category?.translated_name || property?.category?.category}
                </span>
              )}
            </div>
            {property?.post_created && (
              <div className="flex items-center gap-1 text-xs font-semibold text-gray-500 md:text-sm">
                <IoMdTime className="h-4 w-4 md:h-6 md:w-6" />
                <span>{property?.post_created}</span>
              </div>
            )}
          </div>
          <h2 className="blackTextColor text-xl font-bold sm:text-base md:text-xl lg:text-2xl">
            {capitalizeFirstLetter(property?.translated_title || property?.title)}
          </h2>
          {property?.certification_number && (
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                property?.certification_status === 'verified'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                  : property?.certification_status === 'rejected'
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/10'
              }`}>
                {property?.certification_status === 'verified' ? (
                  <span className="flex items-center gap-1">
                    <svg className="h-3 w-3 fill-emerald-500" viewBox="0 0 8 8">
                      <circle cx="4" cy="4" r="3" />
                    </svg>
                    {t("RERA Registered")}
                  </span>
                ) : property?.certification_status === 'rejected' ? (
                  t("RERA Rejected")
                ) : (
                  t("RERA Pending")
                )}
              </span>
              {property?.certification_url ? (
                <a
                  href={property?.certification_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-500 underline flex items-center gap-0.5"
                >
                  {property?.certification_number}
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                </a>
              ) : (
                <span className="text-xs text-gray-500 font-mono">{property?.certification_number}</span>
              )}
            </div>
          )}
        </div>

        {/* Right side - Price and Type */}
        <div className="w-full md:w-fit flex flex-col items-end self-start">
          <div className="mb-2 w-full md:w-fit flex flex-row-reverse md:flex-col justify-between  md:justify-normal items-center gap-1 md:gap-3">
            <div className="flex justify-center items-center gap-2">
              <span className="hidden md:block text-nowrap leadColor text-sm font-medium">{t("propertyId")} : {property?.id}</span>
              <span
                className={`status-badge self-end ${property?.property_type === "sell" ? "primarySellBg primarySellText" : "primaryRentBg primaryRentText"} mr-3`}
              >
                {t(property?.property_type)}
              </span>
            </div>
            <span className="brandColor text-sm font-bold sm:text-base md:text-xl lg:text-2xl">
              {formatPriceAbbreviated(property?.price)}
              {property?.property_type === "rent" &&
                property?.rent_duration && (
                  <span className="ml-1 text-sm font-normal">
                    /{property?.rent_duration}
                  </span>
                )}
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-semibold sm:justify-between md:text-sm">
        <div className="leadColor flex items-center text-sm">
          <LuMapPin className="mr-1 text-lg shrink-0" />
          <span>
            {property?.address}, {property?.city}, {property?.state}
          </span>
        </div>
        <div className="place-self-center flex flex-wrap justify-center md:justify-normal items-center gap-4 md:gap-4 [&>div:last-child>span]:border-0">
          {property?.parameters?.slice(0, 4)?.map((parameter, idx) => (
            <div
              key={parameter?.id}
              className="flex items-center gap-2 md:gap-3"
            >
              <ReactSVG
                src={parameter?.image}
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
                className="leadColor h-4 w-4 object-contain"
                alt={parameter?.translated_name || parameter?.name || 'facilites icon'}
              />

              <span className="text-sm truncate font-medium">
                {getDisplayValueForOption(parameter)}
              </span>
              <span className="h-4 border-r" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PropertyInfoBanner;
