import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { formatPriceAbbreviated, formatPriceAbbreviatedIndian } from "@/utils/helperFunction";

// Binds formatPriceAbbreviated/formatPriceAbbreviatedIndian to the SSR-consistent webSettings source (react-query cache first, Redux as post-mount fallback — see Header.jsx) instead of reading Redux directly, which caused a hydration mismatch (server: Redux empty -> full format, client: Redux populated -> abbreviated).
export const useFormatPrice = () => {
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const systemSettingsData = webSettingsQuery.data || webSettingsFromRedux;

  // Active country drives only the currency suffix (INR -> L/Cr, others -> K/M/B/T), never the symbol (stays the listing's own); "All" (active_country.id === null) has no currency, so it falls through to systemSettingsData's currency below.
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const countryCurrencyCode = activeCountry?.id ? activeCountry?.currency_code : undefined;

  return {
    formatPrice: (price, currencyCode, currencySymbol) =>
      formatPriceAbbreviated(
        price,
        currencyCode || countryCurrencyCode,
        currencySymbol,
        systemSettingsData
      ),
    formatPriceIndian: (price, currencySymbol) =>
      formatPriceAbbreviatedIndian(price, currencySymbol, systemSettingsData),
  };
};
