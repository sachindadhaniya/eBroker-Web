import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem
} from "@/components/ui/carousel";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { useTranslation } from "../context/TranslationContext";
import { FaArrowRight } from "react-icons/fa";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import dynamic from "next/dynamic";

// See PropertyGallery.jsx's matching comment — react-player must stay client-only, it can't SSR synchronously.
const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

const ProjectGallery = ({
  galleryPhotos,
  titleImage,
  PlaceholderImage,
  isProject = false,
  onImageClick,
  blurDataURL,
  videoLink,
  videoType,
}) => {
  const t = useTranslation();
  const isRtl = useSSRSafeIsRTL();
  const [mobileApi, setMobileApi] = useState(null);
  const [desktopApi, setDesktopApi] = useState(null);

  // Determine if a video exists
  const hasVideo = Boolean(videoLink);
  // Track whether the active slide is the video
  const [isVideoActive, setIsVideoActive] = useState(hasVideo);

  // Sync video active state with mobile carousel scroll
  useEffect(() => {
    if (!mobileApi || !hasVideo) return;
    const onSelect = () => {
      setIsVideoActive(mobileApi.selectedScrollSnap() === 0);
    };
    onSelect();
    mobileApi.on("select", onSelect);
    return () => mobileApi.off("select", onSelect);
  }, [mobileApi, hasVideo]);

  // Sync video active state with desktop carousel scroll
  useEffect(() => {
    if (!desktopApi || !hasVideo) return;
    const onSelect = () => {
      setIsVideoActive(desktopApi.selectedScrollSnap() === 0);
    };
    onSelect();
    desktopApi.on("select", onSelect);
    return () => desktopApi.off("select", onSelect);
  }, [desktopApi, hasVideo]);

  // Prepare all images for display
  const allImages = [titleImage || PlaceholderImage]
    .concat(
      galleryPhotos?.map((photo) =>
        !isProject ? photo?.image_url : photo?.name,
      ) || [],
    )
    .filter(Boolean);

  const totalImages = allImages.length;
  const handleImageClick = (index) => {
    onImageClick && onImageClick(index);
  };
  // Handle thumbnail click to navigate carousel
  const handleThumbnailClick = (index) => {
    if (desktopApi) {
      desktopApi.scrollTo(index);
    }
  };
  // Mobile carousel for all image counts
  const renderMobileCarousel = () => {
    return (
      <div className="lg:hidden">
        <div className="relative overflow-hidden rounded-2xl">
          <Carousel
            className="w-full"
            setApi={setMobileApi}
            opts={{
              loop: true,
              align: "start",
              direction: isRtl ? "rtl" : "ltr",
              slidesToScroll: 1,
              containScroll: "trimSnaps",
            }}
          >
            <CarouselContent>
              {/* Video slide (first) */}
              {hasVideo && (
                <CarouselItem>
                  <div className="h-full w-full rounded-2xl overflow-hidden">
                    <ReactPlayer
                      url={videoLink}
                      playing={isVideoActive}
                      muted={true}
                      loop={true}
                      controls={true}
                      width="100%"
                      height="100%"
                      className="!w-full !h-64 md:!h-80 rounded-2xl"
                    />
                  </div>
                </CarouselItem>
              )}
              {allImages.map((image, index) => (
                <CarouselItem key={index}>
                  <div
                    className="cursor-pointer"
                    onClick={() => handleImageClick(index)}
                  >
                    <ImageWithPlaceholder
                      src={image}
                      className="h-64 w-full object-cover md:h-80"
                      alt={`Project view ${index + 1}`}
                      loading="lazy"
                      blurDataURL={blurDataURL}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <button
              onClick={(e) => {
                e.preventDefault();
                isRtl ? mobileApi?.scrollNext() : mobileApi?.scrollPrev();
              }}
              aria-label="Previous image"
              className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 w-10 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MdKeyboardArrowLeft className="h-5 w-5 text-s29-heading rtl:rotate-180" />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                isRtl ? mobileApi?.scrollPrev() : mobileApi?.scrollNext();
              }}
              aria-label="Next image"
              className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 w-10 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MdKeyboardArrowRight className="h-5 w-5 text-s29-heading rtl:rotate-180" />
            </button>
          </Carousel>
        </div>
      </div>
    );
  };

  // Desktop layouts based on image count
  const renderDesktopLayout = () => {
    // If only 1 image (title image)
    if (totalImages === 1) {
      return (
        <div className="hidden lg:block">
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-12">
              <div className="relative overflow-hidden rounded-2xl">
                {hasVideo ? (
                  <Carousel
                    className="w-full"
                    setApi={setDesktopApi}
                    opts={{
                      loop: true,
                      align: "start",
                      direction: isRtl ? "rtl" : "ltr",
                      slidesToScroll: 1,
                      containScroll: "trimSnaps",
                    }}
                  >
                    <CarouselContent>
                      {/* Video slide (first) */}
                      <CarouselItem>
                        <div className="h-full w-full rounded-2xl overflow-hidden">
                          <ReactPlayer
                            url={videoLink}
                            playing={isVideoActive}
                            muted={true}
                            loop={true}
                            controls={true}
                            width="100%"
                            height="100%"
                            className="!w-full !h-[600px] rounded-2xl"
                          />
                        </div>
                      </CarouselItem>
                      <CarouselItem>
                        <div
                          className="cursor-pointer"
                          onClick={() => handleImageClick(0)}
                        >
                          <ImageWithPlaceholder
                            src={allImages[0]}
                            className="h-[600px] w-full object-cover"
                            alt="Project view"
                          />
                        </div>
                      </CarouselItem>
                    </CarouselContent>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        isRtl ? desktopApi?.scrollNext() : desktopApi?.scrollPrev();
                      }}
                      aria-label="Previous image"
                      className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <MdKeyboardArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        isRtl ? desktopApi?.scrollPrev() : desktopApi?.scrollNext();
                      }}
                      aria-label="Next image"
                      className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <MdKeyboardArrowRight className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                    </button>
                  </Carousel>
                ) : (
                  <div
                    className="cursor-pointer"
                    onClick={() => onImageClick && onImageClick(0)}
                  >
                    <ImageWithPlaceholder
                      src={allImages[0]}
                      className="h-[600px] w-full object-cover"
                      alt="Project view"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If 2 images
    if (totalImages === 2) {
      return (
        <div className="hidden lg:block">
          <div className="grid grid-cols-12 gap-6">
            {/* Main carousel on left */}
            <div className="col-span-12 lg:col-span-8">
              <div className="relative overflow-hidden rounded-2xl">
                <Carousel
                  className="w-full"
                  setApi={setDesktopApi}
                  opts={{
                    loop: true,
                    align: "start",
                    direction: isRtl ? "rtl" : "ltr",
                    slidesToScroll: 1,
                    containScroll: "trimSnaps",
                  }}
                >
                  <CarouselContent className="-ml-2 md:-ml-4">
                    {/* Video slide (first) */}
                    {hasVideo && (
                      <CarouselItem className="pl-2 md:pl-4 basis-full">
                        <div className="h-full w-full rounded-2xl overflow-hidden">
                          <ReactPlayer
                            url={videoLink}
                            playing={isVideoActive}
                            muted={true}
                            loop={true}
                            controls={true}
                            width="100%"
                            height="100%"
                            className="!w-full !h-[600px] rounded-2xl"
                          />
                        </div>
                      </CarouselItem>
                    )}
                    {allImages.map((image, index) => (
                      <CarouselItem key={index} className="pl-2 md:pl-4 basis-full">
                        <div
                          className="cursor-pointer"
                          onClick={() => handleImageClick(index)}
                        >
                          <ImageWithPlaceholder
                            src={image}
                            className="h-[600px] w-full object-cover"
                            alt={`Project view ${index + 1}`}
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollNext() : desktopApi?.scrollPrev();
                    }}
                    aria-label="Previous image"
                    className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollPrev() : desktopApi?.scrollNext();
                    }}
                    aria-label="Next image"
                    className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowRight className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                </Carousel>
              </div>
            </div>
            {/* Single image on right sidebar */}
            <div className="col-span-12 lg:col-span-4">
              <div className="grid grid-cols-1 gap-2 h-full">
                <div
                  className="relative cursor-pointer overflow-hidden rounded-2xl h-full"
                  onClick={() => handleImageClick(1)}
                >
                  <ImageWithPlaceholder
                    src={allImages[1]}
                    className="h-[600px] w-full object-cover transition-transform duration-300"
                    alt="Project view 2"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If 3 images
    if (totalImages === 3) {
      return (
        <div className="hidden lg:block">
          <div className="grid grid-cols-12 gap-6">
            {/* Main carousel on left */}
            <div className="col-span-12 lg:col-span-8">
              <div className="relative overflow-hidden rounded-2xl">
                <Carousel
                  className="w-full"
                  setApi={setDesktopApi}
                  opts={{
                    loop: true,
                    align: "start",
                    direction: isRtl ? "rtl" : "ltr",
                    slidesToScroll: 1,
                    containScroll: "trimSnaps",
                  }}
                >
                  <CarouselContent>
                    {/* Video slide (first) */}
                    {hasVideo && (
                      <CarouselItem>
                        <div className="h-full w-full rounded-2xl overflow-hidden">
                          <ReactPlayer
                            url={videoLink}
                            playing={isVideoActive}
                            muted={true}
                            loop={true}
                            controls={true}
                            width="100%"
                            height="100%"
                            className="!w-full !h-[600px] rounded-2xl"
                          />
                        </div>
                      </CarouselItem>
                    )}
                    {allImages.map((image, index) => (
                      <CarouselItem key={index}>
                        <div
                          className="cursor-pointer"
                          onClick={() => onImageClick && onImageClick(index)}
                        >
                          <ImageWithPlaceholder
                            src={image}
                            className="h-[600px] w-full object-cover"
                            alt={`Project view ${index + 1}`}
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollNext() : desktopApi?.scrollPrev();
                    }}
                    aria-label="Previous image"
                    className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollPrev() : desktopApi?.scrollNext();
                    }}
                    aria-label="Next image"
                    className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowRight className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                </Carousel>
              </div>
            </div>
            {/* Two images stacked on right sidebar */}
            <div className="col-span-12 lg:col-span-4">
              <div className="grid grid-cols-1 gap-6 h-full">
                {allImages.slice(1, 3).map((image, index) => (
                  <div
                    key={index}
                    className="relative cursor-pointer overflow-hidden rounded-2xl"
                    onClick={() => handleImageClick(index + 1)}
                  >
                    <ImageWithPlaceholder
                      src={image}
                      className="h-[288px] w-full object-cover transition-transform duration-300"
                      alt={`Project view ${index + 2}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If 4 images
    if (totalImages === 4) {
      return (
        <div className="hidden lg:block">
          <div className="grid grid-cols-12 gap-6">
            {/* Main carousel on left */}
            <div className="col-span-12 lg:col-span-8">
              <div className="relative overflow-hidden rounded-2xl">
                <Carousel
                  className="w-full"
                  setApi={setDesktopApi}
                  opts={{
                    loop: true,
                    align: "start",
                    direction: isRtl ? "rtl" : "ltr",
                    slidesToScroll: 1,
                    containScroll: "trimSnaps",
                  }}
                >
                  <CarouselContent>
                    {/* Video slide (first) */}
                    {hasVideo && (
                      <CarouselItem>
                        <div className="h-full w-full rounded-2xl overflow-hidden">
                          <ReactPlayer
                            url={videoLink}
                            playing={isVideoActive}
                            muted={true}
                            loop={true}
                            controls={true}
                            width="100%"
                            height="100%"
                            className="!w-full !h-[600px] rounded-2xl"
                          />
                        </div>
                      </CarouselItem>
                    )}
                    {allImages.map((image, index) => (
                      <CarouselItem key={index}>
                        <div
                          className="cursor-pointer"
                          onClick={() => onImageClick && onImageClick(index)}
                        >
                          <ImageWithPlaceholder
                            src={image}
                            className="h-[600px] w-full object-cover"
                            alt={`Project view ${index + 1}`}
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollNext() : desktopApi?.scrollPrev();
                    }}
                    aria-label="Previous image"
                    className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollPrev() : desktopApi?.scrollNext();
                    }}
                    aria-label="Next image"
                    className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowRight className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                </Carousel>
              </div>
            </div>
            {/* Right sidebar with 1 large + 2 small images */}
            <div className="col-span-12 lg:col-span-4">
              <div className="grid grid-cols-1 gap-6 h-full">
                {/* Large image on top */}
                <div
                  className="relative cursor-pointer overflow-hidden rounded-2xl"
                  onClick={() => onImageClick && onImageClick(1)}
                >
                  <ImageWithPlaceholder
                    src={allImages[1]}
                    className="h-[288px] w-full object-cover transition-transform duration-300"
                    alt="Project view 2"
                  />
                </div>
                {/* Two smaller images in grid */}
                <div className="grid grid-cols-2 gap-6">
                  {allImages.slice(2, 4).map((image, index) => (
                    <div
                      key={index}
                      className="relative cursor-pointer overflow-hidden rounded-2xl"
                      onClick={() => onImageClick && onImageClick(index + 2)}
                    >
                      <ImageWithPlaceholder
                        src={image}
                        className="h-[288px] w-full object-cover transition-transform duration-300"
                        alt={`Project view ${index + 3}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If exactly 5 images
    if (totalImages === 5) {
      return (
        <div className="hidden lg:block">
          <div className="grid grid-cols-12 gap-6">
            {/* Main carousel on left */}
            <div className="col-span-12 lg:col-span-8">
              <div className="relative overflow-hidden rounded-2xl">
                <Carousel
                  className="w-full"
                  setApi={setDesktopApi}
                  opts={{
                    loop: true,
                    align: "start",
                    direction: isRtl ? "rtl" : "ltr",
                    slidesToScroll: 1,
                    containScroll: "trimSnaps",
                  }}
                >
                  <CarouselContent>
                    {/* Video slide (first) */}
                    {hasVideo && (
                      <CarouselItem>
                        <div className="h-full w-full rounded-2xl overflow-hidden">
                          <ReactPlayer
                            url={videoLink}
                            playing={isVideoActive}
                            muted={true}
                            loop={true}
                            controls={true}
                            width="100%"
                            height="100%"
                            className="!w-full !h-[600px] rounded-2xl"
                          />
                        </div>
                      </CarouselItem>
                    )}
                    {allImages.map((image, index) => (
                      <CarouselItem key={index}>
                        <div
                          className="cursor-pointer"
                          onClick={() => onImageClick && onImageClick(index)}
                        >
                          <ImageWithPlaceholder
                            src={image}
                            className="h-[600px] w-full object-cover"
                            alt={`Project view ${index + 1}`}
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollNext() : desktopApi?.scrollPrev();
                    }}
                    aria-label="Previous image"
                    className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isRtl ? desktopApi?.scrollPrev() : desktopApi?.scrollNext();
                    }}
                    aria-label="Next image"
                    className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MdKeyboardArrowRight className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                  </button>
                </Carousel>
              </div>
            </div>
            {/* Right sidebar with 2x2 grid of images */}
            <div className="col-span-12 lg:col-span-4">
              <div className="grid grid-cols-2 gap-6 h-full">
                {allImages.slice(1, 5).map((image, index) => (
                  <div
                    key={index}
                    className="relative cursor-pointer overflow-hidden rounded-2xl"
                    onClick={() => onImageClick && onImageClick(index + 1)}
                  >
                    <ImageWithPlaceholder
                      src={image}
                      className="h-[288px] w-full object-cover transition-transform duration-300"
                      alt={`Project view ${index + 2}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If more than 5 images (6+ images with "See All" overlay)
    return (
      <div className="hidden lg:block">
        <div className="grid grid-cols-12 gap-6">
          {/* Main carousel on left */}
          <div className="col-span-12 lg:col-span-8">
            <div className="relative overflow-hidden rounded-2xl">
              <Carousel
                className="w-full"
                setApi={setDesktopApi}
                opts={{
                  loop: true,
                  align: "start",
                  direction: isRtl ? "rtl" : "ltr",
                  slidesToScroll: 1,
                  containScroll: "trimSnaps",
                }}
              >
                <CarouselContent>
                  {/* Video slide (first) */}
                  {hasVideo && (
                    <CarouselItem>
                      <div className="h-full w-full rounded-2xl overflow-hidden">
                        <ReactPlayer
                          url={videoLink}
                          playing={isVideoActive}
                          muted={true}
                          loop={true}
                          controls={true}
                          width="100%"
                          height="100%"
                          className="!w-full !h-[600px] rounded-2xl"
                        />
                      </div>
                    </CarouselItem>
                  )}
                  {allImages.map((image, index) => (
                    <CarouselItem key={index}>
                      <div
                        className="cursor-pointer"
                        onClick={() => onImageClick && onImageClick(index)}
                      >
                        <ImageWithPlaceholder
                          src={image}
                          className="h-[600px] w-full object-cover"
                          alt={`Project view ${index + 1}`}
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    isRtl ? desktopApi?.scrollNext() : desktopApi?.scrollPrev();
                  }}
                  aria-label="Previous image"
                  className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MdKeyboardArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    isRtl ? desktopApi?.scrollPrev() : desktopApi?.scrollNext();
                  }}
                  aria-label="Next image"
                  className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-3 h-10 md:h-12 w-10 md:w-12 bg-surface/90 dark:bg-surface-elevated/90 backdrop-blur-md border border-surface-border shadow-soft-md rounded-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-200 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MdKeyboardArrowRight className="h-5 w-5 md:h-6 md:w-6 text-s29-heading rtl:rotate-180" />
                </button>
              </Carousel>
            </div>
          </div>
          {/* Right sidebar with 2x2 grid of 4 images (with "See All" overlay) */}
          <div className="col-span-12 lg:col-span-4">
            <div className="grid grid-cols-2 gap-6 h-full">
              {allImages.slice(1, 5).map((image, index) => {
                const isLastThumbnail = index === 3; // This is the fourth image in the grid (bottom right)
                return (
                  <div
                    key={index}
                    className="relative cursor-pointer overflow-hidden rounded-2xl"
                    onClick={() => {
                      if (isLastThumbnail) {
                        handleImageClick(allImages.length - 2); // Open lightbox from the last image
                      } else {
                        handleImageClick(index + 1);
                      }
                    }}
                  >
                    <ImageWithPlaceholder
                      src={image}
                      className="h-[288px] w-full object-cover transition-transform duration-300"
                      alt={`Project view ${index + 2}`}
                    />
                    {/* Show "See All" overlay on the last visible thumbnail for 6+ images */}
                    {isLastThumbnail && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/50 text-white backdrop-blur-[2px] transition-colors hover:bg-black/60">
                        <span className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface/95 px-4 py-2 text-sm font-semibold text-s29-primary shadow-soft-md backdrop-blur-sm dark:bg-surface-elevated/95">
                          {t("seeAll")}
                          <FaArrowRight className="flex-shrink-0 rtl:rotate-180" />
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* Mobile Carousel - Single carousel for all image counts */}
      {renderMobileCarousel()}

      {/* Desktop Layout - Different layouts based on image count */}
      {renderDesktopLayout()}
    </div>
  );
};

export default ProjectGallery;
