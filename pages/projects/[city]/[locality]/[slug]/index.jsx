import React from 'react';
import Head from 'next/head';
import axios from 'axios';
import PublicProjectMicrosite from '@/components/builder/PublicProjectMicrosite';
import Layout from '@/components/layout/Layout';

export async function getServerSideProps(context) {
  const { city, locality, slug } = context.params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

  let projectData = null;
  try {
    const res = await axios.get(
      `${apiUrl}/api/v1/projects/${slug}/public-microsite?city=${encodeURIComponent(city || '')}&locality=${encodeURIComponent(locality || '')}`
    );
    if (res.data && !res.data.error) {
      projectData = res.data.data;
    }
  } catch (error) {
    console.error('Error fetching microsite SSR data:', error?.message);
  }

  return {
    props: {
      initialData: projectData,
      city: city || 'Rajkot',
      locality: locality || 'Kalawad Road',
      slug: slug || '',
    },
  };
}

export default function ProjectMicrositePage({ initialData, city, locality, slug }) {
  const title = initialData?.title
    ? `${initialData.title} in ${locality}, ${city} — Price, Floor Plans & Stack Matrix`
    : `New Luxury Project in ${locality}, ${city}`;
  const description = initialData?.description
    ? initialData.description.slice(0, 160)
    : `Explore ${initialData?.title || 'luxury project'} in ${locality}, ${city}. Check RERA registration, live tower availability, floor plans, and all-inclusive pricing.`;
  const canonicalUrl = `${process.env.NEXT_PUBLIC_WEB_URL || 'https://ebroker.in'}/projects/${city}/${locality}/${slug}`;

  return (
    <Layout>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        {initialData?.media_showcase?.hero_cover_image && (
          <meta property="og:image" content={initialData.media_showcase.hero_cover_image} />
        )}
      </Head>

      <PublicProjectMicrosite
        initialData={initialData}
        slug={slug}
        city={city}
        locality={locality}
      />
    </Layout>
  );
}
