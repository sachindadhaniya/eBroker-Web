import React from "react";
import premiumBg from "@/assets/premiumBg.jpg";
import { useTranslation } from "../context/TranslationContext";
import { useRouter } from "next/router";

const UnlockPremiumPropertyCard = ({ count = 0 }) => {
  const t = useTranslation();
  const router = useRouter();
  const { lang } = router?.query;

  return (
    <div
      className="relative h-full min-h-[300px] w-full overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-900 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl"
      style={{
        backgroundImage: `url(${premiumBg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/50"></div>

      <div className="absolute bottom-0 left-0 right-0 z-10 flex h-full flex-col items-center justify-between gap-4">
        <div className="flex w-full flex-col gap-2 p-5 text-center md:text-start">
          <h2 className="text-wrap text-2xl font-bold tracking-tight text-white">
            {t("unlockPremiumProperties")}
          </h2>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-200">
            {t("thisAgentHas")} {count} {t("exclusivePremiumListingsAvailable")}
          </p>
        </div>
        <div className="flex w-full flex-col items-center md:items-start gap-2 p-5">
          <button
            onClick={() => {
              router.push(`/subscription-plan?lang=${lang}`);
            }}
            className="rounded-xl bg-white px-5 py-2.5 text-sm sm:text-base font-semibold text-slate-900 shadow-lg transition-all duration-200 hover:bg-slate-100 hover:scale-[1.02]"
          >
            {t("subscribeNow")}
          </button>
          <p className="text-xs sm:text-sm text-slate-300">{t("accessDetailedInformation")}</p>
        </div>
      </div>
    </div>
  );
};

export default UnlockPremiumPropertyCard;
