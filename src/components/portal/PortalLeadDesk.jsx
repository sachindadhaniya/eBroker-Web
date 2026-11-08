"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  RefreshCw,
  Phone,
  Users,
  X,
  CalendarClock,
  Plus,
  QrCode,
  Star,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Building,
  UserCheck,
  Check,
  RotateCcw,
  Ban,
} from "lucide-react";
import { portalGet, portalPost, portalPostRaw, portalError } from "@/api/portalApi";

const label = (value) => value?.replaceAll("_", " ") || "—";
const inputClass =
  "w-full rounded-lg border border-[#DBDADE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7367F0]";

/** Modal to capture new walk-in / incoming buyer enquiries with 30-day duplicate detection */
function AddLeadModal({ role, stages, assignees, onClose, onSaved }) {
  const [formData, setFormData] = useState({
    buyer_name: "",
    buyer_phone: "",
    buyer_email: "",
    source_platform: "WALK_IN",
    preferred_bhk: "",
    budget_min: "",
    budget_max: "",
    preferred_location: "",
    notes: "",
    assigned_agent_id: "",
  });
  const [duplicateAlert, setDuplicateAlert] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setDuplicateAlert(null);

    try {
      const res = await portalPostRaw(`workspace/${role}/leads`, formData);
      if (res?.is_duplicate) {
        setDuplicateAlert(res.message || "Existing lead found for this phone number. Repeat walk-in merged.");
        setTimeout(() => {
          onSaved({ isDuplicate: true, lead: res.data });
        }, 1800);
      } else {
        onSaved({ isDuplicate: false, lead: res.data });
      }
    } catch (err) {
      setErrorMessage(portalError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-lead-title"
    >
      <div className="w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#7367F0]/10 text-[#7367F0] flex items-center justify-center font-bold">
              <Plus size={20} />
            </div>
            <div>
              <h2 id="add-lead-title" className="text-lg font-bold text-[#2F2B3D]">
                Capture Buyer Enquiry / Walk-in
              </h2>
              <p className="text-xs text-slate-500">
                15-minute SLA timer begins automatically on submission.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {duplicateAlert && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 flex items-start gap-3">
            <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-semibold text-amber-900">Repeat Customer Detected</p>
              <p className="mt-0.5 text-xs text-amber-700">{duplicateAlert}</p>
              <p className="mt-1 text-[11px] font-medium text-amber-900">Merging requirements & updating lead profile…</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-start gap-2">
            <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={16} />
            <span className="text-xs">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Source Platform Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Enquiry Source / Touchpoint *
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {[
                { id: "WALK_IN", label: "Walk-in" },
                { id: "PHONE_CALL", label: "Phone Call" },
                { id: "WHATSAPP", label: "WhatsApp" },
                { id: "ONLINE_PORTAL", label: "Portal" },
                { id: "REFERRAL", label: "Referral" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, source_platform: s.id }))}
                  className={`rounded-lg py-2 px-1 text-xs font-semibold border transition-all text-center ${
                    formData.source_platform === s.id
                      ? "bg-[#7367F0] text-white border-[#7367F0] shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Buyer Name *
              </label>
              <input
                required
                type="text"
                placeholder="Full Name"
                value={formData.buyer_name}
                onChange={(e) => setFormData((prev) => ({ ...prev, buyer_name: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                required
                type="tel"
                placeholder="10-digit Phone"
                value={formData.buyer_phone}
                onChange={(e) => setFormData((prev) => ({ ...prev, buyer_phone: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Optional email"
                value={formData.buyer_email}
                onChange={(e) => setFormData((prev) => ({ ...prev, buyer_email: e.target.value }))}
                className={inputClass}
              />
            </div>
            {assignees?.length > 0 ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assign Agent / Sales Rep
                </label>
                <select
                  value={formData.assigned_agent_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, assigned_agent_id: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">Auto-assign or Unassigned</option>
                  {assignees.map((a) => (
                    <option key={`${a.agency_id || a.staff_id}-${a.id}`} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {/* Requirements: BHK & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred BHK / Type
              </label>
              <select
                value={formData.preferred_bhk}
                onChange={(e) => setFormData((prev) => ({ ...prev, preferred_bhk: e.target.value }))}
                className={inputClass}
              >
                <option value="">Any BHK</option>
                <option value="1 BHK">1 BHK</option>
                <option value="2 BHK">2 BHK</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4 BHK">4 BHK</option>
                <option value="Penthouse / Villa">Penthouse / Villa</option>
                <option value="Commercial">Commercial / Office</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Location
              </label>
              <input
                type="text"
                placeholder="e.g. Kalawad Road, Ring Road"
                value={formData.preferred_location}
                onChange={(e) => setFormData((prev) => ({ ...prev, preferred_location: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          {/* Budget Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Budget Min (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 5000000"
                value={formData.budget_min}
                onChange={(e) => setFormData((prev) => ({ ...prev, budget_min: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Budget Max (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 8000000"
                value={formData.budget_max}
                onChange={(e) => setFormData((prev) => ({ ...prev, budget_max: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Requirements & Notes
            </label>
            <textarea
              rows={3}
              placeholder="Immediate requirements, financing plans, family preferences..."
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#7367F0] px-5 py-2 text-sm font-semibold text-white hover:bg-[#685dd8] shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? "Capturing…" : "Capture & Dispatch SLA"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Site Visits & Digital Gate-Pass Manager inside Lead Detail */
function SiteVisitsSection({ lead, role }) {
  const queryClient = useQueryClient();
  const [isScheduling, setIsScheduling] = useState(false);
  const [feedbackVisit, setFeedbackVisit] = useState(null);
  const [feedbackScore, setFeedbackScore] = useState(5);
  const [feedbackRemarks, setFeedbackRemarks] = useState("");
  const [actionError, setActionError] = useState(null);

  const [visitDate, setVisitDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("11:00 AM - 12:00 PM");
  const [attendeesCount, setAttendeesCount] = useState(2);
  const [visitNotes, setVisitNotes] = useState("");

  const visitsQuery = useQuery({
    queryKey: ["portalLeadSiteVisits", role, lead.id],
    queryFn: () => portalGet(`workspace/${role}/leads/${lead.id}/site-visits`),
    retry: false,
  });

  const scheduleMutation = useMutation({
    mutationFn: () =>
      portalPost(`workspace/${role}/leads/${lead.id}/site-visit`, {
        visit_date: visitDate,
        time_slot: timeSlot,
        attendees_count: attendeesCount,
        notes: visitNotes || undefined,
      }),
    onSuccess: () => {
      setIsScheduling(false);
      setVisitNotes("");
      queryClient.invalidateQueries({ queryKey: ["portalLeadSiteVisits", role, lead.id] });
      queryClient.invalidateQueries({ queryKey: ["portalLeads", role] });
    },
    onError: (err) => setActionError(portalError(err)),
  });

  const verifyMutation = useMutation({
    mutationFn: (visitId) =>
      portalPost(`workspace/${role}/site-visits/${visitId}/verify`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portalLeadSiteVisits", role, lead.id] });
      queryClient.invalidateQueries({ queryKey: ["portalLeads", role] });
    },
    onError: (err) => setActionError(portalError(err)),
  });

  const feedbackMutation = useMutation({
    mutationFn: () =>
      portalPost(`workspace/${role}/site-visits/${feedbackVisit.id}/feedback`, {
        feedback_score: feedbackScore,
        feedback_remarks: feedbackRemarks || undefined,
      }),
    onSuccess: () => {
      setFeedbackVisit(null);
      setFeedbackRemarks("");
      queryClient.invalidateQueries({ queryKey: ["portalLeadSiteVisits", role, lead.id] });
      queryClient.invalidateQueries({ queryKey: ["portalLeads", role] });
    },
    onError: (err) => setActionError(portalError(err)),
  });

  const cancelMutation = useMutation({
    mutationFn: (visitId) =>
      portalPost(`workspace/${role}/site-visits/${visitId}/cancel`, {
        cancellation_reason: "Cancelled by workspace agent",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portalLeadSiteVisits", role, lead.id] });
    },
    onError: (err) => setActionError(portalError(err)),
  });

  const visits = visitsQuery.data || [];

  return (
    <div className="space-y-4">
      {actionError && (
        <div className="rounded-lg bg-red-50 p-2 text-xs text-red-600 flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="text-red-400 hover:text-red-700">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <QrCode size={16} className="text-[#7367F0]" />
            Site Visits & Gate Passes
          </h3>
          <p className="text-xs text-slate-500">
            QR gate passes allow security check-in and automated feedback tracking.
          </p>
        </div>
        {!isScheduling && (
          <button
            type="button"
            onClick={() => setIsScheduling(true)}
            className="flex items-center gap-1 rounded-lg bg-[#7367F0]/10 px-3 py-1.5 text-xs font-bold text-[#7367F0] hover:bg-[#7367F0]/20"
          >
            <Plus size={14} />
            Schedule Visit
          </button>
        )}
      </div>

      {/* Schedule Form */}
      {isScheduling && (
        <div className="rounded-xl border border-[#7367F0]/30 bg-[#7367F0]/5 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#7367F0]/20 pb-2">
            <span className="text-xs font-bold text-[#7367F0]">Generate New Gate Pass</span>
            <button
              type="button"
              onClick={() => setIsScheduling(false)}
              className="text-slate-400 hover:text-slate-600 text-xs"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Visit Date
              </label>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className={inputClass}
              >
                <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                <option value="12:00 PM - 01:00 PM">12:00 PM - 01:00 PM</option>
                <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Number of Attendees
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={attendeesCount}
                onChange={(e) => setAttendeesCount(Number(e.target.value) || 1)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Visitor Notes
              </label>
              <input
                type="text"
                placeholder="Family visit, VIP buyer..."
                value={visitNotes}
                onChange={(e) => setVisitNotes(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={scheduleMutation.isPending}
              onClick={() => scheduleMutation.mutate()}
              className="rounded-lg bg-[#7367F0] px-4 py-2 text-xs font-bold text-white hover:bg-[#685dd8] shadow-sm disabled:opacity-50"
            >
              {scheduleMutation.isPending ? "Generating…" : "Generate Digital Gate Pass"}
            </button>
          </div>
        </div>
      )}

      {/* Record Feedback Modal */}
      {feedbackVisit && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <Star size={14} className="text-amber-500 fill-amber-500" />
              Record Post-Visit Feedback (Gate Pass #{feedbackVisit.gate_pass_qr_token})
            </span>
            <button
              type="button"
              onClick={() => setFeedbackVisit(null)}
              className="text-slate-400 hover:text-slate-600 text-xs"
            >
              Cancel
            </button>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Buyer Rating (1 to 5 Stars)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFeedbackScore(star)}
                  className={`p-1.5 rounded-lg border text-base transition-transform ${
                    feedbackScore >= star
                      ? "bg-amber-100 border-amber-300 text-amber-500 scale-105"
                      : "bg-white border-slate-200 text-slate-300"
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-slate-700">
                {feedbackScore} of 5 Stars
              </span>
              {feedbackScore >= 4 && (
                <span className="ml-2 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  ⚡ Auto-advances lead to Negotiation
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Feedback Remarks
            </label>
            <textarea
              rows={2}
              placeholder="Buyer impressions, layout likes/dislikes, price discussion..."
              value={feedbackRemarks}
              onChange={(e) => setFeedbackRemarks(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={feedbackMutation.isPending}
              onClick={() => feedbackMutation.mutate()}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm disabled:opacity-50"
            >
              {feedbackMutation.isPending ? "Saving…" : "Save Feedback & Advance"}
            </button>
          </div>
        </div>
      )}

      {/* Visits List */}
      {visitsQuery.isPending ? (
        <p className="text-xs text-slate-400 py-3">Loading site visits…</p>
      ) : visits.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-slate-400">
          <QrCode className="mx-auto text-slate-300 mb-2" size={28} />
          <p className="text-xs font-semibold">No site visits scheduled yet.</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Click &quot;Schedule Visit&quot; above to generate a visitor gate pass.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visits.map((visit) => {
            const isConfirmed = visit.status === "CONFIRMED" || visit.status === "REQUESTED";
            const isVerified = visit.status === "VISITED_VERIFIED";
            const isCompleted = visit.status === "COMPLETED";
            const isCancelled = visit.status === "CANCELLED";

            return (
              <div
                key={visit.id}
                className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs hover:border-[#7367F0]/40 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#7367F0] bg-[#7367F0]/10 px-2 py-0.5 rounded">
                      {visit.gate_pass_qr_token || "GATE-PASS"}
                    </span>
                    {visit.gate_pass_pin && (
                      <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        PIN: {visit.gate_pass_pin}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isCompleted
                        ? "bg-purple-100 text-purple-700"
                        : isVerified
                        ? "bg-emerald-100 text-emerald-700"
                        : isConfirmed
                        ? "bg-blue-100 text-blue-700"
                        : isCancelled
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {label(visit.status)}
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-slate-400" />
                    <span>{visit.visit_date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={13} className="text-slate-400" />
                    <span>{visit.time_slot}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users size={13} className="text-slate-400" />
                    <span>{visit.attendees_count || 1} visitor(s)</span>
                  </div>
                </div>

                {visit.notes && (
                  <p className="mt-1.5 text-[11px] text-slate-500 bg-slate-50 p-1.5 rounded">
                    {visit.notes}
                  </p>
                )}

                {visit.feedback_score ? (
                  <div className="mt-2 p-2 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
                    <div className="flex items-center gap-1 font-bold">
                      <Star size={13} className="text-amber-500 fill-amber-500" />
                      Feedback: {visit.feedback_score}/5 Stars
                    </div>
                    {visit.feedback_remarks && (
                      <p className="mt-0.5 text-[11px] text-amber-800">{visit.feedback_remarks}</p>
                    )}
                  </div>
                ) : null}

                {/* Actions */}
                <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-50 pt-2">
                  {isConfirmed && (
                    <>
                      <button
                        type="button"
                        disabled={verifyMutation.isPending}
                        onClick={() => verifyMutation.mutate(visit.id)}
                        className="flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Check size={12} />
                        Verify Gate Check-in
                      </button>
                      <button
                        type="button"
                        disabled={cancelMutation.isPending}
                        onClick={() => cancelMutation.mutate(visit.id)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-500 hover:text-red-600"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {isVerified && !visit.feedback_score && (
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackVisit(visit);
                        setFeedbackScore(5);
                      }}
                      className="flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-600"
                    >
                      <Star size={12} />
                      Record Feedback
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MatchingInventorySection({ lead, role, onScheduleVisit }) {
  const query = useQuery({
    queryKey: ["portalLeadMatchingInventory", role, lead.id],
    queryFn: () => portalGet(`workspace/${role}/leads/${lead.id}/matching-inventory`),
  });

  const matchingUnits = query.data?.matching_units || [];
  const matchingProperties = query.data?.matching_properties || [];

  if (query.isPending) {
    return <p className="text-xs text-slate-500 py-4 text-center">Finding matching inventory…</p>;
  }

  if (query.isError) {
    return (
      <div className="rounded-lg bg-red-50 p-2 text-xs text-red-600">
        {portalError(query.error)}
      </div>
    );
  }

  if (!matchingUnits.length && !matchingProperties.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-xs text-slate-500">
        <Building className="mx-auto mb-2 text-slate-400" size={24} />
        <p className="font-semibold text-slate-700">No Direct Inventory Match Found</p>
        <p className="text-[11px] text-slate-400 mt-1">
          Adjust the buyer&apos;s BHK preference or budget range in Follow-up to widen inventory matching.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Building size={14} className="text-[#7367F0]" />
            Matching Project Units ({matchingUnits.length})
          </h4>
          <p className="text-[11px] text-slate-500">
            Available units matching buyer&apos;s budget and BHK configuration.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
        {matchingUnits.map((unit) => (
          <div key={unit.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs space-y-1.5 hover:border-[#7367F0]/40 transition-colors">
            <div className="flex items-start justify-between gap-1">
              <div>
                <span className="font-bold text-xs text-slate-800">Unit #{unit.unit_number}</span>
                <span className="ml-1.5 text-[11px] font-semibold text-[#7367F0] bg-[#7367F0]/10 px-1.5 py-0.5 rounded">
                  {unit.bhk} BHK ({unit.configuration || "Standard"})
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Available
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              {unit.project?.title || "Active Project"}
            </p>
            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
              <span className="font-extrabold text-slate-900">
                ₹{Number(unit.total_price || unit.base_price || 0).toLocaleString("en-IN")}
              </span>
              <span className="text-slate-400">
                {unit.carpet_area ? `${unit.carpet_area} sq.ft` : ""}
              </span>
            </div>
            <div className="pt-1.5 flex gap-1.5">
              <button
                type="button"
                onClick={() => onScheduleVisit(unit)}
                className="w-full rounded-lg bg-[#7367F0]/10 hover:bg-[#7367F0]/20 text-[#7367F0] text-[11px] font-bold py-1 px-2 text-center transition-colors"
              >
                Schedule Visit for Unit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LeadEditor({ lead, role, stages, assignees, onClose, onSaved }) {
  const userId = useSelector((state) => state.User?.data?.id);
  const [activeTab, setActiveTab] = useState("followup"); // followup | visits | history
  const history = useQuery({
    queryKey: ["portalLeadHistory", userId, role, lead.id],
    queryFn: () => portalGet(`workspace/${role}/leads/${lead.id}/activities`),
    retry: false,
  });
  const [stage, setStage] = useState(lead.stage || "NEW");
  const [notes, setNotes] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [assignee, setAssignee] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      portalPost(`workspace/${role}/leads/${lead.id}`, {
        stage,
        notes: notes || undefined,
        follow_up_at: followUp ? new Date(followUp).toISOString() : undefined,
        assigned_agent_id: assignee || undefined,
      }),
    onSuccess: onSaved,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-editor-title"
    >
      <div className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 id="lead-editor-title" className="text-lg font-bold text-[#2F2B3D]">
              {lead.buyer_name || "Buyer enquiry"}
            </h2>
            <p className="text-xs text-slate-500">
              {lead.buyer_phone || "No phone"} · Lead #{lead.id} · Stage:{" "}
              <span className="font-semibold text-[#7367F0]">{label(lead.stage)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead editor"
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("followup")}
            className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-colors ${
              activeTab === "followup"
                ? "border-[#7367F0] text-[#7367F0]"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Follow-up & Stage
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("visits")}
            className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "visits"
                ? "border-[#7367F0] text-[#7367F0]"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <QrCode size={13} />
            Site Visits & Gate Pass
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "inventory"
                ? "border-[#7367F0] text-[#7367F0]"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Building size={13} />
            Matching Inventory
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-colors ${
              activeTab === "history"
                ? "border-[#7367F0] text-[#7367F0]"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Activity Timeline
          </button>
        </div>

        {activeTab === "followup" && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              mutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-slate-700">
                Pipeline Stage
                <select
                  value={stage}
                  onChange={(event) => setStage(event.target.value)}
                  className={`${inputClass} mt-1`}
                >
                  {stages.map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </select>
              </label>

              {assignees.length > 0 && (
                <label className="block text-xs font-semibold text-slate-700">
                  Assign To
                  <select
                    value={assignee}
                    onChange={(event) => setAssignee(event.target.value)}
                    className={`${inputClass} mt-1`}
                  >
                    <option value="">Keep current assignment</option>
                    {assignees.map((a) => (
                      <option
                        key={`${a.agency_id || a.staff_id}-${a.id}`}
                        value={a.id}
                      >
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            <label className="block text-xs font-semibold text-slate-700">
              Next Follow-up Scheduled
              <input
                type="datetime-local"
                value={followUp}
                onChange={(event) => setFollowUp(event.target.value)}
                className={`${inputClass} mt-1`}
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Activity / Meeting Notes
              <textarea
                rows={3}
                maxLength={5000}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className={`${inputClass} mt-1`}
                placeholder="Requirements, call outcome or next action"
              />
            </label>

            {mutation.isError && (
              <p role="alert" className="text-xs text-red-600">
                {portalError(mutation.error)}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-600">
                Close
              </button>
              <button
                disabled={mutation.isPending}
                className="rounded-lg bg-[#7367F0] px-4 py-2 text-xs font-bold text-white hover:bg-[#685dd8] shadow-sm disabled:opacity-50"
              >
                {mutation.isPending ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {activeTab === "visits" && (
          <SiteVisitsSection lead={lead} role={role} />
        )}

        {activeTab === "inventory" && (
          <MatchingInventorySection
            lead={lead}
            role={role}
            onScheduleVisit={() => setActiveTab("visits")}
          />
        )}

        {activeTab === "history" && (
          <div className="rounded-xl bg-slate-50 p-4 max-h-72 overflow-y-auto">
            {history.isPending ? (
              <p className="text-xs text-slate-500">Loading activity…</p>
            ) : history.isError ? (
              <p role="alert" className="text-xs text-red-600">
                {portalError(history.error)}
              </p>
            ) : (
              <ul className="space-y-3">
                {history.data?.map((activity) => (
                  <li key={activity.id} className="text-xs border-l-2 border-[#7367F0]/40 pl-3">
                    <p className="font-bold text-slate-800">{activity.summary}</p>
                    {activity.description && (
                      <p className="mt-0.5 whitespace-pre-wrap text-slate-600 text-[11px]">
                        {activity.description}
                      </p>
                    )}
                    <p className="mt-1 text-[10px] text-slate-400">
                      {new Date(activity.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
                {!history.data?.length && (
                  <li className="text-xs text-slate-500">
                    No activity recorded yet.
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PortalLeadDesk({ role = "agent" }) {
  const token = useSelector((state) => state.User?.jwtToken);
  const userId = useSelector((state) => state.User?.data?.id);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [stage, setStage] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  useEffect(() => {
    setSelected(null);
    setFeedbackBanner(null);
  }, [userId, role]);

  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["portalLeads", role, userId, search, stage, page],
    queryFn: () =>
      portalGet(`workspace/${role}/leads`, { search, stage, page }),
    enabled: Boolean(token),
    retry: false,
  });

  const leads = query.data?.leads;

  const handleLeadSaved = (result) => {
    setShowAddModal(false);
    client.invalidateQueries({ queryKey: ["portalLeads", role] });
    if (result?.isDuplicate) {
      setFeedbackBanner({
        type: "amber",
        message: "Existing customer found! Duplicate enquiry merged into lead #" + result.lead?.id + ".",
      });
    } else {
      setFeedbackBanner({
        type: "green",
        message: "New lead captured successfully! 15-minute SLA timer active.",
      });
    }
    setTimeout(() => setFeedbackBanner(null), 5000);
  };

  return (
    <section id="leads" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[#2F2B3D]">
            <Users className="text-[#7367F0]" size={22} />
            Lead CRM & Walk-in Desk
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Capture buyer enquiries, schedule QR gate pass visits, and track conversions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#7367F0] px-4 py-2 text-sm font-semibold text-white hover:bg-[#685dd8] shadow-sm transition-all"
          >
            <Plus size={16} />
            + Add Walk-in / New Lead
          </button>
          <button
            onClick={() => query.refetch()}
            disabled={!token || query.isFetching}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={query.isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className={`rounded-xl p-3 text-sm flex items-center justify-between shadow-xs ${
            feedbackBanner.type === "amber"
              ? "bg-amber-50 text-amber-800 border border-amber-200"
              : "bg-emerald-50 text-emerald-800 border border-emerald-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackBanner.type === "amber" ? (
              <AlertTriangle size={16} className="text-amber-600" />
            ) : (
              <CheckCircle2 size={16} className="text-emerald-600" />
            )}
            <span className="font-medium text-xs sm:text-sm">{feedbackBanner.message}</span>
          </div>
          <button onClick={() => setFeedbackBanner(null)} className="opacity-60 hover:opacity-100">
            <X size={15} />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <form
          className="flex flex-1 min-w-60 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput);
            setPage(1);
          }}
        >
          <input
            aria-label="Search leads"
            placeholder="Search buyer name or phone"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className={inputClass}
          />
          <button
            aria-label="Search"
            className="rounded-lg bg-[#7367F0] px-3.5 text-white hover:bg-[#685dd8]"
          >
            <Search size={18} />
          </button>
        </form>
        <select
          aria-label="Filter lead stage"
          value={stage}
          onChange={(event) => {
            setStage(event.target.value);
            setPage(1);
          }}
          className={`${inputClass} sm:w-56`}
        >
          <option value="">All stages</option>
          {query.data?.stages?.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
      </div>

      {!token ? (
        <p className="p-8 text-center text-slate-500">
          Sign in to view your workspace leads.
        </p>
      ) : query.isPending ? (
        <p role="status" className="p-8 text-center text-slate-500">
          Loading leads…
        </p>
      ) : query.isError ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {portalError(query.error)}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-[#DBDADE] bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  {[
                    "Buyer",
                    "Stage",
                    "Requirements / Source",
                    "Inquiries",
                    "Next follow-up",
                    "Actions",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads?.data?.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#2F2B3D]">
                        {lead.buyer_name || "Buyer enquiry"}
                      </div>
                      {lead.buyer_phone && (
                        <a
                          href={`tel:${lead.buyer_phone.replace(/[^+\d]/g, "")}`}
                          className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#7367F0] font-medium"
                        >
                          <Phone size={11} />
                          {lead.buyer_phone}
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-[#7367F0]/10 px-2 py-1 text-xs font-semibold text-[#7367F0]">
                        {label(lead.stage)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-semibold text-slate-700">
                        {lead.preferred_bhk || "BHK not specified"}
                        {lead.preferred_location ? ` · ${lead.preferred_location}` : ""}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        via {lead.source_platform || lead.source || "Direct"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[11px] ${
                          (lead.merged_inquiries_count || 1) > 1
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {(lead.merged_inquiries_count || 1) > 1 ? `⚡ ${lead.merged_inquiries_count} inquiries` : "1st inquiry"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {lead.metadata?.follow_up_at ? (
                        <span
                          className={
                            new Date(lead.metadata.follow_up_at) < new Date()
                              ? "text-red-600 font-semibold"
                              : ""
                          }
                        >
                          <CalendarClock size={13} className="mr-1 inline" />
                          {new Date(
                            lead.metadata.follow_up_at,
                          ).toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Not scheduled</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => {
                          setSelected(lead);
                        }}
                        className="rounded-lg bg-[#7367F0]/10 px-3 py-1.5 text-xs font-bold text-[#7367F0] hover:bg-[#7367F0]/20 transition-colors"
                      >
                        View & Manage &rarr;
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!leads?.data?.length && (
              <p className="p-10 text-center text-sm text-slate-500">
                No leads match this view.
              </p>
            )}
          </div>
          <div className="flex items-center justify-between text-sm text-slate-500 pt-1">
            <span>
              {leads?.total || 0} leads · Page {leads?.current_page || 1} of{" "}
              {leads?.last_page || 1}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40 hover:bg-slate-50"
              >
                Previous
              </button>
              <button
                disabled={page >= (leads?.last_page || 1)}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Add Lead / Walk-in Modal */}
      {showAddModal && (
        <AddLeadModal
          role={role}
          stages={query.data?.stages || []}
          assignees={query.data?.assignees || []}
          onClose={() => setShowAddModal(false)}
          onSaved={handleLeadSaved}
        />
      )}

      {/* Lead Editor & Site Visits Drawer */}
      {token && selected && (
        <LeadEditor
          key={selected.id}
          lead={selected}
          role={role}
          stages={query.data?.stages || []}
          assignees={query.data?.assignees || []}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setSelected(null);
            client.invalidateQueries({ queryKey: ["portalLeads", role] });
          }}
        />
      )}
    </section>
  );
}
