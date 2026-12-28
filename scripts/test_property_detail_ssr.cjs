// Run from eBroker-Web: node --test scripts/test_property_detail_ssr.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transformSync } = require('next/dist/compiled/babel/core');
const axios = require('axios');

// Execute the actual Pages Router loaders with offline transports and isolated caches.
const compiled = new Map();
function fixture(stall = false) {
  const calls = [];
  const budgets = [];
  let pending = 0;
  const transport = axios.create({ adapter: async ({ url, signal, headers }) => {
    calls.push({ url, headers });
    if (stall === true || stall === url || (stall === 'seo' && url.includes('seo?'))) {
      assert.ok(signal);
      pending++;
      await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
      pending--;
    }
    return { data: { data: url === 'settings' ? { default_language: 'fr' } : [{ id: 42, slug: 'india' }] } };
  } });
  transport.create = config => axios.create({ ...config, adapter: transport.defaults.adapter });
  const modules = new Map([
    ['axios', transport],
    ['@/api/apiEndpoints', { WEB_SETTINGS: 'settings', GET_LANGUAGES: 'languages', GET_PROPETRES: 'property', GET_SEO_SETTINGS: 'seo' }],
    ['@/utils/serverAuthToken', { getValidAuthToken: () => null }],
    ['@/utils/helperFunction', { buildProjectFilters: () => ({ encodedFilters: '' }) }],
    ['@/api/apiRoutes', {
      getAllProjectsApi: async (_, client) => (await client.get('projects')).data,
      getStoriesApi: async (_, client) => (await client.get('stories')).data,
      getCategoriesApi: async (_, client) => (await client.get('categories')).data,
      getPropertyDetails: async (_, client) => (await client.get('detail')).data,
      getAdBannerApi: async (_, client) => (await client.get('ads')).data,
      getCountries: async ({ signal }) => (await transport.get('countries', { signal })).data,
    }],
  ]);
  const cache = {};
  const env = { NEXT_PUBLIC_SEO: 'true', NEXT_PUBLIC_API_URL: '', NEXT_PUBLIC_END_POINT: '' };
  function load(name) {
    if (name === './apiEndpoints') return modules.get('@/api/apiEndpoints');
    if (modules.has(name)) return modules.get(name);
    if (/^@\/(components|hooks)\//.test(name)) return {};
    if (!name.startsWith('@/') && !name.startsWith('pages/')) return require(name);
    const file = name.startsWith('@/') ? `src/${name.slice(2)}.js` : name;
    if (!compiled.has(file)) {
      const { code } = transformSync(readFileSync(file, 'utf8'), {
        filename: file, babelrc: false, configFile: false,
        presets: [['next/babel', { 'preset-env': { modules: 'commonjs', targets: { node: 'current' } } }]],
      });
      compiled.set(file, new Function('exports', 'require', 'process', 'globalThis', 'AbortSignal', code));
    }
    const exports = {};
    modules.set(name, exports);
    compiled.get(file)(exports, load, { env }, cache, { timeout(ms) {
      budgets.push(ms);
      return AbortSignal.timeout(50);
    } });
    return exports;
  }
  function run(localized = false) {
    const prefix = localized ? '[lang]/[country]/' : '';
    return load(`pages/${prefix}property-details/[slug]/index.jsx`).getServerSideProps({
      params: { slug: '11894', ...(localized && { lang: 'hi', country: 'india' }) },
      query: {}, req: { cookies: {} },
    });
  }
  return { calls, budgets, run, load, pending: () => pending };
}

test('successful detail hydrates all queries, reuses settings/language, forwards locale', async () => {
  const f = fixture();
  const { props } = await f.run();
  assert.equal(props.lang, 'fr');
  assert.equal(props.seoData.data[0].id, 42);
  assert.equal(props.dehydratedState.queries.length, 6);
  await f.run();
  for (const url of ['settings', 'languages']) assert.equal(f.calls.filter(c => c.url === url).length, 1);
  await f.run(true);
  assert.equal(f.calls.findLast(c => c.url.includes('with_seo')).headers.get('Content-Language'), 'hi');
});

test('ordinary cache misses still deduplicate', async () => {
  const f = fixture();
  const { getWebSettingsCached } = f.load('@/lib/webSettingsCache');
  await Promise.all([getWebSettingsCached(), getWebSettingsCached()]);
  assert.equal(f.calls.length, 1);
});

for (const localized of [false, true]) {
  test(`delays abort all requests and omit failed queries (localized=${localized})`, { timeout: 3000 }, async () => {
    const f = fixture(true);
    // Native timeout signals are unref'd, unlike sockets; keep the test alive.
    const handle = setTimeout(() => {}, 3000);
    try {
      const { props } = await f.run(localized);
      assert.deepEqual(f.budgets, [2000, 5000]);
      assert.equal(props.lang, localized ? 'hi' : 'en');
      assert.equal(props.seoData, null);
      assert.deepEqual(props.dehydratedState.queries.map(q => q.queryKey[0]).sort(), localized ? ['resolvedLocale'] : ['resolvedCountryId', 'resolvedLocale']);
      assert.equal(f.pending(), 0);
      assert.equal(f.calls.length, localized ? 5 : 6);
    } finally {
      clearTimeout(handle);
    }
  });
}

for (const route of ['contact-us', 'projects']) {
  for (const localized of [false, true]) {
    const prefix = localized ? '[lang]/[country]/' : '';
    const loadPage = f => f.load(`pages/${prefix}${route}/index.jsx`).getServerSideProps({
      params: localized ? { lang: 'hi', country: 'india' } : {},
      query: {}, req: { cookies: {} },
    });
    for (const stall of [false, 'seo', true]) {
      test(`${prefix}${route} SSR stall=${stall}`, { timeout: 5000 }, async () => {
        const f = fixture(stall);
        const handle = setTimeout(() => {}, 5000);
        try {
          const { props } = await loadPage(f);
          const lang = localized ? 'hi' : stall === true ? 'en' : 'fr';
          assert.equal(props.pageName, localized ? `/hi/india/${route}` : `/${route}/?lang=${lang}`);
          assert.deepEqual(f.budgets, [2000, 5000]);
          const seo = f.calls.find(c => c.url.includes('seo?'));
          const page = route === 'projects' ? 'all-projects' : route;
          assert.equal(seo.url, `seo?page=${page}${localized ? '&with_seo=1' : ''}`);
          if (localized) assert.equal(seo.headers.get('Content-Language'), lang);
          if (stall) assert.equal(props.seoData, null);
          else assert.equal(props.seoData.data[0].id, 42);
          const keys = props.dehydratedState.queries.map(q => q.queryKey[0]);
          const expected = ['resolvedLocale'];
          if (route === 'projects' && !(localized && stall === true)) expected.push('resolvedCountryId');
          if (stall !== true) {
            expected.push('webSettings', 'languageData');
            if (route === 'projects') expected.push('projectListing', 'categoriesFilter', 'stories');
          }
          assert.deepEqual(keys.sort(), expected.sort());
          assert.equal(f.pending(), 0);
        } finally {
          clearTimeout(handle);
        }
      });
    }
  }
}

for (const route of ['projects', 'property-details/[slug]']) {
  for (const country of ['india', 'missing', 'all']) {
    test(`${route} country scope: ${country}`, async () => {
      const f = fixture(country === 'india' ? 'countries' : false);
      const handle = setTimeout(() => {}, 3000);
      try {
        const { props } = await f.load(`pages/[lang]/[country]/${route}/index.jsx`).getServerSideProps({
          params: { lang: 'hi', country, slug: '11894' }, req: { cookies: {} },
        });
        const urls = f.calls.map(c => c.url);
        const keys = props.dehydratedState.queries.map(q => q.queryKey[0]);
        assert.equal(keys.includes('resolvedCountryId'), country === 'all');
        assert.equal(urls.includes('countries'), country !== 'all');
        for (const url of route === 'projects' ? ['projects', 'stories', 'categories'] : ['ads']) {
          assert.equal(urls.includes(url), country === 'all');
        }
        if (route !== 'projects') assert.ok(keys.includes('propertyDetail'));
        assert.ok(keys.includes('resolvedLocale'));
        assert.equal(f.pending(), 0);
      } finally {
        clearTimeout(handle);
      }
    });
  }
}
