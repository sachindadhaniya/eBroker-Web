"use client";
<<<<<<< HEAD
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
=======
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getStoriesApi } from "@/api/apiRoutes";
>>>>>>> stage/pre-merge-working-tree
import {
  setStoriesData,
  setActiveAgentId,
} from "@/redux/slices/storiesSlice";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
} from "@/components/ui/carousel";
import { MdArrowForward } from "react-icons/md";
<<<<<<< HEAD
=======
import Image from "next/image";
>>>>>>> stage/pre-merge-working-tree
import StoryViewer from "./StoryViewer";
import LoginModal from "../modal/LoginModal";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
<<<<<<< HEAD
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { VerifiedAgentBadge } from "@/utils/helperFunction";
import { useQuery } from "@tanstack/react-query";
import { storiesQueryDef } from "@/lib/storiesQueries";
=======
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { VerifiedAgentBadge } from "@/utils/helperFunction";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { storiesQueryDef } from "@/lib/storiesQueries";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";
>>>>>>> stage/pre-merge-working-tree

// Extracted video first-frames are cached by URL so switching tabs/re-renders doesn't redo the decode work
const videoFrameCache = new Map();

<<<<<<< HEAD
// Videos with no thumbnail_url need their cover frame captured client-side
=======
// Videos with no thumbnail_url need their cover frame captured client-side: load off-screen, grab the first painted frame onto a canvas, and use that as the thumbnail (ImageWithPlaceholder can't render a raw video URL as an <img> and silently falls back to the placeholder)
>>>>>>> stage/pre-merge-working-tree
const VideoFrameThumbnail = ({ src, alt, className, loading }) => {
  const [frameSrc, setFrameSrc] = useState(() => videoFrameCache.get(src) || null);

  useEffect(() => {
    if (!src || videoFrameCache.has(src)) return;

    let cancelled = false;
    const video = document.createElement("video");
<<<<<<< HEAD
=======
    // Needed so the frame can be read off the canvas via toDataURL — without it, cross-origin video (CDN/storage bucket) taints the canvas and toDataURL throws a SecurityError even though the video plays fine
>>>>>>> stage/pre-merge-working-tree
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = src;

    const captureFrame = () => {
      if (cancelled || !video.videoWidth || !video.videoHeight) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        videoFrameCache.set(src, dataUrl);
        setFrameSrc(dataUrl);
      } catch (error) {
        console.error("Error capturing video first frame:", error);
      }
    };

    video.addEventListener("loadeddata", captureFrame);

    return () => {
      cancelled = true;
      video.removeEventListener("loadeddata", captureFrame);
      video.src = "";
    };
  }, [src]);

  return (
    <ImageWithPlaceholder
      src={frameSrc}
      alt={alt}
      className={className}
      loading={loading}
    />
  );
};

<<<<<<< HEAD
const StoriesRail = ({ category_id = "" } = {}) => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const isUserLoggedIn = useAuthStatus();
  const webSettings = useSelector((state) => state?.WebSetting?.data);
  const { viewedOverrides, activeAgentId } = useSelector((state) => state.stories);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Fetch stories via TanStack React Query
  const storiesQuery = useQuery(
    storiesQueryDef({ category_id, limit: 20, isUserLoggedIn })
  );

=======
const StoriesRail = ({ category_id } = {}) => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const isUserLoggedIn = useAuthStatus();
  // Prefer the SSR-prefetched react-query cache over Redux (redux-persist'd, only populated post-mount) — reading Redux raw meant the server rendered VerifiedAgentBadge with its #363636 default while the client's first render already had the real system_color, same fix as AgentVerticleCard/ImageWithPlaceholder; Redux stays as fallback for static-export builds where nothing prefetches the query
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state?.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the stories query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  const { viewedOverrides, activeAgentId } = useSelector((state) => state.stories);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Fetch stories via TanStack React Query — handles request deduplication, caching, and queryKey invalidation when auth status, category_id, or activeCountryId changes
  const storiesQuery = useQuery(
    storiesQueryDef({ category_id, limit: 20, isUserLoggedIn, activeCountryId: queryCountryId })
  );

  // Read agentsStories from the query result (SSR-prefetchable, never persisted) rather than Redux's own copy — redux-persist rehydrates state.stories.agentsStories from localStorage before the client's first paint, causing the same hydration mismatch as webSettings above; synced into Redux below purely for StoryViewer, which still reads agentsStories from state.stories directly
>>>>>>> stage/pre-merge-working-tree
  const storiesPayload = storiesQuery.data?.data || storiesQuery.data;
  const agentsStories = storiesPayload?.agents || [];

  useEffect(() => {
    if (storiesQuery.data && !storiesQuery.data?.error) {
      dispatch(setStoriesData(storiesPayload));
    }
  }, [storiesQuery.data, storiesPayload, dispatch]);

  const isLoading = storiesQuery.isLoading;

  // Check if agent has any unseen stories
  const hasUnseenStories = (agent) => {
    const allStories = [
      ...(agent.non_premium_stories || []),
      ...(agent.premium_stories || []),
    ];

    if (allStories.length === 0) return false;

    return allStories.some(
      (story) => !story.is_seen && !viewedOverrides[story.story_id]
    );
  };

  // Get active cover story for agent story group
  const getAgentCoverStory = (agent) => {
    const byCreatedAt = (a, b) => new Date(a?.created_at || 0) - new Date(b?.created_at || 0);

<<<<<<< HEAD
=======
    // Merge non-premium and premium stories first, then sort chronologically
>>>>>>> stage/pre-merge-working-tree
    const allStories = [
      ...(agent.non_premium_stories || []),
      ...(agent.premium_stories || []),
    ].sort(byCreatedAt);
    return allStories[0] || null;
  };

  const handleAgentClick = (agentId) => {
    dispatch(setActiveAgentId(agentId));
  };

  const handleExploreAll = () => {
    if (agentsStories && agentsStories.length > 0) {
      dispatch(setActiveAgentId(agentsStories[0].agent_id));
    }
  };

  // Render skeletons while loading
  if (isLoading && (!agentsStories || agentsStories.length === 0)) {
    return (
      <div className="w-full bg-[#f4faf9] rounded-2xl p-6 mb-8 animate-pulse">
        <div className="flex justify-between items-center mb-6">
          <div className="h-6 w-32 bg-gray-200 rounded"></div>
          <div className="h-9 w-24 bg-gray-200 rounded"></div>
        </div>
        <div className="flex gap-6 overflow-hidden">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="flex flex-col items-center shrink-0">
              <div className="relative w-full h-full aspect-[9/16] mb-8">
                <div className="w-full h-full bg-gray-200 rounded-[24px]"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-14 h-14 rounded-full bg-gray-300 border-[3px] border-white"></div>
              </div>
              <div className="h-4 w-20 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Do not render anything if there are no stories
  if (!agentsStories || agentsStories.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-[#f0f7f7] rounded-2xl p-6 md:p-8 my-4 md:my-8 relative">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl md:text-2xl font-bold text-gray-800">
          {t("exploreStories")}
        </h3>
        <button
          onClick={handleExploreAll}
          className="flex items-center gap-2 rounded-lg primaryBg px-4 py-2 font-medium text-white transition-opacity hover:opacity-90 text-sm"
        >
          {t("exploreAll")}
          <MdArrowForward className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>

      <Carousel
        opts={{
          dragFree: true,
          slidesToScroll: "auto",
          direction: "ltr",
        }}
        className="w-full"
      >
        <CarouselContent className="flex gap-4 !-ml-0">
          {agentsStories.map((agent) => {
            const hasUnseen = hasUnseenStories(agent);
            const coverStory = getAgentCoverStory(agent);
            const needsVideoFrameThumbnail =
              coverStory && !coverStory.thumbnail_url && coverStory.media_type === "video";

            return (
              <CarouselItem
                key={agent.agent_id}
                className="!pl-2 basis-40 shrink-0"
              >
                <div className="flex flex-col items-center">
                  <div
                    onClick={() => handleAgentClick(agent.agent_id)}
                    className="relative w-full h-full aspect-[9/16] cursor-pointer group"
                  >
                    <div className="w-full h-full rounded-xl overflow-hidden relative shadow-md">
                      {needsVideoFrameThumbnail ? (
                        <VideoFrameThumbnail
                          src={coverStory.media_url}
                          alt={agent.agent_name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      ) : (
                        <ImageWithPlaceholder
                          src={coverStory?.thumbnail_url || coverStory?.media_url || ""}
                          alt={agent.agent_name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      )}
                      {/* Shadow overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                    </div>

                    {/* Rounded Full Avatar */}
                    <div
                      className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-14 h-14 rounded-full bg-white p-[3px] border-[3px] shadow-sm transition-colors duration-300 z-10 ${hasUnseen
                        ? "primaryBorderColor"
                        : "border-gray-200"
                        }`}
                    >
                      <div className="relative w-full h-full rounded-full overflow-hidden bg-gray-100">
                        <ImageWithPlaceholder
                          src={agent.agent_profile_image}
                          alt={agent.agent_name}
                          width={76}
                          height={76}
                          className="h-full w-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Agent Name */}
                  <span className="flex items-center justify-center gap-1 text-center text-sm md:text-base font-medium mt-9 brandColor max-w-[130px] w-full">
                    <span className="line-clamp-2">{agent.agent_name}</span>
                    {(agent?.is_admin || agent.is_agent_verified) && (
                      <VerifiedAgentBadge color={webSettings?.system_color} className="flex-shrink-0" width={14} height={14} />
                    )}
                  </span>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        <div className="flex justify-center mt-6">
          <CarouselDots
            className="mt-2 !overflow-x-visible [&>button]:!w-2 [&>button]:!h-2 z-30"
            inactiveDotClassName="brandBg opacity-50"
          />
        </div>
      </Carousel>

      {activeAgentId !== null && (
        <StoryViewer onRequireLogin={() => setShowLoginModal(true)} />
      )}

      {showLoginModal && (
        <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
      )}
    </div>
  );
};

export default StoriesRail;
