import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import premiumIcon from "@/assets/premium.svg";
import { featuredIcon } from "@/assets/svg";
import { capitalizeFirstLetter } from "@/utils/helperFunction";
import CardSvgIcon from "../cards/CardSvgIcon";
import { LuMapPin } from "react-icons/lu";

const ProjectInfoBanner = ({ projectDetails }) => {
  const t = useTranslation();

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
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2b2f47] via-[#2f3349] to-[#23273a] text-white shadow-card dark:border-surface-border dark:from-[#262a3d] dark:via-[#2f3349] dark:to-[#1e2233] md:mb-7">
      <div className="relative flex min-h-[180px] flex-col justify-between gap-4 p-5 md:p-7">
        {/* Top Section */}
        <span className="block text-xs font-medium text-white/80 md:hidden">
          {t("projectId")} : {projectDetails?.id}
        </span>
        <div className="flex flex-wrap items-start justify-between gap-3">

          {/* Category Badge */}
          {projectDetails.category && (
            <div className="flex flex-shrink-0 items-center gap-2 rounded-xl border border-white/20 bg-white/95 px-3 py-1.5 shadow-soft-xs dark:border-surface-border dark:bg-surface-elevated">
              {projectDetails.category?.image && (
                <div className="h-4 w-4 flex-shrink-0">
                  <CardSvgIcon
                    src={projectDetails.category.image}
                    className="h-full w-full object-contain flex items-center justify-center"
                    alt={projectDetails.category.translated_name || projectDetails.category.name || 'category icon'}
                  />
                </div>
              )}
              <span className="text-xs font-semibold text-s29-heading md:text-sm">
                {projectDetails.category?.translated_name || projectDetails.category?.category}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {/* Project Type Badge */}
            {projectDetails.type && (
              <div
                className="primaryBg primaryTextColor flex-shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-soft-xs md:text-sm"
              >
                {getProjectTypeLabel(projectDetails.type)}
              </div>
            )}

            {/* RERA Compliance Badge (§ 6 & § 10) */}
            {(projectDetails.rera_number || projectDetails.rera_verified) && (
              <a
                href={projectDetails.rera_state_portal_url || "https://rera.nic.in/"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-soft-xs transition-colors hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 md:text-sm"
                title={`RERA: ${projectDetails.rera_number || 'Verified'} - Click to verify on official portal`}
              >
                <svg className="h-4 w-4 text-emerald-100" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z" clipRule="evenodd" />
                </svg>
                <span>{projectDetails.rera_verified ? "RERA Approved" : "RERA Registered"}</span>
              </a>
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex w-full min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-end">
          {/* Left - Project Info */}
          <div className="flex min-w-0 max-w-full flex-1 flex-col gap-2">
            {/* Project Title */}
            <h1 className="w-full truncate text-xl font-bold tracking-tight text-white md:text-2xl" title={projectTitle}>
              {projectTitle}
            </h1>

            {/* Location */}
            {locationText && (
              <div className="flex w-full min-w-0 items-center gap-1.5 text-white/80">
                <LuMapPin className="h-4 w-4 shrink-0 text-white/75" />
                <span className="block w-full min-w-0 truncate text-sm" title={locationText}>
                  {locationText}
                </span>
              </div>
            )}
          </div>

          {/* Right - Premium Badge & Land Area */}
          <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
            {projectDetails?.total_land_area ? (
              <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                {projectDetails.total_land_area} {projectDetails.total_land_area_unit || "Sq.Ft"}
              </span>
            ) : null}
            <span className="hidden rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 md:block">
              {t("projectId")} : {projectDetails?.id}
            </span>

            {projectDetails?.is_premium ?
              <div className="premiumBgColor brandColor flex flex-shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-soft-xs md:text-sm">
                <ImageWithPlaceholder
                  src={premiumIcon}
                  alt={"Premium Icon"}
                  className="h-4 w-4 shrink-0"
                  width={16}
                  height={16}
                />
                <span className="hidden sm:block">{t("premium")}</span>
              </div> : null}

            {projectDetails?.is_promoted && (
              <span className="primaryBg flex flex-shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-soft-xs md:text-sm">
                <div className="h-4 w-4">{featuredIcon()}</div>
                <span className="hidden sm:block">{t("featured")}</span>
              </span>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectInfoBanner;
