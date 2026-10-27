<<<<<<< HEAD
import { useState, useEffect } from "react";
import { BadgeSvg, VerifiedAgentBadge, VerifiedUserBadge } from "@/utils/helperFunction";
=======
import { useEffect, useState } from "react";
import { VerifiedAgentBadge, VerifiedUserBadge } from "@/utils/helperFunction";
>>>>>>> stage/pre-merge-working-tree
import { BiLike, BiMessageSquareDetail, BiPhone } from "react-icons/bi";
import { IoLocationOutline } from "react-icons/io5";
import { IoMdThumbsUp } from "react-icons/io";
import { FiArrowRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import Link from "next/link";
import { useRouter } from "next/router";
<<<<<<< HEAD
import { MdEmail } from "react-icons/md";
import { useSelector } from "react-redux";
import FollowAgentButton from "@/components/agent/FollowAgentButton";
import LoginModal from "@/components/modal/LoginModal";

=======
import { useSelector, useDispatch } from "react-redux";
import { getStoriesApi } from "@/api/apiRoutes";
import { setStoriesData, setActiveAgentId } from "@/redux/slices/storiesSlice";
import StoryViewer from "@/components/stories/StoryViewer";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import LoginModal from "@/components/modal/LoginModal";
import FollowAgentButton from "@/components/agent/FollowAgentButton";
import { trackEvent } from "@/utils/analytics";
>>>>>>> stage/pre-merge-working-tree

const OwnerDetailsCard = ({
  ownerData,
  showChat = true,
  interested = false,
  isReported = false,
  handleInterested,
  handleNotInterested,
  isMessagingSupported = true,
  notificationPermissionGranted = true,
  handleChat,
  userCurrentId,
  handleReportProperty,
  placeholderImage,
  handleCheckPremiumUserAgent,
  isProject = false,
  isAgent = false,
  setShowAppointmentModal
}) => {
  const t = useTranslation();
  const router = useRouter();
  // Prefer the react-query cache (SSR-prefetched or auto-fetched) so this renders correctly server-side, not just post-hydration; Redux is a fallback until the query resolves since WebSetting is redux-persist'd.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state?.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const { lang } = router?.query;
  const [showLoginModal, setShowLoginModal] = useState(false);
  const isAgentOwner = ownerData?.role_context === "agent";
  const agentProfile = ownerData?.agent_profile;
  const isAdmin = Boolean(ownerData?.is_admin || ownerData?.is_admin_listing || ownerData?.customer?.is_admin || ownerData?.added_by === 0);

  const [showLoginModal, setShowLoginModal] = useState(false);

  // Project owner shape: computed once and reused for display fields and story agent_id resolution below, instead of re-deriving separately.
  const isAdminProject = isProject && Boolean(ownerData?.is_admin_listing || ownerData?.customer?.is_admin);
  const customerIsAgent = isProject && Boolean(ownerData?.customer?.is_agent);
  const customerAgentProfile = isProject ? ownerData?.customer?.agent_profile : null;

  let {
    profile,
    customer_name,
    is_verified,
    email,
    mobile,
    client_address,
    added_by,
    facebook_id,
    instagram_id,
    twitter_id,
    youtube_id,
    total_properties = 0,
    total_projects = 0,
    customer_slug_id,
    is_admin_listing = false,
    is_appointment_available = false,
  } = ownerData || {};

  const followersCount = Number(ownerData?.followers_count ?? ownerData?.customer?.followers_count ?? 0);
  const isFollowingOwner = Boolean(ownerData?.is_following ?? ownerData?.customer?.is_following);
  const [displayFollowersCount, setDisplayFollowersCount] = useState(followersCount);

  useEffect(() => {
    setDisplayFollowersCount(followersCount);
  }, [followersCount]);

  const followTargetAgentId = isAdmin ? 0 : (isAgentOwner || isAgent ? (ownerData?.customer?.id ?? ownerData?.id ?? added_by) : null);


  if (isAgentOwner) {
    customer_name = agentProfile?.agent_name;
    profile = agentProfile?.agent_profile_photo || ownerData?.profile;
    email = agentProfile?.agent_email;
    mobile =
      agentProfile?.agent_mobile && agentProfile?.agent_mobile !== "null" && agentProfile?.agent_country_code
        ? `+${agentProfile?.agent_country_code} ${agentProfile?.agent_mobile}`
        : null;
    client_address = agentProfile?.agent_address;
    is_verified = ownerData?.is_agent_verified;
    facebook_id = agentProfile?.facebook_id;
    instagram_id = agentProfile?.instagram_id;
    twitter_id = agentProfile?.twitter_id;
    youtube_id = agentProfile?.youtube_id;
  } else {
    is_verified = ownerData?.is_user_verified;
  }

  if (isProject) {
    if (isAdminProject) {
      customer_name = ownerData?.customer?.name;
      profile = ownerData?.customer?.profile;
      email = ownerData?.customer?.email;
      mobile =
        ownerData?.customer?.mobile && ownerData?.customer?.mobile !== "null"
          ? ownerData?.customer?.mobile
          : null;
      client_address = ownerData?.customer?.address;
      facebook_id = null;
      instagram_id = null;
      twitter_id = null;
      youtube_id = null;
      is_verified = true;
    } else if (customerIsAgent && customerAgentProfile && isAgentOwner) {
      customer_name = customerAgentProfile?.agent_name;
      profile = customerAgentProfile?.agent_profile_photo;
      email = customerAgentProfile?.agent_email;
      mobile =
        customerAgentProfile?.agent_mobile && customerAgentProfile?.agent_mobile !== "null" && customerAgentProfile?.agent_country_code
          ? `+${customerAgentProfile?.agent_country_code} ${customerAgentProfile?.agent_mobile}`
          : null;
      client_address = customerAgentProfile?.agent_address;
      facebook_id = customerAgentProfile?.facebook_id;
      instagram_id = customerAgentProfile?.instagram_id;
      twitter_id = customerAgentProfile?.twitter_id;
      youtube_id = customerAgentProfile?.youtube_id;
      is_verified = ownerData?.customer?.is_agent_verified;
    } else {
      customer_name = ownerData?.customer?.name;
      profile = ownerData?.customer?.profile;
      email = ownerData?.customer?.email;
      mobile =
        ownerData?.customer?.mobile && ownerData?.customer?.mobile !== "null"
          ? ownerData?.customer?.mobile
          : null;
      client_address = ownerData?.customer?.address;
      facebook_id = null;
      instagram_id = null;
      twitter_id = null;
      youtube_id = null;
      is_verified = ownerData?.customer?.is_user_verified;
    }
    added_by = ownerData?.added_by;
    customer_slug_id = ownerData?.customer?.slug_id;
    total_projects = ownerData?.customer?.total_projects ?? ownerData?.customer?.projects_count;
    total_properties = ownerData?.customer?.total_properties ?? ownerData?.customer?.property_count;
  }
  if (isAgent) {
    customer_name = ownerData?.name;
    profile = ownerData?.profile;
    email = ownerData?.email;
    mobile =
      ownerData?.mobile && ownerData?.mobile !== "null"
        ? ownerData?.mobile
        : null;
    client_address = ownerData?.address;
    added_by = ownerData?.added_by;
    is_verified = ownerData?.is_agent_verified;
    facebook_id = ownerData?.facebook_id;
    instagram_id = ownerData?.instagram_id;
    twitter_id = ownerData?.twitter_id;
    youtube_id = ownerData?.youtube_id;
  }

  if (isAdmin) {
    customer_name = ownerData?.customer_name;
    profile = ownerData?.profile;
    email = ownerData?.email;
    mobile =
      ownerData?.mobile && ownerData?.mobile !== "null"
        ? ownerData?.mobile
        : null;
    client_address = ownerData?.client_address;
    added_by = ownerData?.added_by;
  }

  const showWhatsappButton = webSettings?.show_whatsapp_button === true;
  const whatsappNumber = mobile && mobile !== "null" ? mobile.replace(/[^0-9]/g, "") : "";

  const dispatch = useDispatch();
  const { agentsStories, viewedOverrides, activeAgentId } = useSelector((state) => state.stories);
  const hasRehydrated = useHasRehydrated();

  // Story module is agent-and-admin-only; resolve id only for agent/admin owners, mirroring the isAgentOwner -> isProject -> isAgent -> isAdmin override order above. Admin listings use the fixed sentinel agent_id 0 (not `added_by`), so `null` is the "not applicable" sentinel — checks must use `!== null`, never truthy, or admin stories get skipped.
  let agentIdForStories = null;

  if (isAgentOwner) {
    agentIdForStories = ownerData?.added_by ?? null;
  }

  if (isProject) {
    if (isAdminProject) {
      agentIdForStories = 0;
    } else if (customerIsAgent && customerAgentProfile && isAgentOwner) {
      agentIdForStories = ownerData?.customer?.id ?? null;
    } else {
      // Regular (non-agent, non-admin) user owner — not story-eligible.
      agentIdForStories = null;
    }
  }

  if (isAgent) {
    agentIdForStories = ownerData?.id ?? null;
  }

  if (isAdmin) {
    agentIdForStories = 0;
  }

  const fetchOwnerStories = async () => {
    try {
      const res = await getStoriesApi({ agent_id: agentIdForStories });
      if (!res.error) {
        dispatch(setStoriesData(res.data));
      }
    } catch (error) {
      console.error("Error fetching owner stories:", error);
    }
  };

  // Follow-related fields mirror agentIdForStories' resolution — only agent-owner, project agent-owner, isAgent, and admin variants are follow-eligible; a plain user-owner has no agent identity to follow.
  let followersCount = 0;
  let isFollowingOwner = false;

  if (isAgentOwner) {
    followersCount = ownerData?.followers_count ?? 0;
    isFollowingOwner = Boolean(ownerData?.is_following);
  }

  if (isProject) {
    if (isAdminProject) {
      followersCount = ownerData?.followers_count ?? 0;
      isFollowingOwner = Boolean(ownerData?.is_following);
    } else if (customerIsAgent && customerAgentProfile && isAgentOwner) {
      followersCount = ownerData?.followers_count ?? 0;
      isFollowingOwner = Boolean(ownerData?.is_following);
    }
  }

  if (isAgent) {
    followersCount = ownerData?.followers_count ?? 0;
    isFollowingOwner = Boolean(ownerData?.is_following);
  }

  if (isAdmin) {
    followersCount = ownerData?.followers_count ?? 0;
    isFollowingOwner = Boolean(ownerData?.is_following);
  }

  const [displayFollowersCount, setDisplayFollowersCount] = useState(followersCount);

  // Re-sync when ownerData is refetched (e.g. on login/logout)
  useEffect(() => {
    setDisplayFollowersCount(followersCount);
  }, [followersCount]);

  useEffect(() => {
    if (agentIdForStories === null) return;


    fetchOwnerStories();
  }, [agentIdForStories]);

  const ownerStoryGroup = agentsStories?.find((a) => a.agent_id === agentIdForStories);
  const ownerAllStories = ownerStoryGroup
    ? [...(ownerStoryGroup.non_premium_stories || []), ...(ownerStoryGroup.premium_stories || [])]
    : [];
  // state.stories is redux-persist'd, so a returning visitor's restored values would already be populated on the client's first render while the SSR HTML (rendered with an empty store) has no story ring — a hydration mismatch on the avatar's className. Gate on rehydration so the first paint matches the server.
  const hasStories = hasRehydrated && agentIdForStories !== null && ownerAllStories.length > 0;
  const hasUnseenStory = hasRehydrated && ownerAllStories.some(
    (story) => !story.is_seen && !viewedOverrides[story.story_id]
  );

  const handleStoryRingClick = () => {
    if (hasStories) {
      dispatch(setActiveAgentId(agentIdForStories));
    }
  };

  // Verified-agent badge when owner is agent/admin and verified — reuses the app-wide agent badge so agent listings get the agent icon, not the generic user one.
  const showVerifiedBadge = isAdmin || is_verified;
  const isVerifiedAsAgent = isAgentOwner || isAdmin;
  // Agents get a rounded-lg avatar; plain/verified users keep the full circle.
  const isOwnerAgent = isAdmin || isAgent || (isProject ? (customerIsAgent && customerAgentProfile && isAgentOwner) : isAgentOwner);
  const avatarRounding = isOwnerAgent ? "rounded-lg" : "rounded-full";

  return (
    <div className="cardBg newBorder mb-7 overflow-hidden rounded-2xl">
      {/* Header */}
      <div className="primaryBackgroundBg flex items-center gap-3 p-3 sm:gap-4 sm:p-4 md:gap-6 md:p-6">
        <div
          onClick={handleStoryRingClick}
          className={`relative h-16 w-16 flex-shrink-0 ${avatarRounding} bg-white shadow-lg sm:h-20 sm:w-20 md:h-24 md:w-24 ${hasStories
            ? `p-[3px] border-[3px] ${hasUnseenStory ? "primaryBorderColor" : "border-gray-200"} cursor-pointer`
            : "border-4 border-white"
            }`}
        >
          <div className={`relative h-full w-full overflow-hidden ${avatarRounding}`}>
            <ImageWithPlaceholder
              src={profile || placeholderImage}
              className="h-full w-full object-cover"
              alt="PropertyOwner"
            />
          </div>

          {showVerifiedBadge && (
            <div className="bg-[var(--primary-sell)] absolute -bottom-4 -right-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white sm:h-6 sm:w-6 md:h-7 md:w-7">
              {isVerifiedAsAgent ? (
                <VerifiedAgentBadge width={12} height={14} color="#fff" className="sm:w-3.5 sm:h-4 md:w-4 md:h-[18px]" />
              ) : (
                <VerifiedUserBadge width={14} height={14} color="#fff" />
              )}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3 md:gap-4">
          <div className="flex min-w-0 flex-col gap-1 sm:gap-2">
            <h3 className="blackTextColor text-base font-bold sm:text-lg md:text-xl">
              {customer_name}
            </h3>
            {email && (
              <Link
                href={`mailto:${email}`}
                className="leadColor block min-w-0 flex-1 truncate text-xs font-medium sm:text-sm"
              >
                {email}
              </Link>
            )}
          </div>

          {userCurrentId !== added_by && (
            <div className="flex flex-wrap 2xl:flex-nowrap items-stretch gap-2 sm:gap-3">
              {(isAgentOwner || isAdmin) && (
                <FollowAgentButton
                  agentId={agentIdForStories}
                  currentUserId={userCurrentId}
                  initialIsFollowing={isFollowingOwner}
                  initialFollowersCount={followersCount}
                  onRequireLogin={() => setShowLoginModal(true)}
                  onFollowersCountChange={setDisplayFollowersCount}
                  className="min-h-10 justify-center text-sm sm:text-base !brandColor !bg-white border brandBorder"
                />
              )}
              {showChat &&
                (
                  <button
                    type="button"
                    onClick={handleChat}
                    className="blackTextColor flex min-h-10 items-center bg-white justify-center gap-2 rounded-lg border border-gray-900 px-3 py-2 text-sm font-medium"
                  >
                    <BiMessageSquareDetail className="h-4 w-4 flex-shrink-0" />
                    <span>{t("message")}</span>
                  </button>
                )}
            </div>
          )}
        </div>
      </div>

<<<<<<< HEAD
        {/* Address section */}
        {client_address && (
          <div
            className={`mb-2 flex items-center gap-2 border-b pb-3 ${mobile && mobile !== "null" ? "border-b-0 pb-0" : ""
              }`}
          >
            <div className="primaryBgLight flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg">
              <IoLocationOutline className="primaryColor h-5 w-5" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="blackTextColor text-sm font-semibold">
                {t("address")}
              </span>
              <p className="leadColor text-sm">{client_address}</p>
            </div>
          </div>
        )}

        {/* Call section */}
        {mobile && mobile !== "null" && (
          <div
            className={`mb-2 flex items-center gap-2 border-b pb-3 newBorderColor ${client_address && client_address !== "null"
              ? "border-b-0 pb-0"
              : ""
              }`}
          >
            <div className="primaryBgLight flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg">
              <BiPhone className="primaryColor h-5 w-5" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="blackTextColor text-sm font-semibold">
                {t("call")}
              </span>
              <Link href={`tel:${mobile}`} className="leadColor text-sm">
                {mobile}
              </Link>
            </div>
          </div>
        )}

        {/* Followers, Properties and Projects count */}
        {(displayFollowersCount > 0 ||
          total_properties > 0 ||
          total_projects > 0) && (
            <div className="w-full primaryBackgroundBg justify-self-center mb-6 flex flex-wrap sm:w-full items-center justify-center xl:gap-2 xl:w-full rounded-lg ">
              {(isAgentOwner || isAdmin || isAgent) && (
                <>
                  <div className="text-center px-2 py-2 md:py-4">
                    <div className="leadColor text-base text-nowrap">
                      {t("followers")} :{" "}
                      <span className="blackTextColor font-semibold">
                        {displayFollowersCount}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-[0.5px] sm:h-6 sm:w-2 border-b sm:border-l-2 sm:border-b-0 newBorderColor"></div>
                </>
              )}
              <div className="text-center px-2 py-2 md:py-4">
                <div className="leadColor text-base text-nowrap">
                  {t("properties")} :{" "}
                  <span className="blackTextColor font-semibold">
                    {total_properties}
                  </span>
                </div>
=======
      {/* Main content */}
      <div className="flex flex-col gap-4 p-3 pt-4 sm:gap-5 sm:p-4 sm:pt-5 md:gap-6 md:p-6 md:pt-6">
        <div className="flex flex-col gap-4 sm:gap-5 md:gap-6">
          {/* Address section */}
          {client_address && (
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="primaryBgLight08 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 md:h-12 md:w-12">
                <IoLocationOutline className="primaryColor h-5 w-5 sm:h-5 sm:w-5 md:h-6 md:w-6" />
>>>>>>> stage/pre-merge-working-tree
              </div>
              <div className="flex flex-col gap-1 sm:gap-2">
                <span className="blackTextColor text-sm font-bold sm:text-base">
                  {t("address")}
                </span>
                <p className="leadColor text-xs font-medium sm:text-sm">{client_address}</p>
              </div>
            </div>
          )}

<<<<<<< HEAD
        {/* Action buttons */}
        {userCurrentId !== added_by && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {(isAgentOwner || isAdmin || isAgent) && followTargetAgentId !== null && (
              <FollowAgentButton
                agentId={followTargetAgentId}
                currentUserId={userCurrentId}
                initialIsFollowing={isFollowingOwner}
                initialFollowersCount={followersCount}
                onRequireLogin={() => setShowLoginModal(true)}
                onFollowersCountChange={setDisplayFollowersCount}
                className="w-full flex lg:flex-1 items-center justify-center min-h-10 text-sm sm:text-base !brandColor !bg-white border brandBorder"
              />
            )}
            {/* Interest button */}

            {!isProject ? (
              interested ? (
                <button
                  className="blackBgColor w-full flex lg:flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-white xl:px-3 xl:py-2"
                  onClick={handleNotInterested}
=======
          {/* Call section */}
          {mobile && mobile !== "null" && (
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="primaryBgLight08 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 md:h-12 md:w-12">
                <BiPhone className="primaryColor h-5 w-5 sm:h-5 sm:w-5 md:h-6 md:w-6" />
              </div>
              <div className="flex flex-col gap-1 sm:gap-2">
                <span className="blackTextColor text-sm font-bold sm:text-base">
                  {t("call")}
                </span>
                <Link
                  href={`tel:${mobile}`}
                  dir="ltr"
                  className="leadColor text-xs font-medium sm:text-sm text-left rtl:text-right"
                  onClick={() =>
                    trackEvent(
                      'generate_lead',
                      { lead_source: 'tel', item_id: ownerData?.id },
                      { clarity: true }
                    )
                  }
>>>>>>> stage/pre-merge-working-tree
                >
                  {mobile}
                </Link>
              </div>
            </div>
          )}

          {/* WhatsApp section */}
          {showWhatsappButton && whatsappNumber && (
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="primaryBgLight08 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 md:h-12 md:w-12">
                <FaWhatsapp className="primaryColor h-5 w-5 sm:h-5 sm:w-5 md:h-6 md:w-6" />
              </div>
              <div className="flex flex-col gap-1 sm:gap-2">
                <span className="blackTextColor text-sm font-bold sm:text-base">
                  {t("whatsapp")}
                </span>
                <Link
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="leadColor text-xs font-medium sm:text-sm text-left rtl:text-right"
                >
                  {mobile}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Followers, Properties and Projects count */}
        {(displayFollowersCount > 0 || total_properties > 0 || total_projects > 0) && (
          <div className="primaryBackgroundBg flex items-center gap-2 rounded-lg p-2 sm:gap-3 md:gap-4">
            {(isAgentOwner || isAdmin) && (
              <>
                <div className="flex flex-1 flex-col items-center gap-1">
                  <div className="blackTextColor text-base font-bold sm:text-lg md:text-xl">{displayFollowersCount}</div>
                  <div className="leadColor text-xs font-medium sm:text-sm">{t("followers")}</div>
                </div>
                <div className="h-8 border-l newBorderColor sm:h-9 md:h-10" />
              </>
            )}
            <div className="flex flex-1 flex-col items-center gap-1">
              <div className="blackTextColor text-base font-bold sm:text-lg md:text-xl">{total_properties}</div>
              <div className="leadColor text-xs font-medium sm:text-sm">{t("properties")}</div>
            </div>
            <div className="h-8 border-l newBorderColor sm:h-9 md:h-10" />
            <div className="flex flex-1 flex-col items-center gap-1">
              <div className="blackTextColor text-base font-bold sm:text-lg md:text-xl">{total_projects}</div>
              <div className="leadColor text-xs font-medium sm:text-sm">{t("projects")}</div>
            </div>
          </div>
        )}

<<<<<<< HEAD
        {showLoginModal && (
          <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
        )}

=======
        {/* Action buttons */}
        <div className="flex flex-col gap-3 sm:gap-4">
          {userCurrentId !== added_by && (
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
              {/* Interest button */}
              {!isProject ? (
                interested ? (
                  <button
                    className="blackBgColor flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white sm:px-4 sm:py-2.5 sm:text-base"
                    onClick={handleNotInterested}
                  >
                    <IoMdThumbsUp size={20} />
                    {t("interested")}
                  </button>
                ) : (
                  <button
                    className="blackBgColor flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white sm:px-4 sm:py-2.5 sm:text-base"
                    onClick={handleInterested}
                  >
                    <BiLike size={20} />
                    {t("interest")}
                  </button>
                )
              ) : null}

              {/* View Listing button */}
              {isAgentOwner ? (<button
                className="blackTextColor flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-900 px-3 py-2 text-sm font-medium sm:px-4 sm:py-2.5 sm:text-base"
                onClick={(e) =>
                  router.push(`/agent-details/${customer_slug_id}/${(isProject && is_admin_listing === true) || added_by === 0 ? `?is_admin=true&lang=${lang}` : `?lang=${lang}`}`)
                }
              >
                {t("viewListing")}
                <FiArrowRight size={20} className="rtl:rotate-180" />
              </button>) : null}
            </div>
          )}

          {((userCurrentId && userCurrentId !== added_by && isAgentOwner && is_appointment_available) || isAdmin) && (
            <button
              className="primaryBg rounded-lg px-3 py-2 text-sm font-medium text-white sm:px-4 sm:py-2.5 sm:text-base"
              aria-label={t("scheduleAnAppointment")}
              onClick={() => setShowAppointmentModal(true)}
            >
              {t("scheduleAnAppointment")}
            </button>
          )}
        </div>
>>>>>>> stage/pre-merge-working-tree
      </div>

      {hasStories && activeAgentId === agentIdForStories && (
        <StoryViewer onRequireLogin={() => setShowLoginModal(true)} />
      )}

      {showLoginModal && (
        <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
      )}
    </div>
  );
};


export default OwnerDetailsCard;
