import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { HiMiniSlash } from "react-icons/hi2";
import { useTranslation } from "../context/TranslationContext";
import { LuHeart, LuShare2 } from "react-icons/lu";
import { useRouteLocale } from "@/hooks/useRouteLocale";
import { useSiteDefaultLanguage } from "@/hooks/useSiteDefaultLanguage";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";

const NewBreadcrumb = ({
  items = [],
  title,
  subtitle = "",
  layout = "default",
  showLike = false,
  setIsShareModalOpen = () => { },
  handleInterested = () => { },
  handleNotInterested = () => { },
  interested = false,
}) => {
  const router = useRouter();
  const t = useTranslation();
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const { activeLang, activeCountrySlug } = useRouteLocale();
  const defaultLang = useSiteDefaultLanguage();
  const mode = process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr";

  const getItemHref = (href) => {
    if (!href || href === "#") return href || "#";
    if (/^(https?:)?\/\//i.test(href) || href.startsWith("#")) return href;

    const [pathPart, queryPart] = href.toString().split("?");
    const localized = buildLocalizedPath({
      href: pathPart,
      lang: activeLang || defaultLang,
      countrySlug: activeCountrySlug || "all",
      defaultLang,
      mode,
      ...staticLocaleArgs(),
    });

    if (!queryPart) return localized;
    const searchParams = new URLSearchParams(queryPart);
    searchParams.delete("lang");
    searchParams.delete("country");
    const qs = searchParams.toString();
    return qs ? `${localized}?${qs}` : localized;
  };

  const homeHref = getItemHref("/");

  const isActive = (item) => {
    const currentPath = (router?.asPath || "").split(/[?#]/)[0];
    const itemPath = (getItemHref(item.href) || "").split(/[?#]/)[0];
    return currentPath === itemPath || (itemPath !== "/" && currentPath.startsWith(itemPath));
  };

  return (
    <div
      className={`flex w-full items-center justify-center bg-muted/60 border-b border-border/60 ${layout === "default" ? "min-h-[98px]" : ""}`}
      style={{
        backgroundColor: webSettings?.breadcrumb_background_color || undefined,
        backgroundImage: webSettings?.breadcrumb_background_image ? `url(${webSettings.breadcrumb_background_image})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Title Section */}
      {layout === "default" ? (
        <div className="container mx-auto px-4 md:px-6 xl:px-0 min-w-0">
          <div className="flex flex-col items-start justify-center md:flex-row md:items-center md:justify-between py-8 gap-2 min-w-0 w-full">
            <div className={title ? "flex flex-col items-start gap-2 min-w-0 flex-1 max-w-full" : ""}>
              <h1
                className="text-xl font-bold text-foreground sm:text-2xl sm:font-bold md:text-3xl truncate w-full"
                title={title}
                style={{ color: webSettings?.breadcrumb_text_color || undefined }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="text-muted-foreground text-sm font-medium md:text-base truncate w-full" title={subtitle}>
                  {subtitle}
                </p>
              )}
            </div>
            {/* Breadcrumb Navigation */}
            <nav aria-label="Breadcrumb" className="min-w-0 max-w-full">
              <ul className="flex flex-wrap justify-start lg:justify-center text-xs sm:text-sm min-w-0 max-w-full">
                <li className="flex items-center flex-shrink-0">
                  <Link
                    href={homeHref}
                    className="text-foreground text-base font-medium transition-colors duration-200 hover:text-primary text-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t("home")}
                  </Link>
                </li>
                {items.map((item, index) => (
                  <li key={index} className={`flex items-center ${index === items.length - 1 ? "min-w-0 flex-1 max-w-full" : "flex-shrink-0"}`}>
                    <HiMiniSlash className="mx-1 h-4 w-4 text-muted-foreground flex-shrink-0 rtl:rotate-180" aria-hidden="true" />
                    {index === items.length - 1 ? (
                      <span
                        title={item.label}
                        className={`text-base truncate block min-w-0 max-w-full ${isActive(item) ? "text-primary font-bold" : "text-foreground font-medium"}`}
                        aria-current="page"
                      >
                        {item.label}
                      </span>
                    ) : (
                      <Link
                        href={getItemHref(item.href)}
                        className="text-foreground text-base font-medium transition-colors duration-200 hover:text-primary text-nowrap flex-shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      ) : (
        <div className="container pb-6 pt-10 md:pt-12 min-w-0">
          <div className="flex items-center justify-between gap-3 sm:items-center min-w-0 w-full">
            {/* Breadcrumb Navigation */}
            <nav aria-label="Breadcrumb" className="order-1 min-w-0 flex-1 max-w-full">
              <ul className="md:ms-2 flex items-center min-w-0 max-w-full">
                <li className="flex items-center flex-shrink-0">
                  <Link
                    href={homeHref}
                    className="text-foreground text-nowrap text-base font-medium transition-colors duration-200 hover:text-primary rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t("home")}
                  </Link>
                </li>
                {items.map((item, index) => (
                  <li key={index} className={`flex items-center ${index === items.length - 1 ? "min-w-0 flex-1 max-w-full" : "flex-shrink-0"}`}>
                    <HiMiniSlash className="mx-1 h-4 w-4 text-muted-foreground flex-shrink-0 rtl:rotate-180" aria-hidden="true" />
                    {index === items.length - 1 ? (
                      <span
                        title={item.label}
                        className={`font-medium text-base truncate block min-w-0 max-w-full ${isActive(item) ? "text-primary font-bold" : "text-foreground"}`}
                        aria-current="page"
                      >
                        {item.label}
                      </span>
                    ) : item.disable ? (
                      <span className="text-muted-foreground text-nowrap text-base flex-shrink-0">
                        {item.label}
                      </span>
                    ) : (
                      <Link
                        href={getItemHref(item.href)}
                        className="text-foreground transition-colors duration-200 hover:text-primary text-nowrap flex-shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div className="order-2 flex items-center gap-3 flex-shrink-0">
              {showLike && (
                <div className="text-muted-foreground flex items-center gap-2 text-sm font-medium sm:text-base">
                  <button
                    type="button"
                    aria-label={t("save")}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      interested
                        ? "bg-primary border-primary text-primary-foreground shadow-sm"
                        : "bg-card border-border text-foreground hover:border-primary hover:text-primary"
                    }`}
                    onClick={
                      interested ? handleNotInterested : handleInterested
                    }
                  >
                    <LuHeart
                      className={`h-4 w-4 ${interested ? "fill-current" : ""}`}
                    />
                  </button>
                  <span className="hidden sm:block">{t("save")}</span>
                </div>
              )}
              {/* Share Button */}
              <div className="text-muted-foreground flex items-center gap-2 text-sm font-medium sm:text-base">
                <button
                  type="button"
                  aria-label={t("share")}
                  className="bg-card border-border text-foreground hover:border-primary hover:text-primary flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setIsShareModalOpen(true)}
                >
                  <LuShare2 className="h-4 w-4" />
                </button>
                <span className="hidden sm:block">{t("share")}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewBreadcrumb;
