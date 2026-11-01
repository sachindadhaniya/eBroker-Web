import React from 'react';
import { useRouter } from 'next/router';
import MetaData from '@/components/meta/MetaData';
import LocalityInsightCard from '@/components/common/LocalityInsightCard';
import PropertyList from '@/components/pagescomponents/PropertyList';
import Breadcrumb from '@/components/breadcrumb/Breadcrumb';

const MicroMarketPropertiesPage = ({ slug, localityName, cityName, insights, schemaData, pagePath }) => {
  const router = useRouter();
  const effectiveSlug = slug || (typeof router?.query?.slug === 'string' ? router.query.slug : 'sg-highway-ahmedabad');

  const parts = effectiveSlug.split('-');
  const effectiveCityName = cityName || (parts.length > 1 ? parts[parts.length - 1].replace(/\b\w/g, l => l.toUpperCase()) : 'Ahmedabad');
  const localityParts = parts.length > 1 ? parts.slice(0, -1) : parts;
  const effectiveLocalityName = localityName || localityParts.map(p => p.toUpperCase() === 'SG' ? 'SG' : p.replace(/\b\w/g, l => l.toUpperCase())).join(' ');
  const effectivePagePath = pagePath || `/properties/in/${effectiveSlug}`;

  const title = `Properties & Flats for Sale in ${effectiveLocalityName}, ${effectiveCityName} - Square29`;
  const description = `Explore verified residential apartments, villas, and plots in ${effectiveLocalityName}, ${effectiveCityName}. Avg rate ₹${insights?.metrics?.avg_price_per_sqft || 6250}/sq.ft with ${insights?.metrics?.gross_rental_yield || 3.8}% gross rental yield.`;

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
    const slug = params?.slug || 'sg-highway-ahmedabad';

    // Format display names from slug (e.g. sg-highway-ahmedabad -> SG Highway, Ahmedabad)
    const parts = slug.split('-');
    const cityName = parts.length > 1 ? parts[parts.length - 1].replace(/\b\w/g, l => l.toUpperCase()) : 'Ahmedabad';
    const localityParts = parts.length > 1 ? parts.slice(0, -1) : parts;
    const localityName = localityParts.map(p => p.toUpperCase() === 'SG' ? 'SG' : p.replace(/\b\w/g, l => l.toUpperCase())).join(' ');

    const pagePath = `/properties/in/${slug}`;

    // Fallback insights structure
    const insights = {
      locality_name: localityName,
      city_name: cityName,
      metrics: {
        avg_price_per_sqft: 6850.00,
        avg_property_price: 8500000.00,
        min_price: 4200000.00,
        max_price: 22000000.00,
        annual_appreciation: 9.2,
        gross_rental_yield: 4.1,
        sample_size: 48,
        confidence_rating: 'HIGH',
      },
      bhk_distribution: { '1': 4, '2': 22, '3': 18, '4+': 4 },
      infrastructure: {
        transit: ['Metro station (within 1.2 km)', 'Ring Road connectivity'],
        education: ['Top CBSE & IB International Schools'],
        healthcare: ['Apollo & Sterling multi-specialty hospitals'],
        lifestyle: ['High street retail & Palladium Mall (5 mins)'],
      },
    };

    const schemaData = {
      '@context': 'https://schema.org',
      '@type': 'Place',
      'name': `${localityName}, ${cityName}`,
      'makesOffer': {
        '@type': 'AggregateOffer',
        'priceCurrency': 'INR',
        'lowPrice': 4200000,
        'highPrice': 22000000,
        'offerCount': 48,
        'url': `https://square29.com${pagePath}`,
      },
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
