import { useState, useEffect } from "react";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import {
  FaFacebookF,
  FaInstagram, FaYoutube,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaWhatsapp
} from "react-icons/fa";
import { VerifiedAgentBadge } from "@/utils/helperFunction";
import Link from "next/link";
import { FaXTwitter, FaLinkedin } from "react-icons/fa6";
import { RiUserVoiceLine } from "react-icons/ri";
import { BiGroup } from "react-icons/bi";
import { useSelector, useDispatch } from "react-redux";
import { FiShare2 } from "react-icons/fi";
import FollowAgentButton from "@/components/agent/FollowAgentButton";
import { setActiveAgentId } from "@/redux/slices/storiesSlice";
import StoryViewer from "@/components/stories/StoryViewer";
import LoginModal from "@/components/modal/LoginModal";

const AgentHorizontalCard = ({ agentDetails, isFeatureAvailable = false, setShowAppointmentModule, setIsShareModalOpen }) => {
  const t = useTranslation();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const userData = useSelector(state => state.User?.data);
  const webSettings = useSelector(state => state?.WebSetting?.data);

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

  if (agentDetails?.is_admin === false) {
    address = agentDetails?.agent_profile?.agent_address;
    facebook_id = agentDetails?.agent_profile?.facebook_id;
    twitter_id = agentDetails?.agent_profile?.twitter_id;
    youtube_id = agentDetails?.agent_profile?.youtube_id;
    instagram_id = agentDetails?.agent_profile?.instagram_id;
    linkedin_id = agentDetails?.agent_profile?.linkedin_id;
    country_code = agentDetails?.agent_profile?.agent_country_code;
    email = agentDetails?.agent_profile?.agent_email;
  }

  const initialFollowersCount = Number(agentDetails?.followers_count || 0);
  const initialIsFollowing = Boolean(agentDetails?.is_following);
  const [followersCount, setFollowersCount] = useState(initialFollowersCount);

  useEffect(() => {
    setFollowersCount(Number(agentDetails?.followers_count || 0));
  }, [agentDetails?.followers_count]);



  if (country_code && phone && !phone.startsWith("+")) {
    phone = `+${country_code}${phone}`;
  } else {
    phone = phone || null;
  }

  const showWhatsappButton = webSettings?.show_whatsapp_button === true;
  const whatsappNumber = phone && phone !== "null" ? phone.replace(/[^0-9]/g, "") : "";

  const dispatch = useDispatch();
  const { agentsStories, viewedOverrides, activeAgentId } = useSelector((state) => state.stories);

  const agentStoryGroup = agentsStories?.find((a) => a.agent_id === id);
  const agentAllStories = agentStoryGroup
    ? [...(agentStoryGroup.non_premium_stories || []), ...(agentStoryGroup.premium_stories || [])]
    : [];
  const hasStories = agentAllStories.length > 0;
  const hasUnseenStory = agentAllStories.some(
    (story) => !story.is_seen && !viewedOverrides[story.story_id]
  );

  const handleStoryRingClick = () => {
    if (hasStories) {
      dispatch(setActiveAgentId(id));
    }
  };

  // Create social links object from the API data
  const socialLinks = [
    {
      icon: <FaFacebookF className="h-4 w-4" />,
      link: facebook_id && facebook_id !== "null" ? facebook_id : null,
    },
    {
      icon: <FaXTwitter className="h-4 w-4" />,
      link: twitter_id && twitter_id !== "null" ? twitter_id : null,
    },
    {
      icon: <FaYoutube className="h-4 w-4" />,
      link: youtube_id && youtube_id !== "null" ? youtube_id : null,
    },
    {
      icon: <FaInstagram className="h-4 w-4" />,
      link: instagram_id && instagram_id !== "null" ? instagram_id : null,
    },
    {
      icon: <FaLinkedin className="h-4 w-4" />,
      link: linkedin_id && linkedin_id !== "null" ? linkedin_id : null,
    },
  ];

  const renderSocialLinks = () => {
    if (socialLinks.length === 0) return null;
    return (
      <div className="flex items-center gap-3">
        {socialLinks.map((link, index) => {
          if (!link.link) return null;
          return (
            <Link
              href={link.link}
              key={index}
              target="_blank" rel="noopener noreferrer"
              className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white hover:cursor-pointer"
            >
              {link.icon}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-sm p-4 sm:p-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-stretch">
        {/* Agent Image Section */}
        <div
          onClick={handleStoryRingClick}
          className={`h-full w-full md:max-h-[304px] md:max-w-[304px] rounded-2xl flex-shrink-0 relative ${
            hasStories
              ? `p-[3px] border-[3px] bg-white dark:bg-slate-900 ${hasUnseenStory ? "primaryBorderColor" : "border-slate-200 dark:border-slate-700"} cursor-pointer`
              : ""
          }`}
        >
          <div className="relative w-full h-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
            <ImageWithPlaceholder
              src={imgSrc}
              alt={`${name} - Real Estate Agent`}
              className="w-full h-full md:aspect-square object-cover"
              loading="lazy"
            />
          </div>
        </div>

        {/* Agent Details Section */}
        <div className="flex w-full flex-1 flex-col justify-between">
          <div className="w-full">
            {/* Header Section: Name, Follower Pill, Follow Button and Share Button */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 w-full pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-slate-900 dark:text-slate-100 text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
                  {name}
                  {isVerified && <VerifiedAgentBadge width={22} height={22} color={webSettings?.system_color} />}
                </h2>
                <div className="primaryBgLight12 dark:bg-primary/15 rounded-lg px-2.5 py-1 flex items-center gap-1 shrink-0">
                  <BiGroup className="w-4 h-4 primaryColor flex-shrink-0" />
                  <span className="text-xs font-semibold primaryColor leading-tight whitespace-nowrap">
                    {followersCount} {followersCount === 1 ? t("follower") : t("followers")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <FollowAgentButton
                  agentId={agentDetails?.is_admin ? 0 : id}
                  currentUserId={userData?.id}
                  initialIsFollowing={initialIsFollowing}
                  initialFollowersCount={initialFollowersCount}
                  onRequireLogin={() => setShowLoginModal(true)}
                  onFollowersCountChange={setFollowersCount}
                  className="px-3 py-1.5 text-xs sm:text-sm"
                />
                <button
                  onClick={() => setIsShareModalOpen && setIsShareModalOpen(true)}
                  className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 transition-colors duration-200"
                >
                  <FiShare2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  <span className="text-sm font-medium">{t("share")}</span>
                </button>
              </div>
            </div>


            {/* Separator */}
            <div className="w-full border-b border-slate-100 dark:border-slate-800 mb-4" />

            {/* Contact Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {!userData?.id ? (
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-3 min-w-0 text-left rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <div className="primaryBgLight dark:bg-primary/15 flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl">
                    <FaPhoneAlt className="primaryColor h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm">{t("contactDetails") || "Contact Details"}</span>
                    <span className="primaryColor text-xs sm:text-sm font-semibold truncate">
                      {t("loginToViewContact") || "Login to view contact"}
                    </span>
                  </div>
                </button>
              ) : (
                <>
                  {/* Email */}
                  {email && (
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="primaryBgLight dark:bg-primary/15 flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl">
                        <FaEnvelope className="primaryColor h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm">{t("email")}</span>
                        <Link
                          href={`mailto:${email}`}
                          className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium hover:underline truncate"
                        >
                          {email}
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Phone */}
                  {phone && phone !== "null" && (
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="primaryBgLight dark:bg-primary/15 flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl">
                        <FaPhoneAlt className="primaryColor h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm">{t("call")}</span>
                        <Link
                          href={`tel:${phone}`}
                          className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium hover:underline truncate"
                        >
                          {phone}
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* WhatsApp */}
                  {showWhatsappButton && whatsappNumber && (
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="primaryBgLight dark:bg-primary/15 flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl">
                        <FaWhatsapp className="primaryColor h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm">{t("whatsapp")}</span>
                        <Link
                          href={`https://wa.me/${whatsappNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium hover:underline truncate"
                        >
                          {phone}
                        </Link>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Address */}
              {address && (
                <div className="flex items-center gap-3 min-w-0">
                  <div className="primaryBgLight dark:bg-primary/15 flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl">
                    <FaMapMarkerAlt className="primaryColor h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm">{t("address")}</span>
                    <span className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium truncate" title={address}>
                      {address}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Section */}
          <div className={`flex flex-wrap items-center w-full gap-4 mt-6 border-t border-slate-100 dark:border-slate-800 pt-4 ${socialLinks.some((link) => link.link) ? "justify-center sm:justify-between" : "justify-end"}`}>
            {/* Social Media Links */}
            {socialLinks.some((link) => link.link) ? (
              <div className="flex items-center gap-3">
                {renderSocialLinks()}
              </div>
            ) : <div />}

            {userData?.id !== id && isAppointmentAvailable ? (
              <button
                onClick={() => setShowAppointmentModule(true)}
                className="flex primaryBg hover:opacity-95 text-white px-5 py-2.5 rounded-xl items-center gap-2 transition-all duration-200 flex-shrink-0 w-full sm:w-auto justify-center shadow-sm"
              >
                <RiUserVoiceLine className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-semibold text-sm sm:text-base">{t("scheduleAnAppointment")}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>


      {activeAgentId === id && (
        <StoryViewer onRequireLogin={() => setShowLoginModal(true)} />
      )}


      {showLoginModal && (
        <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
      )}
    </div>
  );
};


export default AgentHorizontalCard;
