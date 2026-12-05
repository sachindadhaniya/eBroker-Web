import { LuArrowRight } from 'react-icons/lu';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { MdOutlineVerifiedUser, MdInfoOutline } from 'react-icons/md';
import { useTranslation } from '../context/TranslationContext';
import becomeBuilderImg from "@/assets/BecomeAgent.svg";
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { getLockedExclusiveRole, getRoleDisplayName } from '@/utils/roleExclusivity';

const BecomeBuilderHeroSection = ({ builderBenefitCards = [] }) => {
    const router = useRouter();
    const { lang } = router?.query;
    const t = useTranslation();
    const userData = useSelector((state) => state.User?.data);
    const isBuilderFormRejected = userData?.become_builder_status === "rejected";
    const isBuilderFormPending = userData?.become_builder_status === "pending";
    const isBuilderApproved = userData?.become_builder_status === "approved" && userData?.is_builder === true;
    const rejectReason = userData?.become_builder_reject_reason;
    const lockedRole = getLockedExclusiveRole(userData);
    const isLockedToOtherRole = Boolean(lockedRole && lockedRole !== "builder");

    return (
        <section className='brandBg py-8 md:py-12 lg:py-14 xl:py-[60px] px-4 md:px-0'>
            <div className='container mx-auto flex flex-col lg:grid lg:grid-cols-2 gap-[120px]'>
                <div className='flex items-center max-w-[750px]'>
                    <div className='flex flex-col items-center md:items-start gap-10'>
                        <div className='flex gap-2 items-center border border-white/[0.16] p-4 rounded-3xl bg-white/[.14]'>
                            <MdOutlineVerifiedUser className='text-white w-6 h-6' />
                            <span className='text-white text-base font-medium'>{t("powerUpYourProjects")}</span>
                        </div>
                        <div className='flex flex-col gap-4'>
                            <h2 className='text-xl sm:text-2xl md:text-3xl font-bold text-white lg:text-4xl xl:text-5xl'>
                                {!isBuilderApproved ? t("becomeAnBuilder") : t("builderFormApprovedMessage")}
                            </h2>
                            <p className='text-base text-white opacity-65'>
                                {!isBuilderApproved ? t("becomeAnBuilderDescription") : t("verifySuccessDescBuilder")}
                            </p>
                        </div>
                        <div className='flex flex-col gap-3'>
                            <div className='flex items-center gap-3'>
                                {isBuilderApproved ? (
                                    <button type='button' disabled className={`rounded-xl bg-card border border-border flex items-center gap-2 p-4 opacity-80 cursor-default`}>
                                        <span className="text-base font-medium text-foreground">{t("verifySuccessTitleBuilder")}</span>
                                    </button>
                                ) :
                                    <button type='button' disabled={isBuilderFormPending || isLockedToOtherRole} onClick={() => router?.push(`/become-builder-form?lang=${lang}`)} className={`rounded-xl bg-card border border-border flex items-center gap-2 p-4 shadow-card hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${(isBuilderFormPending || isLockedToOtherRole) ? 'opacity-60 cursor-not-allowed' : ''}`}>
                                        <span className="text-base font-medium text-foreground">
                                            {isLockedToOtherRole ? `Locked (${getRoleDisplayName(lockedRole)})` : isBuilderFormRejected ? t("reapplyBuilderForm") : isBuilderFormPending ? t("verificationPending") : t("getStarted")}
                                        </span>
                                        {!isBuilderFormPending && !isLockedToOtherRole && <LuArrowRight className='w-5 h-5 text-foreground rtl:rotate-180' />}
                                    </button>
                                }
                                {isBuilderFormRejected && rejectReason && (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type='button'
                                                    className='text-white/80 hover:text-white transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                                    aria-label='View rejection reason'
                                                >
                                                    <MdInfoOutline className='w-6 h-6' />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent side='right' className='bg-card text-card-foreground border border-border shadow-soft-lg rounded-2xl p-4 max-w-64'>
                                                <p className='text-xs font-semibold text-destructive mb-1'>{t("rejectionReason")}</p>
                                                <p className='text-sm text-muted-foreground'>{rejectReason}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                )}
                            </div>
                            {isLockedToOtherRole && (
                                <p className='text-xs font-medium text-amber-200 bg-amber-900/40 border border-amber-300/40 rounded-lg px-3 py-2 max-w-md'>
                                    {`This account is locked to ${getRoleDisplayName(lockedRole)} access. One account can only hold one role (Owner, Agent, Agency, Builder, or Builder Team).`}
                                </p>
                            )}
                        </div>
                        <div className='grid grid-cols-1 sm:grid-cols-2 justify-center md:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6'>
                            {builderBenefitCards.map((card, index) => (
                                <div key={index} className='flex flex-col items-center gap-3 p-6 md:py-10 md:px-7 bg-white/[8%] border border-white/[0.16] rounded-3xl md:max-w-[170px] max-h-[158px] md:max-h-48 overflow-hidden'>
                                    <div className='w-12 h-12 flex items-center justify-center bg-white/[16%] rounded-full'>
                                        {card.icon}
                                    </div>
                                    <span className='text-base text-center text-white font-medium line-clamp-2 break-words'>{card.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className='aspect-[750/800]'>
                    <ImageWithPlaceholder
                        src={becomeBuilderImg}
                        width={750}
                        height={800}
                        alt='becomeBuilderImage'
                        className='aspect-[750/800] rounded-3xl'
                    />
                </div>
            </div>
        </section >
    )
}

export default BecomeBuilderHeroSection;
