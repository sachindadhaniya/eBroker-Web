import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "@/components/context/TranslationContext";
import { requestCallbackApi } from "@/api/apiRoutes";
import { CheckCircle2, PhoneCall, Send } from "lucide-react";

export default function RequestCallbackCard({
  audienceType = "owner",
  packageId = null,
  title = "Need Help Choosing a Plan? Request an Expert Callback",
  subtitle = "Our dedicated Relationship Manager will call you with custom pricing & ROI guidance.",
}) {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const userData = useSelector((state) => state?.User?.data);

  const [form, setForm] = useState({
    name: userData?.name || "",
    phone: userData?.mobile || "",
    email: userData?.email || "",
    city: userData?.city || "",
    audience_type: audienceType,
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await requestCallbackApi({
        ...form,
        package_id: packageId || undefined,
      });
      if (res && !res.error) {
        setSubmitted(true);
      } else {
        setError(res?.message || t("Unable to submit callback request."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to submit callback request."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-slate-900">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
          <PhoneCall className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">{t(title)}</h3>
          <p className="text-xs text-slate-600 mt-0.5">{t(subtitle)}</p>
        </div>
      </div>

      {submitted ? (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {t("Callback request received! Our Relationship Manager will reach out shortly.")}
          </span>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-emerald-700 font-bold underline shrink-0"
          >
            {t("New Request")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={`${t("Full Name")} *`}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder={`${t("Phone Number")} *`}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder={t("City")}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
            <select
              value={form.audience_type}
              onChange={(e) => setForm({ ...form, audience_type: e.target.value })}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            >
              <option value="owner">{t("Property Owner")}</option>
              <option value="buyer">{t("Buyer")}</option>
              <option value="tenant">{t("Tenant")}</option>
              <option value="broker">{t("Broker / Agent")}</option>
              <option value="developer">{t("Developer / Builder")}</option>
              <option value="advertiser">{t("Banner Advertiser")}</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder={t("Requirements or preferred callback time...")}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-60 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? t("Sending...") : t("Request Callback")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
