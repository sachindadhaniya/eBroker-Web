import React from 'react';
import MetaData from '@/components/meta/MetaData';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

export default function OwnerPropertiesForSaleInCityPage({ city, cityName, schemaData, canonicalUrl }) {
  const title = `Owner Properties for Sale in ${cityName} — Zero Brokerage Resale Flats | Square29`;
  const description = `Buy resale apartments, builder floors, and houses directly from individual owners in ${cityName} with 0% brokerage. Contact genuine owners directly.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties in ${cityName}`, href: `/property-for-sale-in-${city}` },
    { name: `Owner Properties (0 Brokerage)`, href: `/owner-properties-for-sale-in-${city}` },
  ];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`owner properties in ${cityName}, zero brokerage flats ${cityName}, buy direct from owner ${cityName}, resale homes`}
        pageName={`/owner-properties-for-sale-in-${city}`}
        canonical={canonicalUrl}
        structuredData={schemaData}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        <div className="mt-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold uppercase tracking-wider mb-2">
            Zero Brokerage Resale
          </div>
          <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">
            Owner Properties for Sale in {cityName}
          </h1>
          <p className="mt-1 text-sm text-gray-600 max-w-2xl">
            Direct owner listings verified with OTP and anti-broker heuristics. Connect directly without paying broker commissions.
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
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            Plots & Land
          </a>
          <a
            href={`/owner-properties-for-sale-in-${city}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-purple-600 text-white shadow-sm"
          >
            Owner Direct (0 Brokerage)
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

  const canonicalUrl = `https://square29.com/owner-properties-for-sale-in-${rawCity.toLowerCase()}`;

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Owner Direct Properties in ${cityName} (0 Brokerage)`,
    url: canonicalUrl,
    description: `Zero brokerage resale flats and houses posted by genuine property owners in ${cityName}`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://square29.com/' },
        { '@type': 'ListItem', position: 2, name: `Properties in ${cityName}`, item: `https://square29.com/property-for-sale-in-${rawCity.toLowerCase()}` },
        { '@type': 'ListItem', position: 3, name: `Owner Properties in ${cityName}`, item: canonicalUrl },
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
