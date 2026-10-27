import { getAboutUsApi, getPrivacyPolicyApi, getTermsAndConditionsApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// response.data.data is a rich-text string — matches AboutUs.jsx's existing inline useQuery exactly (queryKey ["aboutUs", langCode]); lang must match the component's resolved (reduxActiveLanguage || useResolvedLocale()) value so the SSR-dehydrated cache entry is picked up on mount instead of refetching.
export const aboutUsQueryDef = (lang, client) => ({
  queryKey: ["aboutUs", lang],
  queryFn: async () => {
    const response = await getAboutUsApi(client);
    return response.data.data;
  },
  enabled: !!lang,
  ...commonOptions,
});

// Mirrors PrivacyPolicy.jsx's existing inline useQuery (queryKey ["privacyPolicy", langCode]) verbatim.
export const privacyPolicyQueryDef = (lang, client) => ({
  queryKey: ["privacyPolicy", lang],
  queryFn: async () => {
    const response = await getPrivacyPolicyApi(client);
    return response.data.data;
  },
  enabled: !!lang,
  ...commonOptions,
});

// Mirrors TermsAndConditions.jsx's existing inline useQuery (queryKey ["termsAndConditions", langCode]) verbatim.
export const termsAndConditionsQueryDef = (lang, client) => ({
  queryKey: ["termsAndConditions", lang],
  queryFn: async () => {
    const response = await getTermsAndConditionsApi(client);
    return response.data.data;
  },
  enabled: !!lang,
  ...commonOptions,
});
