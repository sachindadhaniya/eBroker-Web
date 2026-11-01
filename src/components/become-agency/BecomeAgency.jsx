import NewBreadcrumb from '../breadcrumb/NewBreadCrumb';
import { useTranslation } from '../context/TranslationContext';
import { BsBuilding, BsPeopleFill, BsShareFill, BsShieldCheck } from 'react-icons/bs';
import BecomeAgencyHeroSection from './BecomeAgencyHeroSection';
import BecomeAgencyProcessSection from './BecomeAgencyProcessSection';
import SubscriptionSwiper from '../subscription-plan/SubscriptionSwiper';

const BecomeAgency = () => {
    const t = useTranslation();

    const agencyBenefitCards = [
        {
            text: t("multiAgentTeamManagement") || "Multi-Agent & Branch Team Management",
            icon: <BsPeopleFill className='text-white w-6 h-6' />
        },
        {
            text: t("pooledListingQuotas") || "Pooled Package Listing Quotas",
            icon: <BsBuilding className='text-white w-6 h-6' />
        },
        {
            text: t("b2bMlsCoBroking") || "B2B Co-Broking & MLS Exchange",
            icon: <BsShareFill className='text-white w-6 h-6' />
        },
        {
            text: t("verifiedAgencyBadge") || "Verified Agency RERA Certification",
            icon: <BsShieldCheck className='text-white w-6 h-6' />
        }
    ];

    const processSteps = [
        {
            number: "1",
            title: t("agencyStepOneTitle") || "Register Brokerage Firm",
            description: t("agencyStepOneDescription") || "Enter your agency name, official email, phone, and leadership details.",
        },
        {
            number: "2",
            title: t("agencyStepTwoTitle") || "Submit Corporate RERA & Docs",
            description: t("agencyStepTwoDescription") || "Upload your corporate RERA broker license, GSTIN, and Certificate of Incorporation.",
        },
        {
            number: "3",
            title: t("agencyStepThreeTitle") || "Admin Verification & Approval",
            description: t("agencyStepThreeDescription") || "Our compliance team reviews your credentials for verified partner status.",
        },
        {
            number: "4",
            title: t("agencyStepFourTitle") || "Invite Agents & Pool Listings",
            description: t("agencyStepFourDescription") || "Assign branches, invite agents to your team, and access the B2B co-broking network.",
        },
    ];

    return (
        <div>
            <NewBreadcrumb
                title={t("becomeAgency") || "Become an Agency"}
                items={[
                    { label: t("becomeAgency") || "Become an Agency", href: "/become-agency" },
                ]}
            />
            <BecomeAgencyHeroSection agencyBenefitCards={agencyBenefitCards} />
            <BecomeAgencyProcessSection processSteps={processSteps} />
            <SubscriptionSwiper isAgentSubscriptionSwiper={true} page={"become-agency"} />
        </div>
    );
};

export default BecomeAgency;

