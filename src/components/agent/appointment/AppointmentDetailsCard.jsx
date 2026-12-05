import React from 'react';
import { BiPhoneCall, BiEnvelope, BiMap } from 'react-icons/bi';
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder';
import { useTranslation } from '@/components/context/TranslationContext';
import { BadgeSvg, getDisplayValueForOption, VerifiedUserBadge, VerifiedAgentBadge } from '@/utils/helperFunction';
import { getListingCurrencyCode, getListingCurrencySymbol } from '@/utils/listingCurrencyHelpers';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import CardSvgIcon from '@/components/cards/CardSvgIcon';
import Link from 'next/link';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { useSelector } from 'react-redux';
/**
 * AppointmentDetailsCard component for displaying appointment details
 * Shows different layouts for user view (agent details) and agent view (user details)
 * 
 * @param {Object} props - Component props
 * @param {boolean} props.is_user - If true, shows agent details (for user view)
 * @param {boolean} props.is_agent - If true, shows user details (for agent view)  
 * @param {Object} props.appointmentData - Appointment related data
 * @param {Function} props.onReportUser - Callback for report user action (agent view only)
 */


const AppointmentDetailsCard = ({
    is_user = false,
    is_agent = false,
    appointmentData = {},
    onReportUser = () => { }
}) => {

    const t = useTranslation();
    const { formatPrice } = useFormatPrice();
    const webSettings = useSelector((state) => state.WebSetting?.data);
    const propertyData = appointmentData?.property || {};
    const agentData = appointmentData?.admin ? appointmentData?.admin : appointmentData?.agent;
    const userData = appointmentData?.user || {};
    const contactData = is_agent ? userData : agentData;
    const location = `${propertyData?.city || ''}, ${propertyData?.state || ''}, ${propertyData?.country || ''}`;


    const translatedTitle = propertyData?.translated_title || propertyData?.title;

    const PropertySection = () => (
        <div className="flex flex-col bg-card border border-border rounded-2xl shadow-card p-4 relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
                {/* Property Image */}
                <div className="w-full sm:w-36 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                    <ImageWithPlaceholder
                        src={propertyData?.title_image}
                        alt={translatedTitle}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Property Info */}
                <div className="flex-1 space-y-3 w-full">
                    <span className="flex items-center gap-1.5 rounded-xl bg-muted px-2.5 py-1 text-xs font-semibold text-foreground w-max">
                        <CardSvgIcon
                            src={propertyData?.category?.image}
                            className="w-5 h-5 flex items-center justify-center object-contain shrink-0"
                            alt={propertyData?.category?.translated_name || propertyData?.category?.name || 'category icon'}
                            allElements={false}
                        />
                        <span className="line-clamp-1 text-sm font-bold text-muted-foreground max-w-[100px]">
                            {propertyData.category?.translated_name || propertyData.category?.category || "N/A"}
                        </span>
                    </span>
                    <h3 className="text-base font-bold text-foreground">{translatedTitle}</h3>
                    <div className="flex items-center gap-1">
                        <BiMap className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{location}</span>
                    </div>
                </div>
            </div>

            {/* Property Type Badge */}
            <div className={`absolute top-3 end-3 px-2.5 py-1 rounded-full text-xs font-semibold ${propertyData?.property_type === "sell" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-primary/10 text-primary"}`}>
                {t(propertyData?.property_type)}
            </div>

            {/* Property Details */}
            <div className="space-y-4">
                {/* Amenities */}
                {propertyData?.parameters?.length > 0 && (
                    <div className="border border-border bg-muted/40 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-wrap items-center gap-2 md:gap-4">
                                <TooltipProvider delayDuration={100}>
                                    {propertyData.parameters.slice(0, 4).map((parameter, idx) => {
                                        const translatedName = parameter?.translated_name || parameter?.name;
                                        return (
                                            <Tooltip key={parameter.id || idx}>
                                                <TooltipTrigger asChild>
                                                    <div
                                                        className="flex cursor-default items-center justify-center gap-1 px-2"
                                                        aria-label={translatedName}
                                                    >
                                                        <CardSvgIcon
                                                            src={parameter.image}
                                                            alt={translatedName}
                                                            allElements={false}
                                                        />
                                                        <span className="truncate text-muted-foreground">
                                                            {getDisplayValueForOption(parameter)}
                                                        </span>
                                                    </div>
                                                </TooltipTrigger>
                                                <TooltipContent side="top">
                                                    <p>{translatedName}</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        )
                                    })}
                                </TooltipProvider>
                            </div>
                        </div>
                    </div>
                )}

                {/* Price */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center justify-between w-full gap-4">
                        <span className="text-base font-bold text-foreground">{t('price')}</span>
                        <span className="text-xl font-bold text-primary">{formatPrice(propertyData.price, getListingCurrencyCode(propertyData), getListingCurrencySymbol(propertyData))} <span className="text-sm font-normal">{propertyData?.property_type === "rent" && propertyData?.rentduration ? "/ " + propertyData?.rentduration : ""}</span></span>
                    </div>
                </div>
            </div>
        </div>
    );

    const ContactSection = () => (
        <div className="flex flex-col bg-card border border-border rounded-2xl shadow-card p-4 space-y-6 w-full">
            {/* Contact Header */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex flex-col gap-2">
                    <span className="text-base text-muted-foreground">
                        {is_user ? (t('verifiedUser')) : (t('userName'))}
                    </span>
                    <span className="text-base flex items-center gap-1 font-bold text-foreground">
                        {contactData.name}
                        {contactData?.is_agent_verified ? (
                            <VerifiedAgentBadge color={webSettings?.system_color} />
                        ) : contactData?.is_user_verified ? (
                            <VerifiedUserBadge color={webSettings?.system_color} />
                        ) : null}
                    </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                    {/* Agent View: Report User Button */}
                    {is_agent && (
                        <button
                            onClick={(e) => onReportUser(e)}
                            className="px-4 py-2 border border-border text-foreground rounded-xl font-medium hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('reportUser')}
                        </button>
                    )}
                </div>
            </div>

            <div className="w-full h-px bg-border"></div>

            {/* Contact Information */}
            <div className="space-y-6 md:space-y-8">
                {/* Phone */}
                {contactData?.phone && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <BiPhoneCall className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1 w-full">
                            <h4 className="text-base font-bold text-foreground">{t('phone')}</h4>
                            <p className="text-base text-muted-foreground mt-2">{contactData.phone}</p>
                        </div>
                    </div>)}

                {/* Email */}
                {contactData?.email && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <BiEnvelope className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1 w-full">
                            <h4 className="text-sm md:text-base font-bold text-foreground">{t('email')}</h4>
                            <Link href={`mailto:${contactData?.email}`} className="text-sm md:text-base break-all text-muted-foreground hover:text-primary transition-colors mt-2 block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{contactData?.email}</Link>
                        </div>
                    </div>)}

                {/* Address - Only for Agent View */}
                {is_agent && contactData.client_address && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <BiMap className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1 w-full">
                            <h4 className="text-base font-bold text-foreground">{t('address')}</h4>
                            <p className="text-base text-muted-foreground mt-2">{contactData.client_address}</p>
                        </div>
                    </div>
                )}
            </div>
            {/* User Message - Only for Agent View */}
            {is_agent && appointmentData.notes && (
                <>
                    <div className="w-full h-px bg-border"></div>
                    <div>
                        <h4 className="text-base font-bold text-foreground mb-2">
                            {t('userMessage')}
                        </h4>
                        <p className="text-base text-muted-foreground">{appointmentData.notes}</p>
                    </div>
                </>
            )}
        </div>
    );

    return (
        <div className="bg-muted/50 border border-border rounded-2xl p-4 md:p-6 flex flex-col lg:flex-row gap-4 md:gap-6 m-3">
            <div className="flex-1 w-full">
                <PropertySection />
            </div>
            <div className="flex-1 w-full">
                <ContactSection />
            </div>
        </div>
    );
};

export default React.memo(AppointmentDetailsCard);
