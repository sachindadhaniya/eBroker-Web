import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Swal from "sweetalert2";
import SemiDonutChart from "../semi-donut-chart/SemiDonutChart";
import CollapsibleTable from "../semi-donut-chart/CollapsibleTable";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useTranslation } from "../context/TranslationContext";
import { IoCloseOutline } from "react-icons/io5";

const EMIModal = ({
  show,
  handleClose,
  data,
  TotalEMIData,
  COLORS,
  totalEmiYearlyData,
  router,
  userCurrentId,
  setShowLoginModal,
}) => {
  const t = useTranslation();
  const { formatPrice } = useFormatPrice();
  const { lang } = router?.query;
  const handleSubscribe = () => {
    if (userCurrentId) {
      router.push(`/subscription-plan?lang=${lang}`);
    } else {
      Swal.fire({
        title: t("plzLogFirsttoAccess"),
        icon: "warning",
        allowOutsideClick: false,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowLoginModal(true);
          handleClose();
        }
      });
    }
  };

  const EMIDataItem = ({ color = "", label = "", value = "" }) => {
    return (
      <div className="flex flex-col items-center justify-center">
        <div className="flex items-center">
          <div className={`mr-2 h-3 w-3 rounded-full ${color}`}></div>
          <span className="text-sm">{label}</span>
        </div>
        <span className="font-semibold">{value}</span>
      </div>
    );
  };

  return (
    <Dialog open={show} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="!max-h-[90vh] w-full max-w-[95vw] overflow-y-auto rounded-2xl border-border bg-card p-0 text-foreground shadow-soft-lg sm:max-w-3xl md:max-w-4xl lg:max-w-5xl [&>button]:!hidden">
        <DialogHeader className="border-b border-border p-4 sm:px-6">
          <DialogTitle className="flex items-center justify-between text-start text-lg font-semibold text-foreground sm:text-xl">
            <div>{t("MLCEMIData")}</div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <IoCloseOutline className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>
          </DialogTitle>
          <DialogDescription className="sr-only">
            EMI Modal
          </DialogDescription>
        </DialogHeader>

        <div className="px-4 py-6 sm:px-6">
          {data ? (
            <div className="rounded-2xl bg-card">
              <div className="flex justify-center">
                <div className="w-full max-w-[400px] sm:max-w-[500px] md:max-w-[600px]">
                  <SemiDonutChart
                    stroke={50}
                    data={TotalEMIData}
                    colors={COLORS}
                    totalEmiData={data}
                  />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
                <EMIDataItem
                  color="bg-orange-500"
                  label={t("MonthlyEMI")}
                  value={formatPrice(data?.monthly_emi)}
                />
                <EMIDataItem
                  color="bg-indigo-500"
                  label={t("downPayment")}
                  value={formatPrice(data?.down_payment)}
                />
                <EMIDataItem
                  color="bg-teal-600"
                  label={t("PrincipalAmount")}
                  value={formatPrice(data?.principal_amount)}
                />
                <EMIDataItem
                  color="bg-slate-600 dark:bg-slate-400"
                  label={t("InterestPayable")}
                  value={formatPrice(data?.payable_interest)}
                />
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-muted-foreground">
              {t("NoDataAvailable")}
            </p>
          )}
        </div>

        <DialogFooter className="border-t border-border p-4 sm:px-6">
          {totalEmiYearlyData && totalEmiYearlyData.length > 0 ? (
            <div className="w-full overflow-x-auto">
              <CollapsibleTable data={totalEmiYearlyData} />
            </div>
          ) : (
            <div className="flex w-full flex-col items-center justify-between gap-4 rounded-xl primaryBgLight08 border border-border p-4 sm:flex-row sm:gap-0">
              <div className="text-center sm:text-start">
                <h4 className="font-medium brandColor">
                  {t("accessMortgageCalculationTable")}
                </h4>
                <p className="text-sm text-muted-foreground">{t("viewTable")}</p>
              </div>
              <Button
                onClick={handleSubscribe}
                className="w-full rounded-xl brandBg px-6 py-2 text-white transition-colors hover:primaryBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
              >
                {t("subscribeNow")}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EMIModal;
