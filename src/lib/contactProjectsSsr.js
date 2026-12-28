import axios from 'axios';
import { GET_SEO_SETTINGS } from '@/api/apiEndpoints';
import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { getWebSettingsCached } from '@/lib/webSettingsCache';
import { getLanguageDataCached } from '@/lib/languageDataCache';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';
import { ssrPrefetch } from '@/lib/ssrPrefetch';

export const contextSignal = () => AbortSignal.timeout(2000);

// Legacy pages consume title/image, whereas localized pages use meta_title/meta_image.
async function fetchLegacySeo(page, signal) {
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=${page}`,
      { signal }
    );
    return response.data;
  } catch (error) {
    if (!signal.aborted) console.error('Error fetching SEO data:', error.message);
    return null;
  }
}

export async function loadContactProjectsSsr({ page, lang, localized = false, serverApi, queries = [] }) {
  const signal = AbortSignal.timeout(5000);
  if (serverApi) serverApi.defaults.signal = signal;
  const [seoData, dehydratedState] = await Promise.all([
    localized ? fetchSeoSettings(page, lang, signal) : fetchLegacySeo(page, signal),
    ssrPrefetch([
      ...queries,
      resolvedLocaleQueryDef(lang),
      { ...webSettingsQueryDef(), queryFn: () => getWebSettingsCached(signal) },
      { ...languageDataQueryDef(lang), queryFn: () => getLanguageDataCached(lang, signal) },
    ]),
  ]);
  return { seoData, dehydratedState };
}
