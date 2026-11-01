import React from 'react';
import { useRouter } from 'next/router';
import MetaData from '@/components/meta/MetaData';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

export default function PropertyForSaleInCityPage({ city, cityName, schemaData, canonicalUrl }) {
  const router = useRouter();
  const rawCity = city || (typeof router?.query?.city === 'string' ? router.query.city : 'ahmedabad');
  const effectiveCityName = cityName || (rawCity.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '));
  const effectiveCanonicalUrl = canonicalUrl || `https://square29.com/property-for-sale-in-${rawCity.toLowerCase()}`;

  const title = `Properties for Sale in ${effectiveCityName} — Flats, Plots & Villas | Square29`;
  const description = `Discover verified residential apartments, builder floors, plots, and luxury villas for sale in ${effectiveCityName}. 100% verified listings with zero brokerage owner options and RERA approved projects.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties for Sale in ${effectiveCityName}`, href: `/property-for-sale-in-${rawCity}` },
  ];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`property in ${effectiveCityName}, buy flat in ${effectiveCityName}, apartments for sale in ${effectiveCityName}, real estate in ${effectiveCityName}`}
        pageName={`/property-for-sale-in-${rawCity}`}
        canonical={effectiveCanonicalUrl}
        structuredData={schemaData}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        <div className="mt-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
            Verified City Marketplace
          </div>
          <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">
            Properties for Sale in {effectiveCityName}
          </h1>
          <p className="mt-1 text-sm text-gray-600 max-w-2xl">
            Explore newly launched developer projects, resale apartments, and independent plots across top localities in {effectiveCityName}.
          </p>
        </div>

        {/* Quick Vertical Switcher */}
        <div className="flex flex-wrap gap-2 mb-6">
          <a
            href={`/property-for-sale-in-${rawCity}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-600 text-white shadow-sm"
          >
            All Residential
          </a>
          <a
            href={`/plots-for-sale-in-${rawCity}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            Plots & Land
          </a>
          <a
            href={`/owner-properties-for-sale-in-${rawCity}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
          >
            Owner Direct (0 Brokerage)
          </a>
        </div>

        <PropertyList isCityPage={true} />
      </div>
    </div>
  );
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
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
      description: `Verified apartments, villas and houses for sale in ${cityName}`,
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://square29.com/' },
          { '@type': 'ListItem', position: 2, name: `Properties for Sale in ${cityName}`, item: canonicalUrl },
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
  };
}

export const getServerSideProps = serverSidePropsFunction;
