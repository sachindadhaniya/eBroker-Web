import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import MetaData from "@/components/meta/MetaData";
import ServiceProviderPortalLayout from "@/components/service-provider/ServiceProviderPortalLayout";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  getHomeServicesCatalogApi,
  getProviderDashboardApi,
  updateProviderProfileApi,
} from "@/api/apiRoutes";
import { Plus, Save, Trash2 } from "lucide-react";

export default function ServiceProviderProfilePage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const jwtToken = useSelector((state) => state?.User?.jwtToken);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    is_active: true,
    working_hours: "",
    starting_price: "",
    price_unit: "",
    contact_phone: "",
    whatsapp_number: "",
    contact_email: "",
    website_url: "",
    city: "",
    address: "",
    experience_years: "",
    services_offered: "",
    description: "",
  });
  const [packages, setPackages] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const fetchProfile = useCallback(async () => {
    if (!jwtToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await getProviderDashboardApi();
      if (res && !res.error) {
        setDashboard(res);
        if (Array.isArray(res.catalog) && res.catalog.length > 0) {
          setCatalog(res.catalog);
        } else {
          getHomeServicesCatalogApi()
            .then((catRes) => {
              if (Array.isArray(catRes?.catalog)) {
                setCatalog(catRes.catalog);
              }
            })
            .catch(() => {});
        }
        const p = res.provider;
        if (p) {
          const cats = Array.isArray(p.categories) && p.categories.length > 0
            ? p.categories
            : p.category
              ? [p.category]
              : [];
          setSelectedCategories(cats);
          setForm({
            is_active: Boolean(p.is_active),
            working_hours: p.working_hours || "",
            starting_price: p.starting_price || "",
            price_unit: p.price_unit || "",
            contact_phone: p.contact_phone || "",
            whatsapp_number: p.whatsapp_number || "",
            contact_email: p.contact_email || "",
            website_url: p.website_url || "",
            city: p.city || "",
            address: p.address || "",
            experience_years: p.experience_years ?? "",
            services_offered: Array.isArray(p.services_offered)
              ? p.services_offered.join(", ")
              : p.services_offered || "",
            description: p.description || "",
          });
          const pkgs = Array.isArray(p.packages)
            ? p.packages
            : Array.isArray(p.packages_json)
              ? p.packages_json
              : [];
          setPackages(pkgs);
        }
      }
    } catch {
      // Handled by layout/feedback
    } finally {
      setLoading(false);
    }
  }, [jwtToken]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleAddPackage = () => {
    setPackages((prev) => [...prev, { name: "", price: "", description: "" }]);
  };

  const handleRemovePackage = (idx) => {
    setPackages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePackageChange = (idx, field, value) => {
    setPackages((prev) =>
      prev.map((pkg, i) => (i === idx ? { ...pkg, [field]: value } : pkg))
    );
  };

  const handleToggleCategory = (code) => {
    setSelectedCategories((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (selectedCategories.length === 0) {
      setFeedback({ type: "error", text: t("Please select at least one service category.") });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const cleanPackages = packages
        .filter((p) => p.name.trim())
        .map((p) => ({
          name: p.name.trim(),
          price: p.price.trim(),
          description: p.description.trim(),
        }));

      const cleanServices = form.services_offered
        ? String(form.services_offered)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const res = await updateProviderProfileApi({
        provider_id: dashboard?.provider?.id,
        ...form,
        category: selectedCategories[0],
        categories: selectedCategories,
        services_offered: cleanServices,
        experience_years: form.experience_years
          ? Number(form.experience_years)
          : undefined,
        packages_json: cleanPackages,
      });
      if (res && !res.error) {
        setFeedback({ type: "success", text: res.message || t("Profile saved.") });
        fetchProfile();
      } else {
        setFeedback({ type: "error", text: res?.message || t("Failed to save profile.") });
      }
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || t("Failed to save profile.") });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ServiceProviderPortalLayout
      dashboard={dashboard}
      loading={loading}
      title="Profile & Packages"
    >
      <MetaData
        title="Profile & Packages | Service Provider Portal"
        description="Manage your business profile, availability, pricing, contact details, and tiered service packages."
      />

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-6 text-xs text-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t("Business Profile & Availability")}
            </h2>
            <p className="text-slate-500">
              {t("Keep your contact details, service area, and packages up to date.")}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-800 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>{t("Accepting Inquiries")}</span>
          </label>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-xl border ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Working Hours</label>
            <input
              type="text"
              value={form.working_hours}
              onChange={(e) => setForm({ ...form, working_hours: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Starting Price</label>
            <input
              type="text"
              value={form.starting_price}
              onChange={(e) => setForm({ ...form, starting_price: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Price Unit</label>
            <input
              type="text"
              value={form.price_unit}
              onChange={(e) => setForm({ ...form, price_unit: e.target.value })}
              placeholder="per service"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Contact Phone</label>
            <input
              type="tel"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">WhatsApp Number</label>
            <input
              type="tel"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Business Email</label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Website URL</label>
            <input
              type="url"
              value={form.website_url}
              onChange={(e) => setForm({ ...form, website_url: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Experience (Years)</label>
            <input
              type="number"
              min={0}
              value={form.experience_years}
              onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-600 font-semibold mb-1">Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-slate-600 font-semibold mb-2">
            {t("Service Categories (Select Multiple)")} *
          </label>
          {catalog.length === 0 ? (
            <p className="text-slate-500">Loading service categories...</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {catalog.map((cat) => {
                const active = selectedCategories.includes(cat.service_code);
                return (
                  <button
                    key={cat.service_code}
                    type="button"
                    onClick={() => handleToggleCategory(cat.service_code)}
                    className={`px-3 py-1.5 rounded-xl border font-semibold transition-colors ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className="block text-slate-600 font-semibold mb-1">
            {t("Services Offered (comma-separated)")}
          </label>
          <input
            type="text"
            value={form.services_offered}
            onChange={(e) => setForm({ ...form, services_offered: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-slate-600 font-semibold mb-1">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
          />
        </div>

        {/* Tiered Packages Editor */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t("Tiered Packages Editor")}</h3>
              <p className="text-[11px] text-slate-500">
                {t("Define fixed or starting packages displayed on your marketplace card.")}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddPackage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold border border-indigo-200"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("Add Package")}
            </button>
          </div>

          {packages.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-500">
              {t("No tiered packages added yet.")}
            </div>
          ) : (
            <div className="space-y-2.5">
              {packages.map((pkg, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <input
                    type="text"
                    placeholder="Package Name"
                    value={pkg.name}
                    onChange={(e) => handlePackageChange(idx, "name", e.target.value)}
                    className="sm:col-span-3 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    placeholder="Price (e.g. ₹7,999)"
                    value={pkg.price}
                    onChange={(e) => handlePackageChange(idx, "price", e.target.value)}
                    className="sm:col-span-3 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    placeholder="Short description"
                    value={pkg.description}
                    onChange={(e) => handlePackageChange(idx, "description", e.target.value)}
                    className="sm:col-span-5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePackage(idx)}
                    className="sm:col-span-1 p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg flex justify-center"
                    aria-label="Remove package"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? t("Saving...") : t("Save Profile & Packages")}
        </button>
      </form>
    </ServiceProviderPortalLayout>
  );
}
