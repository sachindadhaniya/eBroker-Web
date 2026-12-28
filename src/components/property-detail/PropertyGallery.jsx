import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { useTranslation } from "../context/TranslationContext";
import { FaArrowRight } from "react-icons/fa";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useIsMobile } from "@/hooks/use-mobile";
import dynamic from "next/dynamic";

// react-player lazy-loads its actual player backend (YouTube/file/etc.) and only wraps itself in a <Suspense> boundary once running in the browser — the Pages Router SSR pass can't replicate that synchronously, so this must stay client-only, same as the Leaflet map widgets elsewhere (a hard runtime dependency, not a Redux-timing issue).
const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

const PropertyGallery = ({
  galleryPhotos,
  titleImage,
  PlaceholderImage,
  isProject = false,
  onImageClick,
  blurDataURL,
  videoLink,
  videoType,
}) => {
  const t = useTranslation()
  const isRtl = useSSRSafeIsRTL()
  const isMobile = useIsMobile()
  // Determine if a video exists
  const hasVideo = Boolean(videoLink);
  // Video offset: 1 if video exists (video is slide 0), 0 otherwise
  const videoOffset = hasVideo ? 1 : 0;

  const [activeImage, setActiveImage] = useState(
    titleImage ||
    (galleryPhotos?.[0]
      ? !isProject
        ? galleryPhotos[0]?.image_url
        : galleryPhotos[0]?.name
      : PlaceholderImage),
  );
  // Track whether the active slide is the video
  const [isVideoActive, setIsVideoActive] = useState(hasVideo);

  // Reference to carousel API
  const [api, setApi] = useState(null);

  // Prepare all images for carousel (images only, no video)
  const allImages = [titleImage || PlaceholderImage]
    .concat(
      galleryPhotos?.map((photo) =>
        !isProject ? photo?.image_url : photo?.name,
      ) || [],
    )
    .filter(Boolean);

  // Total slide count includes the video slide if present
  const totalSlides = allImages.length + videoOffset;
  // Calculate total image count (including title image)
  const totalImages = allImages.length;
  const handleLightboxClick = (index) => {
    onImageClick && onImageClick(index);
  };
  // Determine how many thumbnails to show based on total images
  const getThumbnailCount = () => {
    if (totalImages <= 1) return 0;
    if (totalImages === 2) return 1;
    if (totalImages === 3) return 2;
    if (totalImages === 4) return 3;
    return 4; // For 5+ images, show 4 thumbnails
  };

  const thumbnailCount = getThumbnailCount();

  // Handle thumbnail click
  const handleThumbnailClick = (image) => {
    setActiveImage(image);
    setIsVideoActive(false);
    const newIndex = allImages.indexOf(image);
    if (newIndex !== -1 && api) {
      // Offset by videoOffset since video is slide 0 when present
      api.scrollTo(newIndex + videoOffset);
    }
  };

  // Set up selection handler when api changes
  useEffect(() => {
    if (!api) return;

    // Update active image when carousel changes
    const onSelect = () => {
      const selectedIndex = api.selectedScrollSnap();
      if (hasVideo && selectedIndex === 0) {
        // Video slide is active
        setIsVideoActive(true);
      } else {
        setIsVideoActive(false);
        const imageIndex = selectedIndex - videoOffset;
        if (allImages[imageIndex]) {
          setActiveImage(allImages[imageIndex]);
        }
      }
    };

    // Call once to set initial state
    onSelect();

    // Subscribe to select event
    api.on("select", onSelect);

    // Cleanup
    return () => {
      api.off("select", onSelect);
    };
  }, [api, allImages, hasVideo, videoOffset]);

  return (
    <div className={`relative grid gap-2 ${totalImages > 1 ? "lg:grid-cols-[2fr_1fr]" : ""}`}>
      {/* Main image container with Carousel */}
      <div className="relative min-w-0 overflow-hidden rounded-xl">
        <Carousel
          className=""
          setApi={setApi}
          opts={{
            loop: totalSlides > 1 ? true : false,
            direction: isRtl ? "rtl" : "ltr",
            align: "center",
            slidesToScroll: "auto",
          }}
        >
          <CarouselContent containerClassName="md:py-0" className="w-full ml-0">
            {/* Video slide (first) */}
            {hasVideo && (
              <CarouselItem className={`basis-full pl-0 lg:pl-0 ${isMobile ? "flex items-center" : ""}`}>
                <div className="h-full w-full rounded-2xl overflow-hidden">
                  <ReactPlayer
                    url={videoLink}
                    playing={isVideoActive}
                    muted={true}
                    loop={true}
                    controls={true}
                    width="100%"
                    height="100%"
                    className="!w-full !h-[230px] sm:!h-[400px] lg:!h-[clamp(320px,25vw,440px)] rounded-2xl"
                  />
                </div>
              </CarouselItem>
            )}
            {/* Image slides */}
            {allImages.map((image, index) => (
              <CarouselItem key={index} className={`basis-full pl-0 lg:pl-0 ${isMobile ? "flex items-center" : ""}`}>
                <button type="button" aria-label={`${t("photos")} ${index + 1} / ${totalImages}`}
                  className="block h-full w-full cursor-pointer rounded-2xl bg-muted focus-visible:outline-offset-[-4px]"
                  onClick={() => handleLightboxClick(index)}
                >
                  <ImageWithPlaceholder
                    src={image}
                    blurDataURL={blurDataURL}
                    className="w-full h-[230px] sm:h-[400px] lg:h-[clamp(320px,25vw,440px)] rounded-2xl object-cover"
                    alt={`Property view ${index}`}
                    priority={!hasVideo && index === 0}
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
          {totalSlides > 1 ? (
            <>
              <CarouselPrevious className="start-3 z-10 h-11 w-9 rounded-xl bg-card/85 text-foreground border border-border shadow-soft-sm backdrop-blur-sm hover:bg-card sm:h-14 sm:w-10" />
              <CarouselNext className="end-3 z-10 h-11 w-9 rounded-xl bg-card/85 text-foreground border border-border shadow-soft-sm backdrop-blur-sm hover:bg-card sm:h-14 sm:w-10" />
            </>
          ) : null}
        </Carousel>
      </div>

      {totalImages > 1 && (
        <div className="relative hidden min-h-0 gap-2 lg:grid lg:auto-rows-fr">
          {allImages.slice(1, 3).map((image, i) => (
            <button type="button" key={i} onClick={() => handleLightboxClick(i + 1)} className="relative overflow-hidden rounded-xl">
              <ImageWithPlaceholder src={image} alt={`Photo ${i + 2}`} className="absolute inset-0 size-full object-cover" />
            </button>
          ))}
          <button type="button" onClick={() => handleLightboxClick(0)} className="absolute bottom-3 end-3 z-10 rounded-lg bg-card px-4 py-2 text-sm font-semibold text-foreground shadow">
            {t("seeAll")} ({totalImages})
          </button>
        </div>
      )}
      {thumbnailCount > 0 && (
        <div className="no-scrollbar hidden md:flex lg:hidden relative bottom-14 md:bottom-[60px] left-0 right-0 z-10 mx-auto justify-center gap-4">
          {/* Title image thumbnail */}
          <button
            type="button"
            aria-label={`${t("photos")} 1 / ${totalImages}`}
            className={`focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary h-[60px] md:h-[100px] md:min-w-[110px] lg:min-w-[150px] cursor-pointer rounded-xl ring-2 ring-offset-2 ring-offset-background transition-all ${activeImage === titleImage && !isVideoActive ? "ring-primary shadow-soft-md" : "ring-card/90"}`}
            onClick={() => {
              handleLightboxClick(0);
            }}
          >
            <ImageWithPlaceholder
              src={titleImage || PlaceholderImage}
              className="w-[150px] rounded-xl object-cover h-[60px] md:h-[100px] md:w-[110px] lg:min-w-[150px]"
              alt="Property view"
              loading="lazy"
            />
          </button>

          {/* Gallery images thumbnails */}
          {allImages.slice(1, thumbnailCount + 1).map((image, index) => {
            const actualIndex = index + 1;
            const isLastThumbnail = thumbnailCount === 4 && index === 3 && totalImages > 5;

            return (
              <button
                type="button"
                aria-label={isLastThumbnail ? `${t("seeAll")} (${totalImages})` : `${t("photos")} ${actualIndex + 1} / ${totalImages}`}
                key={actualIndex}
                className={`focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary h-[60px] w-[150px] md:h-[100px] md:w-[110px] lg:w-[150px] cursor-pointer rounded-xl ring-2 ring-offset-2 ring-offset-background transition-all relative ${activeImage === image ? "ring-primary shadow-soft-md" : "ring-card/90"}`}
                onClick={() => {
                  if (isLastThumbnail) {
                    handleLightboxClick(totalImages - 1); // Open lightbox to last image
                  } else {
                    handleLightboxClick(actualIndex);
                  }
                }}
              >
                <ImageWithPlaceholder
                  src={image}
                  className="w-[150px] rounded-xl object-cover h-[60px] md:h-[100px] md:w-[110px] lg:w-[150px]"
                  alt={`Property view ${actualIndex + 1}`}
                  loading="lazy"
                />

                {isLastThumbnail && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[1px] rounded-xl">
                    <span className="text-foreground rounded-xl py-2 px-4 bg-card/95 border border-border font-semibold text-sm flex items-center gap-2 shadow-soft-sm">
                      <span className="hidden md:block">{t("seeAll")}</span>
                      <FaArrowRight className="rtl:rotate-180" />
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile thumbnails - Hidden in mobile view */}
      {/* Thumbnails are now hidden in mobile view as requested */}
    </div>
  );
};

export default PropertyGallery;
