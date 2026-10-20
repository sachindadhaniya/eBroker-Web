import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import premiumIcon from "@/assets/premium.svg";
import { featuredIcon } from "@/assets/svg";
import { capitalizeFirstLetter } from "@/utils/helperFunction";
import { ReactSVG } from "react-svg";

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
    <div className="brandBg relative mb-4 overflow-hidden rounded-2xl text-white md:mb-7">
      {/* <div className="absolute inset-0 bg-black/20"></div> */}
      <div className="relative flex min-h-[180px] flex-col gap-4 justify-between p-4 md:p-6">
        {/* Top Section */}
        <span className="block md:hidden text-sm text-white font-medium">
          {t("projectId")} : {projectDetails?.id}
        </span>
        <div className="flex items-start justify-between gap-3">

          {/* Category Badge */}
          {projectDetails.category && (
            <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-1 flex-shrink-0">
              {projectDetails.category?.image && (
                <div className="h-4 w-4 flex-shrink-0">
                  <ReactSVG
                    src={projectDetails.category.image}
                    beforeInjection={(svg) => {
                      svg.setAttribute(
                        "style",
                        `height: 100%; width: 100%;`,
                      );
                      svg.querySelectorAll("path").forEach((path) => {
                        path.setAttribute(
                          "style",
                          `fill: var(--facilities-icon-color);`,
                        );
                      });
                    }}
                    className="h-full w-full object-contain"
                    alt={projectDetails.category.translated_name || projectDetails.category.name || 'category icon'}
                  />
                </div>
              )}
              <span className="leadColor text-xs font-bold md:text-base">
                {projectDetails.category?.translated_name || projectDetails.category?.category}
              </span>
            </div>
          )}

          {/* Project Type Badge */}
          {projectDetails.type && (
            <div
              className={`primaryBg primaryTextColor rounded-lg px-3 py-1 text-xs font-bold md:text-base flex-shrink-0`}
            >
              {getProjectTypeLabel(projectDetails.type)}
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="flex items-end justify-between gap-4 min-w-0 w-full">
          {/* Left - Project Info */}
          <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-full">
            <h1 className="text-lg font-bold text-white md:text-xl truncate w-full" title={capitalizeFirstLetter(projectDetails?.translated_title || projectDetails?.title)}>
              {capitalizeFirstLetter(projectDetails?.translated_title || projectDetails?.title)}
            </h1>
            {projectDetails?.certification_number && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                  projectDetails?.certification_status === 'verified'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                    : projectDetails?.certification_status === 'rejected'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10'
                    : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/10'
                }`}>
                  {projectDetails?.certification_status === 'verified' ? (
                    <span className="flex items-center gap-1">
                      <svg className="h-3 w-3 fill-emerald-500" viewBox="0 0 8 8">
                        <circle cx="4" cy="4" r="3" />
                      </svg>
                      {t("RERA Registered")}
                    </span>
                  ) : projectDetails?.certification_status === 'rejected' ? (
                    t("RERA Rejected")
                  ) : (
                    t("RERA Pending")
                  )}
                </span>
                {projectDetails?.certification_url ? (
                  <a
                    href={projectDetails?.certification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-emerald-100 hover:text-white underline flex items-center gap-0.5"
                  >
                    {projectDetails?.certification_number}
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </a>
                ) : (
                  <span className="text-xs text-white/80 font-mono">{projectDetails?.certification_number}</span>
                )}
              </div>
            )}

            {/* Location */}
            <div className="flex items-center gap-2 min-w-0 w-full">
              <span className="text-sm text-white/60 md:text-sm truncate block min-w-0 w-full" title={locationText}>
                {locationText}
              </span>
            </div>
          </div>

          {/* Right - Premium Badge */}
          <div className="flex justify-center items-center gap-2 sm:gap-4 flex-shrink-0">
            <span className="hidden md:block text-sm text-white font-medium">{t("projectId")} : {projectDetails?.id}</span>

            {projectDetails?.is_premium ?
              <div className="premiumBgColor brandColor flex items-center gap-1 rounded-full p-1.5 sm:px-3 sm:py-2 text-xs font-medium md:text-sm flex-shrink-0">
                <ImageWithPlaceholder
                  src={premiumIcon}
                  alt={"Premium Icon"}
                  className="h-5 w-5 shrink-0"
                />
                <span className="hidden sm:block">{t("premium")}</span>
              </div> : null}

            {projectDetails?.is_promoted && (
              <span className="flex items-center gap-1 rounded-full primaryBg bg-opacity-75 p-1.5 md:px-3 md:py-2 text-sm font-medium text-white flex-shrink-0">
                <div className="h-5 w-5">{featuredIcon()}</div>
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
