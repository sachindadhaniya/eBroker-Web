import React from 'react';
import { useRouter } from 'next/router';
import MetaData from '@/components/meta/MetaData';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

export default function OwnerPropertiesForSaleInCityPage({ city, cityName, schemaData, canonicalUrl }) {
  const router = useRouter();
  const rawCity = city || (typeof router?.query?.city === 'string' ? router.query.city : '');
  const effectiveCityName = cityName || (rawCity ? rawCity.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : '');
  const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');
  const effectiveCanonicalUrl = canonicalUrl || (rawCity ? `${webUrl}/owner-properties-for-sale-in-${rawCity.toLowerCase()}` : null);

  const title = `Owner Properties for Sale in ${effectiveCityName} — Zero Brokerage Resale Flats | Square29`;
  const description = `Buy resale apartments, builder floors, and houses directly from individual owners in ${effectiveCityName} with 0% brokerage. Contact genuine owners directly.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties in ${effectiveCityName}`, href: `/property-for-sale-in-${rawCity}` },
    { name: `Owner Properties (0 Brokerage)`, href: `/owner-properties-for-sale-in-${rawCity}` },
  ];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`owner properties in ${effectiveCityName}, zero brokerage flats ${effectiveCityName}, buy direct from owner ${effectiveCityName}, resale homes`}
        pageName={`/owner-properties-for-sale-in-${rawCity}`}
        canonical={effectiveCanonicalUrl}
        structuredData={schemaData}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        <div className="mt-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold uppercase tracking-wider mb-2">
            Zero Brokerage Resale
          </div>
          <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">
            Owner Properties for Sale in {effectiveCityName}
          </h1>
          <p className="mt-1 text-sm text-gray-600 max-w-2xl">
            Direct owner listings verified with OTP and anti-broker heuristics. Connect directly without paying broker commissions.
          </p>
        </div>

        {/* Quick Vertical Switcher */}
        <div className="flex flex-wrap gap-2 mb-6">
          <a
            href={`/property-for-sale-in-${rawCity}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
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

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params } = context;
    const rawCity = params?.city || '';
    const cityName = rawCity
      ? rawCity
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
      : '';

    const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');
    const canonicalUrl = rawCity ? `${webUrl}/owner-properties-for-sale-in-${rawCity.toLowerCase()}` : '';

    const schemaData = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Owner Direct Properties in ${cityName} (0 Brokerage)`,
      url: canonicalUrl,
      description: `Zero brokerage resale flats and houses posted by genuine property owners in ${cityName}`,
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${webUrl}/` },
          { '@type': 'ListItem', position: 2, name: `Properties in ${cityName}`, item: `${webUrl}/property-for-sale-in-${rawCity.toLowerCase()}` },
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
  };
}

export const getServerSideProps = serverSidePropsFunction;
