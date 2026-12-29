import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import premiumIcon from "@/assets/premium.svg";
import { featuredIcon } from "@/assets/svg";
import { capitalizeFirstLetter } from "@/utils/helperFunction";
import CardSvgIcon from "../cards/CardSvgIcon";
import { LuMapPin } from "react-icons/lu";
import ListingFacts from "../common/ListingFacts";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";

const ProjectInfoBanner = ({ projectDetails }) => {
  const t = useTranslation();
  const { formatPrice } = useFormatPrice();

  if (!projectDetails) return null;

  const getProjectTypeLabel = (type) => {
    switch (type) {
      case "upcoming":
        return t("upcoming");
      case "under_construction":
        return t("underConstruction");
      default:
        return type;
    }
  };

  const rawPrice = projectDetails?.price || projectDetails?.min_price;
  const formattedPrice = rawPrice
    ? String(formatPrice(rawPrice, getListingCurrencyCode(projectDetails), getListingCurrencySymbol(projectDetails)) || "").replace(/(\d)(Cr|Lac|L|K)\b/i, "$1 $2")
    : "";
  const statusLabel = getProjectTypeLabel(projectDetails?.type);

  const projectTitle = capitalizeFirstLetter(projectDetails?.translated_title || projectDetails?.title);
  const locationText = projectDetails?.location ? projectDetails?.location :
    [
      projectDetails.city,
      projectDetails.state,
      projectDetails.country,
    ]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="relative mb-5 rounded-2xl border border-border bg-card p-4 sm:p-5 text-foreground shadow-card">
      <div className="relative flex flex-col gap-3">
        {/* Crisp Eyebrow Badge Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Badge */}
            {projectDetails.category && (
              <div className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-3 py-1">
                {projectDetails.category?.image && (
                  <div className="h-4 w-4 flex-shrink-0">
                    <CardSvgIcon
                      src={projectDetails.category.image}
                      className="h-full w-full object-contain flex items-center justify-center"
                      alt={projectDetails.category.translated_name || projectDetails.category.name || 'category icon'}
                    />
                  </div>
                )}
                <span className="text-xs font-semibold text-brand dark:text-blue-300">
                  {projectDetails.category?.translated_name || projectDetails.category?.category}
                </span>
              </div>
            )}

            {/* RERA Compliance Badge (§ 6 & § 10) */}
            {(projectDetails.rera_number || projectDetails.rera_verified) && (
              <a
                href={projectDetails.rera_state_portal_url || "https://rera.nic.in/"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-soft-xs transition-colors hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                title={`RERA: ${projectDetails.rera_number || 'Verified'} - Click to verify on official portal`}
              >
                <svg className="h-3.5 w-3.5 text-emerald-100" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z" clipRule="evenodd" />
                </svg>
                <span>{projectDetails.rera_verified ? "RERA Approved" : "RERA Registered"}</span>
              </a>
            )}

            <span className="rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {t("projectId")} : {projectDetails?.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {projectDetails?.is_premium ?
              <div className="premiumBgColor brandColor flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-soft-xs">
                <ImageWithPlaceholder
                  src={premiumIcon}
                  alt=""
                  className="h-3.5 w-3.5 shrink-0"
                  width={14}
                  height={14}
                />
                <span className="min-w-0 [overflow-wrap:anywhere]">{t("premium")}</span>
              </div> : null}

            {projectDetails?.is_promoted && (
              <span className="primaryBg flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white shadow-soft-xs">
                <div className="h-3.5 w-3.5">{featuredIcon()}</div>
                <span className="min-w-0 [overflow-wrap:anywhere]">{t("featured")}</span>
              </span>
            )}

            {statusLabel && (
              <span className="shrink-0 rounded-full bg-brand/10 px-3.5 py-1 text-xs font-bold capitalize text-brand dark:text-blue-300 border border-brand/20">
                {statusLabel}
              </span>
            )}

          </div>
        </div>

        {/* Bold Editorial Title + Location + Optional Price */}
        <div className="flex w-full min-w-0 flex-col justify-between gap-3 md:flex-row md:items-start">
          <div className="flex min-w-0 max-w-full flex-1 flex-col gap-1.5">
            <h1 className="w-full break-words text-2xl font-extrabold tracking-tight leading-tight lg:text-3xl" title={projectTitle}>
              {projectTitle}
            </h1>
            {locationText && (
              <div className="flex w-full min-w-0 items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <LuMapPin className="h-4 w-4 shrink-0 text-brand" />
                <span className="block min-w-0 [overflow-wrap:anywhere]" title={locationText}>
                  {locationText}
                </span>
              </div>
            )}
          </div>

          {formattedPrice && (
            <div className="w-full min-w-0 max-w-full md:w-fit flex flex-col items-start md:items-end shrink-0">
              <span className="min-w-0 whitespace-nowrap text-brand dark:text-blue-400 text-2xl font-extrabold tracking-tight lg:text-3xl leading-tight">
                {formattedPrice}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-border pt-3 empty:hidden">
        <ListingFacts parameters={projectDetails.parameters} extra={[
          { label: t("totalLandArea"), value: projectDetails.total_land_area, unit: projectDetails.total_land_area_unit },
          { label: t("projectStatus"), value: getProjectTypeLabel(projectDetails.type) },
        ]} />
      </div>
    </div>
  );
};

export default ProjectInfoBanner;
