<<<<<<< HEAD
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { useTranslation } from '../context/TranslationContext';
import { FaFacebookF, FaYoutube } from 'react-icons/fa';
import { AiFillInstagram } from 'react-icons/ai';
import { FaXTwitter, FaLinkedin } from 'react-icons/fa6';
import { BiGroup } from 'react-icons/bi';
import { FiUserCheck, FiUserPlus } from 'react-icons/fi';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { VerifiedAgentBadge } from '@/utils/helperFunction';
import { useSelector } from 'react-redux';
import { useFollowAgent } from '@/hooks/useFollowAgent';
import LoginModal from '@/components/modal/LoginModal';

=======
"use client";
>>>>>>> stage/pre-merge-working-tree

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import { VerifiedAgentBadge, showLoginSwal } from "@/utils/helperFunction";
import { setCacheChat } from "@/redux/slices/cacheSlice";
import { useFollowAgent } from "@/hooks/useFollowAgent";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import toast from "react-hot-toast";
import LoginModal from "@/components/modal/LoginModal";
import { AppointmentScheduleModal } from "../appointment-modal";
import { BiGroup, BiMessageSquareDetail, BiCalendarCheck, BiPhone } from "react-icons/bi";
import { FiUserPlus, FiUserCheck } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

const AgentProfileCard = ({ agent, variant = "grid", showChatAppointment = true }) => {
    const t = useTranslation();
    const router = useRouter();
<<<<<<< HEAD
    const webSettings = useSelector((state) => state?.WebSetting?.data);
    const userData = useSelector((state) => state.User?.data);
    const [showLoginModal, setShowLoginModal] = useState(false);
=======
    const dispatch = useDispatch();
    const userData = useSelector((state) => state.User?.data);
    const webSettingsQuery = useQuery(webSettingsQueryDef());
    const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
    const webSettings = webSettingsQuery.data || webSettingsFromRedux;
    const [showLoginModal, setShowLoginModal] = useState(false);
    // Same property-selection → time-selection → overview flow as AgentDetails.jsx
    const [showAppointmentModal, setShowAppointmentModal] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const isBookingFromProperty = false;
>>>>>>> stage/pre-merge-working-tree

    const [hasMounted, setHasMounted] = useState(false);
    useEffect(() => {
        setHasMounted(true);
    }, []);
<<<<<<< HEAD

    const agentId = agent?.is_admin ? 0 : agent?.id;
    const isOwnProfile = hasMounted && (
        userData?.slug_id && agent?.slug_id
            ? userData.slug_id === agent.slug_id
            : userData?.id != null && Number(userData.id) === Number(agent?.id)
    );

    const initialIsFollowing = Boolean(agent?.is_following);
    const initialFollowersCount = Number(agent?.followers_count || 0);

    const { isFollowing, followersCount, toggle: toggleFollow, isLoading: isFollowLoading } = useFollowAgent(agentId, {
        initialIsFollowing,
        initialFollowersCount,
        onRequireLogin: () => setShowLoginModal(true),
    });

    const handleFollowClick = (e) => {
        e.stopPropagation();
        toggleFollow();
    };

    const socialMediaLinks = [
        { name: "Facebook", icon: "facebook", url: agent?.agent_profile?.facebook_id },
        { name: "Instagram", icon: "instagram", url: agent?.agent_profile?.instagram_id },
        { name: "Twitter", icon: "twitter", url: agent?.agent_profile?.twitter_id },
        { name: "LinkedIn", icon: "linkedin", url: agent?.agent_profile?.linkedin_id },
        { name: "YouTube", icon: "youtube", url: agent?.agent_profile?.youtube_id },
    ];

    const hasAtLeastOneSocialLink = socialMediaLinks.some(link => !!link.url);
    const visibleSocialLinks = socialMediaLinks.filter(link => !!link.url);
=======

    const isListView = variant === "list";
    const agentId = agent?.id;
    // Admins and customers/agents live in separate DB tables with their own id sequences,
    // so a numeric id match can false-positive (e.g. admin id 1 colliding with customer id 1).
    // slug_id is unique across both, so prefer it whenever both sides have one.
    const isOwnProfile = hasMounted && (
        userData?.slug_id && agent?.slug_id
            ? userData.slug_id === agent.slug_id
            : userData?.id != null && Number(userData.id) === Number(agentId)
    );

    const { isFollowing, followersCount, toggle: toggleFollow, isLoading: isFollowLoading } = useFollowAgent(agentId, {
        initialIsFollowing: agent?.is_following,
        initialFollowersCount: agent?.followers_count,
        onRequireLogin: () => setShowLoginModal(true),
    });

    const bannerSrc = agent?.agent_profile?.agent_banner || agent?.agent_banner || agent?.banner || "";
    const hasBanner = Boolean(bannerSrc);
    const isVerified = agent?.is_agent_verified || agent?.is_admin;

    // Second action button falls back from Appointment -> WhatsApp -> Call depending on
    // is_appointment_available and the admin-controlled "show WhatsApp button" web setting.
    const agentMobile = agent?.agent_profile?.agent_mobile;
    const agentCountryCode = agent?.agent_profile?.agent_country_code;
    const hasAgentPhone = Boolean(agentMobile && agentMobile !== "null" && agentCountryCode);
    const showWhatsappButton = webSettings?.show_whatsapp_button === true;
    const whatsappNumber = hasAgentPhone ? `${agentCountryCode}${agentMobile}`.replace(/[^0-9]/g, "") : "";
    const callNumber = hasAgentPhone ? `+${agentCountryCode}${agentMobile}` : "";
    const isAppointmentAvailable = Boolean(agent?.is_appointment_available);
    const secondButtonMode = isAppointmentAvailable
        ? "appointment"
        : showWhatsappButton && whatsappNumber
            ? "whatsapp"
            : callNumber
                ? "call"
                : null;
>>>>>>> stage/pre-merge-working-tree

    const handleCardClick = () => {
        if (!agent) return;
        router.push(`/agent-details/${agent?.slug_id || agent?.id}${agent?.is_admin ? "?is_admin=true" : ""}`);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCardClick();
        }
    };

    const handleFollowClick = (e) => {
        e.stopPropagation();
        toggleFollow();
    };

    const handleChat = (e) => {
        e.stopPropagation();
        if (!userData?.id) {
            setShowLoginModal(true);
            return;
        }
        if (isOwnProfile) {
            toast.error(t("cannotMessageYourself"));
            return;
        }
        // agent_mobile/agent_country_code sit nested under agent_profile — same shape OwnerDetailsCard/AgentVerticleCard read for call/WhatsApp. Concatenated with no separator to match the `phone_number` shape get_messages returns (ChatHeader.jsx prepends the "+" itself).
        const agentMobile = agent?.agent_profile?.agent_mobile;
        const agentCountryCode = agent?.agent_profile?.agent_country_code;
        const phoneNumber = agentMobile && agentMobile !== "null" && agentCountryCode
            ? `${agentCountryCode}${agentMobile}`
            : "";
        const chatData = {
            user_id: agentId,
            property_id: "",
            name: agent?.name,
            profile: agent?.profile,
            is_agent: true,
            is_agent_verified: isVerified,
            is_admin: Boolean(agent?.is_admin),
            role_context: "agent",
            receiver_role_context: agent?.is_admin ? "admin" : "agent",
            has_property: false,
            is_appointment_available: Boolean(agent?.is_appointment_available),
            phone_number: phoneNumber,
            date: new Date().toISOString(),
        };
        dispatch(setCacheChat(chatData));
        const lang = router?.query?.lang || "en";
        router.push(`/user/chat?userId=${agentId}&lang=${lang}`);
    };

    const handleNextStep = () => {
        if (currentStep < 3) setCurrentStep(currentStep + 1);
    };

    const handlePrevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const handleBookingStep = (step) => {
        setCurrentStep(step);
    };

    const handleCloseAppointmentModal = () => {
        setShowAppointmentModal(false);
        setCurrentStep(1);
    };

    const handleAppointmentClick = (e) => {
        e.stopPropagation();
        if (!userData?.id) {
            return showLoginSwal(
                "oops",
                "plzLogFirsttoAccess",
                () => setShowLoginModal(true),
                t
            );
        }
        if (isOwnProfile) {
            toast.error(t("cannotBookAppointmentWithYourself"));
            return;
        }
        setCurrentStep(1);
        setShowAppointmentModal(true);
    };

    const handleSecondaryContactClick = (e) => {
        e.stopPropagation();
        if (!userData?.id) {
            setShowLoginModal(true);
            return;
        }
        if (isOwnProfile) {
            toast.error(t("cannotContactYourself"));
            return;
        }
        if (secondButtonMode === "whatsapp") {
            window.open(`https://wa.me/${whatsappNumber}`, "_blank", "noopener,noreferrer");
        } else if (secondButtonMode === "call") {
            window.location.href = `tel:${callNumber}`;
        }
    };

    const followButton = !isOwnProfile && agentId != null && (
        <button
            type="button"
            onClick={handleFollowClick}
            disabled={isFollowLoading}
            aria-label={isFollowing ? t("unfollow") : t("follow")}
            title={isFollowing ? t("unfollow") : t("follow")}
            className="group absolute top-2 right-2 rtl:right-auto rtl:left-2 h-8 rounded-lg bg-black/80 sm:hover:bg-black flex items-center px-2 overflow-hidden z-10 transition-colors disabled:opacity-60"
        >
            {/* Hover-reveal text is desktop-only (sm:) — on touch devices :hover sticks after a
                tap with no real mouse to move away, leaving the pill stuck expanded. */}
            <span className="flex items-center gap-0 sm:group-hover:gap-1 transition-all duration-500 ease-in-out">
                {isFollowing ? (
                    <FiUserCheck className="w-4 h-4 text-white shrink-0" />
                ) : (
                    <FiUserPlus className="w-4 h-4 text-white shrink-0" />
                )}
                <span className="max-w-0 sm:group-hover:max-w-[100px] opacity-0 sm:group-hover:opacity-100 overflow-hidden whitespace-nowrap text-xs font-medium text-white transition-all duration-300 ease-in-out">
                    {isFollowing ? t("unfollow") : t("follow")}
                </span>
            </span>
        </button>
    );

    // List view's follow button sits statically in the card's own padding, not overlaid on
    // the photo, but keeps the same hover-reveal pill behavior as the grid's followButton.
    const listFollowButton = !isOwnProfile && agentId != null && (
        <button
            type="button"
            onClick={handleFollowClick}
            disabled={isFollowLoading}
            aria-label={isFollowing ? t("unfollow") : t("follow")}
            title={isFollowing ? t("unfollow") : t("follow")}
            className="group h-9 rounded-lg bg-black/80 sm:hover:bg-black flex items-center px-2 overflow-hidden shrink-0 self-start z-10 transition-colors disabled:opacity-60"
        >
            {/* Hover-reveal text is desktop-only (sm:) — on touch devices :hover sticks after a
                tap with no real mouse to move away, leaving the pill stuck expanded. */}
            <span className="flex items-center gap-0 sm:group-hover:gap-1 transition-all duration-500 ease-in-out">
                {isFollowing ? (
                    <FiUserCheck className="w-4 h-4 text-white shrink-0" />
                ) : (
                    <FiUserPlus className="w-4 h-4 text-white shrink-0" />
                )}
                <span className="max-w-0 sm:group-hover:max-w-[100px] opacity-0 sm:group-hover:opacity-100 overflow-hidden whitespace-nowrap text-xs font-medium text-white transition-all duration-300 ease-in-out">
                    {isFollowing ? t("unfollow") : t("follow")}
                </span>
            </span>
        </button>
    );

    const nameAndEmail = (
        <div className="w-full flex flex-col gap-1 items-start text-start">
            <h3 className={`font-bold brandColor truncate w-full leading-snug ${isListView ? "text-lg sm:text-xl" : "text-base"}`}>
                {agent?.name}
            </h3>
            <p className="text-sm font-medium leadColor truncate w-full leading-normal">
                {agent?.email}
            </p>
        </div>
    );

    {/* List view is squeezed into a narrow right-hand column next to a fixed-width photo, so
        its stats/buttons rows stack in a column below sm — grid view has a full-width card and
        keeps its row layout at every size. */}
    const statsRow = (
        <div className={`w-full primaryBackgroundBg rounded-lg flex ${isListView ? "flex-col xl:flex-row" : "items-stretch"}`}>
            <div className="flex-1 min-w-0 flex items-center justify-center gap-1 px-3 py-2.5 text-sm font-medium leadColor text-center">
                <span>{t("properties")}</span>
                <span>:</span>
                <span className="font-medium">{agent?.total_properties ?? 0}</span>
            </div>
            <div className={isListView ? "border-t xl:border-t-0 xl:border-l newBorderColor" : "border-l newBorderColor"} />
            <div className="flex-1 min-w-0 flex items-center justify-center gap-1 px-3 py-2.5 text-sm font-medium leadColor text-center">
                <span>{t("projects")}</span>
                <span>:</span>
                <span className="font-medium">{agent?.total_projects ?? 0}</span>
            </div>
        </div>
    );

    const actionButtons = showChatAppointment && (
        <div className={`w-full flex gap-2 ${isListView ? "flex-col 2xl:flex-row items-stretch 2xl:items-center" : "items-center"}`}>
            <button
                type="button"
                onClick={handleChat}
                className={`${isListView ? "w-full 2xl:flex-1" : "flex-1"} h-10 shrink-0 primaryBg hover:opacity-95 text-white rounded-lg flex items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap transition-opacity`}
            >
                <BiMessageSquareDetail className="w-4 h-4" />
                {t("chatNow")}
            </button>
            {secondButtonMode === "appointment" && (
                <button
                    type="button"
                    onClick={handleAppointmentClick}
                    className={`${isListView ? "w-full 2xl:flex-1" : "flex-1"} h-10 shrink-0 border-[1.5px] brandBorder rounded-lg flex items-center justify-center gap-1.5 text-sm font-medium brandColor hover:bg-gray-50 whitespace-nowrap`}
                >
                    <BiCalendarCheck className="w-4 h-4" />
                    {isListView ? t("bookAppointment") : t("appointment")}
                </button>
            )}
            {secondButtonMode === "whatsapp" && (
                <button
                    type="button"
                    onClick={handleSecondaryContactClick}
                    className={`${isListView ? "w-full 2xl:flex-1" : "flex-1"} h-10 shrink-0 border-[1.5px] brandBorder rounded-lg flex items-center justify-center gap-1.5 text-sm font-medium brandColor hover:bg-gray-50 whitespace-nowrap`}
                >
                    <FaWhatsapp className="w-4 h-4" />
                    {t("whatsapp")}
                </button>
            )}
            {secondButtonMode === "call" && (
                <button
                    type="button"
                    onClick={handleSecondaryContactClick}
                    className={`${isListView ? "w-full 2xl:flex-1" : "flex-1"} h-10 shrink-0 border-[1.5px] brandBorder rounded-lg flex items-center justify-center gap-1.5 text-sm font-medium brandColor hover:bg-gray-50 whitespace-nowrap`}
                >
                    <BiPhone className="w-4 h-4" />
                    {t("call")}
                </button>
            )}
        </div>
    );

    const loginModal = showLoginModal && (
        <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
    );

    const appointmentModal = showAppointmentModal && (
        <div onClick={(e) => e.stopPropagation()}>
            <AppointmentScheduleModal
                isOpen={showAppointmentModal}
                onClose={handleCloseAppointmentModal}
                onContinue={handleNextStep}
                handlePrev={handlePrevStep}
                totalSteps={3}
                isBookingFromProperty={isBookingFromProperty}
                currentStep={currentStep}
                agentDetails={agent}
                handleBookingStep={handleBookingStep}
            />
        </div>
    );

    if (isListView) {
        return (
            <div
                onClick={handleCardClick}
                onKeyDown={handleKeyDown}
                tabIndex={0}
                role="button"
                aria-label={`View ${agent?.name || "Agent"} profile`}
                className="w-full bg-white rounded-2xl newBorder p-3 flex items-stretch gap-3 sm:gap-4 relative cursor-pointer"
            >
                {/* Agent Photo — stretches to match the content column's height (not a fixed square) */}
                <div className="relative w-24 xs:w-28 sm:w-[217px] shrink-0">
                    <div className="w-full h-full rounded-xl overflow-hidden bg-white">
                        <ImageWithPlaceholder
                            src={agent?.profile}
                            width={217}
                            height={217}
                            alt={agent?.name || "Agent Profile"}
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    </div>
                    {isVerified && (
                        <div
                            className="absolute -bottom-1 -right-1 rtl:right-auto rtl:-left-1 w-6 h-6 rounded-full primarySellColorBg border-2 border-white flex items-center justify-center"
                            title={t("verified")}
                        >
                            <VerifiedAgentBadge color="#ffffff" width={12} height={12} />
                        </div>
                    )}
                </div>

                {/* Agent Info & Actions */}
                <div className="flex-1 min-w-0 self-stretch flex flex-col justify-between gap-2">
                    {/* Followers + Follow button — in-flow, not absolute, so it can never
                        overlap content below it regardless of how tall the card grows. */}
                    <div className="flex items-center justify-between gap-2">
                        <div className="primaryBgLight12 rounded-lg px-3 py-1.5 flex items-center gap-1 min-w-0 shrink-0">
                            <BiGroup className="w-4 h-4 primaryColor flex-shrink-0" />
                            <span className="text-xs font-semibold primaryColor leading-tight whitespace-nowrap">
                                {followersCount} {followersCount === 1 ? t("follower") : t("followers")}
                            </span>
                        </div>
                        {listFollowButton}
                    </div>

                    {nameAndEmail}
                    {statsRow}
                    {actionButtons}
                </div>

                {loginModal}
                {appointmentModal}
            </div>
        );
    }

    return (
        <div
            onClick={handleCardClick}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="button"
            aria-label={`View ${agent?.name || "Agent"} profile`}
            className="w-full bg-white rounded-2xl newBorder overflow-hidden flex flex-col relative cursor-pointer"
        >
            {/* Banner */}
            <div className="relative w-full aspect-[308/158]">
                <div className={`absolute inset-0 ${hasBanner ? "" : "primaryBgLight12"}`}>
                    <ImageWithPlaceholder
                        src={bannerSrc}
                        width={308}
                        height={158}
                        alt={agent?.name || "Agent Banner"}
                        className={`w-full h-full ${hasBanner ? "object-cover" : "object-contain"}`}
                        loading="lazy"
                    />
<<<<<<< HEAD

                    {/* Verified badge */}
                    {agent?.is_agent_verified && (
                        <div className="absolute top-6 left-6 rtl:right-6 bg-white text-black text-sm font-medium rounded-md px-2 py-1 flex w-fit items-center gap-1 z-10">
                            <VerifiedAgentBadge color={webSettings?.system_color} width={18} height={18} />
                            {t("verified")}
                        </div>
                    )}

                    {/* Follow button on image */}
                    {!isOwnProfile && agentId != null && (
                        <button
                            type="button"
                            onClick={handleFollowClick}
                            disabled={isFollowLoading}
                            aria-label={isFollowing ? t("unfollow") : t("follow")}
                            title={isFollowing ? t("unfollow") : t("follow")}
                            className="group absolute top-6 right-6 rtl:right-auto rtl:left-6 h-8 rounded-lg bg-black/80 sm:hover:bg-black flex items-center px-2 overflow-hidden z-10 transition-colors disabled:opacity-60"
                        >
                            <span className="flex items-center gap-0 sm:group-hover:gap-1 transition-all duration-500 ease-in-out">
                                {isFollowing ? (
                                    <FiUserCheck className="w-4 h-4 text-white shrink-0" />
                                ) : (
                                    <FiUserPlus className="w-4 h-4 text-white shrink-0" />
                                )}
                                <span className="max-w-0 sm:group-hover:max-w-[100px] opacity-0 sm:group-hover:opacity-100 overflow-hidden whitespace-nowrap text-xs font-medium text-white transition-all duration-300 ease-in-out">
                                    {isFollowing ? t("unfollow") : t("follow")}
                                </span>
                            </span>
                        </button>
                    )}


                    {/* Social Media icons */}
                    {hasAtLeastOneSocialLink && (
                        <div className="absolute left-4 right-4 bottom-[-40px] group-hover:bottom-0 opacity-0 group-hover:opacity-100 bg-black rounded-b-lg h-10 flex items-center justify-around gap-2 px-2 transition-all duration-500 ease-in-out z-20">
                            {visibleSocialLinks.map((link, idx) => {
                                return (
                                    <React.Fragment key={link.name}>
                                        <Link
                                            href={link.url}
                                            target="_blank"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.stopPropagation();
                                                }
                                            }}
                                            rel="noopener noreferrer"
                                            className="text-white transition-transform duration-300"
                                            aria-label={`${link.name} - ${agent?.name}`}
                                        >
                                            {getIcon(link.icon)}
                                            <span className="sr-only">{link.name}</span>
                                        </Link>
                                        {visibleSocialLinks.length - 1 > idx && <span className='border-l leadBorderColor h-4' />}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Agent info */}
                <div className="p-4 lg:p-3">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="text-lg font-bold text-gray-800 line-clamp-1">{agent?.name}</h3>
                        <div className="primaryBgLight12 rounded-lg px-2 py-0.5 flex items-center gap-1 shrink-0">
                            <BiGroup className="w-3.5 h-3.5 primaryColor flex-shrink-0" />
                            <span className="text-xs font-semibold primaryColor leading-tight whitespace-nowrap">
                                {followersCount} {followersCount === 1 ? t("follower") : t("followers")}
                            </span>
                        </div>
                    </div>
                    <p className="mb-4 truncate text-sm text-gray-500">{agent?.email}</p>

                    <div className="flex flex-col items-center justify-evenly gap-2 border border-gray-100 rounded-lg p-3 xl:p-2 primaryBackgroundBg">
                        <div className="text-center flex items-center justify-center">
                            <p className="text-base font-medium leadColor">{t("properties")}:</p>
                            <p className="text-base font-medium leadColor ml-1">{agent?.property_count}</p>
                        </div>
                        <div className='w-full h-[0.5px] newBorder' />
                        <div className="text-center flex items-center justify-center">
                            <p className="text-base font-medium leadColor">{t("projects")}:</p>
                            <p className="text-base font-medium leadColor ml-1">{agent?.projects_count}</p>
                        </div>
                    </div>
                </div>
            </div>

            {showLoginModal && (
                <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
            )}
=======
                </div>
            </div>

            {/* Agent Info & Stats */}
            <div className="px-4 pb-4 -mt-10 flex flex-col gap-3">
                {/* Avatar + Follower Pill */}
                <div className="flex items-end justify-between">
                    <div className="relative w-20 h-20 shrink-0 z-10">
                        <div className="w-full h-full rounded-2xl border-2 border-white overflow-hidden">
                            <ImageWithPlaceholder
                                src={agent?.profile}
                                width={80}
                                height={80}
                                alt={agent?.name || "Agent Profile"}
                                className="w-full h-full object-cover"
                                loading="lazy"
                            />
                        </div>

                        {/* Verified Badge — centered, straddling the photo's bottom edge */}
                        {isVerified && (
                            <div
                                className="absolute -bottom-1 -right-1 rtl:right-auto rtl:left-0 w-6 h-6 rounded-full primarySellColorBg border-2 border-white flex items-center justify-center"
                                title={t("verified")}
                            >
                                <VerifiedAgentBadge color="#ffffff" width={12} height={12} />
                            </div>
                        )}
                    </div>

                    {/* Follower Pill */}
                    <div className="mb-1 primaryBgLight12 rounded-lg px-3 py-1.5 flex items-center gap-1 shrink-0 z-10">
                        <BiGroup className="w-4 h-4 primaryColor flex-shrink-0" />
                        <span className="text-xs font-semibold primaryColor leading-tight whitespace-nowrap">
                            {followersCount} {followersCount === 1 ? t("follower") : t("followers")}
                        </span>
                    </div>
                </div>

                {nameAndEmail}
                {statsRow}
                {actionButtons}
            </div>

            {followButton}
            {loginModal}
            {appointmentModal}
>>>>>>> stage/pre-merge-working-tree
        </div>
    );
};


export default AgentProfileCard;
