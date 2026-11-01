import NewBreadcrumb from '../breadcrumb/NewBreadCrumb';
import { useTranslation } from '../context/TranslationContext';
import unlockProjectsIcon from "@/assets/dashboard-icons/projectsIcon.svg";
import { BsBadgeAd } from 'react-icons/bs';
import { MdOutlineVerifiedUser } from 'react-icons/md';
import { ReactSVG } from 'react-svg';
import BecomeBuilderHeroSection from './BecomeBuilderHeroSection';
import BecomeBuilderProcessSection from './BecomeBuilderProcessSection';
import SubscriptionSwiper from '../subscription-plan/SubscriptionSwiper';

const BecomeBuilder = () => {
    const t = useTranslation();

    const builderBenefitCards = [
        {
            text: t("unlockProjects"),
            icon: <ReactSVG
                src={unlockProjectsIcon?.src}
                beforeInjection={(svg) => {
                    svg.setAttribute(
                        "style",
                        `height: 100%; width: 100%;`,
                    );
                    svg.querySelectorAll("path").forEach((path) => {
                        path.setAttribute(
                            "style",
                            `fill: #fff;`,
                        );
                    });
                }}
                alt="unlockProjectsIcon"
                className='w-6 h-6'
            />
        },
        {
            text: t("adTools"),
            icon: <BsBadgeAd className='text-white w-6 h-6' />
        },
        {
            text: t("verifiedBadge"),
            icon: <MdOutlineVerifiedUser className='text-white w-6 h-6' />
        }
    ];

    const processSteps = [
        {
            number: "1",
            title: t("builderUpgradeStepOneTitle"),
            description: t("builderUpgradeStepOneDescription"),
        },
        {
            number: "2",
            title: t("builderUpgradeStepTwoTitle"),
            description: t("builderUpgradeStepTwoDescription"),
        },
        {
            number: "3",
            title: t("builderUpgradeStepThreeTitle"),
            description: t("builderUpgradeStepThreeDescription"),
        },
        {
            number: "4",
            title: t("builderUpgradeStepFourTitle"),
            description: t("builderUpgradeStepFourDescription"),
        },
    ];

    return (
        <div>
            <NewBreadcrumb
                title={t("becomeBuilder")}
                items={[
                    { label: t("becomeBuilder"), href: "/become-builder" },
                ]}
            />
            <BecomeBuilderHeroSection builderBenefitCards={builderBenefitCards} />
            <BecomeBuilderProcessSection processSteps={processSteps} />
            <SubscriptionSwiper isAgentSubscriptionSwiper={true} page={"become-builder"} />
        </div>
    )
}

export default BecomeBuilder
