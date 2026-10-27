import { getPackagesApi, getAgentPackagesApi, getPaymentSettingsApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// Response shape: { data: [...], all_features: [...], active_packages: [...] } — matches getPackagesApi() exactly (src/api/apiRoutes.js:316-320). Used by the /subscription-plan page; combining active_packages + data and sorting by priority stays inside SubscriptionSwiper.jsx, this def only prefetches the raw response.
export const packagesQueryDef = (client) => ({
  queryKey: ["subscriptionPackages"],
  queryFn: async () => {
    const res = await getPackagesApi(client);
    return res;
  },
  ...commonOptions,
});

// Response shape: { data: [...], all_features: [...] } — matches getAgentPackagesApi({}) exactly (src/api/apiRoutes.js:2383-2386). Used by the /become-agent page (SubscriptionSwiper with page="become-agent").
export const agentPackagesQueryDef = (client) => ({
  queryKey: ["agentPackages"],
  queryFn: async () => {
    const res = await getAgentPackagesApi({}, client);
    return res;
  },
  ...commonOptions,
});

// Response shape: { data: [...] } — a list of gateway-activation flags (stripe_gateway, razorpay_gateway, etc). Used by SubscriptionSwiper.jsx's PaymentSelectionModalWrapper to decide which gateway buttons to show. Auth-gated (only meaningful once logged in), so never SSR-prefetched — just deduped client-side via react-query like packagesQueryDef/agentPackagesQueryDef.
export const paymentSettingsQueryDef = (client) => ({
  queryKey: ["paymentSettings"],
  queryFn: async () => {
    const res = await getPaymentSettingsApi(client);
    return res;
  },
  ...commonOptions,
});
