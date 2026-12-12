import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import MetaData from "@/components/meta/MetaData";
import ServiceProviderPortalLayout from "@/components/service-provider/ServiceProviderPortalLayout";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  getProviderDashboardApi,
  updateProviderLeadStatusApi,
} from "@/api/apiRoutes";
import { Mail, MessageCircle, Phone, Search, X, AlertTriangle } from "lucide-react";
import ReportInvalidLeadModal from "@/components/leads/ReportInvalidLeadModal";

const normalizeWhatsappUrl = (number) => {
  if (!number) return null;
  const digits = String(number).replace(/[^0-9]/g, "");
  return digits ? `https://wa.me/${digits}` : null;
};

export default function ServiceProviderLeadsPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const jwtToken = useSelector((state) => state?.User?.jwtToken);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const [editingLead, setEditingLead] = useState(null);
  const [leadForm, setLeadForm] = useState({
    status: "CONTACTED",
    quoted_amount: "",
    provider_notes: "",
  });
  const [updating, setUpdating] = useState(false);
  const [disputeLead, setDisputeLead] = useState(null);
  const [updateError, setUpdateError] = useState(null);

  const fetchLeads = useCallback(async () => {
    if (!jwtToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getProviderDashboardApi({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
      });
      if (res && !res.error) {
        setDashboard(res);
      } else {
        setError(res?.message || t("Unable to load leads."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to load leads."));
    } finally {
      setLoading(false);
    }
  }, [jwtToken, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchLeads]);

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingLead) return;
    setUpdating(true);
    setUpdateError(null);
    try {
      const res = await updateProviderLeadStatusApi(editingLead.id, {
        status: leadForm.status,
        quoted_amount:
          leadForm.quoted_amount !== "" ? Number(leadForm.quoted_amount) : undefined,
        provider_notes: leadForm.provider_notes || undefined,
      });
      if (res && !res.error) {
        setEditingLead(null);
        fetchLeads();
      } else {
        setUpdateError(res?.message || t("Failed to update lead."));
      }
    } catch (err) {
      setUpdateError(err?.message || t("Failed to update lead."));
    } finally {
      setUpdating(false);
    }
  };

  const leads = Array.isArray(dashboard?.leads) ? dashboard.leads : [];

  return (
    <ServiceProviderPortalLayout
      dashboard={dashboard}
      loading={loading}
      title="Incoming Leads & Quotes"
    >
      <MetaData
        title="Incoming Leads | Service Provider Portal"
        description="Filter incoming home service leads, contact customers directly, and send quotes."
      />

      {/* Filter & Search Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {["", "NEW", "CONTACTED", "ESTIMATE_SENT", "CLOSED"].map((st) => (
            <button
              key={st || "ALL"}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
                statusFilter === st
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {st ? st.replace(/_/g, " ") : t("All Leads")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Search customer, phone, ref...")}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-900"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : leads.length === 0 ? (
        <div className="text-center py-12 rounded-2xl bg-white border border-dashed border-slate-300 text-xs text-slate-500">
          {t("No incoming leads match your current filter.")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {leads.map((lead) => {
            const waUrl = normalizeWhatsappUrl(lead.customer_phone);
            return (
              <div
                key={lead.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3 text-xs shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-900">
                    {lead.lead_code || `#${lead.id}`}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {lead.status || "NEW"}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-sm text-slate-900">{lead.customer_name}</div>
                  <div className="text-slate-500">
                    {[lead.city, lead.property_size, lead.budget_range].filter(Boolean).join(" • ")}
                  </div>
                  {(lead.preferred_date || lead.preferred_slot) && (
                    <div className="text-slate-600 mt-1">
                      Preferred: {[lead.preferred_date, lead.preferred_slot].filter(Boolean).join(" • ")}
                    </div>
                  )}
                  {lead.notes && <p className="text-slate-600 mt-1">{lead.notes}</p>}
                </div>

                {lead.quoted_amount && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                    <strong>Quoted:</strong> ₹{Number(lead.quoted_amount).toLocaleString("en-IN")}
                    {lead.provider_notes ? ` — ${lead.provider_notes}` : ""}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {lead.customer_phone && (
                      <a
                        href={`tel:${lead.customer_phone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800"
                      >
                        <Phone className="w-3 h-3 text-emerald-600" />
                        Call
                      </a>
                    )}
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700"
                      >
                        <MessageCircle className="w-3 h-3" />
                        WhatsApp
                      </a>
                    )}
                    {lead.customer_email && (
                      <a
                        href={`mailto:${lead.customer_email}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800"
                      >
                        <Mail className="w-3 h-3 text-indigo-600" />
                        Email
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setDisputeLead(lead)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                    >
                      <AlertTriangle className="w-3 h-3" />
                      Report
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingLead(lead);
                      setLeadForm({
                        status: lead.status || "CONTACTED",
                        quoted_amount: lead.quoted_amount ?? "",
                        provider_notes: lead.provider_notes || "",
                      });
                      setUpdateError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                  >
                    {t("Update Status & Send Quote")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Update Status & Send Quote Modal */}
      {editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl p-6 text-slate-900 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {t("Update Status & Send Quote")}
              </h3>
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3 text-xs">
              {updateError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                  {updateError}
                </div>
              )}

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Lead Status</label>
                <select
                  value={leadForm.status}
                  onChange={(e) => setLeadForm({ ...leadForm, status: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="ESTIMATE_SENT">ESTIMATE_SENT</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {t("Quoted Amount (INR)")}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={leadForm.quoted_amount}
                  onChange={(e) =>
                    setLeadForm({ ...leadForm, quoted_amount: e.target.value })
                  }
                  placeholder="e.g. 14500"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {t("Provider Notes")}
                </label>
                <textarea
                  rows={3}
                  value={leadForm.provider_notes}
                  onChange={(e) =>
                    setLeadForm({ ...leadForm, provider_notes: e.target.value })
                  }
                  placeholder="Include scope breakdown, timeline, or terms..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-60"
              >
                {updating ? t("Saving...") : t("Update Status & Send Quote")}
              </button>
            </form>
          </div>
        </div>
      )}
      <ReportInvalidLeadModal
        isOpen={Boolean(disputeLead)}
        onClose={() => setDisputeLead(null)}
        leadType="service_lead"
        leadId={disputeLead?.id}
        leadLabel={disputeLead?.customer_name || disputeLead?.lead_code || ""}
      />
    </ServiceProviderPortalLayout>
  );
}
