import { LuArrowRight } from 'react-icons/lu';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { MdOutlineVerifiedUser, MdInfoOutline } from 'react-icons/md';
import { BsBuilding } from 'react-icons/bs';
import { useTranslation } from '../context/TranslationContext';
import becomeAgentImg from "@/assets/BecomeAgent.svg";
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { getLockedExclusiveRole, getRoleDisplayName } from '@/utils/roleExclusivity';

const BecomeAgencyHeroSection = ({ agencyBenefitCards = [] }) => {
    const router = useRouter();
    const { lang } = router?.query;
    const t = useTranslation();
    const userData = useSelector((state) => state.User?.data);
    const isAgencyFormRejected = userData?.become_agency_status === "rejected";
    const isAgencyFormPending = userData?.become_agency_status === "pending";
    const isAgencyApproved = userData?.become_agency_status === "approved" || userData?.is_agency === true;
    const rejectReason = userData?.become_agency_reject_reason;
    const lockedRole = getLockedExclusiveRole(userData);
    const isLockedToOtherRole = Boolean(lockedRole && lockedRole !== "agency");

    return (
        <section className='brandBg py-8 md:py-12 lg:py-14 xl:py-[60px] px-4 md:px-0'>
            <div className='container mx-auto flex flex-col lg:grid lg:grid-cols-2 gap-[120px]'>
                <div className='flex items-center max-w-[750px]'>
                    <div className='flex flex-col items-center md:items-start gap-10'>
                        <div className='flex gap-2 items-center border border-white/[0.16] p-4 rounded-3xl bg-white/[.14]'>
                            <BsBuilding className='text-white w-6 h-6' />
                            <span className='text-white text-base font-medium'>{t("scaleYourBrokerage") || "Scale Your Real Estate Brokerage Firm"}</span>
                        </div>
                        <div className='flex flex-col gap-4'>
                            <h2 className='text-xl sm:text-2xl md:text-3xl font-bold text-white lg:text-4xl xl:text-5xl'>
                                {!isAgencyApproved ? (t("becomeAnAgency") || "Register Your Agency Firm") : (t("agencyFormApprovedMessage") || "Your Agency is Approved & Active!")}
                            </h2>
                            <p className='text-base text-white opacity-65'>
                                {!isAgencyApproved 
                                    ? (t("becomeAgencyHeroDescription") || "Empower your entire brokerage team with pooled listing quotas, automated lead distribution, multi-branch management, and B2B co-broking exchange.")
                                    : (t("agencyFormApprovedDesc") || "Access your dedicated Agency Dashboard to manage agents, pooled listings, and transactions.")
                                }
                            </p>
                        </div>
                        <div className='flex flex-col gap-3'>
                            <div className='flex items-center gap-3'>
                                {isAgencyApproved ? (
                                    <button
                                        type='button'
                                        onClick={() => router?.push(`/agency/dashboard?lang=${lang || 'en'}`)}
                                        className='rounded-xl bg-card text-card-foreground flex items-center gap-2 p-4 cursor-pointer hover:bg-muted transition-colors shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                    >
                                        <span className="text-base font-bold text-primary">{t("goToAgencyDashboard") || "Go to Agency Dashboard"}</span>
                                        <LuArrowRight className='w-5 h-5 text-primary rtl:rotate-180' />
                                    </button>
                                ) : (
                                    <button
                                        type='button'
                                        disabled={isAgencyFormPending || isLockedToOtherRole}
                                        onClick={() => router?.push(`/become-agency-form?lang=${lang || 'en'}`)}
                                        className={`rounded-xl bg-card text-card-foreground flex items-center gap-2 p-4 shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${(isAgencyFormPending || isLockedToOtherRole) ? 'opacity-60 cursor-not-allowed' : 'hover:bg-muted cursor-pointer'} transition-colors`}
                                    >
                                        <span className="text-base font-medium text-primary">
                                            {isLockedToOtherRole
                                                ? `Locked (${getRoleDisplayName(lockedRole)})`
                                                : isAgencyFormRejected 
                                                    ? (t("reapplyAgencyForm") || "Reapply Agency Registration") 
                                                    : isAgencyFormPending 
                                                        ? (t("agencyVerificationPending") || "Verification Pending Review") 
                                                        : (t("registerAgencyNow") || "Register Agency Now")
                                            }
                                        </span>
                                        {!isAgencyFormPending && !isLockedToOtherRole && <LuArrowRight className='w-5 h-5 text-foreground rtl:rotate-180' />}
                                    </button>
                                )}
                                {isAgencyFormRejected && rejectReason && (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type='button'
                                                    className='text-white/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg'
                                                    aria-label='View rejection reason'
                                                >
                                                    <MdInfoOutline className='w-6 h-6' />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent side='bottom' className='max-w-xs bg-card text-card-foreground border border-border p-3 shadow-card rounded-xl text-sm'>
                                                <p className='font-semibold mb-1'>{t("rejectionReason") || "Rejection Reason"}:</p>
                                                <p className='text-muted-foreground'>{rejectReason}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                )}
                            </div>
                            {isLockedToOtherRole && (
                                <p className='text-xs font-medium text-amber-200 bg-amber-950/50 border border-amber-300/40 rounded-xl px-3 py-2 max-w-md'>
                                    {`This account is locked to ${getRoleDisplayName(lockedRole)} access. One account can only hold one role (Owner, Agent, Agency, Builder, or Builder Team).`}
                                </p>
                            )}
                        </div>
                        <div className='flex flex-wrap gap-4'>
                            {agencyBenefitCards?.map((card, index) => (
                                <div key={index} className='flex items-center gap-3 border border-white/[0.16] p-4 rounded-2xl bg-white/[.10]'>
                                    {card.icon}
                                    <span className='text-white text-sm font-medium'>{card.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className='hidden lg:flex items-center justify-center'>
                    <div className='relative w-[480px] h-[480px]'>
                        <ImageWithPlaceholder
                            src={becomeAgentImg?.src || becomeAgentImg}
                            alt="Become Agency Showcase"
                            fill
                            className='object-contain'
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BecomeAgencyHeroSection;

