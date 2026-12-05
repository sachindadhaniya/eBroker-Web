import { useTranslation } from '../context/TranslationContext';
import SubscriptionSwiper from '../subscription-plan/SubscriptionSwiper';
import { useRouter } from 'next/router';

const AgentPackages = ({ type }) => {
    const t = useTranslation();
    const router = useRouter();

    const detectedType = type || (
        router?.pathname?.includes('/agency') ? 'agency' :
        router?.pathname?.includes('/builder') ? 'builder' :
        'agent'
    );

    const pageKey = detectedType === 'builder' ? 'builder-packages' :
                    detectedType === 'agency' ? 'agency-packages' :
                    'agent-packages';

    const pageTitle = detectedType === 'builder' ? (t("builderPlans") || "Builder Packages") :
                      detectedType === 'agency' ? (t("agencyPlans") || "Agency Enterprise Packages") :
                      (t("agentPlans") || "Agent Packages");

    return (
        <div>
            <div className="mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    {pageTitle}
                </h2>
            </div>
            <SubscriptionSwiper isAgentSubscriptionSwiper={true} page={pageKey} panelType={detectedType} />
        </div>
    )
}

export default AgentPackages
