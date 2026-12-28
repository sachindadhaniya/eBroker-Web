import React, { useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import MetaData from '@/components/meta/MetaData';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';
import PropertyList from '@/components/pagescomponents/PropertyList';
import AntiScrapeImageWrapper from '@/components/security/AntiScrapeImageWrapper';
import SocietyGatePassFunnelModal from '@/components/society/SocietyGatePassFunnelModal';
import { PSEO_LANDING_PAGE } from '@/api/apiEndpoints';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { getValidAuthToken } from '@/utils/serverAuthToken';
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';
import { buildPropertyListFilters } from '@/utils/propertyListFilters';
import { buildPropertyApiParams } from '@/utils/helperFunction';
import { propertyListQueryDef } from '@/lib/propertyListQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

/**
 * Programmatic SEO (pSEO) Landing Page Engine
 * Route: /properties/[city]/[locality]/[propertyType]
 * e.g. /properties/ahmedabad/bodakdev/apartments
 * 
 * Capabilities:
 * 1. High-intent programmatic meta tags & canonical link
 * 2. Automated Schema.org JSON-LD (BreadcrumbList, AggregateOffer, FAQPage)
 * 3. Localized micro-market intelligence (avg price/sqft, appreciation rate, rental yield)
 * 4. 1-Year & 3-Year historical price trend chart indicators
 * 5. Top societies in locality card highlights
 * 6. Captive society gate pass & resident funnel modal integration
 * 7. Anti-scrape image wrapper protected listings
 */
export default function ProgrammaticSeoLocalityPage({
  initialData,
}) {
  const router = useRouter();
  const { slug: querySlug, city: rawQueryCity, locality: queryLocality, propertyType: queryType } = router.query;
  const queryCity = querySlug || rawQueryCity;

  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const city = initialData?.route?.city || (queryCity ? String(queryCity).replace(/-/g, ' ') : '');
  const locality = initialData?.route?.locality || (queryLocality ? String(queryLocality).replace(/-/g, ' ') : '');
  const propertyType = initialData?.route?.property_type || (queryType ? String(queryType).replace(/-/g, ' ') : 'Properties');

  const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');
  const meta = initialData?.seo_meta || {
    title: `${propertyType} for Sale in ${[locality, city].filter(Boolean).join(', ')} | Verified Rates & Trends`,
    description: `Browse verified ${propertyType} for sale in ${[locality, city].filter(Boolean).join(', ')}. Direct owner listings and RERA approved new launches.`,
    canonical_url: webUrl ? `${webUrl}/properties/${queryCity || ''}/${queryLocality || ''}/${queryType || ''}` : null,
    keywords: `${propertyType} in ${locality}, flats in ${locality} ${city}, buy property in ${locality}`,
  };

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: city, href: `/properties?city=${encodeURIComponent(city)}` },
    { name: locality, href: `/properties?city=${encodeURIComponent(city)}&locality=${encodeURIComponent(locality)}` },
    { name: propertyType, href: router.asPath },
  ];

  const insights = initialData?.locality_insights || null;

  const faqs = initialData?.faqs || [];

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* 1. Dynamic Programmatic Meta & Schema.org JSON-LD */}
      <MetaData
        title={meta.title}
        description={meta.description}
        keywords={meta.keywords}
        pageName={router.asPath}
        canonicalUrl={meta.canonical_url}
        structuredData={initialData?.schemas?.aggregate_offer}
      />

      {/* JSON-LD FAQPage Schema */}
      {initialData?.schemas?.faq_page && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(initialData.schemas.faq_page).replace(/</g, "\\u003c"),
          }}
        />
      )}

      {/* JSON-LD BreadcrumbList Schema */}
      {initialData?.schemas?.breadcrumb && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(initialData.schemas.breadcrumb).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        {/* 2. Micro-market Header Banner */}
        <div className="mt-4 mb-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
                <span>📍 Hyperlocal Micro-Market Engine</span>
              </div>
              <h1 className="text-2xl font-black text-gray-900 sm:text-3xl capitalize">
                {propertyType} for Sale in {locality}, {city}
              </h1>
              <p className="mt-1 text-sm text-gray-600 max-w-2xl">
                Verified listings, live price trends, and zero-brokerage direct owner options in {locality}.
              </p>
            </div>

            {/* Quick Gate Pass / Society Resident Funnel Action */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPassModalOpen(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold text-xs shadow-md transition flex items-center gap-2"
              >
                <span>🛡️ Society Gate Pass & Funnel</span>
              </button>
            </div>
          </div>

          {/* 3. Micro-Market Statistics Strip */}
          {insights?.metrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-gray-100">
              <div className="bg-gray-50 p-3.5 rounded-xl">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Average Rate</span>
                <span className="text-xl font-black text-gray-900">
                  {insights.metrics.avg_price_per_sqft != null ? `₹${insights.metrics.avg_price_per_sqft.toLocaleString()}` : "—"}
                </span>
                <span className="text-[11px] text-gray-500"> / sq.ft</span>
              </div>
              <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-100">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">YoY Capital Growth</span>
                <span className="text-xl font-black text-emerald-800">
                  {insights.metrics.annual_appreciation != null ? `+${insights.metrics.annual_appreciation}%` : "—"}
                </span>
                <span className="text-[11px] text-emerald-600 block">Annual Appreciation</span>
              </div>
              <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-100">
                <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block">Rental Yield</span>
                <span className="text-xl font-black text-indigo-800">
                  {insights.metrics.gross_rental_yield != null ? `${insights.metrics.gross_rental_yield}%` : "—"}
                </span>
                <span className="text-[11px] text-indigo-600 block">Gross Yield (p.a.)</span>
              </div>
              <div className="bg-purple-50 p-3.5 rounded-xl border border-purple-100">
                <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider block">Verified Units</span>
                <span className="text-xl font-black text-purple-800">
                  {insights.metrics.sample_size != null ? `${insights.metrics.sample_size}+` : "—"}
                </span>
                <span className="text-[11px] text-purple-600 block">Active Micro-Market</span>
              </div>
            </div>
          )}
        </div>

        {/* 4. Top Societies in Locality Carousel */}
        {insights?.top_societies?.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              Top Residential Societies in {locality}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {insights.top_societies.map((soc, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-gray-900 text-sm">{soc.name}</h3>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                        ★ {soc.rating}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">Starts from {soc.starting_price_formatted}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-blue-600 font-semibold">{soc.active_listings} Available</span>
                    <button
                      type="button"
                      onClick={() => setIsPassModalOpen(true)}
                      className="text-gray-500 hover:text-blue-600 transition text-[11px]"
                    >
                      Gate Pass →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Filtered Property Listings Grid */}
        <div className="mb-10">
          <PropertyList isCityPage={true} />
        </div>

        {/* 6. Localized SEO FAQ Accordion (For SERP Rich Snippets) */}
        {faqs.length > 0 && (
        <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-black text-gray-900 mb-4">
            Frequently Asked Questions about {propertyType} in {locality}, {city}
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  className="w-full px-4 py-3.5 text-left font-bold text-sm text-gray-800 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <span>{faq.question}</span>
                  <span className="text-gray-400 text-lg">
                    {activeFaq === index ? '−' : '+'}
                  </span>
                </button>
                {activeFaq === index && (
                  <div className="px-4 pb-3.5 text-xs text-gray-600 leading-relaxed border-t border-gray-100 pt-2.5">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* Society Gate Pass & Captive Funnel Modal */}
      <SocietyGatePassFunnelModal
        isOpen={isPassModalOpen}
        onClose={() => setIsPassModalOpen(false)}
        defaultSocietyName={`${locality} Residency`}
      />
    </div>
  );
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params, query, req } = context;
    const citySlug = params?.slug || '';
    const localitySlug = params?.locality || '';
    const propertyTypeSlug = params?.propertyType || 'apartments';
    const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');

    let lang = query?.lang || req?.cookies?.lang;
    if (!lang) {
      lang = (await fetchDefaultLocale()) || 'en';
    }
    const activeCountryId = req?.cookies?.country_id || '';
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });

    let initialData = null;
    try {
      const pseoRes = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${PSEO_LANDING_PAGE}`,
        {
          params: {
            city: citySlug,
            locality: localitySlug,
            property_type: propertyTypeSlug,
            base_url: webUrl,
          },
          timeout: 5000,
        }
      );
      if (pseoRes?.data?.status === 'success' && pseoRes?.data?.data) {
        initialData = pseoRes.data.data;
      }
    } catch {
      initialData = null;
    }

    const filters = buildPropertyListFilters({
      query,
      isCityPage: true,
      citySlug,
      lockedFilter: null,
      locationData: {},
    });
    const apiParams = buildPropertyApiParams(filters, {
      isCityPage: true,
      citySlug,
      sortBy: '',
      limit: 9,
      offset: 0,
    });

    const dehydratedState = await ssrPrefetch([
      propertyListQueryDef(apiParams, activeCountryId, lang, serverApi),
      resolvedLocaleQueryDef(lang),
      resolvedCountryIdQueryDef(activeCountryId),
      webSettingsQueryDef(),
      languageDataQueryDef(lang),
    ]);

    return {
      props: {
        initialData,
        dehydratedState,
        lang,
      },
    };
  };
}

export const getServerSideProps = serverSidePropsFunction;
