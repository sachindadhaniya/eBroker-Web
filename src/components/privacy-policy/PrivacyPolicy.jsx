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
        <div className="container px-2">
          {privacyPolicyQuery.isLoading ? (
            <Skeleton className="h-screen" />
          ) : privacyPolicyQuery.data ?
            (<div className="primaryBackgroundBg rounded-lg p-4 shadow-md">
              <RichTextContent content={privacyPolicyQuery.data} />
            </div>) : (
              <div className="flex flex-col items-center justify-center gap-3">
                <NoDataFound />
              </div>
            )}
        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
