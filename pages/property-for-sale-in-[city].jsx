import React from 'react';
import MetaData from '@/components/meta/MetaData';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

export default function PropertyForSaleInCityPage({ city, cityName, schemaData, canonicalUrl }) {
  const title = `Properties for Sale in ${cityName} — Flats, Plots & Villas | Square29`;
  const description = `Discover verified residential apartments, builder floors, plots, and luxury villas for sale in ${cityName}. 100% verified listings with zero brokerage owner options and RERA approved projects.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties for Sale in ${cityName}`, href: `/property-for-sale-in-${city}` },
  ];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`property in ${cityName}, buy flat in ${cityName}, apartments for sale in ${cityName}, real estate in ${cityName}`}
        pageName={`/property-for-sale-in-${city}`}
        canonical={canonicalUrl}
        structuredData={schemaData}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        <div className="mt-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            Verified City Marketplace
          </div>
          <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">
            Properties for Sale in {cityName}
          </h1>
          <p className="mt-1 text-sm text-gray-600 max-w-2xl">
            Explore newly launched developer projects, resale apartments, and independent plots across top localities in {cityName}.
          </p>
        </div>

        {/* Quick Vertical Switcher */}
        <div className="flex flex-wrap gap-2 mb-6">
          <a
            href={`/property-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-600 text-white shadow-sm"
          >
            All Residential
          </a>
          <a
            href={`/plots-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            Plots & Land
          </a>
          <a
            href={`/owner-properties-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            Owner Direct (0 Brokerage)
          </a>
        </div>

        {/* Property Listings Grid */}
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

  const canonicalUrl = `https://square29.com/property-for-sale-in-${rawCity.toLowerCase()}`;

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Properties for Sale in ${cityName}`,
    url: canonicalUrl,
    description: `Verified residential real estate listings in ${cityName}`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://square29.com/' },
        { '@type': 'ListItem', position: 2, name: `Properties in ${cityName}`, item: canonicalUrl },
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
