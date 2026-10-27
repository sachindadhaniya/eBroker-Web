import React from 'react';
import MetaData from '@/components/meta/MetaData';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

export default function PlotsForSaleInCityPage({ city, cityName, schemaData, canonicalUrl }) {
  const title = `Plots & Land for Sale in ${cityName} — Residential NA & Commercial | Square29`;
  const description = `Find verified residential NA plots, farmland, and commercial land for sale in ${cityName}. Title clear plots with RERA registration and accurate Vaar/Sq.Yard measurements.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties in ${cityName}`, href: `/property-for-sale-in-${city}` },
    { name: `Plots in ${cityName}`, href: `/plots-for-sale-in-${city}` },
  ];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`plots in ${cityName}, land for sale in ${cityName}, residential plots ${cityName}, title clear land`}
        pageName={`/plots-for-sale-in-${city}`}
        canonical={canonicalUrl}
        structuredData={schemaData}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        <div className="mt-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold uppercase tracking-wider mb-2">
            Land & Plot Intelligence
          </div>
          <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">
            Plots & Land for Sale in {cityName}
          </h1>
          <p className="mt-1 text-sm text-gray-600 max-w-2xl">
            Verified NA (Non-Agricultural) plots, TP/FP cleared layout lands, and gated society plots measured in Vaar & Sq.Ft.
          </p>
        </div>

        {/* Quick Vertical Switcher */}
        <div className="flex flex-wrap gap-2 mb-6">
          <a
            href={`/property-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            All Residential
          </a>
          <a
            href={`/plots-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 text-white shadow-sm"
          >
            Plots & Land
          </a>
          <a
            href={`/owner-properties-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            Owner Direct
          </a>
        </div>

        <PropertyList isCityPage={true} />
      </div>
    </div>
  );
}

export async function getServerSideProps(context) {
  const { params } = context;
  const rawCity = params?.city || 'ahmedabad';
  const cityName = rawCity
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const canonicalUrl = `https://square29.com/plots-for-sale-in-${rawCity.toLowerCase()}`;

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Plots & Land for Sale in ${cityName}`,
    url: canonicalUrl,
    description: `Title clear residential and commercial plots for sale in ${cityName}`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://square29.com/' },
        { '@type': 'ListItem', position: 2, name: `Properties in ${cityName}`, item: `https://square29.com/property-for-sale-in-${rawCity.toLowerCase()}` },
        { '@type': 'ListItem', position: 3, name: `Plots in ${cityName}`, item: canonicalUrl },
      ],
    },
  };

  return {
    props: {
      city: rawCity.toLowerCase(),
      cityName,
      canonicalUrl,
      schemaData,
    },
  };
}
