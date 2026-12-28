import React, { useState } from "react";
import { useTranslation } from "@/components/context/TranslationContext";
import { submitLeadDisputeApi } from "@/api/apiRoutes";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

const DISPUTE_REASONS = [
  "Invalid / Disconnected Phone Number",
  "Duplicate Lead",
  "Spam / Bot Inquiry",
  "Wrong Location / Budget Mismatch",
  "Customer Already Purchased",
];

export default function ReportInvalidLeadModal({
  isOpen,
  onClose,
  leadType = "crm_lead",
  leadId,
  leadLabel = "",
  onSuccess,
}) {
  const dialogRef = useAccessibleDialog(isOpen && Boolean(leadId), onClose);
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [reason, setReason] = useState(DISPUTE_REASONS[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !leadId) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await submitLeadDisputeApi({
        lead_type: leadType,
        lead_id: leadId,
        reason,
        notes: notes || undefined,
      });
      if (res && !res.error) {
        setSubmitted(true);
        if (onSuccess) onSuccess(res.dispute);
      } else {
        setError(res?.message || t("Unable to submit dispute."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to submit lead dispute."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-invalid-lead-modal-title"
        className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-6 text-card-foreground space-y-4"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <div>
              <h3 id="report-invalid-lead-modal-title" className="text-base font-bold text-foreground">
                {t("Report Invalid Lead")}
              </h3>
              {leadLabel && <p className="text-[11px] text-muted-foreground">{leadLabel}</p>}
            </div>
          </div>
          <button
            type="button"
            aria-label={t("Close")}
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-4 space-y-3 text-xs">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="font-bold text-slate-900">
              {t("Dispute submitted for Admin review. Credit will be restored upon approval.")}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-semibold"
            >
              {t("Done")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {t("Dispute Reason")} *
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                {DISPUTE_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {t("Additional Details")}
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("Provide call attempt notes or reason...")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold disabled:opacity-60"
            >
              {submitting ? t("Submitting...") : t("Submit Lead Dispute")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
