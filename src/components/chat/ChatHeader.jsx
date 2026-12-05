import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { FiRefreshCw } from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MdArrowBack, MdDeleteOutline, MdCalendarMonth } from "react-icons/md";
import { FaUser, FaUserAltSlash, FaWhatsapp, FaPhoneAlt } from "react-icons/fa";
import { useTranslation } from "../context/TranslationContext";
import { useRouter } from "next/router";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { AppointmentScheduleModal } from "../appointment-modal";
import { getPropertyDetails } from "@/api/apiRoutes";
import { VerifiedAgentBadge, VerifiedUserBadge } from "@/utils/helperFunction";

const ChatHeader = ({
  isMobile,
  handleBackToChatList,
  activeChat,
  handleDeleteChat,
  handleReloadChat,
  handleBlockUser,
  handleUnblockUser,
  chatTab,
}) => {
  const t = useTranslation();
  const router = useRouter();
  const webSettings = useSelector((state) => state?.WebSetting?.data);
  const userData = useSelector((state) => state?.User?.data);
  const isRtl = useSSRSafeIsRTL();
  const isUserChat = router?.asPath?.includes("/user/chat");

  const isUserToUserChat =
    activeChat?.sender_role_context === "user" &&
    activeChat?.receiver_role_context === "user";

  const showAgentDetails =
    isUserChat &&
    Boolean(activeChat?.is_agent) &&
    !isUserToUserChat &&
    (activeChat?.role_context === "agent" ||
      activeChat?.sender_role_context === "agent" ||
      activeChat?.receiver_role_context === "agent" ||
      activeChat?.property_associated_with === "receiver" ||
      activeChat?.property_associated_with === "sender");

  const agentSlug = activeChat?.sender_slug_id || activeChat?.user_slug_id || activeChat?.slug_id;

  const isPropertyChat = Boolean(activeChat?.property_id) && Boolean(activeChat?.property_slug_id);
  // "Sent" only, receiver is an agent (direct message or property-based, either counts),
  // and that agent has appointments enabled. Admin counts as an agent too — same flow,
  // just scoped to the admin's own properties (handled downstream via agentDetails.is_admin).
  const showBookAppointment =
    isUserChat &&
    chatTab === "sent" &&
    (activeChat?.receiver_role_context === "agent" || activeChat?.is_admin === true)
    && activeChat?.is_appointment_available === true;

  const [showAppointmentModule, setShowAppointmentModule] = useState(false);
  const [appointmentStep, setAppointmentStep] = useState(1);
  const [appointmentProperty, setAppointmentProperty] = useState(null);
  const [isFetchingAppointmentProperty, setIsFetchingAppointmentProperty] = useState(false);

  // get_chats already returns name/profile/verification on activeChat — no need to
  // re-fetch the agent/admin record, just reshape what the chat already gave us. It does
  // NOT return an email, so AgentAndPropertyCard hides the email row when it's absent.
  const chatAgentDetails = {
    slug_id: agentSlug,
    is_admin: activeChat?.is_admin === true,
    name: activeChat?.name,
    profile: activeChat?.profile,
    is_verified: activeChat?.is_admin === true
      ? true
      : (activeChat?.is_agent_verified === true || activeChat?.is_user_verified === true),
  };

  const handleOpenAppointmentModal = async () => {
    if (!userData?.id) return;
    // Direct message to the agent (no property in this chat) starts at property-selection
    // (step 1). A chat that's actually about one of the agent's properties skips straight to
    // step 2 with that property pre-selected — fetch its full record, the chat payload only
    // carries a few display fields, not the price/location/parameters the booking flow needs.
    if (isPropertyChat) {
      setIsFetchingAppointmentProperty(true);
      try {
        const res = await getPropertyDetails({ slug_id: activeChat.property_slug_id });
        const property = res?.data?.[0] || null;
        setAppointmentProperty(property);
        setAppointmentStep(property ? 2 : 1);
      } catch (error) {
        console.error("Error fetching property for appointment", error);
        setAppointmentProperty(null);
        setAppointmentStep(1);
      } finally {
        setIsFetchingAppointmentProperty(false);
      }
    } else {
      setAppointmentProperty(null);
      setAppointmentStep(1);
    }
    setShowAppointmentModule(true);
  };
  const handleCloseAppointmentModal = () => {
    setShowAppointmentModule(false);
    setAppointmentStep(1);
    setAppointmentProperty(null);
  };
  const handleAppointmentNextStep = () => {
    if (appointmentStep < 3) setAppointmentStep(appointmentStep + 1);
  };
  const handleAppointmentPrevStep = () => {
    if (appointmentStep > 1) setAppointmentStep(appointmentStep - 1);
  };

  const phone = activeChat?.phone_number ? `+${activeChat.phone_number}` : "";
  const showWhatsappButton = webSettings?.show_whatsapp_button === true;
  const whatsappNumber = phone && phone !== "null" ? phone.replace(/[^0-9]/g, "") : "";

  // On the Received tab the other party started this chat on your own property, so the
  // link goes to /my-property instead of the public /property-details page.
  const propertyHref = activeChat?.property_slug_id
    ? isUserChat && chatTab === "received"
      ? `/my-property/${activeChat.property_slug_id}?lang=${router?.query?.lang}`
      : `/property-details/${activeChat.property_slug_id}?lang=${router?.query?.lang}`
    : null;

  // Received tab, mobile only: property moves out of the header into its own card
  // (image + title + "View Property") below the header row instead of an inline link.
  const isReceivedMobilePropertyCard =
    isUserChat &&
    chatTab === "received" &&
    activeChat?.has_property !== false &&
    Boolean(propertyHref);

  return (
    <>
      <div className="flex min-h-16 items-center justify-between gap-3 border-b border-border bg-card px-2 py-4 md:min-h-20 md:p-4">
        <div className="flex min-w-0 flex-1 items-center rtl:gap-2">
          {isMobile && (
            <button
              onClick={handleBackToChatList}
              className="me-2 shrink-0 rounded-lg p-1 font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MdArrowBack className="h-5 w-5 rtl:rotate-180" />
            </button>
          )}
          <div className="relative shrink-0">
            <div className="me-3 flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-muted md:h-12 md:w-12">
              {activeChat?.profile || activeChat?.title_image ? (
                <ImageWithPlaceholder
                  src={activeChat?.profile || activeChat?.title_image}
                  alt={activeChat?.name || activeChat?.title || "Avatar"}
                  className="h-7 w-7 md:h-12 md:w-12 aspect-[28/28] md:aspect-[48/48] object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="text-muted-foreground font-medium">
                  {activeChat?.name?.charAt(0)}
                </span>
              )}
            </div>
            {activeChat?.isActive && (
              <div className="absolute -bottom-1 end-[10px] h-4 w-4 rounded-full border-2 border-card primaryBg"></div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="min-w-0 font-medium text-foreground flex items-center gap-1">
              <span className="truncate">{activeChat?.name}</span>
              {/* /agent/chat: the other party is always a user, so just check is_user_verified —
                  no receiver_role_context to gate on there. /user/chat: gate by which role the
                  receiver actually is. */}
              {!isUserChat && activeChat?.is_user_verified === true && (
                <span className="shrink-0"><VerifiedUserBadge color={webSettings?.system_color} /></span>
              )}
              {isUserChat && activeChat?.receiver_role_context === "agent" && activeChat?.is_agent_verified === true && (
                <span className="shrink-0"><VerifiedAgentBadge color={webSettings?.system_color} /></span>
              )}
              {isUserChat && activeChat?.receiver_role_context === "user" && activeChat?.is_user_verified === true && (
                <span className="shrink-0"><VerifiedUserBadge color={webSettings?.system_color} /></span>
              )}
            </h3>
            {activeChat?.has_property !== false && (activeChat?.translated_title || activeChat?.title) ? (
              <div className={`items-center gap-1 min-w-0 ${isReceivedMobilePropertyCard ? "hidden sm:flex" : "flex"}`}>
                <div className="text-foreground/80 text-sm font-medium shrink-0">{t("property")} :</div>
                {propertyHref ? (
                  <Link
                    href={propertyHref}
                    className="truncate text-sm text-muted-foreground underline primaryColor rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {activeChat?.translated_title || activeChat?.title}
                  </Link>
                ) : (
                  <p className="truncate text-sm text-muted-foreground">{activeChat?.translated_title || activeChat?.title}</p>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Below sm, these two collapse into the "⋮" menu instead — four fixed-width
              buttons plus the avatar/name left almost no room for the name/property text
              on a narrow phone screen. */}
          {showBookAppointment && (
            <button
              type="button"
              disabled={isFetchingAppointmentProperty}
              onClick={handleOpenAppointmentModal}
              className="hidden sm:flex h-12 items-center gap-2 rounded-xl primaryBg px-4 text-sm font-medium text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MdCalendarMonth className="h-5 w-5" />
              {t("bookAppointment")}
            </button>
          )}
          {showWhatsappButton && whatsappNumber && (
            <Link
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("whatsapp")}
              className="hidden sm:flex h-12 w-12 items-center justify-center rounded-xl primaryBgLight12 primaryColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FaWhatsapp className="h-5 w-5" />
            </Link>
          )}
          {phone && phone !== "null" && (
            <Link
              href={`tel:${phone}`}
              aria-label={t("call")}
              className="hidden sm:flex primaryBgLight08 primaryColor h-12 w-12 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FaPhoneAlt className="h-5 w-5" />
            </Link>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-lg p-1.5 hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <BsThreeDotsVertical className="text-xl text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align={isRtl ? "start" : "end"} alignOffset={0} avoidCollisions={false} sideOffset={8} className="w-48">
              {showAgentDetails && agentSlug ? (
                <DropdownMenuItem
                  className="flex items-center gap-2 hover:cursor-pointer"
                  onClick={() => router?.push(`/agent-details/${agentSlug}${activeChat?.is_admin === true ? "?is_admin=true" : ""}`)}
                >
                  <FaUser /> {t("agentDetails")}
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem
                className="flex items-center gap-2 hover:cursor-pointer"
                onClick={() => handleDeleteChat(activeChat)}
              >
                <MdDeleteOutline /> {t("deleteAllMessages")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-2 hover:cursor-pointer"
                onClick={() => handleReloadChat(activeChat)}
              >
                <FiRefreshCw /> {t("refreshMessages")}
              </DropdownMenuItem>
              {!activeChat?.is_blocked_by_me && (
                <DropdownMenuItem
                  className="flex items-center gap-2 hover:cursor-pointer"
                  onClick={() => handleBlockUser(activeChat)}
                >
                  <FaUserAltSlash /> {t("blockUser")}
                </DropdownMenuItem>
              )}
              {activeChat?.is_blocked_by_me && (
                <DropdownMenuItem
                  className="flex items-center gap-2 hover:cursor-pointer"
                  onClick={() => handleUnblockUser(activeChat)}
                >
                  <FaUserAltSlash /> {t("unblockUser")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isReceivedMobilePropertyCard && (
        <div className="flex sm:hidden items-center gap-3 border-b border-border bg-card px-2 py-2">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
            <ImageWithPlaceholder
              src={activeChat?.title_image}
              alt={activeChat?.translated_title || activeChat?.title || "Property"}
              className="h-14 w-14 aspect-[56/56] object-cover"
              loading="lazy"
            />
          </div>
          <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
            {activeChat?.translated_title || activeChat?.title}
          </p>
          <Link
            href={propertyHref}
            className="shrink-0 rounded-xl brandBg px-4 py-2 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("viewProperty")}
          </Link>
        </div>
      )}

      {(showBookAppointment || (showWhatsappButton && whatsappNumber) || (phone && phone !== "null")) && (
        <div className="flex sm:hidden items-center gap-2 border-b border-border bg-card px-2 py-2">
          {showBookAppointment && (
            <button
              type="button"
              disabled={isFetchingAppointmentProperty}
              onClick={handleOpenAppointmentModal}
              className="flex flex-1 h-10 items-center justify-center gap-2 rounded-xl brandBg px-3 text-sm font-medium text-white disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MdCalendarMonth className="h-4 w-4" />
              {t("bookAppointment")}
            </button>
          )}
          {showWhatsappButton && whatsappNumber && (
            <Link
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("whatsapp")}
              className={`flex h-10 items-center justify-center gap-2 rounded-xl primaryBg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${showBookAppointment ? "w-10 shrink-0" : "flex-1 px-3 text-sm font-medium"}`}
            >
              <FaWhatsapp className="h-4 w-4" />
              {!showBookAppointment && t("whatsapp")}
            </Link>
          )}
          {phone && phone !== "null" && (
            <Link
              href={`tel:${phone}`}
              aria-label={t("call")}
              className={`flex h-10 items-center justify-center gap-2 rounded-xl primaryBgLight08 primaryColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${showBookAppointment ? "w-10 shrink-0" : "flex-1 px-3 text-sm font-medium"}`}
            >
              <FaPhoneAlt className="h-4 w-4" />
              {!showBookAppointment && t("call")}
            </Link>
          )}
        </div>
      )}

      {showAppointmentModule && (
        <AppointmentScheduleModal
          isOpen={showAppointmentModule}
          onClose={handleCloseAppointmentModal}
          onContinue={handleAppointmentNextStep}
          handlePrev={handleAppointmentPrevStep}
          totalSteps={3}
          isBookingFromProperty={Boolean(appointmentProperty)}
          selectedProperty={appointmentProperty}
          currentStep={appointmentStep}
          agentDetails={chatAgentDetails}
          handleBookingStep={setAppointmentStep}
        />
      )}
    </>
  );
};

export default ChatHeader;
