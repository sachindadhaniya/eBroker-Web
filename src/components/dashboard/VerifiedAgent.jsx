import { useTranslation } from '../context/TranslationContext';
import { useSelector } from 'react-redux';
import CustomLink from '../context/CustomLink';
import { VerifiedAgentBadge } from '@/utils/helperFunction';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { MdInfoOutline } from 'react-icons/md';

const VerifiedAgent = () => {
    const t = useTranslation();

    const userData = useSelector(state => state.User?.data);
    const webSettings = useSelector(state => state.WebSetting?.data);
    const userVerificationStatus = userData?.agent_verification_status; // Possible values: "approved", "pending", "rejected", "not_applied"
    const rejectReason = userData?.agent_verification_reject_reason;


    // Render verification content based on status
    const renderVerificationContent = () => {
        switch (userVerificationStatus) {
            case "approved":
                return (
                    <div className="p-5 md:p-6 h-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-xl md:text-2xl font-bold mb-1">
                                {t("verifySuccessTitle")}
                            </h2>
                            <p className="text-xs sm:text-sm opacity-90">{t("verifySuccessDesc")}</p>
                        </div>
                        <div className="flex items-center gap-2 primaryColor bg-white uppercase px-3.5 py-2 rounded-lg font-bold shrink-0">
                            <span className="font-medium text-sm md:text-base">{t("verified")}</span>
                            <VerifiedAgentBadge color={webSettings?.system_color} width={18} height={18} />
                        </div>
                    </div>
                );
            case "rejected":
                return (
                    <div className="p-5 md:p-6 h-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-xl md:text-2xl font-bold mb-1 flex items-center gap-2">
                                {t("verifyFailTitle")}
                                {rejectReason && (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type='button'
                                                    className='text-white/80 hover:text-white transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                                    aria-label='View rejection reason'
                                                >
                                                    <MdInfoOutline className="size-5 text-white" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent side='right' className='bg-popover text-popover-foreground border border-border shadow-soft-lg rounded-xl p-4 max-w-64'>
                                                <p className='text-xs font-semibold text-destructive mb-1'>{t("rejectionReason")}</p>
                                                <p className='text-sm text-muted-foreground'>{rejectReason}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                )}
                            </h2>
                            <p className="text-xs sm:text-sm opacity-90">{t("verifyFailDesc")}</p>
                        </div>
                        <CustomLink href="/agent/verification-form" className="w-full sm:w-auto shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <button className="w-full sm:w-auto text-sm md:text-base font-semibold bg-background primaryColor px-5 py-2.5 rounded-xl whitespace-nowrap shadow-soft-xs hover:bg-background/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                {t("reApply")}
                            </button>
                        </CustomLink>
                    </div>
                );
            case "pending":
                return (
                    <div className="p-5 md:p-6 h-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-xl md:text-2xl font-bold mb-1">
                                {t("verifyPendingTitle")}
                            </h2>
                            <p className="text-xs sm:text-sm opacity-90">{t("verifyPendingDesc")}</p>
                        </div>
                    </div>
                );
            case "initial":
            default:
                return (
                    <div className="p-5 md:p-6 h-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-xl md:text-2xl font-bold mb-1">
                                {t("verifyIntialTitle")}
                            </h2>
                            <p className="text-xs sm:text-sm opacity-90">{t("verifyIntialDesc")}</p>
                        </div>
                        <CustomLink href="/agent/verification-form" className="w-full sm:w-auto shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <button className="w-full sm:w-auto bg-background primaryColor px-4 py-2.5 rounded-xl font-bold text-sm md:text-base whitespace-nowrap shadow-soft-xs hover:bg-background/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                {t("apply")}
                            </button>
                        </CustomLink>
                    </div>
                );
        }
    };

    return (
        <div className="h-full min-h-[130px] border border-border primaryBg text-white rounded-2xl shadow-card overflow-hidden flex flex-col justify-center">
            {renderVerificationContent()}
        </div>
    );
};

export default VerifiedAgent;