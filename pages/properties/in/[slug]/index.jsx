import React from 'react';
import { useRouter } from 'next/router';
import MetaData from '@/components/meta/MetaData';
import LocalityInsightCard from '@/components/common/LocalityInsightCard';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

const MicroMarketPropertiesPage = ({ slug, localityName, cityName, insights, schemaData, pagePath }) => {
  const router = useRouter();
  const effectiveSlug = slug || (typeof router?.query?.slug === 'string' ? router.query.slug : '');

  const parts = effectiveSlug ? effectiveSlug.split('-') : [];
  const effectiveCityName = cityName || (parts.length > 1 ? parts[parts.length - 1].replace(/\b\w/g, l => l.toUpperCase()) : '');
  const localityParts = parts.length > 1 ? parts.slice(0, -1) : parts;
  const effectiveLocalityName = localityName || localityParts.map(p => p.toUpperCase() === 'SG' ? 'SG' : p.replace(/\b\w/g, l => l.toUpperCase())).join(' ');
  const effectivePagePath = pagePath || (effectiveSlug ? `/properties/in/${effectiveSlug}` : '/properties');

  const title = `Properties & Flats for Sale in ${[effectiveLocalityName, effectiveCityName].filter(Boolean).join(', ')}`;
  const description = insights?.metrics?.avg_price_per_sqft
    ? `Explore verified residential apartments, villas, and plots in ${effectiveLocalityName}, ${effectiveCityName}. Avg rate ₹${insights.metrics.avg_price_per_sqft}/sq.ft.`
    : `Explore verified residential apartments, villas, and plots in ${[effectiveLocalityName, effectiveCityName].filter(Boolean).join(', ')}.`;

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: `Properties in ${effectiveCityName}`, href: `/properties/city/${effectiveCityName?.toLowerCase()}` },
    { name: effectiveLocalityName, href: effectivePagePath },
  ];

  return (
    <div>
      <MetaData
        title={title}
        description={description}
        keywords={`flats in ${effectiveLocalityName}, properties in ${effectiveLocalityName}, buy home in ${effectiveLocalityName} ${effectiveCityName}, real estate ${effectiveLocalityName}`}
        pageName={effectivePagePath}
        structuredData={schemaData}
      />

      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} />

        <div className="mt-4">
          <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">
            Properties for Sale in {effectiveLocalityName}, {effectiveCityName}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Browse verified listings, RERA approved builder projects, and owner resale homes.
          </p>
        </div>

        {/* Micro-Market Market Intelligence Card */}
        {insights && <LocalityInsightCard insights={insights} />}

        {/* Filtered Property List */}
        <div className="mt-8">
          <PropertyList isCityPage={false} />
        </div>
      </div>
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params } = context;
    const slug = params?.slug || '';

    // Format display names from slug (e.g. sg-highway-ahmedabad -> SG Highway, Ahmedabad)
    const parts = slug ? slug.split('-') : [];
    const cityName = parts.length > 1 ? parts[parts.length - 1].replace(/\b\w/g, l => l.toUpperCase()) : '';
    const localityParts = parts.length > 1 ? parts.slice(0, -1) : parts;
    const localityName = localityParts.map(p => p.toUpperCase() === 'SG' ? 'SG' : p.replace(/\b\w/g, l => l.toUpperCase())).join(' ');

    const pagePath = slug ? `/properties/in/${slug}` : '/properties';
    const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');

    const insights = null;

    const schemaData = {
      '@context': 'https://schema.org',
      '@type': 'Place',
      'name': [localityName, cityName].filter(Boolean).join(', '),
      'url': webUrl ? `${webUrl}${pagePath}` : pagePath,
    };

    return {
      props: {
        slug,
        localityName,
        cityName,
        insights,
        schemaData,
        pagePath,
      },
    };
  };
}

export const getServerSideProps = serverSidePropsFunction;

export default MicroMarketPropertiesPage;
