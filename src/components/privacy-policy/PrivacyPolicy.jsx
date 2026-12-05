"use client";
import { useTranslation } from "../context/TranslationContext";
import RichTextContent from "../reusable-components/RichTextContent";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import NoDataFound from "../no-data-found/NoDataFound";
import { useQuery } from "@tanstack/react-query";
import { privacyPolicyQueryDef } from "@/lib/staticContentQueries";
import { useResolvedLocale } from "@/hooks/useResolvedLocale";
import { Skeleton } from "../ui/skeleton";
import { useActiveLocale } from "@/hooks/useActiveLocale";

const PrivacyPolicy = () => {
  const t = useTranslation();
  const reduxActiveLanguage = useActiveLocale();
  const ssrResolvedLocale = useResolvedLocale();
  const langCode = reduxActiveLanguage || ssrResolvedLocale;

  const privacyPolicyQuery = useQuery(privacyPolicyQueryDef(langCode));
  return (
    <div>
      <NewBreadcrumb title={t("privacyPolicy")} items={[{ href: "/privacy-policy", label: t("privacyPolicy") }]} />
      <section id="privacy-policy" className="my-12">
        <div className="container px-4">
          {privacyPolicyQuery.isLoading ? (
            <Skeleton className="h-[60vh] w-full rounded-2xl" />
          ) : privacyPolicyQuery.data ?
            (<div className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-card md:p-8">
              <RichTextContent content={privacyPolicyQuery.data} />
            </div>) : (
              <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <NoDataFound />
              </div>
            )}
        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
