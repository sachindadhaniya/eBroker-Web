"use client";
import { useTranslation } from "../context/TranslationContext";
import RichTextContent from "../reusable-components/RichTextContent";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import NoDataFound from "../no-data-found/NoDataFound";
import { termsAndConditionsQueryDef } from "@/lib/staticContentQueries";
import { useResolvedLocale } from "@/hooks/useResolvedLocale";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "../ui/skeleton";
import { useActiveLocale } from "@/hooks/useActiveLocale";

const TermsAndConditions = () => {
  const t = useTranslation();
  const reduxActiveLanguage = useActiveLocale();
  const ssrResolvedLocale = useResolvedLocale();
  const langCode = reduxActiveLanguage || ssrResolvedLocale;

  const termsAndConditionsQuery = useQuery(termsAndConditionsQueryDef(langCode));
  return (
    <div>
      <NewBreadcrumb title={t("termsAndConditions")} items={[{ href: "/terms-and-conditions", label: t("termsAndConditions") }]} />
      <section id="terms-and-conditions" className="my-12">
        <div className="container px-4">
          {termsAndConditionsQuery?.isLoading ? (
            <Skeleton className="h-[60vh] w-full rounded-2xl" />
          ) : termsAndConditionsQuery.data ?
            (<div className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-card md:p-8">
              <RichTextContent content={termsAndConditionsQuery.data} />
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

export default TermsAndConditions;
