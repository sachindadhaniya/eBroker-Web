"use client";
import { useTranslation } from "../context/TranslationContext";
import RichTextContent from "../reusable-components/RichTextContent";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import NoDataFound from "../no-data-found/NoDataFound";
import { useQuery } from "@tanstack/react-query";
import { aboutUsQueryDef } from "@/lib/staticContentQueries";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { Skeleton } from "../ui/skeleton";

const AboutUs = () => {
  const t = useTranslation();
  // `reduxActiveLanguage || ssrResolvedLocale` wasn't SSR-safe: redux-persist rehydrates synchronously on the client, so a stale active_language won the || before the server's value applied (same trap as Header.jsx's currentLang). useActiveLocale gates that read behind mount.
  const langCode = useActiveLocale();

  const aboutUsQuery = useQuery(aboutUsQueryDef(langCode));
  return (
    <div>
      <NewBreadcrumb
        title={t("aboutUs")}
        items={[{ href: "/about-us", label: t("aboutUs") }]}
      />
      <section id="about-us" className="my-12">
        <div className="container px-2">
          {aboutUsQuery.isLoading ? (
            <Skeleton className="h-screen" />
          ) : aboutUsQuery.data ? (
            <div className="primaryBackgroundBg rounded-lg p-4 shadow-md">
              <RichTextContent content={aboutUsQuery.data} />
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
};

export default AboutUs;
