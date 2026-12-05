"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from "@/components/ui/dialog";
import toast from "react-hot-toast";
import { AiOutlineClose, AiOutlineCloseCircle } from "react-icons/ai";
import { addReportApi, getReportReasonsApi } from "@/api/apiRoutes";

const ReportModal = ({
  open,
  handleReportModal,
  propertyId,
  setIsReported,
}) => {
  const t = useTranslation();
  const [reportReasons, setReportReasons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReason, setSelectedReason] = useState(null);
  const [reason, setReason] = useState("");

  const fetchReportReasons = async () => {
    try {
      setLoading(true);
      const res = await getReportReasonsApi();
      if (!res?.error) {
        setReportReasons(res?.data);
        if (res?.data?.length === 0) {
          setSelectedReason(0);
        }
      }
    } catch (error) {
      console.error("Error fetching report reasons", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (open) {
      fetchReportReasons();
    }
    return () => {
      setReportReasons([]);
      setLoading(false);
      setSelectedReason(null);
      setReason("");
    };
  }, [open]);

  const ReportSkeleton = () => {
    return (
      <div className="flex w-full flex-col gap-3">
        {[...Array(9)].map((_, index) => (
          <div
            key={index}
            className="primaryBackgroundBg h-12 w-full animate-pulse rounded-md border p-3"
          >
            <div className=""></div>
          </div>
        ))}
      </div>
    );
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (selectedReason === null) {
      toast.error(t("plsSelectReason"));
      return;
    } else if (selectedReason === 0 && reason.trim() === "") {
      toast.error(t("plsWriteReason"));
      return;
    }
    try {
      const res = await addReportApi({
        reason_id: selectedReason === 0 ? null : selectedReason,
        other_message: selectedReason === 0 ? reason : null,
        property_id: propertyId,
      });
      if (!res?.error) {
        toast.success(t(res?.message));
        setIsReported(true);
        handleReportModal();
      } else {
        toast.error(t(res?.message));
        setIsReported(false);
      }
    } catch (error) {
      console.error("Error submitting report", error);
      toast.error(t(error?.message));
    }
  };
  const handleSelectReason = (reason) => {
    if (reason === "Other") {
      setSelectedReason(0);
    } else {
      setSelectedReason(reason?.id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleReportModal}>
      <DialogContent className="!max-w-[300px] rounded-2xl border-border bg-card p-0 text-foreground shadow-soft-lg sm:!max-w-md [&>button]:hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between border-b border-border p-4">
            <div className="text-xl font-bold text-foreground">{t("reportProperty")}</div>
            <button
              type="button"
              className="primaryBackgroundBg text-muted-foreground hover:text-foreground flex h-9 w-9 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={handleReportModal}
              aria-label={"Close Report Modal"}
            >
              <AiOutlineClose size={20} aria-hidden="true" />
            </button>
          </DialogTitle>
          <DialogDescription className="sr-only">
            Report Property
          </DialogDescription>
        </DialogHeader>
        <div className={`p-4 ${reportReasons?.length > 0 ? "h-[500px] overflow-y-auto" : "h-fit"} md:max-h-full`}>
          {reportReasons?.length > 0 && <div className="text-muted-foreground mb-2 text-base">{t("reasons")}</div>}
          <div className="flex w-full flex-col gap-3">
            {loading ? (
              <ReportSkeleton />
            ) : reportReasons?.length > 0 ? (
              <>
                {reportReasons?.map((reason) => (
                  <div
                    key={reason?.id}
                    className={`${selectedReason === reason?.id ? "primaryCheckbox ring-2 ring-primary bg-primary/5" : "border-border bg-background hover:bg-accent/50"} text-sm md:text-base text-foreground border flex items-center justify-between rounded-xl px-3 py-2.5 md:py-3 transition-colors duration-200 hover:cursor-pointer`}
                    onClick={() => handleSelectReason(reason)}
                  >
                    <span className="break-all">{reason?.translated_reason || reason?.reason}</span>
                    <input
                      type="radio"
                      name="reportReason"
                      className="w-4 h-4 md:h-5 md:w-5 shrink-0 accent-primary"
                      value={reason?.id}
                      checked={selectedReason === reason?.id}
                      onChange={() => handleSelectReason(reason)}
                    />
                  </div>
                ))}
                <div
                  key="other-reason"
                  className={`${selectedReason === 0 ? "primaryCheckbox ring-2 ring-primary bg-primary/5" : "border-border bg-background hover:bg-accent/50"} text-sm md:text-base text-foreground border flex justify-center rounded-xl px-3 py-2.5 md:py-3 transition-colors duration-200 hover:cursor-pointer`}
                  onClick={() => handleSelectReason("Other")}
                >
                  {t("other")}
                </div>
              </>
            ) : null}
          </div>
          {selectedReason === 0 && (
            <>
              <div className="text-foreground my-2 text-sm md:text-base font-medium">
                {t("writeReason")}
              </div>
              <div className="flex w-full flex-col">
                <input
                  type="text"
                  className="bg-background border-input text-foreground h-10 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-sm placeholder:text-muted-foreground"
                  placeholder={t("writeReasonPlaceholder")}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </>
          )}
        </div>
        <div className={"flex w-full gap-2 p-3 justify-end md:p-4 border-t border-border"}>
          <button
            type="button"
            className="text-foreground rounded-xl px-4 py-2.5 text-sm md:text-base hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={handleReportModal}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className="brandBg rounded-xl px-4 py-2.5 text-sm md:text-base text-white hover:primaryBg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(e) => submitReport(e)}
          >
            {t("report")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportModal;
