import { createServerApiClient } from '@/api/serverApiClient';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { getWebSettingsCached } from '@/lib/webSettingsCache';
import { getLanguageDataCached } from '@/lib/languageDataCache';
import { propertyDetailQueryDef, propertyDetailAdBannersQueryDef } from '@/lib/propertyDetailQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

// Cap locale/country resolution separately so slow configuration cannot exhaust
// the remaining budget for property content. Abort the actual Axios requests.
export const propertyContextSignal = () => AbortSignal.timeout(2000);

export const loadPropertyDetailSsr = async ({ slug, lang, activeCountryId, fetchSeo, unresolvedCountry = false }) => {
  const signal = AbortSignal.timeout(5000);
  const serverApi = createServerApiClient({ locale: lang });
  serverApi.defaults.signal = signal;

  const [seoData, dehydratedState] = await Promise.all([
    fetchSeo(signal),
    ssrPrefetch([
      propertyDetailQueryDef(slug, lang, serverApi),
      resolvedLocaleQueryDef(lang),
      ...(unresolvedCountry ? [] : [
        propertyDetailAdBannersQueryDef({ activeCountryId }, serverApi),
        resolvedCountryIdQueryDef(activeCountryId),
      ]),
      { ...webSettingsQueryDef(), queryFn: () => getWebSettingsCached(signal) },
      { ...languageDataQueryDef(lang), queryFn: () => getLanguageDataCached(lang, signal) },
    ]),
  ]);
  return { seoData, dehydratedState };
};
