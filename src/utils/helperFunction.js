import { useCallback } from "react";
import { useSelector } from "react-redux";
import { store } from "@/redux/store";
import { getTranslationByLocale } from "./translation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { PackageTypes } from "./checkPackages/packageTypes";
import { checkPackageAvailable } from "./checkPackages/checkPackage";
import { featurePropertyApi, getMapDetailsApi } from "@/api/apiRoutes";
import { parsePlaceDetails, extractAddressParts } from "@/utils/googlePlaces";
import { isOpenStreetMapProvider } from "@/utils/mapProvider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { setLocationAction } from "@/redux/slices/locationSlice";
import { setRole } from "@/redux/slices/authSlice";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";
// Helper function to get translations in non-component files
const t = (label) => {
  try {
    const LanguageSettings = store?.getState()?.LanguageSettings;
    if (!LanguageSettings) {
      return label; // Fallback if store not ready
    }
    const translations = LanguageSettings?.current_language?.file_name;
    const currentLocale = LanguageSettings?.default_language;

    if (translations) {
      return translations[label] || label;
    } else {
      const fallbackTranslations = getTranslationByLocale(currentLocale);
      return fallbackTranslations[label] || label;
    }
  } catch (error) {
    console.error("Error in translation function:", error);
    return label;
  }
};

export const truncate = (input, maxLength) => {
  // Check if input is undefined or null
  if (!input) {
    return ""; // or handle the case as per your requirement
  }
  // Convert input to string to handle both numbers and text
  let text = String(input);
  // If the text length is less than or equal to maxLength, return the original text
  if (text.length <= maxLength) {
    return text;
  } else {
    // Otherwise, truncate the text to maxLength characters and append ellipsis
    return text.slice(0, maxLength) + "...";
  }
};

export const formatExpiryDateLabel = (expiryDate, translate = t) => {
  if (!expiryDate) return "-";

  const expiry = new Date(expiryDate);
  if (Number.isNaN(expiry.getTime())) return "-";

  const now = new Date();
  const diffMs = expiry - now;

  if (diffMs <= 0) return translate("expired");

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays >= 30) {
    const diffMonths = Math.floor(diffDays / 30);
    const unit = diffMonths === 1 ? translate("month") : translate("months");

    return `${translate("expiresIn")} ${diffMonths} ${unit}`;
  }

  if (diffDays >= 1) {
    const unit = diffDays === 1 ? translate("day") : translate("days");
    return `${translate("expiresIn")} ${diffDays} ${unit}`;
  }

  if (diffHours >= 1) {
    const unit = diffHours === 1 ? translate("hour") : translate("hours");
    return `${translate("expiresIn")} ${diffHours} ${unit}`;
  }

  if (diffMinutes >= 1) {
    const unit = diffMinutes === 1 ? translate("minute") : translate("minutes");
    return `${translate("expiresIn")} ${diffMinutes} ${unit}`;
  }

  return translate("lessThanMinuteLeft");
};

// export const formatPriceAbbreviated = (price) => {
//   try {
//     const WebSetting = store?.getState()?.WebSetting;
//     const systemSettingsData = WebSetting?.data;
//     const CurrencySymbol = systemSettingsData?.currency_symbol || "";
//     const CurrecyCode = systemSettingsData?.selected_currency_data?.code || "";
//     const FullPriceShow = systemSettingsData?.number_with_suffix === "1";

//     if (FullPriceShow) {
//       if (price >= 1000000000) {
//         // Billions
//         return CurrencySymbol + (price / 1000000000).toFixed(1) + "B";
//       } else if (price >= 1000000) {
//         // Millions
//         return CurrencySymbol + (price / 1000000).toFixed(1) + "M";
//       } else if (price >= 1000) {
//         // Thousands
//         return CurrencySymbol + (price / 1000).toFixed(1) + "K";
//       } else {
//         // Less than 1K
//         return CurrencySymbol + price ? CurrencySymbol + price?.toString() : "";
//       }
//     } else {
//       return CurrencySymbol + price ? CurrencySymbol + price?.toString() : "";
//     }
//   } catch (error) {
//     console.error("Error in formatPriceAbbreviated:", error);
//     return price ? price.toString() : "";
//   }
// };

const currencyLocaleMap = {
  USD: "en-US", CAD: "en-CA", MXN: "es-MX",
  EUR: "de-DE", GBP: "en-GB", CHF: "de-CH", SEK: "sv-SE", NOK: "nb-NO", DKK: "da-DK", PLN: "pl-PL", CZK: "cs-CZ", HUF: "hu-HU", RON: "ro-RO", BGN: "bg-BG", RUB: "ru-RU", UAH: "uk-UA", TRY: "tr-TR",
  SAR: "en-SA", QAR: "en-QA", KWD: "en-KW", BHD: "en-BH", OMR: "en-OM", JOD: "en-JO", AED: "en-AE", ILS: "he-IL", IRR: "fa-IR", IQD: "en-IQ", YER: "en-YE",
  INR: "en-IN", PKR: "ur-PK", BDT: "bn-BD", NPR: "ne-NP", LKR: "si-LK", BTN: "dz-BT", AFN: "fa-AF",
  CNY: "zh-CN", JPY: "ja-JP", KRW: "ko-KR", HKD: "zh-HK", TWD: "zh-TW", MNT: "mn-MN",
  SGD: "en-SG", MYR: "ms-MY", IDR: "id-ID", THB: "th-TH", PHP: "en-PH", VND: "vi-VN", MMK: "my-MM", KHR: "km-KH", LAK: "lo-LA", BND: "ms-BN",
  AUD: "en-AU", NZD: "en-NZ", FJD: "en-FJ",
  ZAR: "en-ZA", NGN: "en-NG", KES: "sw-KE", GHS: "en-GH", ETB: "am-ET", TZS: "sw-TZ", UGX: "en-UG", RWF: "rw-RW", NAD: "en-NA", ZMW: "en-ZM", MAD: "en-MA", DZD: "en-DZ", TND: "en-TN", EGP: "en-EG", SOS: "so-SO", XOF: "fr-SN", XAF: "fr-CM",
  ARS: "es-AR", BRL: "pt-BR", CLP: "es-CL", COP: "es-CO", PEN: "es-PE", UYU: "es-UY", BOB: "es-BO", VES: "es-VE", GTQ: "es-GT", CRC: "es-CR", DOP: "es-DO", JMD: "en-JM",
  GEL: "ka-GE", AMD: "hy-AM", AZN: "az-AZ", KZT: "kk-KZ", UZS: "uz-UZ", BYN: "be-BY",
};

// Currencies using the Indian numbering system (Lakh/Crore) instead of Thousand/Million/Billion — the whole South Asian currencyLocaleMap block.
const INDIAN_NUMBERING_CURRENCIES = new Set([
  "INR", "PKR", "BDT", "NPR", "LKR", "BTN", "AFN",
]);

// Deterministic (ICU-independent) magnitude abbreviation: Indian-numbering currencies get L/Cr, everything else K/M/B/T; trailing zeros/decimal point stripped so 7800000 -> "78L", not "78.00L".
const formatCompactMagnitude = (numericPrice, currencyCode) => {
  const strip = (n) => n.toFixed(2).replace(/\.?0+$/, "");
  if (INDIAN_NUMBERING_CURRENCIES.has(currencyCode)) {
    if (numericPrice >= 10000000) return strip(numericPrice / 10000000) + "Cr";
    if (numericPrice >= 100000) return strip(numericPrice / 100000) + "L";
    if (numericPrice >= 1000) return strip(numericPrice / 1000) + "K";
    return String(numericPrice);
  }
  if (numericPrice >= 1e12) return strip(numericPrice / 1e12) + "T";
  if (numericPrice >= 1e9) return strip(numericPrice / 1e9) + "B";
  if (numericPrice >= 1e6) return strip(numericPrice / 1e6) + "M";
  if (numericPrice >= 1e3) return strip(numericPrice / 1e3) + "K";
  return String(numericPrice);
};

// overrideSettings, when passed, wins over store.getState()
export const formatPriceAbbreviated = (price, currencyCode, currencySymbol, overrideSettings) => {
  try {
    const systemSettingsData = overrideSettings ?? store?.getState()?.WebSetting?.data;

    let activeCurrency = null;
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("ebroker_currency_data");
        if (raw) activeCurrency = JSON.parse(raw);
      } catch (_) {}
    }

    const defaultAdminCode =
      systemSettingsData?.currency_code ||
      systemSettingsData?.selected_currency_data?.code ||
      "INR";
    const defaultAdminSymbol =
      systemSettingsData?.currency_symbol ||
      systemSettingsData?.selected_currency_data?.symbol ||
      "";

    let finalPrice = Number(price);
    if (!Number.isFinite(finalPrice)) {
      return "";
    }

    let resolvedCurrencyCode = currencyCode || defaultAdminCode;
    let resolvedSymbol = currencySymbol || defaultAdminSymbol;

    if (activeCurrency && activeCurrency.code && activeCurrency.rate > 0) {
      if (activeCurrency.code !== defaultAdminCode) {
        finalPrice = finalPrice / activeCurrency.rate;
        resolvedCurrencyCode = activeCurrency.code;
        resolvedSymbol = activeCurrency.symbol;
      }
    }

    // Suffix grouping (K/M/B vs L/Cr) follows active country's locale
    const activeCountry = store?.getState()?.CountrySettings?.active_country;
    const suffixCurrencyCode = activeCountry?.currency_code || resolvedCurrencyCode;
    const suffixLocale = activeCountry?.currency_code
      ? currencyLocaleMap[activeCountry.currency_code]
      : (currencyLocaleMap[resolvedCurrencyCode] || "en-IN");

    const fullPriceShow = systemSettingsData?.number_with_suffix === "1";

    if (fullPriceShow) {
      return `${resolvedSymbol}${formatCompactMagnitude(finalPrice, suffixCurrencyCode)}`;
    }

    // Full format
    return new Intl.NumberFormat(suffixLocale, {
      style: "currency",
      currency: resolvedCurrencyCode,
      notation: "standard",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(finalPrice);
  } catch (error) {
    console.error("Error in formatPriceAbbreviated:", error);

    const WebSetting = store?.getState()?.WebSetting;
    const currencySymbolFallback =
      currencySymbol || WebSetting?.data?.currency_symbol || "";

    return `${currencySymbolFallback}${Number(price || 0).toLocaleString("en-IN")}`;
  }
};

export const formatPriceAbbreviatedIndian = (price, currencySymbol, overrideSettings) => {
  try {
    const systemSettingsData = overrideSettings ?? store?.getState()?.WebSetting?.data;
    const fullPriceShow = systemSettingsData?.number_with_suffix === "1";
    if (price === null || price === undefined || price === "") return "";
    let numericPrice = Number(price);
    if (!Number.isFinite(numericPrice)) return "";

    let activeCurrency = null;
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("ebroker_currency_data");
        if (raw) activeCurrency = JSON.parse(raw);
      } catch (_) {}
    }

    const defaultAdminCode = systemSettingsData?.currency_code || "INR";
    let symbol =
      currencySymbol ||
      systemSettingsData?.selected_currency_data?.symbol ||
      systemSettingsData?.currency_symbol ||
      "";

    if (activeCurrency && activeCurrency.code && activeCurrency.rate > 0) {
      if (activeCurrency.code !== defaultAdminCode) {
        numericPrice = numericPrice / activeCurrency.rate;
        symbol = activeCurrency.symbol;
      }
    }

    if (fullPriceShow) {
      return `${symbol}${formatCompactMagnitude(numericPrice, activeCurrency?.code || "INR")}`;
    }
    return `${symbol}${numericPrice.toLocaleString(activeCurrency?.code === "USD" ? "en-US" : "en-IN")}`;
  } catch (e) {
    return `${price}`;
  }
};

// Same formatting as formatPriceAbbreviated, but subscribed via useSelector so price displays re-render when the active country changes
export const useFormatPriceAbbreviated = () => {
  const systemSettingsData = useSelector((state) => state?.WebSetting?.data);
  const activeCountry = useSelector((state) => state?.CountrySettings?.active_country);

  return useCallback(
    (price, currencyCode, currencySymbol) => {
      return formatPriceAbbreviated(price, currencyCode, currencySymbol, systemSettingsData);
    },
    [systemSettingsData, activeCountry]
  );
};

export const timeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const secondsAgo = Math.floor((now - date) / 1000);

  const intervals = [
    { label: "year", seconds: 31536000 },
    { label: "month", seconds: 2592000 },
    { label: "week", seconds: 604800 },
    { label: "day", seconds: 86400 },
    { label: "hour", seconds: 3600 },
    { label: "minute", seconds: 60 },
    { label: "second", seconds: 1 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(secondsAgo / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? "s" : ""} ago`;
    }
  }

  return "just now";
};

// Compact "posted since" label (e.g. "8m", "2h", "3d") for story badges, vs. timeAgo()'s verbose "8 minutes ago"; only used for stories (24h max) so hours/minutes cover the range. `long: true` spells out the unit (e.g. "2 Minutes ago") for places with room like table cells; pass `t` (from useTranslation) to translate the long form, otherwise English keys are returned as-is.
export const getShortTimeAgo = (dateString, long = false, t) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const secondsAgo = Math.floor((new Date() - date) / 1000);
  if (Number.isNaN(secondsAgo)) return "";

  const translate = typeof t === "function" ? t : (key) => key;

  const intervals = [
    { label: "h", seconds: 3600, singularKey: "hour", pluralKey: "hours" },
    { label: "m", seconds: 60, singularKey: "minute", pluralKey: "minutes" },
  ];

  for (const interval of intervals) {
    const count = Math.floor(secondsAgo / interval.seconds);
    if (count >= 1) {
      if (!long) return `${count}${interval.label}`;
      const unitKey = count === 1 ? interval.singularKey : interval.pluralKey;
      return `${count} ${translate(unitKey)} ${translate("ago")}`;
    }
  }

  return long ? translate("justNow") : "now";
};

export const BadgeSvg = ({
  color = "#fff"
}) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 20 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15 2.9165H5C4.46957 2.9165 3.96086 3.12923 3.58579 3.50788C3.21071 3.88654 3 4.4001 3 4.9356V13.8592C3.00019 14.2151 3.09353 14.5646 3.27057 14.8723C3.44762 15.18 3.70208 15.435 4.00817 15.6115L9.50409 18.7832C9.65504 18.8705 9.82601 18.9165 10 18.9165C10.174 18.9165 10.345 18.8705 10.4959 18.7832L15.9918 15.6115C16.298 15.4351 16.5526 15.1802 16.7296 14.8724C16.9067 14.5647 17 14.2151 17 13.8592V4.9356C17 4.4001 16.7893 3.88654 16.4142 3.50788C16.0391 3.12923 15.5304 2.9165 15 2.9165ZM13.9223 9.31352L9.63897 13.6447L6.71662 10.6889C6.53155 10.4991 6.42828 10.2431 6.42933 9.97675C6.43038 9.7104 6.53565 9.45525 6.72222 9.2669C6.90878 9.07856 7.16151 8.97228 7.42535 8.97122C7.68919 8.97016 7.94275 9.07441 8.13079 9.26126L9.63897 10.7825L12.515 7.88585C12.703 7.69901 12.9566 7.59476 13.2204 7.59582C13.4843 7.59687 13.737 7.70315 13.9236 7.8915C14.1101 8.07984 14.2154 8.33499 14.2164 8.60135C14.2175 8.8677 14.1142 9.12369 13.9292 9.31352H13.9223Z"
      fill={color}
    />
  </svg>
);
export const VerifiedAgentBadge = ({ color = "#363636", width = 12, height = 14, className = "" }) => (
  <svg width={width} height={height} viewBox={`0 0 12 14`} xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      d="M9.99333 1.47833L6.32667 0.105C5.94667 -0.035 5.32667 -0.035 4.94667 0.105L1.28 1.47833C0.573333 1.745 0 2.57167 0 3.325V8.725C0 9.265 0.353333 9.97833 0.786667 10.2983L4.45333 13.0383C5.1 13.525 6.16 13.525 6.80667 13.0383L10.4733 10.2983C10.9067 9.97167 11.26 9.265 11.26 8.725V3.325C11.2667 2.57167 10.6933 1.745 9.99333 1.47833ZM7.95333 5.21167L5.08667 8.07833C4.98667 8.17833 4.86 8.225 4.73333 8.225C4.60667 8.225 4.48 8.17833 4.38 8.07833L3.31333 6.99833C3.12 6.805 3.12 6.485 3.31333 6.29167C3.50667 6.09833 3.82667 6.09833 4.02 6.29167L4.74 7.01167L7.25333 4.49833C7.44667 4.305 7.76667 4.305 7.96 4.49833C8.15333 4.69167 8.15333 5.01833 7.95333 5.21167Z"
      fill={color} />
  </svg>
);


export const VerifiedUserBadge = ({ color = "#0453fb", width = 18, height = 18 }) => (
  <svg width={width} height={height} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M16.1702 8.05492L15.1502 6.86992C14.9552 6.64492 14.7977 6.22492 14.7977 5.92492V4.64992C14.7977 3.85492 14.1452 3.20242 13.3502 3.20242H12.0752C11.7827 3.20242 11.3552 3.04492 11.1302 2.84992L9.94516 1.82992C9.42766 1.38742 8.58016 1.38742 8.05516 1.82992L6.87766 2.85742C6.65266 3.04492 6.22516 3.20242 5.93266 3.20242H4.63516C3.84016 3.20242 3.18766 3.85492 3.18766 4.64992V5.93242C3.18766 6.22492 3.03016 6.64492 2.84266 6.86992L1.83016 8.06242C1.39516 8.57992 1.39516 9.41992 1.83016 9.93742L2.84266 11.1299C3.03016 11.3549 3.18766 11.7749 3.18766 12.0674V13.3499C3.18766 14.1449 3.84016 14.7974 4.63516 14.7974H5.93266C6.22516 14.7974 6.65266 14.9549 6.87766 15.1499L8.06266 16.1699C8.58016 16.6124 9.42766 16.6124 9.95266 16.1699L11.1377 15.1499C11.3627 14.9549 11.7827 14.7974 12.0827 14.7974H13.3577C14.1527 14.7974 14.8052 14.1449 14.8052 13.3499V12.0749C14.8052 11.7824 14.9627 11.3549 15.1577 11.1299L16.1777 9.94492C16.6127 9.42742 16.6127 8.57242 16.1702 8.05492ZM12.1202 7.58242L8.49766 11.2049C8.39266 11.3099 8.25016 11.3699 8.10016 11.3699C7.95016 11.3699 7.80766 11.3099 7.70266 11.2049L5.88766 9.38992C5.67016 9.17242 5.67016 8.81242 5.88766 8.59492C6.10516 8.37742 6.46516 8.37742 6.68266 8.59492L8.10016 10.0124L11.3252 6.78742C11.5427 6.56992 11.9027 6.56992 12.1202 6.78742C12.3377 7.00492 12.3377 7.36492 12.1202 7.58242Z" fill={color} />
  </svg>
);

export const showSwal = ({
  icon,
  title,
  text,
  onConfirm,
  isPremiumCheck,
  router,
  showCancelButton = false,
  t = () => { },
  isUser = false,
}) =>
  Swal.fire({
    icon,
    title,
    text,
    showCancelButton,
    customClass: { confirmButton: "Swal-confirm-buttons", cancelButton: "Swal-cancel-buttons" },
    confirmButtonText: t("ok"),
  }).then((result) => {
    if (result.isConfirmed) {
      if (isPremiumCheck)
        router.push(`${isUser ? "/subscription-plan" : "/agent/packages"}?lang=${router?.query?.lang}`);
      else if (onConfirm) onConfirm();
    }
  });

// utils/stickyNote.js
export const createStickyNote = () => {
  const systemSettingsData = store.getState()?.WebSetting?.data;
  const appUrl = systemSettingsData?.appstore_id;

  // Create the sticky note container
  const stickyNote = document.createElement("div");
  stickyNote.style.position = "fixed";
  stickyNote.style.bottom = "0";
  stickyNote.style.width = "100%";
  stickyNote.style.backgroundColor = "#ffffff";
  stickyNote.style.color = "#000000";
  stickyNote.style.padding = "10px";
  stickyNote.style.textAlign = "center";
  stickyNote.style.fontSize = "14px";
  stickyNote.style.zIndex = "99999";

  // Create the close button
  const closeButton = document.createElement("span");
  closeButton.style.cursor = "pointer";
  closeButton.style.float = "right";
  closeButton.innerHTML = "&times;";
  closeButton.onclick = function () {
    document.body.removeChild(stickyNote);
  };

  // Add content to the sticky note
  stickyNote.innerHTML = t("chatAndNotificationNotSupported");
  stickyNote.appendChild(closeButton);

  // Conditionally add the "Download Now" link if appUrl exists
  if (appUrl) {
    const link = document.createElement("a");
    link.style.textDecoration = "underline";
    link.style.color = "#3498db";
    link.style.marginLeft = "10px"; // Add spacing between text and link
    link.innerText = t("downloadNow");
    link.href = appUrl;
    link.target = "_blank"; // Open link in a new tab
    stickyNote.appendChild(link);
  }

  // Append the sticky note to the document body
  document.body.appendChild(stickyNote);
};

/**
 * Creates a FormData object containing only non-falsy values
 * @param {Object} data - Object containing the data to be added to FormData
 * @returns {FormData} FormData object with only non-falsy values
 */
export const createFilteredFormData = (data) => {
  const formData = new FormData();

  // Iterate through all properties and only append non-falsy values
  Object.entries(data).forEach(([key, value]) => {
    // Check if value is not null, undefined, empty string, 0, false, or NaN
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });

  return formData;
};

// Utility function to filter out falsy values from params
export const getFilteredParams = (params) => {
  const filteredParams = {};
  Object.entries(params).forEach(([key, value]) => {
    // Check if value is not null, undefined, empty string, 0, false, or NaN
    if (value !== undefined && value !== null && value !== "") {
      filteredParams[key] = value;
    }
  });
  return filteredParams;
};

// Error handling function
export const handleFirebaseAuthError = (errorCode, t) => {
  const ERROR_CODES = {
    "auth/user-not-found": t("userNotFound"),
    "auth/wrong-password": t("invalidPassword"),
    "auth/email-already-in-use": t("emailInUse"),
    "auth/invalid-email": t("invalidEmail"),
    "auth/user-disabled": t("userAccountDisabled"),
    "auth/too-many-requests": t("tooManyRequests"),
    "auth/operation-not-allowed": t("operationNotAllowed"),
    "auth/internal-error": t("internalError"),
    "auth/invalid-login-credentials": t("incorrectDetails"),
    "auth/invalid-credential": t("incorrectDetails"),
    "auth/admin-restricted-operation": t("adminOnlyOperation"),
    "auth/already-initialized": t("alreadyInitialized"),
    "auth/app-not-authorized": t("appNotAuthorized"),
    "auth/app-not-installed": t("appNotInstalled"),
    "auth/argument-error": t("argumentError"),
    "auth/captcha-check-failed": t("captchaCheckFailed"),
    "auth/code-expired": t("codeExpired"),
    "auth/cordova-not-ready": t("cordovaNotReady"),
    "auth/cors-unsupported": t("corsUnsupported"),
    "auth/credential-already-in-use": t("credentialAlreadyInUse"),
    "auth/custom-token-mismatch": t("customTokenMismatch"),
    "auth/requires-recent-login": t("requiresRecentLogin"),
    "auth/dependent-sdk-initialized-before-auth": t(
      "dependentSdkInitializedBeforeAuth",
    ),
    "auth/dynamic-link-not-activated": t("dynamicLinkNotActivated"),
    "auth/email-change-needs-verification": t("emailChangeNeedsVerification"),
    "auth/emulator-config-failed": t("emulatorConfigFailed"),
    "auth/expired-action-code": t("expiredActionCode"),
    "auth/cancelled-popup-request": t("cancelledPopupRequest"),
    "auth/invalid-api-key": t("invalidApiKey"),
    "auth/invalid-app-credential": t("invalidAppCredential"),
    "auth/invalid-app-id": t("invalidAppId"),
    "auth/invalid-user-token": t("invalidUserToken"),
    "auth/invalid-auth-event": t("invalidAuthEvent"),
    "auth/invalid-cert-hash": t("invalidCertHash"),
    "auth/invalid-verification-code": t("invalidVerificationCode"),
    "auth/invalid-continue-uri": t("invalidContinueUri"),
    "auth/invalid-cordova-configuration": t("invalidCordovaConfiguration"),
    "auth/invalid-custom-token": t("invalidCustomToken"),
    "auth/invalid-dynamic-link-domain": t("invalidDynamicLinkDomain"),
    "auth/invalid-emulator-scheme": t("invalidEmulatorScheme"),
    "auth/invalid-message-payload": t("invalidMessagePayload"),
    "auth/invalid-multi-factor-session": t("invalidMultiFactorSession"),
    "auth/invalid-oauth-client-id": t("invalidOauthClientId"),
    "auth/invalid-oauth-provider": t("invalidOauthProvider"),
    "auth/invalid-action-code": t("invalidActionCode"),
    "auth/unauthorized-domain": t("unauthorizedDomain"),
    "auth/invalid-persistence-type": t("invalidPersistenceType"),
    "auth/invalid-phone-number": t("invalidPhoneNumber"),
    "auth/invalid-provider-id": t("invalidProviderId"),
    "auth/invalid-recaptcha-action": t("invalidRecaptchaAction"),
    "auth/invalid-recaptcha-token": t("invalidRecaptchaToken"),
    "auth/invalid-recaptcha-version": t("invalidRecaptchaVersion"),
    "auth/invalid-recipient-email": t("invalidRecipientEmail"),
    "auth/invalid-req-type": t("invalidReqType"),
    "auth/invalid-sender": t("invalidSender"),
    "auth/invalid-verification-id": t("invalidVerificationId"),
    "auth/invalid-tenant-id": t("invalidTenantId"),
    "auth/multi-factor-info-not-found": t("multiFactorInfoNotFound"),
    "auth/multi-factor-auth-required": t("multiFactorAuthRequired"),
    "auth/missing-android-pkg-name": t("missingAndroidPkgName"),
    "auth/missing-app-credential": t("missingAppCredential"),
    "auth/auth-domain-config-required": t("authDomainConfigRequired"),
    "auth/missing-client-type": t("missingClientType"),
    "auth/missing-verification-code": t("missingVerificationCode"),
    "auth/missing-continue-uri": t("missingContinueUri"),
    "auth/missing-iframe-start": t("missingIframeStart"),
    "auth/missing-ios-bundle-id": t("missingIosBundleId"),
    "auth/missing-multi-factor-info": t("missingMultiFactorInfo"),
    "auth/missing-multi-factor-session": t("missingMultiFactorSession"),
    "auth/missing-or-invalid-nonce": t("missingOrInvalidNonce"),
    "auth/missing-phone-number": t("missingPhoneNumber"),
    "auth/missing-recaptcha-token": t("missingRecaptchaToken"),
    "auth/missing-recaptcha-version": t("missingRecaptchaVersion"),
    "auth/missing-verification-id": t("missingVerificationId"),
    "auth/app-deleted": t("appDeleted"),
    "auth/account-exists-with-different-credential": t(
      "accountExistsWithDifferentCredential",
    ),
    "auth/network-request-failed": t("networkRequestFailed"),
    "auth/no-auth-event": t("noAuthEvent"),
    "auth/no-such-provider": t("noSuchProvider"),
    "auth/null-user": t("nullUser"),
    "auth/operation-not-supported-in-this-environment": t(
      "operationNotSupportedInThisEnvironment",
    ),
    "auth/popup-blocked": t("popupBlocked"),
    "auth/popup-closed-by-user": t("popupClosedByUser"),
    "auth/provider-already-linked": t("providerAlreadyLinked"),
    "auth/quota-exceeded": t("quotaExceeded"),
    "auth/recaptcha-not-enabled": t("recaptchaNotEnabled"),
    "auth/redirect-cancelled-by-user": t("redirectCancelledByUser"),
    "auth/redirect-operation-pending": t("redirectOperationPending"),
    "auth/rejected-credential": t("rejectedCredential"),
    "auth/second-factor-already-in-use": t("secondFactorAlreadyInUse"),
    "auth/maximum-second-factor-count-exceeded": t(
      "maximumSecondFactorCountExceeded",
    ),
    "auth/tenant-id-mismatch": t("tenantIdMismatch"),
    "auth/timeout": t("timeout"),
    "auth/user-token-expired": t("userTokenExpired"),
    "auth/unauthorized-continue-uri": t("unauthorizedContinueUri"),
    "auth/unsupported-first-factor": t("unsupportedFirstFactor"),
    "auth/unsupported-persistence-type": t("unsupportedPersistenceType"),
    "auth/unsupported-tenant-operation": t("unsupportedTenantOperation"),
    "auth/unverified-email": t("unverifiedEmail"),
    "auth/user-cancelled": t("userCancelled"),
    "auth/user-mismatch": t("userMismatch"),
    "auth/user-signed-out": t("userSignedOut"),
    "auth/weak-password": t("weakPassword"),
    "auth/web-storage-unsupported": t("webStorageUnsupported"),
  };

  // Check if the error code exists in the ERROR_CODES object
  if (ERROR_CODES.hasOwnProperty(errorCode)) {
    // If the error code exists, log the corresponding error message
    toast.error(ERROR_CODES[errorCode]);
  } else {
    // If the error code is not found, log a generic error message
    toast.error(`${t("errorOccurred")}:${errorCode}`);
  }
};

export const formatDuration = (hours, t) => {
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days} ${t("days")}`;
  } else {
    return `${hours} ${t("hours")}`;
  }
};

export const resolveLocalizedUrl = (href, router = null) => {
  if (
    !href ||
    href === "#" ||
    href.startsWith("#") ||
    /^(https?:)?\/\//i.test(href) ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return href || "#";
  }
  const [pathPart, queryPart] = href.split("?");
  const storeState = store?.getState ? store.getState() : {};
  const currentLang =
    router?.query?.lang ||
    storeState?.LanguageSettings?.active_language ||
    "en";
  const defaultLang =
    storeState?.LanguageSettings?.default_language ||
    storeState?.WebSetting?.data?.default_language ||
    "en";
  const currentCountry =
    router?.query?.country ||
    storeState?.CountrySettings?.active_country?.slug ||
    "all";
  const mode = process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr";

  const localized = buildLocalizedPath({
    href: pathPart,
    lang: currentLang,
    countrySlug: currentCountry,
    defaultLang,
    mode,
    ...staticLocaleArgs(),
  });

  if (!queryPart) return localized;
  const searchParams = new URLSearchParams(queryPart);
  searchParams.delete("lang");
  searchParams.delete("country");
  const qs = searchParams.toString();
  return qs ? `${localized}?${qs}` : localized;
};

export const canRedirectToDetails = (data, router, isUserProperty, locale) => {
  const targetPath = isUserProperty
    ? `/my-property/${data?.slug_id}`
    : `/property-details/${data?.slug_id}`;
  return router.push(resolveLocalizedUrl(targetPath, router));
};

export const getLimitErrorMessageKey = (type) =>
  ({
    [PackageTypes.PROPERTY_LIST]: "propertyListLimitOrPackageNotAvailable",
    [PackageTypes.PROJECT_LIST]: "projectListLimitOrPackageNotAvailable",
    [PackageTypes.PROPERTY_FEATURE]:
      "propertyFeatureLimitOrPackageNotAvailable",
    [PackageTypes.PROJECT_FEATURE]: "projectFeatureLimitOrPackageNotAvailable",
    [PackageTypes.MORTGAGE_CALCULATOR_DETAIL]:
      "mortgageCalculatorLimitOrPackageNotAvailable",
    [PackageTypes.PREMIUM_PROPERTIES]:
      "premiumPropertiesLimitOrPackageNotAvailable",
    [PackageTypes.PROJECT_ACCESS]: "projectAccessLimitOrPackageNotAvailable",
    [PackageTypes.PREMIUM_PROJECTS]: "premiumProjectsLimitOrPackageNotAvailable",
  })[type] || "limitOrPackageNotAvailable";

export const handlePackageCheck = async (
  e,
  type,
  router,
  id,
  propertyData = null,
  isUserProperty = false,
  isUserProject = false,
  t = () => { },
  isUser = false
) => {
  const WebSetting = store?.getState()?.WebSetting;
  const User = store?.getState()?.User;
  const LanguageSettings = store?.getState()?.LanguageSettings;

  const userData = User?.data;
  const systemSettingsData = WebSetting?.data;
  const locale = LanguageSettings?.active_language || "en";

  if (!userData?.id) {
    return showSwal({
      title: t("plzLogFirst"),
      icon: "warning",
      showCancelButton: false,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("ok"),
      t
    }).then((result) => {
    });
  }
  // User profile completeness check for property & project listing
  if ([PackageTypes.PROPERTY_LIST, PackageTypes.PROJECT_LIST].includes(type)) {


    const isProfileComplete = isUser ? [
      "name",
      "email",
      "mobile",
      "profile",
      "address",
    ].every((key) => userData?.[key])
      :
      ["agent_name",
        "agent_email",
        "agent_mobile",
        "agent_profile_photo",
        "agent_address",
      ].every((key) => userData?.agent_profile?.[key]);

    if (!isProfileComplete) {
      return showSwal({
        icon: "error",
        title: t("oops"),
        text: t("youHaveNotCompleteProfile"),
        onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/profile?lang=${locale}`),
        t
      });
    }

    // Verification check
    const needToVerify = isUser ? systemSettingsData?.verification_required_for_user : systemSettingsData?.verification_required_for_agent;
    const verificationStatus = String(
      isUser ? userData?.user_verification_status : userData?.agent_verification_status,
    ).toLowerCase();

    if (needToVerify && verificationStatus !== "approved") {
      const statusMessages = {
        pending: {
          icon: "warning",
          title: t("verifyPendingTitle"),
          text: t("verifyPendingDesc"),
          t
        },
        failed: {
          icon: "error",
          title: t("verifyFailTitle"),
          text: t("verifyFailDesc"),
          onConfirm: () => router.push(`/${isUser ? "user/profile" : "agent/dashboard"}?lang=${locale}`),
          t
        },
        rejected: {
          icon: "error",
          title: t("verifyFailTitle"),
          text: t("verifyFailDesc"),
          onConfirm: () => router.push(`/${isUser ? "user/profile" : "agent/dashboard"}?lang=${locale}`),
          t
        },
        not_applied: {
          icon: "error",
          title: t("oops"),
          text: t("youHaveNotVerifiedUser"),
          onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/verification-form?lang=${locale}`),
          t
        },
        default: {
          icon: "error",
          title: t("oops"),
          text: t("youHaveNotVerifiedUser"),
          onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/verification-form?lang=${locale}`),
          t
        },
      };

      return showSwal(
        statusMessages[verificationStatus] || statusMessages.default,
      );
    }
  }

  // Special case handling for premium properties
  if (type === PackageTypes.PREMIUM_PROPERTIES) {
    if (isUserProperty) {
      // Show User to Switch to Agent Profile and navigate to /agent/properties
      return showSwal({
        icon: "warning",
        title: t("agentSwitchSwalTitle"),
        text: t("agentSwitchSwalText"),
        onConfirm: () => { store.dispatch(setRole({ data: "agent" })); router.push(`/agent/properties?lang=${locale}`) }, t
      });
    }
    if (propertyData?.is_premium) {
      const isAvailable = await checkPackageAvailable(type);
      if (!isAvailable) {
        return showSwal({
          icon: "error",
          title: t("oops"),
          text: t(getLimitErrorMessageKey(type)),
          isPremiumCheck: true,
          router,
          t,
          isUser
        });
      }
    }
    // After checks, just redirect to details
    return canRedirectToDetails(propertyData, router, isUserProperty, locale);
  }

  // 🔥 Special Handling for Premium Projects & Project Access
  if (type === PackageTypes.PREMIUM_PROJECTS || type === PackageTypes.PROJECT_ACCESS) {
    if (isUserProject) {
      // Show User to Switch to Agent Profile and navigate to /agent/projects
      return showSwal({
        icon: "warning",
        title: t("agentSwitchSwalTitle"),
        text: t("agentSwitchSwalText"),
        onConfirm: () => { store.dispatch(setRole({ data: "agent" })); router.push(`/agent/projects?lang=${locale}`) }, t
      });
    }
    const isAvailable = await checkPackageAvailable(type);
    if (!isAvailable) {
      return showSwal({
        icon: "error",
        title: t("oops"),
        text: t(getLimitErrorMessageKey(type)),
        isPremiumCheck: true,
        router,
        t,
        isUser
      });
    }
    return isUserProject
      ? router.push(resolveLocalizedUrl(`/my-project/${id}`, router))
      : router.push(resolveLocalizedUrl(`/project-details/${id}`, router));
  }

  // 🧵 For all other types (Generic Flow)
  const isAvailable = await checkPackageAvailable(type);
  if (!isAvailable) {
    return showSwal({
      icon: "error",
      title: t("oops"),
      text: t(getLimitErrorMessageKey(type)),
      isPremiumCheck: true,
      router,
      t,
      isUser
    });
  }

  const successActions = {
    [PackageTypes.PROPERTY_LIST]: () =>
      router.push(`/${isUser ? "user" : "agent"}/add-property?lang=${locale}`),
    [PackageTypes.PROJECT_LIST]: () =>
      router.push(`/${isUser ? "user" : "agent"}/add-project?lang=${locale}`),
    [PackageTypes.PROPERTY_FEATURE]: async () => {
      try {
        const res = await featurePropertyApi({
          feature_for: "property",
          property_id: id,
        });
        toast.success(t(res.message));
        router.push(`/${isUser ? "user" : "agent"}/advertisement?tab=property&lang=${locale}`);
      } catch (err) {
        // console.error("[DEBUG] Error featuring property:", err);
        toast.error(t(err.message));
      }
    },
    [PackageTypes.PROJECT_FEATURE]: async () => {
      try {
        const res = await featurePropertyApi({
          feature_for: "project",
          project_id: id,
        });
        toast.success(t(res.message));
        // User and agent advertisement pages use different tab param spellings
        // for the projects tab ("projects" vs "project") — keep both working.
        router.push(`/${isUser ? "user" : "agent"}/advertisement?tab=${isUser ? "projects" : "project"}&lang=${locale}`);
      } catch (err) {
        toast.error(t(err.message));
      }
    },
    [PackageTypes.MORTGAGE_CALCULATOR_DETAIL]: () => {
    },
  };

  return successActions[type]
    ? successActions[type]()
    : console.warn("[DEBUG] No action defined for type:", type);
};

/**
 * Checks profile completeness and verification status.
 * If user has an active package, uses the original handlePackageCheck flow (upfront limit check).
 * If user has no package, navigates directly to the form where check happens at submit time.
 */
export const handlePropertyAddCheck = async (e, router, t = () => { }, isUser = false) => {
  const WebSetting = store?.getState()?.WebSetting;
  const User = store?.getState()?.User;
  const LanguageSettings = store?.getState()?.LanguageSettings;

  const userData = User?.data;
  const systemSettingsData = WebSetting?.data;
  const locale = LanguageSettings?.active_language || "en";

  if (!userData?.id) {
    return showSwal({
      title: t("plzLogFirst"),
      icon: "warning",
      showCancelButton: false,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("ok"),
      t,
    });
  }

  // Profile completeness check
  const isProfileComplete = isUser ? [
    "name",
    "email",
    "mobile",
    "profile",
    "address",
  ].every((key) => userData?.[key]) : [
    "agent_name",
    "agent_email",
    "agent_mobile",
    "agent_profile_photo",
    "agent_address",
  ].every((key) => userData?.agent_profile?.[key]);

  if (!isProfileComplete) {
    return showSwal({
      icon: "error",
      title: t("oops"),
      text: t("youHaveNotCompleteProfile"),
      onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/profile?lang=${locale}`),
      t,
    });
  }

  // Verification check
  const needToVerify = isUser ? systemSettingsData?.verification_required_for_user : systemSettingsData?.verification_required_for_agent;
  const verificationStatus = isUser ? userData?.user_verification_status?.toLowerCase() : userData?.agent_verification_status?.toLowerCase();

  if (needToVerify && verificationStatus !== "approved") {
    const statusMessages = {
      pending: {
        icon: "warning",
        title: t("verifyPendingTitle"),
        text: t("verifyPendingDesc"),
        t,
      },
      rejected: {
        icon: "error",
        title: t("verifyFailTitle"),
        text: t("verifyFailDesc"),
        onConfirm: () => router.push(`/${isUser ? "user/profile" : "agent/dashboard"}?lang=${locale}`),
        t,
      },
      not_applied: {
        icon: "error",
        title: t("oops"),
        text: t("youAreNotVerifiedAgent"),
        onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/verification-form?lang=${locale}`),
        t,
      },
    };

    return showSwal(
      statusMessages[verificationStatus] || statusMessages.default,
    );
  }

  router.push(`/${isUser ? "user" : "agent"}/add-property?lang=${locale}`);
};

/**
 * Checks profile completeness and verification status for project.
 * Navigates directly to the form where package check happens at submit time.
 */
export const handleProjectAddCheck = async (e, router, t = () => { }, isUser = false) => {
  const WebSetting = store?.getState()?.WebSetting;
  const User = store?.getState()?.User;
  const LanguageSettings = store?.getState()?.LanguageSettings;

  const userData = User?.data;
  const systemSettingsData = WebSetting?.data;
  const locale = LanguageSettings?.active_language || "en";

  if (!userData?.id) {
    return showSwal({
      title: t("plzLogFirst"),
      icon: "warning",
      showCancelButton: false,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("ok"),
      t,
    });
  }

  // Profile completeness check
  const isProfileComplete = isUser ? [
    "name",
    "email",
    "mobile",
    "profile",
    "address",
  ].every((key) => userData?.[key]) : [
    "agent_name",
    "agent_email",
    "agent_mobile",
    "agent_profile_photo",
    "agent_address",
  ].every((key) => userData?.agent_profile?.[key]);

  if (!isProfileComplete) {
    return showSwal({
      icon: "error",
      title: t("oops"),
      text: t("youHaveNotCompleteProfile"),
      onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/profile?lang=${locale}`),
      t,
    });
  }

  // Verification check
  const needToVerify = isUser ? systemSettingsData?.verification_required_for_user : systemSettingsData?.verification_required_for_agent;
  const verificationStatus = isUser ? userData?.user_verification_status?.toLowerCase() : userData?.agent_verification_status?.toLowerCase();

  if (needToVerify && verificationStatus !== "approved") {
    const statusMessages = {
      pending: {
        icon: "warning",
        title: t("verifyPendingTitle"),
        text: t("verifyPendingDesc"),
        t,
      },
      failed: {
        icon: "error",
        title: t("verifyFailTitle"),
        text: t("verifyFailDesc"),
        onConfirm: () => router.push(`/${isUser ? "user/profile" : "agent/dashboard"}?lang=${locale}`),
        t,
      },
      default: {
        icon: "error",
        title: t("oops"),
        text: t("youAreNotVerifiedAgent"),
        onConfirm: () => router.push(`/${isUser ? "user" : "agent"}/verification-form?lang=${locale}`),
        t,
      },
    };

    return showSwal(
      statusMessages[verificationStatus] || statusMessages.default,
    );
  }

  // No package — navigate to the form, package check will happen at submit time
  router.push(`/${isUser ? "user" : "agent"}/add-project?lang=${locale}`);
};

export const isDemoMode = () => {
  const WebSetting = store?.getState()?.WebSetting;
  return WebSetting?.data?.demo_mode;
};

/**
 * Creates a standardized rejection tooltip for displaying rejection reasons
 * @param {string} reason - The rejection reason text
 * @param {string} title - The title of the tooltip (defaults to "Rejection Reason")
 * @param {string} side - Tooltip position (left, right, top, bottom)
 * @param {function} t - Translation function
 * @returns {JSX.Element} - Returns a tooltip component
 */
export const RejectionTooltip = ({ reason, title, side = "left", t }) => {
  if (!reason) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <div className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#ffdddd] text-[#DB3D26] transition-colors hover:bg-[#f9c6c6]">
            <span className="text-xs font-bold">?</span>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side={side}
          align="center"
          className="z-50 max-w-lg rounded-lg border border-gray-200 bg-white p-3 shadow-lg"
        >
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-bold text-gray-800">
              {title || t("rejectionReason")}:
            </h3>
            <p className="break-words text-sm text-gray-600">{reason}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
export const capitalizeFirstLetter = (string) => {
  // Handle null, undefined, or empty string cases
  if (!string || typeof string !== "string") {
    return "";
  }
  return string.charAt(0).toUpperCase() + string.slice(1);
};

export const renderStatusBadge = (status, t) => {
  switch (status?.toLowerCase()) {
    case "success":
    case "approved":
      return (
        <div className="rounded-md bg-[#83B8071F] px-4 py-2 font-medium capitalize text-[#83B807]">
          {t("success")}
        </div>
      );
    case "review":
      return (
        <div className="rounded-md bg-[#0186D81F] px-4 py-2 font-medium capitalize text-[#0186D8]">
          {t("review")}
        </div>
      );
    case "pending":
      return (
        <div className="rounded-md bg-[#DB93051F] px-4 py-2 font-medium capitalize text-[#DB9305]">
          {t("pending")}
        </div>
      );
    case "rejected":
      return (
        <div className="rounded-md bg-[#DB3D261F] px-4 py-2 font-medium capitalize text-[#DB3D26]">
          {t("rejected")}
        </div>
      );
    case "failed":
      return (
        <div className="rounded-md bg-[#DB3D261F] px-4 py-2 font-medium capitalize text-[#DB3D26]">
          {t("failed")}
        </div>
      );
    default:
      return (
        <div className="rounded-md bg-[#808080] px-4 py-2 font-medium capitalize text-white">
          {t(status) || "-"}
        </div>
      );
  }
};

// export const generateSlug = (text) => {
//   return text
//     .toLowerCase()
//     .replace(/[^a-z0-9\s-]/g, "") // Remove invalid characters
//     .replace(/\s+/g, "-") // Replace spaces with hyphens
//     .replace(/-+/g, "-"); // Replace multiple hyphens with a single hyphen
//   // .replace(/^-+|-+$/g, ''); // Remove leading or trailing hyphens
// };

export const generateSlug = (text) => {
  return text
    .toString()
    .normalize("NFC") // Keep characters + combining marks together
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\p{M}\s-]/gu, "") // Keep letters, numbers, marks, spaces, hyphens
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Collapse multiple hyphens
    .replace(/^-+|-+$/g, ""); // Trim leading/trailing hyphens
};


const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

export const getFormattedDate = (date, t) => {
  if (!date) return "";
  const dateObj = new Date(date);
  if (Number.isNaN(dateObj.getTime())) return "";
  const day = dateObj.getUTCDate();
  const month = MONTH_NAMES[dateObj.getUTCMonth()];
  return `${t(month)} ${day}, ${dateObj.getUTCFullYear()}`; // e.g., January 1, 2025
};

export const getBgColorConfig = (type) => {
  const bgColorConfig = {
    premium_properties_section: "primaryBgLight",
    featured_projects_section: "primaryBgLight",
    premium_projects_section: "primaryBgLight",
    featured_properties_section: "primaryBgLight",
    properties_by_cities_section: "bg-white",
    similar_projects_section: "bg-transparent",
  };
  return bgColorConfig[type] || "bg-white";
};

export const formatTimeDifference = (timestamp) => {
  const now = new Date();
  const messageTime = new Date(timestamp);

  const diffInSeconds = Math.floor((now - messageTime) / 1000);

  if (diffInSeconds < 1) {
    return "1s ago";
  } else if (diffInSeconds < 60) {
    return `${diffInSeconds}s ago`;
  } else if (diffInSeconds < 3600) {
    return `${Math.floor(diffInSeconds / 60)}m ago`;
  } else if (diffInSeconds < 86400) {
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  } else {
    return messageTime.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
};

// Module-level in-flight guard: overlapping callers (e.g. an effect re-running across router.isReady/pathname transitions before Redux's location state is set) share one in-progress request instead of each firing its own geolocation prompt + reverse-geocode call.
let inFlightLocationRequest = null;

/**
 * Fetches current location data using browser geolocation API
 * Checks stored location first, then requests new geolocation if needed
 * Reverse geocodes coordinates to get address components
 * @returns {Promise<Object>} Location object with latitude, longitude, address components, and radius
 * @returns {number} locationData.latitude - Latitude coordinate
 * @returns {number} locationData.longitude - Longitude coordinate
 * @returns {string} locationData.formatted_address - Full formatted address
 * @returns {string} locationData.city - City name
 * @returns {string} locationData.state - State/province name
 * @returns {string} locationData.country - Country name
 * @returns {number} locationData.radius - Search radius (default: 1)
 * @throws {Error} Throws error if geolocation not supported, permission denied, or API fails
 */
export const getCurrentLocationData = async () => {
  if (inFlightLocationRequest) {
    return inFlightLocationRequest;
  }

  inFlightLocationRequest = fetchCurrentLocationData().finally(() => {
    inFlightLocationRequest = null;
  });

  return inFlightLocationRequest;
};

const fetchCurrentLocationData = async () => {

  const isDemo = isDemoMode();
  const webSettings = store?.getState()?.WebSetting?.data;
  // 1️⃣ Check if location data already exists in Redux
  const existingLocation = store.getState()?.location;

  if (existingLocation?.latitude && existingLocation?.longitude) {
    return;
  }

  // 2️⃣ Check browser support
  if (!("geolocation" in navigator)) {
    throw new Error(t("geolocationNotSupported"));
  }

  // 3️⃣ Check permission state explicitly
  if ("permissions" in navigator) {
    const status = await navigator.permissions.query({
      name: "geolocation",
    });

    if (status.state === "denied") {
      throw new Error(t("locationPermissionDenied"));
    }
  }

  // 4️⃣ Wrap geolocation in a Promise
  const position = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  });

  const { latitude, longitude } = position.coords;

  // 5️⃣ Reverse geocode
  const response = await getMapDetailsApi({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    place_id: "",
  });

  const isOSM = isOpenStreetMapProvider(webSettings);
  const parsedDetails = parsePlaceDetails(response?.data, isOSM);

  if (response?.error || !parsedDetails) {
    throw new Error(t("locationNotFound"));
  }

  const { city, state, country } = extractAddressParts(parsedDetails.addressComponents);
  const formattedAddress = parsedDetails.formattedAddress;

  const locationData = {
    latitude,
    longitude,
    formatted_address: formattedAddress,
    city,
    state,
    country,
    radius: isDemo ? (Number(webSettings?.min_radius) + 10) : Number(webSettings?.min_radius) ?? 0,
  };

  // 6️⃣ Store once — single source of truth
  store.dispatch(
    setLocationAction({
      ...locationData,
    })
  );

  return locationData;
};


export const showLoginSwal = (
  title = "oops",
  text = "plzLoginFirst",
  onConfirm = () => { },
  t = () => { }
) => {
  Swal.fire({
    title: t(title),
    text: t(text),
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
      onConfirm();
    }
  });
};

export const getPostedSince = (time) => {
  switch (time) {
    case "anytime":
      return "";
    case "lastWeek":
      return "0";
    case "yesterday":
      return "1";
    case "lastMonth":
      return "2";
    case "last3Months":
      return "3";
    case "last6Months":
      return "4";
    default:
      return "";
  }
};

export const getPostedSinceString = (code) => {
  switch (code?.toString()) {
    case "0":
      return "lastWeek";
    case "1":
      return "yesterday";
    case "2":
      return "lastMonth";
    case "3":
      return "last3Months";
    case "4":
      return "last6Months";
    default:
      return code || "";
  }
};

export const isRTL = () => {
  const language = store.getState().LanguageSettings?.current_language;
  return language?.rtl === 1;
};

export const extractSchemaMarkup = (markup) => {
  try {
    return JSON.parse(markup);
  } catch (error) {
    console.error("Error parsing schema markup:", error);
    return null;
  }
};

export const getDefaultSchemaMarkup = () => {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${process.env.NEXT_PUBLIC_WEB_URL}/#organization`,
    name: process.env.NEXT_PUBLIC_APPLICATION_NAME,
    url: process.env.NEXT_PUBLIC_WEB_URL,
    logo: {
      "@type": "ImageObject",
      url: `${process.env.NEXT_PUBLIC_WEB_URL}/favicon.ico`,
      width: "512",
      height: "512",
    },
    description: process.env.NEXT_PUBLIC_META_DESCRIPTION,
    sameAs: [
      // Add your social media URLs here if available
    ],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${process.env.NEXT_PUBLIC_WEB_URL}/search/{search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    areaServed: {
      "@type": "Country",
      name: "Global",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${process.env.NEXT_PUBLIC_WEB_URL}/#webpage`,
    },
    publisher: {
      "@type": "Organization",
      name: process.env.NEXT_PUBLIC_APPLICATION_NAME,
    },
    datePublished: new Date().toISOString(),
  };
};

export const getParameterRawValue = (elem) => {
  if (!elem) return undefined;
  return elem.value !== undefined && elem.value !== null ? elem.value : elem?.pivot?.value;
};

export const isNonEmptyParameter = (elem) => {
  const raw = getParameterRawValue(elem);
  if (raw === "" || raw === "0" || raw === 0 || raw === null || raw === undefined) {
    return false;
  }
  if (Array.isArray(raw) && raw.length === 0) {
    return false;
  }
  return Boolean(getDisplayValueForOption(elem) || elem?.translated_name || elem?.name);
};

export const getDisplayValueForOption = (elem) => {
  if (!elem) return "";

  const rawValue = getParameterRawValue(elem);

  const formatScalar = (val) => {
    if (val === null || val === undefined) return "";
    if (typeof val === "object") {
      return String(val.translated ?? val.label ?? val.value ?? val.name ?? "").trim();
    }
    return String(val).trim();
  };

  // If value is an array, prefer non-empty translated_value, otherwise translate/join rawValue
  if (Array.isArray(rawValue)) {
    if (Array.isArray(elem?.translated_value) && elem.translated_value.length > 0) {
      const joinedTranslated = elem.translated_value.map(formatScalar).filter(Boolean).join(", ");
      if (joinedTranslated) return truncate(joinedTranslated, 30);
    }

    const joined = rawValue
      .map((val) => {
        const strVal = formatScalar(val);
        if (!strVal) return "";
        const found = elem?.translated_option_value?.find((option) => option.value === strVal);
        return found?.translated || strVal;
      })
      .filter(Boolean)
      .join(", ");
    return truncate(joined, 30);
  }

  // If value is a comma-separated list (and not a comma-formatted number like "1,270"), split and translate each part
  const isFormattedNumber =
    typeof rawValue === "string" &&
    (elem?.type_of_parameter === "number" || /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(rawValue.trim()));

  if (typeof rawValue === "string" && rawValue.includes(",") && !isFormattedNumber) {
    const joined = rawValue
      .split(",")
      .map((raw) => raw.trim())
      .filter(Boolean)
      .map(
        (value) =>
          elem?.translated_option_value?.find(
            (option) => option.value === value
          )?.translated || value
      )
      .filter(Boolean)
      .join(", ");
    return truncate(joined, 30);
  }

  const scalarValue = formatScalar(rawValue);
  if (!scalarValue) return "";

  // If translated_option_value exists, find the translation for the value
  if (Array.isArray(elem?.translated_option_value)) {
    const found = elem.translated_option_value.find(
      (option) => option.value === scalarValue
    );
    return found?.translated ? truncate(found.translated, 26) : truncate(scalarValue, 26);
  }

  // Otherwise, just return the value
  return truncate(scalarValue, 30);
};

/**
 * Validates social media URLs for different platforms
 * @param {string} url - The URL to validate
 * @param {string} platform - The social media platform (facebook, instagram, youtube, twitter)
 * @returns {Object} Object containing isValid boolean and error message if invalid
 */
export const validateSocialMediaUrl = (url, platform) => {
  return {
    isValid: isValidUrl(url, platform),
    error: isValidUrl(url, platform) ? null : t("invalidSocialMediaUrl")
  };
};

/**
 * Validates all social media URLs in a form data object
 * @param {Object} formData - Object containing social media URLs
 * @returns {Object} Object containing validation results for each platform
 */
const PLATFORM_KEYWORDS = [
  ['facebook', 'facebook'],
  ['instagram', 'instagram'],
  ['youtube', 'youtube'],
  ['linkedin', 'linkedin'],
  ['pinterest', 'pinterest'],
  ['twitter', 'twitter'],
];

const detectPlatform = (name = '') => {
  const lower = name.toLowerCase();
  return PLATFORM_KEYWORDS.find(([keyword]) => lower.includes(keyword))?.[1];
};

// Validates a dynamic list of { name, url } social media links (e.g. agent profile's social_media_links)
export const validateAllSocialMediaUrls = (socialMediaLinks = []) => {
  const hasErrors = socialMediaLinks.some(({ name, url }) => {
    if (!url) return false;
    return !isValidUrl(url, detectPlatform(name));
  });

  return {
    isValid: !hasErrors
  };
};


// True when hostname is exactly `domain` or any subdomain of it (e.g. "in.linkedin.com" matches "linkedin.com")
const hostnameMatchesDomain = (hostname, domain) =>
  hostname === domain || hostname.endsWith(`.${domain}`);

const PLATFORM_DOMAINS = {
  facebook: ["facebook.com"],
  instagram: ["instagram.com"],
  youtube: ["youtube.com", "youtu.be"],
  twitter: ["twitter.com", "x.com"],
  linkedin: ["linkedin.com"],
  pinterest: ["pinterest.com"],
};

export const isValidUrl = (url, platform) => {
  if (!url) return true; // Allow empty (optional)
  try {
    const parsed = new URL(url);
    const domains = PLATFORM_DOMAINS[platform];
    // Unknown/dynamically-added platform: accept any syntactically valid URL
    if (!domains) return true;
    return domains.some((domain) => hostnameMatchesDomain(parsed.hostname, domain));
  } catch {
    return false;
  }
};

/**
 * Generates a base64-encoded URL parameter string from filter criteria.
 * Falsy values (empty string, 0, null, undefined) and empty arrays/objects
 * are omitted from each nested sub-object. If no meaningful filter is set
 * the function returns "" so callers can skip appending ?filters= entirely.
 * @param { Object } filters - Filter criteria object
 * @param { Object } options - Additional options object containing context variables
 * @returns { string } Base64-encoded URL parameter string, or "" when no filters are active
**/
// GET /agent-list's `filters` contract is a flat object ({ search, service_area, language,
// is_verified, min_experience, property_type, category_id }), unlike the property/project
// filters' `parameters[]` wrapper above — so it gets its own, much simpler encoder.
export const generateAgentFiltersBase64 = (filters = {}) => {
  const cleaned = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => {
      if (v === null || v === undefined || v === '') return false;
      if (Array.isArray(v)) return v.length > 0;
      return true;
    })
  );

  if (Object.keys(cleaned).length === 0) return '';

  // btoa is Latin1-only — escape/encodeURIComponent first so non-Latin1 search text
  // (Arabic/etc.) doesn't throw.
  return btoa(unescape(encodeURIComponent(JSON.stringify(cleaned))));
};

/**
 * Decodes a base64 string produced by generateAgentFiltersBase64 back into
 * the flat filters object ({ search, service_area, language, is_verified,
 * min_experience, property_type, category_id }). Returns {} for an empty,
 * missing, or malformed string so callers can spread the result safely.
 * @param { string } encoded - Base64-encoded filters string (already URL-decoded)
 * @returns { Object } Decoded filters object, or {} on any failure
**/
export const decodeAgentFiltersBase64 = (encoded) => {
  if (!encoded) return {};
  try {
    return JSON.parse(decodeURIComponent(escape(atob(encoded))));
  } catch {
    return {};
  }
};

export const generateBase64FilterUrl = (filters, options = {}) => {
  const {
    isCityPage = false,
    citySlug = '',
    sortBy = '',
    isCategoryPage = false,
    categorySlug = ''
  } = options;

  /**
   * Returns a shallow copy of `obj` with every falsy scalar value
   * (null, undefined, "", 0) and every empty array / empty object removed.
   * Non-falsy values (including `false` booleans that carry meaning as
   * flags represented by 0/1 integers) are kept only when truthy.
   */
  const omitFalsy = (obj) => {
    if (!obj || typeof obj !== 'object') return {};
    return Object.fromEntries(
      Object.entries(obj).filter(([, v]) => {
        if (v === null || v === undefined || v === '' || v === 0) return false;
        if (Array.isArray(v)) return v.length > 0;
        return true;
      })
    );
  };

  // Handle property_type conversion ("" means no filter → omit)
  let propertyType;
  if (filters.property_type === "Sell") {
    propertyType = 0;
  } else if (filters.property_type === "Rent") {
    propertyType = 1;
  }
  // `propertyType` stays `undefined` when no type is selected → gets omitted

  // Build and clean location object
  const rawLocation = {
    country: isCityPage ? undefined : (filters.country || undefined),
    state: isCityPage ? undefined : (filters.state || undefined),
    city: isCityPage ? (citySlug || filters.city || undefined) : (filters.city || undefined),
    latitude: isCityPage ? undefined : (filters.latitude || undefined),
    longitude: isCityPage ? undefined : (filters.longitude || undefined),
    // radius is meaningless without an anchor point — only attach when both lat/lng are present, otherwise a stale radius (e.g. left over after a country switch clears lat/lng but resets radius to 1) leaks through as a malformed { radius } location object.
    radius: (!isCityPage && filters.latitude && filters.longitude) ? (filters.radius || undefined) : undefined,
    // Map viewport bounds (area-bound search) — sibling to lat/lng/radius, takes priority over radius search server-side when both are present.
    bounds: isCityPage ? undefined : (filters.bounds || undefined),
  };
  const cleanLocation = omitFalsy(rawLocation);

  // Build and clean price object
  const rawPrice = {
    min_price: filters.min_price ? parseInt(filters.min_price) : undefined,
    max_price: filters.max_price ? parseInt(filters.max_price) : undefined
  };
  const cleanPrice = omitFalsy(rawPrice);

  // Build and clean flags object
  const rawFlags = {
    promoted: (filters.promoted === "1" || filters.promoted === true || filters.isFeatured === true || filters.is_featured === true || filters.is_featured === "1") ? 1 : undefined,
    get_all_premium_properties: (filters.is_premium === "1" || filters.is_premium === true || filters.isPremium === true) ? 1 : undefined,
    most_views: filters?.most_viewed === "1" ? 1 : undefined,
    most_liked: filters?.most_liked === "1" ? 1 : undefined,
    admin_curated: (filters?.admin_curated === "1" || filters?.admin_curated === true) ? 1 : undefined
  };
  const cleanFlags = omitFalsy(rawFlags);

  // Build and clean parameters (amenities) — normalize both raw-ID primitives and full { id, value, name } objects to { id, value }.
  const rawParameters = Array.isArray(filters?.amenities) ? filters.amenities : [];
  const cleanParameters = rawParameters
    .map((amenity) => ({
      id: parseInt(amenity?.id ?? amenity),
      value: amenity?.value || amenity?.name || '',
    }))
    .filter((p) => p.id && !isNaN(p.id));

  // Build and clean nearby_places. Two shapes exist: SearchBox.jsx stores the numeric distance under `distance` (its `value` holds the place's display name string), while PropertySideFilter.jsx stores it under `value` directly — prefer `distance` first so a name string never gets parsed as the distance.
  const rawNearbyPlaces = Array.isArray(filters?.nearbyPlaces) ? filters.nearbyPlaces : [];
  const cleanNearbyPlaces = rawNearbyPlaces
    .map((place) => ({
      id: parseInt(place?.id),
      value: parseInt(place?.distance ?? place?.value),
    }))
    .filter((p) => p.id && !isNaN(p.id) && !isNaN(p.value));

  // Build posted_since — omit when falsy / 0 ("anytime")
  const postedSince = getPostedSince(filters.posted_since);
  const cleanPostedSince = (postedSince !== '' && postedSince !== null && postedSince !== undefined)
    ? parseInt(postedSince)
    : undefined;

  // Assemble final params — only include keys that carry real data
  const params = {};

  if (propertyType !== undefined) params.property_type = propertyType;
  if (filters.listing_type && String(filters.listing_type).trim() !== '') {
    params.listing_type = String(filters.listing_type).trim();
  }
  const listingTypeId = filters.listing_type_id ? parseInt(filters.listing_type_id, 10) : undefined;
  if (listingTypeId && !isNaN(listingTypeId)) params.listing_type_id = listingTypeId;

  const catId = filters.category_id ? parseInt(filters.category_id) : undefined;
  if (catId) params.category_id = catId;

  const catSlugId = isCategoryPage
    ? (categorySlug || filters.category_slug_id || undefined)
    : (filters.category_slug_id || undefined);
  if (catSlugId) params.category_slug_id = catSlugId;

  if (cleanParameters.length > 0) params.parameters = cleanParameters;
  if (cleanNearbyPlaces.length > 0) params.nearby_places = cleanNearbyPlaces;
  if (Object.keys(cleanLocation).length > 0) params.location = cleanLocation;
  if (Object.keys(cleanPrice).length > 0) params.price = cleanPrice;
  if (cleanPostedSince !== undefined) params.posted_since = cleanPostedSince;
  if (filters.keywords) params.search = filters.keywords;
  if (Object.keys(cleanFlags).length > 0) params.flags = cleanFlags;

  // If nothing meaningful was collected, signal the caller with an empty string
  if (Object.keys(params).length === 0) return '';

  return btoa(JSON.stringify(params));
}

/**
 * Decodes a base64-encoded filter URL parameter string back to filter criteria object
 * @param { string } encodedString - Base64 encoded filter string
 * @returns { Object } Decoded filter criteria object
**/
export const decodeBase64FilterUrl = (encodedString) => {
  try {
    const decodedString = decodeURIComponent(escape(atob(encodedString)));
    return JSON.parse(decodedString);
  } catch (error) {
    console.error("Error decoding base64 filter string:", error);
    return {};
  }
}

/**
 * Returns a shallow copy of `obj` with every falsy scalar value
 * (null, undefined, "", 0) and every empty array removed.
 * Non-object / non-array truthy values are kept as-is.
 * @param {Object} obj
 * @returns {Object}
 */
export const omitFalsy = (obj) => {
  if (!obj || typeof obj !== 'object') return {};
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => {
      if (v === null || v === undefined || v === '' || v === 0) return false;
      if (Array.isArray(v)) return v.length > 0;
      return true;
    })
  );
};

/**
 * Builds a clean API params object ready to pass to getPropertyListApi.
 *
 * All falsy values (empty string, 0, null, undefined), empty arrays, and
 * empty sub-objects are omitted so the server only receives meaningful data.
 *
 * @param {Object} filters - Internal filter state (from URL decode or component state)
 * @param {Object} [options={}] - Context and pagination options
 * @param {boolean} [options.isCityPage=false]       - Restrict city to citySlug
 * @param {string}  [options.citySlug='']            - Slug of the current city page
 * @param {boolean} [options.isCategoryPage=false]   - Restrict category to categorySlug
 * @param {string}  [options.categorySlug='']        - Slug of the current category page
 * @param {string}  [options.sortBy='']              - 'most_viewed' | 'most_liked' | others
 * @param {number|string} [options.limit=10]         - Page size
 * @param {number|string} [options.offset=0]         - Pagination offset
 * @returns {Object} Clean params object for getPropertyListApi
 */
export const buildPropertyApiParams = (filters, options = {}) => {
  const {
    isCityPage = false,
    citySlug = '',
    isCategoryPage = false,
    categorySlug = '',
    sortBy = '',
    limit = 10,
    offset = 0,
  } = options;

  // --- amenities → parameters array --- handles both raw-ID primitives and full { id, value, name } objects.
  const parameters = (Array.isArray(filters?.amenities) ? filters.amenities : [])
    .map((amenity) => ({
      id: parseInt(amenity?.id ?? amenity),
      value: amenity?.value || amenity?.name || '',
    }))
    .filter((p) => p.id && !isNaN(p.id));

  // --- nearby_places array --- two shapes exist: SearchBox.jsx stores the numeric distance under `distance` (its `value` holds the place's display name string), while PropertySideFilter.jsx stores it under `value` directly — prefer `distance` first so a name string never gets parsed as the distance.
  const rawNearby = filters?.nearbyPlaces ?? filters?.nearby_places ?? [];
  const nearby_places = (Array.isArray(rawNearby) ? rawNearby : [])
    .map((place) => ({
      id: parseInt(place.id),
      value: parseInt(place.distance ?? place.value),
    }))
    .filter((p) => p.id && !isNaN(p.id) && !isNaN(p.value));

  // --- location --- (omit empty strings / falsy)
  const cleanLocation = omitFalsy({
    country: isCityPage ? undefined : (filters?.country || undefined),
    state: isCityPage ? undefined : (filters?.state || undefined),
    city: isCityPage
      ? (citySlug || filters?.city || undefined)
      : (filters?.city || undefined),
    latitude: isCityPage ? undefined : (filters?.latitude || undefined),
    longitude: isCityPage ? undefined : (filters?.longitude || undefined),
    // radius without lat/lng is meaningless — only attach when both present.
    radius: (!isCityPage && filters?.latitude && filters?.longitude) ? (filters?.radius || undefined) : undefined,
  });

  // --- price --- (omit zeros)
  const cleanPrice = omitFalsy({
    min_price: filters?.min_price ? parseInt(filters.min_price) : undefined,
    max_price: filters?.max_price ? parseInt(filters.max_price) : undefined,
  });

  // --- flags --- (omit zeros); most_views / most_liked can come from sortBy (Search/PropertyList) OR from filter flags directly (ViewAllPropertyListing).
  const cleanFlags = omitFalsy({
    promoted: (filters?.promoted === '1' || filters?.promoted === true) ? 1 : undefined,
    get_all_premium_properties: (filters?.is_premium === '1' || filters?.is_premium === true) ? 1 : undefined,
    most_views: (sortBy === 'most_viewed' || filters?.most_viewed === '1') ? 1 : undefined,
    most_liked: (sortBy === 'most_liked' || filters?.most_liked === '1') ? 1 : undefined,
    admin_curated: (filters?.admin_curated === '1' || filters?.admin_curated === true) ? 1 : undefined,
  });

  // --- Assemble final params — only include keys with real values ---
  const apiParams = {};

  // property_type: 0 = Sell (valid!), 1 = Rent, undefined = no filter
  const propType = filters?.property_type === 'Sell' ? 0
    : filters?.property_type === 'Rent' ? 1
      : undefined;
  if (propType !== undefined) apiParams.property_type = propType;

  if (filters?.listing_type && String(filters.listing_type).trim() !== '') {
    apiParams.listing_type = String(filters.listing_type).trim();
  }
  const listingTypeId = filters?.listing_type_id ? parseInt(filters.listing_type_id, 10) : undefined;
  if (listingTypeId && !isNaN(listingTypeId)) apiParams.listing_type_id = listingTypeId;

  const catId = filters?.category_id ? parseInt(filters.category_id) : undefined;
  if (catId) apiParams.category_id = catId;

  const catSlugId = isCategoryPage
    ? (categorySlug || filters?.category_slug_id || undefined)
    : (filters?.category_slug_id || undefined);
  if (catSlugId) apiParams.category_slug_id = catSlugId;

  if (parameters.length > 0) apiParams.parameters = parameters;
  if (nearby_places.length > 0) apiParams.nearby_places = nearby_places;
  if (Object.keys(cleanLocation).length > 0) apiParams.location = cleanLocation;
  if (Object.keys(cleanPrice).length > 0) apiParams.price = cleanPrice;

  // posted_since: 0 = lastWeek (valid!), so only omit undefined/null/""
  const postedSince = getPostedSince(filters?.posted_since);
  if (postedSince !== '' && postedSince !== null && postedSince !== undefined) {
    apiParams.posted_since = parseInt(postedSince);
  }

  if (filters?.keywords) apiParams.search = filters.keywords;
  if (Object.keys(cleanFlags).length > 0) apiParams.flags = cleanFlags;

  // Pagination — always required
  apiParams.limit = String(limit);
  apiParams.offset = String(offset);

  return apiParams;
};

// locationData defaults to {} (matching what SSR always produces, since the caller's location comes from browser geolocation/Redux state with no SSR equivalent) — reading store.getState() directly here used to cause a hydration mismatch (Redux's location slice is empty server-side but may be populated client-side), so callers now pass an explicit SSR-safe locationData (see useSSRSafeLocation). Appends the locale to an href unless it already has one; only for plain next/link hrefs — CustomLink appends the locale itself, so links through it must not use this or lang ends up doubled.
export const withLocale = (href, locale) => {
  if (!href || /[?&]lang=/.test(href)) return href;
  return `${href}${href.includes("?") ? "&" : "?"}lang=${locale}`;
};

export const getLocationLatLngFilter = (is_premium = "", promoted = "", lang = "", locationData = {}) => {
  const filters = {};

  if (locationData?.latitude && locationData?.longitude) {
    filters.location = {
      ...(locationData.latitude && { latitude: locationData.latitude }),
      ...(locationData.longitude && { longitude: locationData.longitude }),
      ...(locationData.radius && { radius: locationData.radius }),
    };
  }

  const isPremium = is_premium === "1" || is_premium === true ? 1 : 0;
  const isPromoted = promoted === "1" || promoted === true ? 1 : 0;
  if (isPremium || isPromoted) {
    filters.flags = {
      ...(isPremium && { get_all_premium_properties: isPremium }),
      ...(isPromoted && { promoted: isPromoted }),
    };
  }

  // Omit the param entirely when no lang was passed — callers through CustomLink already get the locale appended, so emitting an empty "&lang=" here produced hrefs like "...&lang=&lang=en".
  return `?filters=${btoa(JSON.stringify(filters))}${lang ? `&lang=${lang}` : ""}`;
}

// See getLocationLatLngFilter's comment above — same fix, same reason.
export const getProjectFilters = (lang = "", extra = {}, locationData = {}) => {
  const filters = {};

  if (locationData?.latitude && locationData?.longitude) {
    filters.location = {
      ...(locationData.latitude && { latitude: locationData.latitude }),
      ...(locationData.longitude && { longitude: locationData.longitude }),
      ...(locationData.radius && { radius: locationData.radius }),
    };
  }

  Object.assign(filters, extra);
  // See getLocationLatLngFilter above — same reason for the conditional.
  return `?filters=${encodeURIComponent(btoa(JSON.stringify(filters)))}${lang ? `&lang=${lang}` : ""}`;
}

// See getLocationLatLngFilter's comment above — same fix, same reason.
export const getCategoryLink = (category, lang, locationData = {}) => {
  const filters = {};

  if (locationData?.latitude && locationData?.longitude) {
    filters.location = {
      ...(locationData.latitude && { latitude: locationData.latitude }),
      ...(locationData.longitude && { longitude: locationData.longitude }),
      ...(locationData.radius && { radius: locationData.radius }),
    };
  }

  const query = Object.keys(filters).length > 0 ? `?filters=${btoa(JSON.stringify(filters))}` : "";
  return `/properties/category/${category?.slug_id}${query}`;
}

export const getCamelCaseSlug = (slug) => {
  return slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

/**
 * Builds a structured filter object for projects API and URL encoding
 * @param {Object} inputFilters - The raw filters from state or URL
 * @param {Object} options - Additional data like location info and slug flags
 * @returns {Object} An object containing the structured filters object and its base64 encoded string
 */
export const buildProjectFilters = (inputFilters, options = {}) => {
  const {
    latitude = "",
    longitude = "",
    radius = "",
    slugFlags = { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 0 }
  } = options;

  const filtersObj = {};

  if (inputFilters?.keywords) filtersObj.search = inputFilters.keywords;
  if (inputFilters?.category_id) filtersObj.category_id = inputFilters.category_id;

  // Convert project_type: "upcoming" → 0, "under_construction" → 1, numeric passthrough
  if (inputFilters?.project_type !== undefined && inputFilters?.project_type !== "" && inputFilters?.project_type !== null) {
    const pt = inputFilters.project_type;
    if (pt === "upcoming") filtersObj.project_type = 0;
    else if (pt === "under_construction") filtersObj.project_type = 1;
    else if (pt === 0 || pt === 1 || pt === "0" || pt === "1") filtersObj.project_type = parseInt(pt);
  }

  const locationObj = {};
  if (inputFilters?.city) locationObj.city = inputFilters.city;
  if (inputFilters?.state) locationObj.state = inputFilters.state;
  if (inputFilters?.country) locationObj.country = inputFilters.country;
  if (latitude) locationObj.latitude = latitude;
  if (longitude) locationObj.longitude = longitude;
  // radius without lat/lng is meaningless — only attach when both present.
  if (latitude && longitude && radius) locationObj.radius = radius;

  if (Object.keys(locationObj).length > 0) {
    filtersObj.location = locationObj;
  }

  if (inputFilters?.posted_since && inputFilters.posted_since !== "" && inputFilters.posted_since !== "anytime") {
    const ps = getPostedSince(inputFilters.posted_since);
    if (ps !== "" && ps !== null && ps !== undefined) {
      const parsed = parseInt(ps);
      if (!isNaN(parsed)) {
        filtersObj.posted_since = parsed;
      }
    }
  }

  const flagsObj = {};

  const promotedFlag = slugFlags.promoted || (inputFilters?.promoted === "1" ? 1 : 0) || (inputFilters?.promoted ? 1 : 0);
  if (promotedFlag) flagsObj.promoted = 1;

  if (inputFilters?.is_premium === "1" || inputFilters?.is_premium) flagsObj.get_all_premium_properties = 1;

  const mostViewsFlag = slugFlags.most_viewed || (inputFilters?.most_viewed === "1" ? 1 : 0) || (inputFilters?.most_viewed ? 1 : 0);
  if (mostViewsFlag) flagsObj.most_views = 1;

  const mostLikedFlag = slugFlags.most_liked || (inputFilters?.most_liked === "1" ? 1 : 0) || (inputFilters?.most_liked ? 1 : 0);
  if (mostLikedFlag) flagsObj.most_liked = 1;

  const adminCuratedFlag = slugFlags.admin_curated || (inputFilters?.admin_curated === "1" ? 1 : 0) || (inputFilters?.admin_curated ? 1 : 0);
  if (adminCuratedFlag) flagsObj.admin_curated = 1;

  if (Object.keys(flagsObj).length > 0) {
    filtersObj.flags = flagsObj;
  }

  // btoa is Latin1-only — escape/encodeURIComponent first so non-Latin1 text (Arabic city/state/country names, search keywords) doesn't throw.
  const encodedFilters = Object.keys(filtersObj).length > 0
    ? btoa(unescape(encodeURIComponent(JSON.stringify(filtersObj))))
    : "";

  const encodedUrlFilters = Object.keys(filtersObj).length > 0
    ? encodeURIComponent(encodedFilters)
    : "";

  return { filtersObj, encodedFilters, encodedUrlFilters };
};

export const isGeminiAiEnabled = (webSettings) => {
  const val = webSettings?.gemini_ai_enabled;
  return val === true || val === 1 || val === "1" || val === "true";
};

export const isRentProperty = (property) => {
  const propType = (property?.property_type ?? "")?.toString().toLowerCase();
  return propType === "rent" || propType === "1";
};
