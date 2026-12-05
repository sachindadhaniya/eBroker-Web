import { getCountries } from "@/api/apiRoutes";

export const resolveLocaleAndCountryFromParams = async ({ params, req }) => {
  const lang = params?.lang || req?.cookies?.lang || "en";
  const countrySlugParam = params?.country || null;

  if (
    (typeof lang === "string" && lang.includes(".")) ||
    (typeof countrySlugParam === "string" && countrySlugParam.includes("."))
  ) {
    return {
      lang,
      activeCountryId: null,
      countrySlug: countrySlugParam,
      countryName: null,
    };
  }

  if (!countrySlugParam || countrySlugParam === "all") {
    const cookieCountryId = req?.cookies?.country_id;
    return {
      lang,
      activeCountryId: cookieCountryId ? Number(cookieCountryId) : null,
      countrySlug: "all",
      countryName: null,
    };
  }

  const countriesRes = await getCountries({});
  const match = (countriesRes?.data || []).find(
    (c) => c.slug === countrySlugParam
  );

  return {
    lang,
    activeCountryId: match?.id ?? null,
    countrySlug: countrySlugParam,
    countryName: match?.name ?? null,
  };
};
