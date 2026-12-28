import { useState, useEffect, useRef } from "react";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import { useRouter } from "next/router";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
} from "@/components/ui/carousel";
import { useDispatch, useSelector } from "react-redux";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import { handlePackageCheck, resolveLocalizedUrl } from "@/utils/helperFunction";
import CardSvgIcon from "./CardSvgIcon";
import Swal from "sweetalert2";
import { setRole } from "@/redux/slices/authSlice";
import { featuredIcon, premiumIcon } from "@/assets/svg";
import { FiArrowUpRight } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

// Displays a project inside a white bordered card with an image carousel, category, title and location; premium/featured status shown as icons top-right of the image (no favourite button for projects).
const ProjectCardWithSwiper = ({ data }) => {
  const t = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  const { lang } = router.query;
  const isRtl = useSSRSafeIsRTL();

  const userData = useSelector((state) => state?.User?.data);

  // State for the carousel API and current slide
  const [api, setApi] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const autoplayRef = useRef(null);
  const dragStartPos = useRef(null);
  const isUserProject = !!userData?.id && data?.added_by == userData?.id;


  const DRAG_THRESHOLD_PX = 5;

  const handleCarouselPointerDown = (e) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    stopPropagation(e);
  };

  const handleCarouselPointerUp = (e) => {
    if (dragStartPos.current) {
      const dx = Math.abs(e.clientX - dragStartPos.current.x);
      const dy = Math.abs(e.clientY - dragStartPos.current.y);
      const moved = dx > DRAG_THRESHOLD_PX || dy > DRAG_THRESHOLD_PX;
      setIsDragging(moved);
      dragStartPos.current = null;
      if (moved) {
        setTimeout(() => setIsDragging(false), 100);
      }
    }
    stopPropagation(e);
  };

  // Extract images for the carousel: primary image and up to 4 gallery images
  const galleryImages = data?.gallary_images
    ? data?.gallary_images.map((image) => ({
        src: typeof image === "string" ? image : image?.name,
        blurDataURL: image?.low_quality_image || data?.low_quality_title_image,
      }))
    : [];
  const primaryImage = {
    src: data?.image,
    blurDataURL: data?.low_quality_title_image,
  };
  const images = [primaryImage, ...galleryImages]?.slice(0, 5);

  // Autoplay the carousel while the card is hovered
  useEffect(() => {
    if (!api || images?.length <= 1) return;

    if (isHovered) {
      autoplayRef.current = setInterval(() => {
        if (api.canScrollNext()) {
          api.scrollNext();
        } else {
          api.scrollTo(0);
        }
      }, 1500);
    } else {
      clearInterval(autoplayRef.current);
      api.scrollTo(0);
    }

    return () => clearInterval(autoplayRef.current);
  }, [isHovered, api]);

  const showAgentSwitchSwal = async () => {
    return Swal.fire({
      title: t("agentSwitchSwalTitle"),
      text: t("agentSwitchSwalText"),
      icon: "warning",
      showCancelButton: true,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("yes_switch"),
      cancelButtonText: t("no"),
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(setRole({ data: "agent" }));
        router?.push(`/agent/projects?lang=${lang}`);
        return true;
      } else {
        return false;
      }
    });
  };

  // Handler for card click, navigates to project details page
  const handleCardClick = async (e) => {
    // 1. Owner checks first — before any premium gate
    if (!isDragging && isUserProject && data.role_context === "agent") {
      // User is viewing their own agent-listed project — prompt to switch role
      await showAgentSwitchSwal();
    } else if (!isDragging && isUserProject) {
      // User owns this project — take them to their listing directly
      router?.push(resolveLocalizedUrl(`/my-project/${data.slug_id}`, router));
    } else if (!isDragging && data.is_premium) {
      // Non-owner visiting a premium project — run package check
      handlePackageCheck(
        e,
        PackageTypes.PREMIUM_PROJECTS,
        router,
        data?.slug_id,
        data,
        false,
        false,
        t,
        true
      );
    } else if (!isDragging) {
      router?.push(resolveLocalizedUrl(`/project-details/${data.slug_id}`, router));
    }
  };

  // Handler for keydown events on the card for accessibility
  const handleCardKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleCardClick(event);
    }
  };

  // Prevent event propagation to parent carousel
  const stopPropagation = (e) => {
    e.stopPropagation();
  };

  const renderCarousel = () => {
    if (images?.length > 1) {
      return (
        <div
          className="w-full"
          onPointerDown={handleCarouselPointerDown}
          onPointerUp={handleCarouselPointerUp}
          onMouseDown={stopPropagation}
          onTouchStart={stopPropagation}
          onTouchMove={stopPropagation}
          onTouchEnd={stopPropagation}
        >
          <Carousel
            setApi={setApi}
            className="w-full [&>div]:!py-0"
            opts={{
              watchDrag: (enabled, event) => {
                // This ensures the parent carousel doesn't react to this carousel's drag events
                event?.stopPropagation();
                return enabled;
              },
              direction: isRtl ? "rtl" : "ltr",
            }}
          >
            <CarouselContent>
              {images?.map((imgItem, index) => (
                <CarouselItem key={index} className="!pl-2">
                  <ImageWithPlaceholder
                    src={imgItem?.src}
                    blurDataURL={imgItem?.blurDataURL}
                    width={355}
                    height={270}
                    alt={`Image ${index + 1}`}
                    className="aspect-[355/270] w-full h-full rounded-2xl object-cover"
                    loading="lazy"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            {/* Pagination Dots */}
            <div
              className="absolute bottom-2 left-1/2 z-30 flex -translate-x-1/2 items-center justify-center"
              onClick={stopPropagation}
            >
              <CarouselDots className="[&>button]:!w-2 [&>button]:after:brandBg [&>button]:!h-2 z-30 !overflow-x-visible [&>button]:after:!ring-white" />
            </div>
          </Carousel>
        </div>
      );
    } else {
      return (
        <ImageWithPlaceholder
          src={images[0]?.src}
          blurDataURL={images[0]?.blurDataURL}
          width={355}
          height={280}
          alt={data?.title}
          className="aspect-[355/280] w-full h-full rounded-2xl object-cover"
          loading="lazy"
        />
      );
    }
  };

  const title = data?.translated_title || data?.title;
  const location = [data?.society, data?.area, data?.city, data?.state, data?.country]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      className="group mx-auto flex w-full cursor-pointer flex-col gap-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/95 p-3.5 shadow-sm transition-all duration-300 ease-out will-change-transform hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-slate-300/90 dark:hover:border-slate-700"
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      tabIndex={0}
      role="button"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Image Carousel */}
      <div className="relative w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        {renderCarousel()}

        {/* Project Type Badge + Premium / Featured icons — no favourite button for projects */}
        <div className="absolute left-3 right-3 top-3 z-[5] flex items-center justify-between gap-2">
          <div className="primaryBg min-w-0 max-w-full truncate rounded-lg px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-md">
            {(() => {
              const rawType = data?.type || "";
              const translated = t(rawType);
              return translated && translated !== rawType
                ? translated
                : rawType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
            })()}
          </div>

          {(data?.is_premium || data?.is_promoted) && (
            <div className="flex shrink-0 items-center gap-1.5">
              {data?.is_premium && (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50/95 dark:bg-slate-900/90 shadow-sm ring-1 ring-amber-200/70 dark:ring-amber-500/30">
                  {premiumIcon()}
                </span>
              )}
              {data?.is_promoted && (
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/80 backdrop-blur-md ring-1 ring-white/20 shadow-sm"
                  aria-label={t("featured")}
                  title={t("featured")}
                >
                  <span className="h-4 w-4">{featuredIcon()}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex w-full flex-col gap-2.5 px-0.5">
        {/* Category */}
        <div className="flex items-center gap-1.5 w-fit rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1">
          <CardSvgIcon
            src={data?.category?.image}
            alt={
              data?.category?.translated_name ||
              data?.category?.name ||
              "category icon"
            }
            color="var(--primary-color)"
          />
          <span className="line-clamp-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            {data?.category?.translated_name || data?.category?.category}
          </span>
        </div>

        <div className="flex w-full items-end justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="text-slate-900 dark:text-slate-100 group-hover:primaryColor transition-colors truncate text-base md:text-lg font-bold tracking-tight">
              {title}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate text-xs sm:text-sm font-medium">
              <IoLocationOutline className="h-4 w-4 shrink-0" />
              <span className="truncate">{location}</span>
            </p>
          </div>
          <button
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 group-hover:text-white transition-all duration-300 group-hover:primaryBg"
            aria-label={`View ${title}`}
            tabIndex={-1}
          >
            <FiArrowUpRight
              className={`shrink-0 text-lg ${isRtl ? "-rotate-90" : ""}`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCardWithSwiper;
