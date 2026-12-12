import React from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import axios from 'axios';
import PublicProjectMicrosite from '@/components/builder/PublicProjectMicrosite';
import Layout from '@/components/layout/Layout';
import { getApiHost } from '@/utils/apiBase';

export default function ProjectMicrositePage({ initialData, city, locality, slug }) {
  const router = useRouter();
  const activeCity = city || (typeof router?.query?.slug === 'string' ? router.query.slug : '');
  const activeLocality = locality || (typeof router?.query?.locality === 'string' ? router.query.locality : '');
  const activeSlug = slug || (typeof router?.query?.projectSlug === 'string' ? router.query.projectSlug : '');

  const title = initialData?.title
    ? `${initialData.title}${activeLocality || activeCity ? ` in ${[activeLocality, activeCity].filter(Boolean).join(', ')}` : ''} — Price, Floor Plans & Stack Matrix`
    : `Project Details${activeLocality || activeCity ? ` in ${[activeLocality, activeCity].filter(Boolean).join(', ')}` : ''}`;
  const description = initialData?.description
    ? initialData.description.slice(0, 160)
    : `Explore ${initialData?.title || 'project details'}${activeLocality || activeCity ? ` in ${[activeLocality, activeCity].filter(Boolean).join(', ')}` : ''}. Check RERA registration, live tower availability, floor plans, and all-inclusive pricing.`;
  const webUrl = (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/+$/, '');
  const canonicalPath = `/projects/${activeCity}/${activeLocality}/${activeSlug}`;
  const canonicalUrl = webUrl ? `${webUrl}${canonicalPath}` : canonicalPath;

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
        slug={activeSlug}
        city={activeCity}
        locality={activeLocality}
      />
    </Layout>
  );
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { slug, locality, projectSlug } = context.params;
    const city = slug;
    const targetSlug = projectSlug || '';
    const apiUrl = getApiHost();

    let projectData = null;
    try {
      const res = await axios.get(
        `${apiUrl}/api/v1/projects/${targetSlug}/public-microsite?city=${encodeURIComponent(city || '')}&locality=${encodeURIComponent(locality || '')}`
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
        slug: targetSlug,
      },
    };
  };
}

export const getServerSideProps = serverSidePropsFunction;
