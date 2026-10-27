import { useTranslation } from '../context/TranslationContext';
import { useQuery } from '@tanstack/react-query';
import { morePagesQueryDef } from '@/lib/morePagesQueries';
import { useResolvedLocale } from '@/hooks/useResolvedLocale';
import RichTextContent from '../reusable-components/RichTextContent';
import NewBreadcrumb from '../breadcrumb/NewBreadCrumb';
import { Skeleton } from '../ui/skeleton';
import NoDataFound from '../no-data-found/NoDataFound';
import { useRouter } from 'next/router';

const MorePages = () => {
    const t = useTranslation();
    const router = useRouter();
    const pageName = router.query.slug[0];
    // router.query.lang is only populated when the URL literally has ?lang=; falling back to useResolvedLocale() fixes visits with no lang param (previously langCode was always falsy, so the query never fired) and matches the SSR-resolved locale so the dehydrated cache entry is picked up on first render.
    const ssrResolvedLocale = useResolvedLocale();
    const langCode = router?.query?.lang || ssrResolvedLocale;

    const morePagesQuery = useQuery(morePagesQueryDef(pageName, langCode))

    return (
        <div>
            <NewBreadcrumb
                title={morePagesQuery.data?.translated_title}
                items={[{ href: `/more-pages/${pageName}`, label: morePagesQuery.data?.translated_title }]}
            />
            <section id="more-pages" className="my-12">
                <div className="container px-2">
                    {morePagesQuery.isLoading ? (
                        <Skeleton className="h-screen" />
                    ) : morePagesQuery.data ? (
                        <div className="primaryBackgroundBg rounded-lg p-4 shadow-md">
                            <RichTextContent content={morePagesQuery.data?.translated_content} />
                        </div>
                    ) : (
                        <div className="text-center text-gray-500">
                            <NoDataFound />
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default MorePages