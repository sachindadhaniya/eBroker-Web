"use client";
import { useTranslation } from "@/components/context/TranslationContext";
import { useSelector } from "react-redux";
import { IoClose } from "react-icons/io5";
import { BiMoneyWithdraw } from "react-icons/bi";
import { FaRegClock } from "react-icons/fa";
import { useRouter } from "next/router";

const PayAsYouGoModal = ({ isOpen, onClose, payAsYouGoData, onContinuePayment, onViewMorePlans, isProject = false, isProcessing = false }) => {
  const t = useTranslation();
  const router = useRouter();
  const isAgentRoute = router?.asPath?.includes("/agent");

  const currencySymbol = useSelector(
    (state) => state?.WebSetting?.data?.currency_symbol || "$"
  );

  if (!isOpen) return null;
  if (payAsYouGoData?.length === 0 && isAgentRoute) {
    router?.replace(isAgentRoute ? `/agent/packages?lang=${router?.query?.lang}` : `/user/packages?lang=${router?.query?.lang}`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-card text-card-foreground shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-xl font-bold text-foreground">
            {t("payAsYouGo")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close"
          >
            <IoClose size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          {/* Info Card */}
          <div className="mb-5 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center rounded-xl border border-border bg-card p-3 gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <BiMoneyWithdraw size={24} />
              </div>
              <p className="text-sm text-foreground">
                {isProject ? t("payAsYouGoDescriptionProject") : t("payAsYouGoDescription")}
              </p>
            </div>
            {/* Dashed Divider */}
            <div className="my-4 border-t-2 border-dashed border-primary/30" />
            {/* Pay As You Go Details */}
            {payAsYouGoData ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FaRegClock size={18} className="text-primary shrink-0" />
                  <p className="text-sm font-medium text-muted-foreground">
                    {t("yourListingWillExpireIn")} <span className="font-semibold text-primary">30</span> {t("days")}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {/* {payAsYouGoData.name} */}
                    {currencySymbol}{payAsYouGoData.price}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-base font-semibold text-foreground">
                  {t("subscriptionRequired")}
                </p>
              </div>
            )}
          </div>

          {/* Continue Payment Button */}
          {payAsYouGoData && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                onContinuePayment?.();
              }}
              className="w-full rounded-xl bg-primary py-2.5 px-4 text-center text-base font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t("continuePayment")}
            </button>
          )}

          {/* View More Plans Link */}
          <div className={`${payAsYouGoData ? 'mt-3' : 'mt-0'} text-center`}>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                onViewMorePlans?.();
              }}
              className={`${payAsYouGoData ? 'text-primary text-sm hover:underline rounded-xl px-3 py-1.5' : 'w-full rounded-xl bg-primary py-3 text-base text-primary-foreground hover:opacity-90'} font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
            >
              {t("viewMorePlans")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayAsYouGoModal;
