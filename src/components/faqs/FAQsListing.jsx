"use client"
import { useState, useEffect } from "react";
import { useTranslation } from "../context/TranslationContext";
import FaqItem from "./FaqItem";
import * as api from "@/api/apiRoutes";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { Accordion } from "../ui/accordion";
import NoDataFound from "../no-data-found/NoDataFound";
import { useQuery } from "@tanstack/react-query";
import { faqListQueryDef, FAQS_LIMIT } from "@/lib/faqQueries";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";

const FAQsListing = () => {
  const t = useTranslation();
  const limit = FAQS_LIMIT;
  const activeLanguage = useActiveLocale();
  // SSR-safe snapshot for the FAQ query's queryKey — see useActiveCountryId.
  const activeCountryId = useActiveCountryId();

  const faqListQuery = useQuery(faqListQueryDef({ activeLanguage, activeCountryId }));

  // Seeded via lazy initializers (run on the very first render, including
  // during SSR) rather than only via an effect — effects never run during
  // SSR, so gating these behind one meant the SSR-rendered HTML always
  // showed the skeleton regardless of what the SSR prefetch put in cache.
  const [faqs, setFaqs] = useState(() => faqListQuery.data?.data || []);
  const [loading, setLoading] = useState(() => !faqListQuery.data);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(
    () => (faqListQuery.data?.total || 0) > (faqListQuery.data?.data?.length || 0)
  );

  // Resyncs local state whenever the page-1 query's data changes post-mount
  // (a client-side refetch) — mirrors the pattern already used by
  // PropertyList.jsx (src/components/pagescomponents/PropertyList.jsx:124-132).
  useEffect(() => {
    if (!faqListQuery.data) return;
    setFaqs(faqListQuery.data?.data || []);
    setOffset(0);
    setHasMore((faqListQuery.data?.total || 0) > (faqListQuery.data?.data?.length || 0));
    setLoading(false);
  }, [faqListQuery.data]);

  useEffect(() => {
    if (faqListQuery.isError) setLoading(false);
  }, [faqListQuery.isError]);

  // "Load More" stays imperative — only page 1 is SSR-prefetched, same
  // page-1-only scope Phase 3 applied to every listing page's pagination.
  const loadMoreFaqs = async (currentOffset) => {
    setLoadingMore(true);
    try {
      const response = await api.getFaqsApi({ limit, offset: currentOffset });
      if (response && response.data) {
        setFaqs((prevFaqs) => [...prevFaqs, ...response.data]);
        setHasMore((currentOffset + response.data.length) < response.total);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error fetching FAQs:", error);
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const newOffset = offset + limit;
    setOffset(newOffset);
    loadMoreFaqs(newOffset);
  };

  const renderSkeletonLoaders = () => {
    return Array(5).fill(0).map((_, index) => (
      <div key={index} className="w-full rounded-2xl border border-border bg-card mb-4 shadow-card">
        <div className="flex justify-between items-center p-4">
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>
      </div>
    ));
  };

  return (
    <div>
      <NewBreadcrumb title={t("FAQs")} items={[{ href: "/faqs", label: t("faqs") }]} />

      <section className="py-8 sm:py-10 md:py-12 px-4">
        <div className="container mx-auto">
          <div className="text-center mx-auto mb-8 sm:mb-10 md:mb-12">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-3 md:mb-5 leading-tight">{t("faqTitle")}</h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-5xl mx-auto">{t("faqDescription")}</p>
          </div>

          <div className="mx-auto">
            {loading ? (
              renderSkeletonLoaders()
            ) : (
              <>
                {faqs.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full flex flex-col gap-4">
                    {faqs.map((faq) => (
                      <div key={faq.id}>
                        <FaqItem faq={faq} />
                      </div>
                    ))}
                  </Accordion>
                ) : (
                  <div className="text-center py-8">
                    <NoDataFound />
                  </div>
                )}

                {hasMore && (
                  <div className="text-center mt-4 sm:mt-6 md:mt-8">
                    <Button
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="bg-card text-foreground border border-border text-sm sm:text-base font-medium px-5 py-3 rounded-xl transition-colors duration-300 hover:bg-primary hover:text-primary-foreground hover:border-primary w-full sm:w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {loadingMore ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ms-1 me-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          {t("loading")}
                        </span>
                      ) : (
                        <span className="flex items-center">
                          {`${t("loadMore")} ${t("faqs")}`}
                        </span>
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQsListing;
