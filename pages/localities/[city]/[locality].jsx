import React, { useState } from 'react';
import { useRouter } from 'next/router';
import MetaData from '@/components/meta/MetaData';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';
import PropertyList from '@/components/pagescomponents/PropertyList';
import RegisteredDeedsLedgerTable from '@/components/registry/RegisteredDeedsLedgerTable';
import HomeownerValueVaultCard from '@/components/vault/HomeownerValueVaultCard';
import { FaChartLine, FaPercent, FaBuilding, FaHospital, FaGraduationCap, FaSubway } from 'react-icons/fa';

export default function LocalityLandingPage({ city, locality, cityName, localityName, insights, canonicalUrl, schemaData, faqSchema }) {
  const router = useRouter();
  const rawCity = city || (typeof router?.query?.city === 'string' ? router.query.city : '');
  const rawLocality = locality || (typeof router?.query?.locality === 'string' ? router.query.locality : '');
  cityName = cityName || (rawCity ? rawCity.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '');
  localityName = localityName || (rawLocality ? rawLocality.split('-').map((w) => (w.toUpperCase() === 'SG' ? 'SG' : w.charAt(0).toUpperCase() + w.slice(1))).join(' ') : '');
  const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');
  canonicalUrl = canonicalUrl || (rawCity && rawLocality ? `${webUrl}/localities/${rawCity.toLowerCase()}/${rawLocality.toLowerCase()}` : null);
  const [trendPeriod, setTrendPeriod] = useState('1_year');

  const title = `${[localityName, cityName].filter(Boolean).join(', ')} Real Estate — Property Rates, Price Trends & Top Societies`;
  const description = insights?.metrics?.avg_price_per_sqft
    ? `In-depth property market intelligence for ${localityName}, ${cityName}. Current rate: ₹${insights.metrics.avg_price_per_sqft.toLocaleString()}/sq.ft.`
    : `In-depth property market intelligence for ${[localityName, cityName].filter(Boolean).join(', ')}. Explore top societies and listings.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties in ${cityName}`, href: `/property-for-sale-in-${city}` },
    { name: localityName, href: `/localities/${city}/${locality}` },
  ];

  const trends = insights?.price_trends?.[trendPeriod] || [];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`real estate ${localityName}, property rates in ${localityName} ${cityName}, flats in ${localityName}, price trends ${localityName}`}
        pageName={`/localities/${city}/${locality}`}
        canonical={canonicalUrl}
        structuredData={[schemaData, faqSchema]}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        {/* Hero Header */}
        <div className="mt-4 mb-8 bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-3">
            Micro-Market Intelligence
          </div>
          <h1 className="text-2xl sm:text-4xl font-black">
            {localityName}, {cityName} Property Overview
          </h1>
          <p className="mt-2 text-sm sm:text-base text-blue-100/90 max-w-2xl">
            Live real-estate metrics, historical capital appreciation, quarterly price trends, and infrastructure connectivity.
          </p>

          {/* Quick Metrics Bar */}
          {insights?.metrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-blue-800">
              <div>
                <span className="text-xs text-blue-300">Avg. Rate / Sq.Ft</span>
                <div className="text-xl sm:text-2xl font-bold mt-0.5">
                  {insights.metrics.avg_price_per_sqft != null ? `₹${insights.metrics.avg_price_per_sqft.toLocaleString()}` : "—"}
                </div>
                {insights.metrics.annual_appreciation != null && (
                  <span className="text-[11px] text-emerald-400">+{insights.metrics.annual_appreciation}% YoY</span>
                )}
              </div>
              <div>
                <span className="text-xs text-blue-300">Avg. Property Price</span>
                <div className="text-xl sm:text-2xl font-bold mt-0.5">
                  {insights.metrics.avg_property_price != null ? `₹${(insights.metrics.avg_property_price / 100000).toFixed(1)} Lakh` : "—"}
                </div>
                <span className="text-[11px] text-blue-200">Across active listings</span>
              </div>
              <div>
                <span className="text-xs text-blue-300">Gross Rental Yield</span>
                <div className="text-xl sm:text-2xl font-bold mt-0.5 text-amber-300">
                  {insights.metrics.gross_rental_yield != null ? `${insights.metrics.gross_rental_yield}%` : "—"}
                </div>
                <span className="text-[11px] text-blue-200">Annual benchmark</span>
              </div>
              <div>
                <span className="text-xs text-blue-300">Sample Size</span>
                <div className="text-xl sm:text-2xl font-bold mt-0.5">
                  {insights.metrics.sample_size ?? "—"}
                </div>
                {insights.metrics.confidence_rating && (
                  <span className="text-[11px] text-emerald-300 font-semibold">{insights.metrics.confidence_rating} Confidence</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 1Y / 3Y Price Trends Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FaChartLine className="text-blue-600" />
                <h2 className="text-lg font-bold text-gray-900">Capital Appreciation & Historical Price Trends</h2>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Quarterly price movements based on verified registry and market transaction data.
              </p>
            </div>
            <div className="flex bg-gray-100 rounded-lg p-1 self-start sm:self-auto text-xs font-semibold">
              <button
                onClick={() => setTrendPeriod('1_year')}
                className={`px-3 py-1 rounded-md transition ${trendPeriod === '1_year' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
              >
                1-Year View
              </button>
              <button
                onClick={() => setTrendPeriod('3_year')}
                className={`px-3 py-1 rounded-md transition ${trendPeriod === '3_year' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
              >
                3-Year View
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">
            {trends.map((item, idx) => (
              <div key={idx} className="bg-gray-50 rounded-xl p-3 border border-gray-200 text-center">
                <span className="text-xs font-semibold text-gray-500">{item.period}</span>
                <div className="text-base sm:text-lg font-extrabold text-gray-900 mt-1">
                  ₹{item.rate_per_sqft?.toLocaleString()}
                </div>
                <span className="text-xs font-semibold text-emerald-600">
                  +{item.growth_pct}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Societies Grid */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FaBuilding className="text-indigo-600" />
            <h2 className="text-lg font-bold text-gray-900">Top Rated Residential Societies in {localityName}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(insights?.top_societies || []).map((soc, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 hover:border-indigo-300 transition">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 text-sm">{soc.name}</h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">
                    ★ {soc.rating}
                  </span>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  Starting from <strong className="text-gray-900">{soc.starting_price_formatted}</strong>
                </div>
                <div className="mt-1 text-xs text-blue-600 font-medium">
                  {soc.active_listings} active listings available
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Infrastructure & Amenities */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Infrastructure & Connectivity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm mb-2">
                <FaSubway /> Transit & Metro
              </div>
              <ul className="text-xs text-gray-600 space-y-1">
                {(insights?.infrastructure?.transit || []).map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
            </div>
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-2">
                <FaHospital /> Healthcare
              </div>
              <ul className="text-xs text-gray-600 space-y-1">
                {(insights?.infrastructure?.healthcare || []).map((h, i) => (
                  <li key={i}>• {h}</li>
                ))}
              </ul>
            </div>
            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-sm mb-2">
                <FaGraduationCap /> Education
              </div>
              <ul className="text-xs text-gray-600 space-y-1">
                {(insights?.infrastructure?.education || []).map((e, i) => (
                  <li key={i}>• {e}</li>
                ))}
              </ul>
            </div>
            <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100">
              <div className="flex items-center gap-2 text-purple-700 font-bold text-sm mb-2">
                <FaPercent /> Lifestyle & Retail
              </div>
              <ul className="text-xs text-gray-600 space-y-1">
                {(insights?.infrastructure?.lifestyle || []).map((l, i) => (
                  <li key={i}>• {l}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Registered Sale Deeds & Homeowner Value Vault */}
        <div className="mb-8 space-y-6">
          <RegisteredDeedsLedgerTable city={cityName} locality={localityName} />
          <HomeownerValueVaultCard
            asset={{
              id: 1,
              unit_number: '402',
              society_or_project_name: insights?.top_societies?.[0]?.name || `${localityName} Residency`,
              locality: localityName,
              city: cityName,
              super_builtup_sqft: 1450,
              purchase_year: 2023,
              original_purchase_price: 6200000,
              current_estimated_valuation: insights?.metrics?.avg_property_price || 8500000,
              valuation_trend_pct: insights?.metrics?.annual_appreciation || 9.2,
              monthly_rental_estimate: 26500,
              open_to_direct_buyer_offers: true,
              minimum_acceptable_offer: 8200000,
            }}
          />
        </div>

        {/* Active Listings in this Locality */}
        <div className="mt-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Available Properties & Flats in {localityName}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Showing verified listings matching {localityName} boundary.
            </p>
          </div>
          <PropertyList isCityPage={false} />
        </div>
      </div>
    </div>
  );
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
  const { params } = context;
  const rawCity = params?.city || '';
  const rawLocality = params?.locality || '';

  const cityName = rawCity
    ? rawCity
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    : '';

  const localityName = rawLocality
    ? rawLocality
        .split('-')
        .map((word) => (word.toUpperCase() === 'SG' ? 'SG' : word.charAt(0).toUpperCase() + word.slice(1)))
        .join(' ')
    : '';

  const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');
  const canonicalUrl = rawCity && rawLocality ? `${webUrl}/localities/${rawCity.toLowerCase()}/${rawLocality.toLowerCase()}` : '';

  const insights = null;

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: `${localityName}, ${cityName}`,
    url: canonicalUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: localityName,
      addressRegion: cityName,
    },
  };

  const faqSchema = null;

  return {
    props: {
      city: rawCity.toLowerCase(),
      locality: rawLocality.toLowerCase(),
      cityName,
      localityName,
      insights,
      canonicalUrl,
      schemaData,
      faqSchema,
    },
  };
  };
}

export const getServerSideProps = serverSidePropsFunction;
