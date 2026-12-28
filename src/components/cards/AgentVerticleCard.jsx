import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaWhatsapp,
  FaRegCalendarAlt,
  FaRegClock,
} from "react-icons/fa";
import { useRouter } from "next/router";
import { VerifiedAgentBadge } from "@/utils/helperFunction";
import { formatTimeToAMPM } from "@/utils/appointmentHelper";
import Link from "next/link";
import { FaXTwitter, FaLinkedin } from "react-icons/fa6";
import { RiUserVoiceLine } from "react-icons/ri";
import { BiUserCheck, BiMessageSquareDetail } from "react-icons/bi";
import { useSelector, useDispatch } from "react-redux";
import { FiShare2 } from "react-icons/fi";
import { setActiveAgentId } from "@/redux/slices/storiesSlice";
import { setCacheChat } from "@/redux/slices/cacheSlice";
import StoryViewer from "@/components/stories/StoryViewer";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import LoginModal from "@/components/modal/LoginModal";
import FollowAgentButton from "@/components/agent/FollowAgentButton";
import { useState } from "react";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import AgentBannerAlt from "@/assets/AgentBannerAlt.svg";

const AgentVerticleCard = ({ agentDetails, setShowAppointmentModule, setIsShareModalOpen }) => {
  const t = useTranslation();
  const router = useRouter();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const userData = useSelector(state => state.User?.data);
  // Prefer the react-query cache (SSR prefetch, or this query auto-fetching on mount in static-export/CSR builds) so this renders correctly in server-rendered HTML, not only after Layout.jsx's Redux-dispatch effect runs post-hydration. Redux stays as a fallback for the brief window before the query resolves, since WebSetting is redux-persist'd and may already hold a usable value.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector(state => state?.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;

  // Extract data from agentDetails prop
  let {
    id,
    name,
    profile: imgSrc,
    mobile: phone,
    email,
    address,
    facebook_id,
    twitter_id,
    youtube_id,
    instagram_id,
    linkedin_id,
    is_agent_verified: isVerified,
    is_appointment_available: isAppointmentAvailable,
    country_code = "",
  } = agentDetails || {};

  let service_areas = agentDetails?.service_areas;
  let languages_spoken = agentDetails?.languages_spoken;
  let years_of_experience = agentDetails?.years_of_experience;
  let working_hours_start = agentDetails?.working_hours_start;
  let working_hours_end = agentDetails?.working_hours_end;

  if (agentDetails?.is_admin === false) {
    address = agentDetails?.agent_profile?.agent_address;
    facebook_id = agentDetails?.agent_profile?.facebook_id;
    twitter_id = agentDetails?.agent_profile?.twitter_id;
    youtube_id = agentDetails?.agent_profile?.youtube_id;
    instagram_id = agentDetails?.agent_profile?.instagram_id;
    linkedin_id = agentDetails?.agent_profile?.linkedin_id;
    country_code = agentDetails?.agent_profile?.agent_country_code;
    email = agentDetails?.agent_profile?.agent_email;
    service_areas = agentDetails?.agent_profile?.service_areas;
    languages_spoken = agentDetails?.agent_profile?.languages_spoken;
    years_of_experience = agentDetails?.agent_profile?.years_of_experience;
    working_hours_start = agentDetails?.agent_profile?.working_hours_start;
    working_hours_end = agentDetails?.agent_profile?.working_hours_end;
  }

  const bannerSrc = agentDetails?.agent_profile?.agent_banner ?? AgentBannerAlt;

  const {
    followers_count: initialFollowersCount = 0,
    is_following: initialIsFollowing = false,
  } = agentDetails || {};

  const [followersCount, setFollowersCount] = useState(initialFollowersCount);

  if (country_code && phone && !phone.startsWith("+")) {
    phone = `+${country_code}${phone}`;
  } else {
    phone = phone || null;
  }

  const showWhatsappButton = webSettings?.show_whatsapp_button === true;
  const whatsappNumber = phone && phone !== "null" ? phone.replace(/[^0-9]/g, "") : "";

  const dispatch = useDispatch();
  const { agentsStories, viewedOverrides, activeAgentId } = useSelector((state) => state.stories);
  const hasRehydrated = useHasRehydrated();

  const agentStoryGroup = agentsStories?.find((a) => a.agent_id === id);
  const agentAllStories = agentStoryGroup
    ? [...(agentStoryGroup.non_premium_stories || []), ...(agentStoryGroup.premium_stories || [])]
    : [];
  // state.stories is redux-persist'd, so a returning visitor's restored agentsStories/viewedOverrides would already be populated on the client's first render while the SSR HTML (rendered with an empty store) has no story ring — a hydration mismatch on this card's className. Gate both derivations on rehydration so the first paint matches the server, then let the real values take over.
  const hasStories = hasRehydrated && agentAllStories.length > 0;
  const hasUnseenStory = hasRehydrated && agentAllStories.some(
    (story) => !story.is_seen && !viewedOverrides[story.story_id]
  );

  const handleStoryRingClick = () => {
    if (hasStories) {
      dispatch(setActiveAgentId(id));
    }
  };

  // agent_social_media_values is keyed by the platform's fixed social_media_link_id
  // (1=Facebook, 2=Twitter/X, 3=Instagram, 4=YouTube, 5=LinkedIn) rather than a
  // named field, so it takes priority over the legacy flat *_id fields when present.
  const socialValuesById = (agentDetails?.agent_social_media_values || []).reduce((acc, item) => {
    if (item?.social_media_link_id != null && item?.url) acc[item.social_media_link_id] = item.url;
    return acc;
  }, {});

  const resolvedFacebook = socialValuesById[1] ?? facebook_id;
  const resolvedTwitter = socialValuesById[2] ?? twitter_id;
  const resolvedInstagram = socialValuesById[3] ?? instagram_id;
  const resolvedYoutube = socialValuesById[4] ?? youtube_id;
  const resolvedLinkedin = socialValuesById[5] ?? linkedin_id;

  // Create social links object from the API data
  const socialLinks = [
    {
      icon: <FaFacebookF className="h-4 w-4" />,
      link: resolvedFacebook && resolvedFacebook !== "null" ? resolvedFacebook : null,
    },
    {
      icon: <FaXTwitter className="h-4 w-4" />,
      link: resolvedTwitter && resolvedTwitter !== "null" ? resolvedTwitter : null,
    },
    {
      icon: <FaYoutube className="h-4 w-4" />,
      link: resolvedYoutube && resolvedYoutube !== "null" ? resolvedYoutube : null,
    },
    {
      icon: <FaInstagram className="h-4 w-4" />,
      link: resolvedInstagram && resolvedInstagram !== "null" ? resolvedInstagram : null,
    },
    {
      icon: <FaLinkedin className="h-4 w-4" />,
      link: resolvedLinkedin && resolvedLinkedin !== "null" ? resolvedLinkedin : null,
    },
  ];

  const handleChat = () => {
    if (!userData?.id) {
      setShowLoginModal(true);
      return;
    }
    // phone_number matches the digits-only shape get_messages returns (ChatHeader.jsx prepends the "+" itself), not the display-formatted `phone` var above.
    const phoneNumber = country_code && agentDetails?.mobile && agentDetails.mobile !== "null"
      ? `${country_code}${agentDetails.mobile}`
      : "";
    const chatData = {
      user_id: id,
      property_id: "",
      name: name,
      profile: imgSrc,
      is_agent: true,
      is_agent_verified: isVerified,
      is_admin: Boolean(agentDetails?.is_admin),
      role_context: "agent",
      receiver_role_context: agentDetails?.is_admin ? "admin" : "agent",
      has_property: false,
      is_appointment_available: Boolean(isAppointmentAvailable),
      phone_number: phoneNumber,
      date: new Date().toISOString(),
    };
    dispatch(setCacheChat(chatData));
    const lang = router?.query?.lang || "en";
    router.push(`/user/chat?userId=${id}&lang=${lang}`);
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col items-center relative">
      {/* Banner strip */}
      <div className="relative w-full h-[198px]">
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800">
          <ImageWithPlaceholder
            src={bannerSrc}
            alt={`${name || "Agent"} - Real Estate Agent`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <button
          type="button"
          onClick={() => setIsShareModalOpen && setIsShareModalOpen(true)}
          aria-label={t("share")}
          className="absolute top-3 right-3 rtl:right-auto rtl:left-3 h-9 w-9 rounded-full bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-900 flex items-center justify-center shadow-md transition-colors ring-1 ring-slate-900/5 dark:ring-white/10"
        >
          <FiShare2 className="h-4 w-4 text-slate-700 dark:text-slate-200" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-6 w-full px-4 pb-5 -mt-[88px]">
        {/* Avatar */}
        <div
          onClick={handleStoryRingClick}
          className={`relative w-[120px] h-[120px] shrink-0 ${hasStories ? "cursor-pointer" : ""}`}
        >
          <div className={`w-full h-full rounded-2xl overflow-hidden border-[3px] border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 shadow-lg ${hasStories ? `${hasUnseenStory ? "primaryBorderColor" : "ring-slate-200 dark:ring-slate-700"}` : ""}`}>
            <ImageWithPlaceholder
              src={imgSrc}
              alt={`${name || "Agent"} - Real Estate Agent`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
          {isVerified && (
            <div
              className="absolute right-0 bottom-0 translate-x-1/2 translate-y-1/2 rtl:right-auto rtl:left-0 rtl:-translate-x-1/2 w-7 h-7 rounded-full bg-[#0186d8] border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-sm"
              title={t("verified")}
            >
              <VerifiedAgentBadge width={16} height={16} color="#ffffff" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 items-start w-full">
          {/* Name + followers + buttons */}
          <div className="flex flex-col gap-4 items-center w-full">
            <div className="flex flex-col gap-2 items-center w-full">
              <h1 className="text-slate-900 dark:text-slate-100 text-xl sm:text-2xl font-bold tracking-tight text-center leading-tight">
                {name}
              </h1>
              <div className="bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-1 flex items-center gap-1.5">
                <BiUserCheck className="text-slate-600 dark:text-slate-300 h-4 w-4 shrink-0" />
                <span className="text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold">
                  {followersCount} {followersCount === 1 ? t("follower") : t("followers")}
                </span>
              </div>
            </div>

            <div className={`grid gap-3 w-full ${userData?.id !== id ? "grid-cols-2" : "grid-cols-1"}`}>
              <FollowAgentButton
                agentId={id}
                currentUserId={userData?.id}
                initialIsFollowing={initialIsFollowing}
                initialFollowersCount={initialFollowersCount}
                onRequireLogin={() => setShowLoginModal(true)}
                onFollowersCountChange={setFollowersCount}
                className="h-11 w-full justify-center primaryBg text-white text-sm sm:text-base rounded-xl shadow-sm"
              />
              {userData?.id !== id && (
                <button
                  type="button"
                  onClick={handleChat}
                  className="h-11 w-full border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold text-sm sm:text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <BiMessageSquareDetail className="h-4 w-4" />
                  {t("chat")}
                </button>
              )}
            </div>

            {userData?.id !== id && isAppointmentAvailable && (
              <button
                onClick={() => setShowAppointmentModule(true)}
                className="w-full primaryBg hover:opacity-95 text-white px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-sm"
              >
                <RiUserVoiceLine className="w-[20px] h-[20px]" />
                <span className="font-semibold text-sm sm:text-base">{t("scheduleAnAppointment")}</span>
              </button>
            )}
          </div>

          {(years_of_experience || working_hours_start || working_hours_end) && (
            <>
              <div className="w-full border-t border-slate-100 dark:border-slate-800" />
              <div className="flex flex-col gap-4 items-start w-full">
                {working_hours_start && working_hours_end && (
                  <div className="flex items-center gap-4 w-full min-w-0">
                    <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                      <FaRegClock className="primaryColor h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <span className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">{t("workingHours")}</span>
                      {/* dir="ltr" keeps the range in order — bidi otherwise reorders it around the neutral hyphen in RTL. */}
                      <span dir="ltr" className="text-slate-900 dark:text-slate-100 text-sm sm:text-base font-bold rtl:text-right">
                        {formatTimeToAMPM(working_hours_start)} - {formatTimeToAMPM(working_hours_end)}
                      </span>
                    </div>
                  </div>
                )}

                {years_of_experience ? (
                  <div className="flex items-center gap-4 w-full min-w-0">
                    <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                      <FaRegCalendarAlt className="primaryColor h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <span className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">{t("yearsOfExperience")}</span>
                      <span className="text-slate-900 dark:text-slate-100 text-sm sm:text-base font-bold">
                        {years_of_experience} {t("years")}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          )}

          {service_areas?.length > 0 && (
            <>
              <div className="w-full border-t border-slate-100 dark:border-slate-800" />
              <div className="flex flex-col gap-2 items-start w-full">
                <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("serviceAreas")}</span>
                <div className="flex flex-wrap gap-2">
                  {service_areas.map((area, index) => (
                    <span
                      key={`${area}_${index}`}
                      className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {languages_spoken?.length > 0 && (
            <>
              <div className="w-full border-t border-slate-100 dark:border-slate-800" />
              <div className="flex flex-col gap-2 items-start w-full">
                <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("languagesSpoken")}</span>
                <div className="flex flex-wrap gap-2">
                  {languages_spoken.map((language, index) => (
                    <span
                      key={`${language}_${index}`}
                      className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5"
                    >
                      {language}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {(email || (phone && phone !== "null") || (showWhatsappButton && whatsappNumber) || address) && (
            <div className="w-full border-t border-slate-100 dark:border-slate-800" />
          )}

          {/* Contact rows */}
          <div className="flex flex-col gap-4 items-start w-full">
            {!userData?.id ? (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-4 w-full min-w-0 text-left rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
              >
                <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                  <FaPhoneAlt className="primaryColor h-5 w-5" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("contactDetails") || "Contact Details"}</span>
                  <span className="primaryColor text-xs sm:text-sm font-semibold">
                    {t("loginToViewContact") || "Login to view contact"}
                  </span>
                </div>
              </button>
            ) : (
              <>
                {email && (
                  <div className="flex items-center gap-4 w-full min-w-0">
                    <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                      <FaEnvelope className="primaryColor h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("email")}</span>
                      <Link
                        href={`mailto:${email}`}
                        className="text-slate-600 dark:text-slate-300 text-sm sm:text-base font-medium hover:underline truncate"
                      >
                        {email}
                      </Link>
                    </div>
                  </div>
                )}

                {phone && phone !== "null" && (
                  <div className="flex items-center gap-4 w-full min-w-0">
                    <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                      <FaPhoneAlt className="primaryColor h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("call")}</span>
                      <Link
                        href={`tel:${phone}`}
                        dir="ltr"
                        className="text-slate-600 dark:text-slate-300 text-sm sm:text-base font-medium hover:underline truncate text-left rtl:text-right"
                      >
                        {phone}
                      </Link>
                    </div>
                  </div>
                )}

                {showWhatsappButton && whatsappNumber && (
                  <div className="flex items-center gap-4 w-full min-w-0">
                    <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                      <FaWhatsapp className="primaryColor h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("whatsapp")}</span>
                      <Link
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="text-slate-600 dark:text-slate-300 text-sm sm:text-base font-medium hover:underline truncate text-left rtl:text-right"
                      >
                        {phone}
                      </Link>
                    </div>
                  </div>
                )}
              </>
            )}

            {address && (
              <div className="flex items-start gap-4 w-full min-w-0">
                <div className="primaryBgLight08 dark:bg-primary/15 flex items-center justify-center p-3 rounded-xl shrink-0">
                  <FaMapMarkerAlt className="primaryColor h-5 w-5" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <span className="text-slate-900 dark:text-slate-100 font-bold text-sm sm:text-base">{t("location")}</span>
                  <span className="text-slate-600 dark:text-slate-300 text-sm sm:text-base font-medium" title={address}>
                    {address}
                  </span>
                </div>
              </div>
            )}
          </div>

          {socialLinks.some((link) => link.link) && (
            <div className="w-full border-t border-slate-100 dark:border-slate-800" />
          )}

          {/* Footer: socials */}
          <div className="flex flex-col gap-6 items-start w-full">
            {socialLinks.some((link) => link.link) && (
              <div className="flex items-center justify-center gap-3 w-full">
                {socialLinks.map((link, index) => {
                  if (!link.link) return null;
                  return (
                    <Link
                      href={link.link}
                      key={index}
                      target="_blank" rel="noopener noreferrer"
                      className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
                    >
                      {link.icon}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {showLoginModal && (
        <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
      )}
      {activeAgentId === id && (
        <StoryViewer onRequireLogin={() => setShowLoginModal(true)} />
      )}
    </div>
  );
};

export default AgentVerticleCard;
