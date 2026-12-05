// MortgageLoanCalculator.js
import { checkPackageLimitApi, mortgageCalculationApi } from "@/api/apiRoutes";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import { showLoginSwal } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useRouter } from "next/router";
import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useTranslation } from "../context/TranslationContext";
import EMIModal from "./EMIModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MortgageLoanCalculator = ({ propertyDetails, showLoginModal, setShowLoginModal }) => {
  const t = useTranslation();
  // Prefer react-query cache (SSR-prefetched, consistent client/server) over Redux — see matching fix in Header.jsx
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const { formatPrice } = useFormatPrice();
  const router = useRouter();
  const isLoggedIn = useSelector((state) => {
    if (!state || !state.User) {
      return null;
    }
    return state.User;
  });

  const CurrencySymbol = webSettings?.currency_symbol || "₹";
  const userCurrentId = isLoggedIn?.data?.id;
  const themeColor = webSettings?.system_color || "#0453fb";

  const minRateInterest = 1;
  const maxRateInterest = 100;
  const maxInterestYears = 30;

  const propPrice = Number(propertyDetails?.price) || 5000000;
  const [interestRate, setInterestRate] = useState("8.5");
  const [downPayment, setDownPayment] = useState(String(Math.round(propPrice * 0.2)));
  const [downPaymentType, setDownPaymentType] = useState("price");
  const [years, setYears] = useState("20");
  const [showModal, setShowModal] = useState(false);
  const [totalEmiData, setTotalEmiData] = useState();
  const [totalEmiYearlyData, setTotalEmiYearlyData] = useState([]);

  const loanPrincipal = Math.max(0, (propertyDetails?.price || 0) - (downPaymentType === "price" ? (Number(downPayment) || 0) : (((Number(downPayment) || 0) / 100) * (propertyDetails?.price || 0))));
  const monthlyRate = (Number(interestRate) || 8.5) / 12 / 100;
  const totalMonths = (Number(years) || 20) * 12;

  const instantEmi = useMemo(() => {
    if (loanPrincipal <= 0 || monthlyRate <= 0 || totalMonths <= 0) return 0;
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    return (loanPrincipal * monthlyRate * factor) / (factor - 1);
  }, [loanPrincipal, monthlyRate, totalMonths]);

  const instantTotalPayment = instantEmi * totalMonths;
  const instantInterest = Math.max(0, instantTotalPayment - loanPrincipal);

  const handleInputChangeforInterest = (event) => {
    let value = parseFloat(event.target.value.trim()) || 0;
    if (value > maxRateInterest) {
      toast.error(`${t("interestRate")} ${t("cannotExceed")} ${maxRateInterest}%`);
      value = maxRateInterest;
    }
    setInterestRate(value);
  };

  const handleInputChangeforDownPayment = (event) => {
    let value = parseFloat(event.target.value.trim()) || 0;

    if (downPaymentType === "price") {
      if (value > propertyDetails?.price) {
        toast.error(
          `${t("downPayment")} ${t("cannotExceed")} ${t("propertyPriceOf")} ${CurrencySymbol}${propertyDetails.price}`,
        );
        value = propertyDetails.price;
      }
    } else if (downPaymentType === "rate") {
      if (value > 100) {
        toast.error(`${t("downPaymentRate")} ${t("cannotExceed")} 100%`);
        value = 100;
      }
    }

    setDownPayment(value);
  };

  const calculatedDownPayment =
    downPaymentType === "price"
      ? downPayment
      : (downPayment / 100) * propertyDetails?.price;

  const handleInputChangeforYear = (event) => {
    let value = parseInt(event.target.value.trim(), 10) || 1;
    if (value > maxInterestYears) {
      toast.error(`${t("loanTerm")} ${t("cannotExceed")} ${maxInterestYears} ${t("years")}`);
      value = maxInterestYears;
    } else if (value < 1) {
      toast.error(`${t("loanTerm")} ${t("mustBeAtLeast")} 1 ${t("year")}`);
      value = 1;
    }
    setYears(value);
  };

  const fetchLoanCalculation = async (isFeatureAvailable) => {
    try {
      const res = await mortgageCalculationApi({
        loan_amount: propertyDetails?.price,
        down_payment: calculatedDownPayment > 0 ? calculatedDownPayment : "",
        interest_rate: interestRate,
        loan_term_years: years,
        show_all_details: isFeatureAvailable ? 1 : "",
      });
      if (!res?.error) {
        setTotalEmiData(res.data.main_total);
        setTotalEmiYearlyData(res.data.yearly_totals);
        setShowModal(true);
      }
    } catch (error) {
      console.error("Error fetching loan calculation:", error);
    }
  };

  const handleCalculate = async () => {
    if (!userCurrentId) {
      showLoginSwal("oops", "plzLogFirsttoAccess", () => {
        setShowLoginModal(true)
      }, t)
      return;
    }
    if (
      downPaymentType === "price" &&
      (downPayment < 0 || downPayment >= propertyDetails?.price)
    ) {
      toast.error(
        `${t("downPayment")} ${t("shouldBeLessThan")} ${CurrencySymbol}${propertyDetails.price}`,
      );
      return;
    }

    if (downPaymentType === "rate" && (downPayment < 0 || downPayment > 100)) {
      toast.error(`${t("downPaymentRateShouldBeBetween0And100")}`);
      return;
    }

    if (interestRate < minRateInterest || interestRate > maxRateInterest) {
      toast.error(
        `${t("interestRate")} ${t("shouldBeBetween")} ${minRateInterest}% ${t("and")} ${maxRateInterest}%`,
      );
      return;
    }

    if (years < 1 || years > maxInterestYears) {
      toast.error(
        `${t("loanTerm")} ${t("shouldBeBetween")} 1 ${t("and")} ${maxInterestYears} ${t("years")}`,
      );
      return;
    }

    try {
      const res = await checkPackageLimitApi({
        type: PackageTypes.MORTGAGE_CALCULATOR_DETAIL,
      });

      const { feature_available } = res?.data;
      fetchLoanCalculation(feature_available);
    } catch (error) {
      console.error("Error in package limit check:", error);
      toast.error(t("unexpectedErrorOccurred"));
    }
  };

  const TotalEMIData = [
    { name: "Principal Amount", value: totalEmiData?.principal_amount },
    { name: "Interest Payable", value: totalEmiData?.payable_interest },
  ];

  const COLORS = [themeColor, "#282f39"];

  return (
    <div className="bg-card border border-border shadow-card flex flex-col gap-4 rounded-2xl overflow-hidden">
      <div className="text-foreground border-b border-border p-5 text-base font-bold md:text-lg">
        {t("MLC")}
      </div>
      <div className="px-5">
        <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
          {t("propertyLoanAmount")}
        </p>
        <p className="primaryColor text-xl font-extrabold mt-0.5">
          {formatPrice(propertyDetails?.price, getListingCurrencyCode(propertyDetails), getListingCurrencySymbol(propertyDetails))}
        </p>
      </div>
      {instantEmi > 0 && (
        <div className="mx-5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Estimated Monthly EMI</span>
            <span className="text-lg font-black text-emerald-700 dark:text-emerald-300">
              {CurrencySymbol}{Math.round(instantEmi).toLocaleString('en-IN')}<span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">/mo</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground mt-2 pt-2 border-t border-emerald-500/20">
            <div>Principal Loan: <strong className="text-foreground block text-xs">{CurrencySymbol}{Math.round(loanPrincipal).toLocaleString('en-IN')}</strong></div>
            <div>Total Interest: <strong className="text-foreground block text-xs">{CurrencySymbol}{Math.round(instantInterest).toLocaleString('en-IN')}</strong></div>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-4 px-5 pb-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="downPayment" className="text-foreground text-sm font-medium">
            {t("downPayment")}
          </label>
          <div className="flex min-h-11">
            <span className="brandBg text-white flex min-w-[64px] items-center justify-center rounded-s-xl px-3 text-sm font-bold">
              {downPaymentType === "price" ? CurrencySymbol : "%"}
            </span>
            <input
              id="downPayment"
              type="number"
              min={0}
              className="border-y border-input bg-background text-foreground placeholder:text-muted-foreground w-full px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder={`${t("EnterDownPayment")} ${downPaymentType === "rate" ? t("rate") : t("price")
                }`}
              value={downPayment}
              max={propertyDetails?.price}
              onChange={(e) => handleInputChangeforDownPayment(e)}
            />
            <Select value={downPaymentType} onValueChange={setDownPaymentType}>
              <SelectTrigger className="border-input bg-background text-foreground w-[76px] min-h-11 rounded-s-none rounded-e-xl px-3 focus:outline-none focus:ring-0">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="!min-w-fit">
                <SelectItem value="price">{CurrencySymbol}</SelectItem>
                <SelectItem value="rate">%</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="interestRate"
            className="text-foreground text-sm font-medium"
          >
            {t("interestRate")}
          </label>
          <div className="flex min-h-11">
            <span className="brandBg text-white flex min-w-[64px] items-center justify-center rounded-s-xl px-3 text-sm font-bold">
              %
            </span>
            <input
              type="number"
              min={minRateInterest}
              id="interestRate"
              className="border border-input bg-background text-foreground placeholder:text-muted-foreground w-full rounded-e-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder={t("enterIntrestRate")}
              value={interestRate}
              onChange={handleInputChangeforInterest}
              max={maxRateInterest}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="loanTenure"
            className="text-foreground text-sm font-medium"
          >
            {t("tenures")}
          </label>
          <div className="flex min-h-11">
            <span className="brandBg text-white flex min-w-[64px] items-center justify-center rounded-s-xl px-3 text-sm font-bold">
              {t("yrs")}
            </span>
            <input
              type="number"
              id="loanTenure"
              className="border border-input bg-background text-foreground placeholder:text-muted-foreground w-full rounded-e-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder={t("enterYears")}
              value={years}
              onChange={handleInputChangeforYear}
              min={1}
              max={maxInterestYears}
            />
          </div>
        </div>
        <div>
          <button
            onClick={handleCalculate}
            className="brandBg text-white w-full rounded-xl py-3 text-sm font-semibold shadow-soft-xs transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("calculate")}
          </button>
        </div>
      </div>
      {showModal && (
        <EMIModal
          show={showModal}
          TotalEMIData={TotalEMIData}
          data={totalEmiData}
          handleClose={() => setShowModal(false)}
          COLORS={COLORS}
          totalEmiYearlyData={totalEmiYearlyData}
          router={router}
          userCurrentId={userCurrentId}
          showLoginModal={showLoginModal}
          setShowLoginModal={setShowLoginModal}
        />
      )}
      {/* {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )} */}
    </div>
  );
};

export default MortgageLoanCalculator;
