import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSelector } from "react-redux";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Calendar,
  Check,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  getHomeServicesCatalogApi,
  getHomeServicesProvidersApi,
  getMyHomeServiceInquiriesApi,
  getProviderDashboardApi,
  registerHomeServiceProviderApi,
  submitHomeServiceInquiryApi,
  updateProviderLeadStatusApi,
  updateProviderProfileApi,
} from "@/api/apiRoutes";
import { useTranslation } from "@/components/context/TranslationContext";

const SERVICE_ICONS = {
  PACKERS_MOVERS: "📦",
  TURNKEY_INTERIOR: "🛋️",
  SURYA_GUJARAT_SOLAR: "☀️",
  LEGAL_TITLE_VERIFICATION: "⚖️",
  CIVIL_INSPECTION: "🔍",
  VASTU_CONSULTATION: "🧭",
};

const parsePriceValue = (priceStr) => {
  if (priceStr === null || priceStr === undefined) return Number.MAX_SAFE_INTEGER;
  const numeric = parseFloat(String(priceStr).replace(/[^0-9.]/g, ""));
  return Number.isFinite(numeric) ? numeric : Number.MAX_SAFE_INTEGER;
};

const normalizeWhatsappUrl = (number) => {
  if (!number) return null;
  const digits = String(number).replace(/[^0-9]/g, "");
  return digits ? `https://wa.me/${digits}` : null;
};

const normalizeWebsiteUrl = (url) => {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export default function HomeServicesHubSection({
  city = "",
  propertyId = null,
  isFullPage = false,
  initialView = "directory",
}) {
  const rawT = useTranslation();
  const t = useCallback(
    (label) => (typeof rawT === "function" ? rawT(label) : label),
    [rawT]
  );
  const jwtToken = useSelector((state) => state?.User?.jwtToken);

  const [activeView, setActiveView] = useState(initialView); // directory | my_inquiries | provider_desk
  const [myInquiries, setMyInquiries] = useState([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [inquiriesError, setInquiriesError] = useState(null);

  const [providerDashboard, setProviderDashboard] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState(null);
  const [deskStatusFilter, setDeskStatusFilter] = useState("");
  const [deskSearch, setDeskSearch] = useState("");

  const [profileForm, setProfileForm] = useState({
    is_active: true,
    working_hours: "",
    starting_price: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  const [editingLead, setEditingLead] = useState(null);
  const [leadUpdateForm, setLeadUpdateForm] = useState({
    status: "CONTACTED",
    quoted_amount: "",
    provider_notes: "",
  });
  const [updatingLead, setUpdatingLead] = useState(false);
  const [leadUpdateError, setLeadUpdateError] = useState(null);

  const [catalog, setCatalog] = useState([]);
  const [providers, setProviders] = useState([]);
  const [serviceOptions, setServiceOptions] = useState({
    property_sizes: [],
    time_slots: [],
    budget_ranges: [],
  });
  const [availableCities, setAvailableCities] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedCity, setSelectedCity] = useState(city || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("top_rated");

  const [compareProviders, setCompareProviders] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inquiryData, setInquiryData] = useState({
    service_type: "",
    provider_id: "",
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    city: city || "",
    property_size: "",
    preferred_date: "",
    preferred_slot: "",
    budget_range: "",
    notes: "",
  });
  const [submittedResult, setSubmittedResult] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: "",
    categories: [],
    city: city || "",
    contact_phone: "",
    whatsapp_number: "",
    contact_email: "",
    website_url: "",
    address: "",
    starting_price: "",
    experience_years: "",
    working_hours: "",
    services_offered: "",
    description: "",
  });
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState(null);
  const [registeredProvider, setRegisteredProvider] = useState(null);

  const fetchInitialCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setFetchError(null);
    try {
      const json = await getHomeServicesCatalogApi({
        city: selectedCity || undefined,
      });
      if (json && !json.error) {
        setCatalog(Array.isArray(json.catalog) ? json.catalog : []);
        setProviders(Array.isArray(json.providers) ? json.providers : []);
        const opts = json.options || {};
        setServiceOptions({
          property_sizes: Array.isArray(opts.property_sizes) ? opts.property_sizes : [],
          time_slots: Array.isArray(opts.time_slots) ? opts.time_slots : [],
          budget_ranges: Array.isArray(opts.budget_ranges) ? opts.budget_ranges : [],
        });
        const metaCities = Array.isArray(json.meta?.cities) ? json.meta.cities : [];
        setAvailableCities(metaCities);
      } else {
        setFetchError(json?.message || "Unable to load home services marketplace.");
      }
    } catch (err) {
      setFetchError(err?.message || "Failed to connect to home services marketplace.");
    } finally {
      setLoadingCatalog(false);
    }
  }, [selectedCity]);

  const fetchFilteredProviders = useCallback(async () => {
    setLoadingProviders(true);
    setFetchError(null);
    try {
      const params = {
        category: selectedCategory !== "ALL" ? selectedCategory : undefined,
        city: selectedCity || undefined,
        search: searchQuery.trim() || undefined,
        verified: verifiedOnly ? 1 : undefined,
        per_page: isFullPage ? 24 : 12,
      };
      const json = await getHomeServicesProvidersApi(params);
      if (json && !json.error) {
        setProviders(Array.isArray(json.providers) ? json.providers : []);
      } else {
        setFetchError(json?.message || "Unable to load service providers.");
      }
    } catch (err) {
      setFetchError(err?.message || "Failed to filter service providers.");
    } finally {
      setLoadingProviders(false);
    }
  }, [selectedCategory, selectedCity, searchQuery, verifiedOnly, isFullPage]);

  useEffect(() => {
    fetchInitialCatalog();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFilteredProviders();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchFilteredProviders]);

  const sortedProviders = useMemo(() => {
    const list = [...providers];
    if (sortBy === "lowest_price") {
      list.sort(
        (a, b) => parsePriceValue(a.starting_price) - parsePriceValue(b.starting_price)
      );
    } else if (sortBy === "most_experienced") {
      list.sort(
        (a, b) => Number(b.experience_years || 0) - Number(a.experience_years || 0)
      );
    } else {
      list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }
    return list;
  }, [providers, sortBy]);

  const activeCategoryObj = useMemo(
    () => catalog.find((c) => c.service_code === selectedCategory) || null,
    [catalog, selectedCategory]
  );

  const cityOptions = useMemo(() => {
    const merged = new Set(availableCities.filter(Boolean));
    if (city) merged.add(city);
    return Array.from(merged);
  }, [availableCities, city]);

  const toggleCompare = (provider) => {
    setCompareProviders((prev) => {
      const exists = prev.some((p) => p.id === provider.id);
      if (exists) {
        return prev.filter((p) => p.id !== provider.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), provider];
      }
      return [...prev, provider];
    });
  };

  const openBookingModal = ({ serviceCode = "", provider = null } = {}) => {
    const resolvedCategory =
      provider?.category ||
      serviceCode ||
      (selectedCategory !== "ALL" ? selectedCategory : catalog[0]?.service_code || "");

    setInquiryData((prev) => ({
      ...prev,
      service_type: resolvedCategory,
      provider_id: provider?.id ? String(provider.id) : "",
      city: provider?.city || selectedCity || city || prev.city,
    }));
    setSubmittedResult(null);
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload = {
        ...inquiryData,
        provider_id: inquiryData.provider_id ? Number(inquiryData.provider_id) : undefined,
        property_id: propertyId || undefined,
      };
      const json = await submitHomeServiceInquiryApi(payload);
      if (json && !json.error) {
        setSubmittedResult({
          lead: json.lead,
          provider: json.provider || null,
        });
      } else {
        setSubmitError(json?.message || "Could not submit inquiry. Please try again.");
      }
    } catch (err) {
      setSubmitError(
        err?.message || "Network or server error while submitting your inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openRegisterModal = () => {
    setRegisterData((prev) => ({
      ...prev,
      categories:
        prev.categories.length > 0
          ? prev.categories
          : catalog[0]?.service_code
            ? [catalog[0].service_code]
            : [],
      city: prev.city || selectedCity || city || "",
    }));
    setRegisteredProvider(null);
    setRegisterError(null);
    setIsRegisterOpen(true);
  };

  const handleToggleRegisterCategory = (code) => {
    setRegisterData((prev) => {
      const exists = prev.categories.includes(code);
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== code)
          : [...prev.categories, code],
      };
    });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!registerData.categories || registerData.categories.length === 0) {
      setRegisterError(t("Please select at least one service category."));
      return;
    }
    setRegistering(true);
    setRegisterError(null);
    try {
      const payload = {
        ...registerData,
        category: registerData.categories[0],
        categories: registerData.categories,
        experience_years: registerData.experience_years
          ? Number(registerData.experience_years)
          : undefined,
      };
      const json = await registerHomeServiceProviderApi(payload);
      if (json && !json.error) {
        setRegisteredProvider(json.provider || { name: registerData.name });
        if (jwtToken) {
          fetchProviderDashboard();
        }
      } else {
        setRegisterError(json?.message || "Could not submit registration. Please check your inputs.");
      }
    } catch (err) {
      setRegisterError(
        err?.message || "Network or server error while submitting provider registration."
      );
    } finally {
      setRegistering(false);
    }
  };

  const resetFilters = () => {
    setSelectedCategory("ALL");
    setSelectedCity("");
    setSearchQuery("");
    setVerifiedOnly(false);
    setSortBy("top_rated");
  };

  const fetchMyInquiries = useCallback(async () => {
    if (!jwtToken) return;
    setLoadingInquiries(true);
    setInquiriesError(null);
    try {
      const json = await getMyHomeServiceInquiriesApi();
      if (json && !json.error) {
        setMyInquiries(Array.isArray(json.inquiries) ? json.inquiries : []);
      } else {
        setInquiriesError(json?.message || "Unable to load your inquiries.");
      }
    } catch (err) {
      setInquiriesError(err?.message || "Failed to fetch your inquiries.");
    } finally {
      setLoadingInquiries(false);
    }
  }, [jwtToken]);

  useEffect(() => {
    if (activeView === "my_inquiries" && jwtToken) {
      fetchMyInquiries();
    }
  }, [activeView, jwtToken, fetchMyInquiries]);

  const fetchProviderDashboard = useCallback(async () => {
    if (!jwtToken) return;
    setLoadingDashboard(true);
    setDashboardError(null);
    try {
      const json = await getProviderDashboardApi({
        status: deskStatusFilter || undefined,
        search: deskSearch.trim() || undefined,
      });
      if (json && !json.error) {
        setProviderDashboard(json);
        if (json.provider) {
          setProfileForm({
            is_active: Boolean(json.provider.is_active),
            working_hours: json.provider.working_hours || "",
            starting_price: json.provider.starting_price || "",
          });
        }
      } else {
        setDashboardError(json?.message || "Unable to load Provider Desk.");
      }
    } catch (err) {
      setDashboardError(err?.message || "Failed to load Provider Desk.");
    } finally {
      setLoadingDashboard(false);
    }
  }, [jwtToken, deskStatusFilter, deskSearch]);

  useEffect(() => {
    if (jwtToken) {
      const timer = setTimeout(() => {
        fetchProviderDashboard();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [jwtToken, fetchProviderDashboard]);

  const handleSaveProviderProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileFeedback(null);
    try {
      const json = await updateProviderProfileApi({
        provider_id: providerDashboard?.provider?.id,
        is_active: profileForm.is_active,
        working_hours: profileForm.working_hours,
        starting_price: profileForm.starting_price,
      });
      if (json && !json.error) {
        setProfileFeedback({ type: "success", text: json.message || "Profile updated." });
        fetchProviderDashboard();
      } else {
        setProfileFeedback({ type: "error", text: json?.message || "Update failed." });
      }
    } catch (err) {
      setProfileFeedback({ type: "error", text: err?.message || "Failed to update profile." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLeadStatusSubmit = async (e) => {
    e.preventDefault();
    if (!editingLead) return;
    setUpdatingLead(true);
    setLeadUpdateError(null);
    try {
      const json = await updateProviderLeadStatusApi(editingLead.id, {
        status: leadUpdateForm.status,
        quoted_amount:
          leadUpdateForm.quoted_amount !== ""
            ? Number(leadUpdateForm.quoted_amount)
            : undefined,
        provider_notes: leadUpdateForm.provider_notes || undefined,
      });
      if (json && !json.error) {
        setEditingLead(null);
        fetchProviderDashboard();
      } else {
        setLeadUpdateError(json?.message || "Unable to update lead.");
      }
    } catch (err) {
      setLeadUpdateError(err?.message || "Failed to update lead.");
    } finally {
      setUpdatingLead(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 md:p-7 shadow-sm text-slate-900 my-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🛠️</span>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              {t("Home Services Marketplace")}
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-600 mt-1">
            {t("Compare verified movers, interior designers, solar installers, legal & vastu specialists")}
            {selectedCity ? ` (${selectedCity})` : ""}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t("Verified Vendors Directory")}
          </span>
          <button
            type="button"
            onClick={openRegisterModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-300 transition-colors shadow-sm"
          >
            <Briefcase className="w-3.5 h-3.5" />
            {t("Register as Provider")}
          </button>
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t("Request Best-Match Quote")}
          </button>
          {jwtToken && (
            <button
              type="button"
              onClick={() =>
                setActiveView((v) => (v === "my_inquiries" ? "directory" : "my_inquiries"))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                activeView === "my_inquiries"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200"
              }`}
            >
              {activeView === "my_inquiries" ? t("Browse Providers") : t("My Inquiries")}
            </button>
          )}
          <Link
            href="/service-provider/dashboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
          >
            <span>{t("Provider Desk")}</span>
            {Number(providerDashboard?.stats?.new_leads || 0) > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none">
                {providerDashboard.stats.new_leads}
              </span>
            )}
          </Link>
          {!isFullPage && (
            <Link
              href="/home-services"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-colors"
            >
              {t("Full Marketplace")}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Provider Desk View */}
      {activeView === "provider_desk" && !jwtToken ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
          <h3 className="text-base font-bold text-slate-900">{t("Provider Desk")}</h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            {t("Please sign in with your provider account to view incoming customer requests, send quotes, and manage your availability.")}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={openRegisterModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              {t("Register as Provider")}
            </button>
            <button
              type="button"
              onClick={() => setActiveView("directory")}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100"
            >
              {t("Browse Providers")}
            </button>
          </div>
        </div>
      ) : activeView === "provider_desk" && jwtToken && loadingDashboard && !providerDashboard ? (
        <div className="mt-6 h-40 rounded-2xl bg-slate-50 border border-slate-200 animate-pulse" />
      ) : activeView === "provider_desk" && jwtToken && !providerDashboard?.has_provider_profile ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
          <h3 className="text-base font-bold text-slate-900">{t("No Provider Profile Linked Yet")}</h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            {t("Register your service business to receive customer inquiries, send quotes, and manage leads from your Provider Desk.")}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={openRegisterModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              {t("Register as Provider")}
            </button>
            <button
              type="button"
              onClick={() => setActiveView("directory")}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100"
            >
              {t("Browse Providers")}
            </button>
          </div>
        </div>
      ) : activeView === "provider_desk" && jwtToken && providerDashboard?.has_provider_profile ? (
        <div className="mt-6 space-y-5">
          {/* Approval Status Banner */}
          {(() => {
            const p = providerDashboard.provider;
            const status = p?.approval_status || "APPROVED";
            if (status === "PENDING") {
              return (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <strong>Approval Pending:</strong> Your provider profile ({p?.name}) is under Admin review. It will appear in the public directory once approved.
                </div>
              );
            }
            if (status === "REJECTED") {
              return (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                  <strong>Registration Rejected:</strong> {p?.rejection_reason || "Please contact support for details."}
                </div>
              );
            }
            return (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Approved Provider:</strong> {p?.name} ({p?.city}) —{" "}
                  {p?.is_active ? "Currently accepting inquiries" : "Paused"}
                </span>
                <button
                  type="button"
                  onClick={fetchProviderDashboard}
                  className="text-emerald-700 font-semibold hover:underline"
                >
                  Refresh
                </button>
              </div>
            );
          })()}

          {/* KPI Strip */}
          {(() => {
            const st = providerDashboard.stats || {};
            return (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">{t("Total Leads")}</span>
                  <span className="text-lg font-black text-slate-900">{st.total_leads ?? 0}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">{t("New Leads")}</span>
                  <span className="text-lg font-black text-indigo-600">{st.new_leads ?? 0}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">{t("Contacted")}</span>
                  <span className="text-lg font-black text-amber-600">{st.contacted_leads ?? 0}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">{t("Quotes Sent")}</span>
                  <span className="text-lg font-black text-purple-600">{st.estimate_sent_leads ?? 0}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">{t("Closed")}</span>
                  <span className="text-lg font-black text-emerald-600">{st.closed_leads ?? 0}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">{t("Conversion Rate")}</span>
                  <span className="text-lg font-black text-slate-900">{st.conversion_rate ?? 0}%</span>
                </div>
              </div>
            );
          })()}

          {/* Availability & Pricing Editor */}
          <form
            onSubmit={handleSaveProviderProfile}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900">{t("Availability & Pricing")}</h3>
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={profileForm.is_active}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, is_active: e.target.checked })
                  }
                  className="rounded border-slate-300 text-indigo-600"
                />
                {t("Accepting Inquiries")}
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Working Hours</label>
                <input
                  type="text"
                  value={profileForm.working_hours}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, working_hours: e.target.value })
                  }
                  placeholder="9:00 AM - 7:00 PM"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Starting Price</label>
                <input
                  type="text"
                  value={profileForm.starting_price}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, starting_price: e.target.value })
                  }
                  placeholder="₹4,999"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : t("Save Availability & Pricing")}
              </button>
            </div>
            {profileFeedback && (
              <div
                className={`p-2.5 rounded-lg text-xs ${
                  profileFeedback.type === "success"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {profileFeedback.text}
              </div>
            )}
          </form>

          {/* Leads Filter & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {["", "NEW", "CONTACTED", "ESTIMATE_SENT", "CLOSED"].map((st) => (
                <button
                  key={st || "ALL"}
                  type="button"
                  onClick={() => setDeskStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl font-semibold border ${
                    deskStatusFilter === st
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {st ? st.replace(/_/g, " ") : "All Leads"}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={deskSearch}
              onChange={(e) => setDeskSearch(e.target.value)}
              placeholder="Search customer, phone, ref..."
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 w-full sm:w-64"
            />
          </div>

          {dashboardError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {dashboardError}
            </div>
          )}

          {loadingDashboard ? (
            <div className="h-32 rounded-xl bg-slate-50 border border-slate-200 animate-pulse" />
          ) : (providerDashboard.leads || []).length === 0 ? (
            <div className="text-center py-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
              No incoming leads match your current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {providerDashboard.leads.map((lead) => {
                const waUrl = normalizeWhatsappUrl(lead.customer_phone);
                return (
                  <div
                    key={lead.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 text-xs shadow-sm"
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
                        {[lead.city, lead.property_size, lead.budget_range]
                          .filter(Boolean)
                          .join(" • ")}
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
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingLead(lead);
                          setLeadUpdateForm({
                            status: lead.status || "CONTACTED",
                            quoted_amount: lead.quoted_amount ?? "",
                            provider_notes: lead.provider_notes || "",
                          });
                          setLeadUpdateError(null);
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
        </div>
      ) : activeView === "my_inquiries" && jwtToken ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">{t("My Service Inquiries")}</h3>
            <button
              type="button"
              onClick={fetchMyInquiries}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              {t("Refresh")}
            </button>
          </div>
          {loadingInquiries ? (
            <div className="h-32 rounded-xl bg-slate-50 border border-slate-200 animate-pulse" />
          ) : inquiriesError ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {inquiriesError}
            </div>
          ) : myInquiries.length === 0 ? (
            <div className="text-center py-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
              {t("You have not submitted any home service inquiries yet.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {inq.lead_code || `#${inq.id}`}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {inq.status || "NEW"}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-800">{inq.service_type}</div>
                  {inq.provider && (
                    <div className="text-slate-600">
                      {t("Provider")}: <strong className="text-slate-900">{inq.provider.name}</strong>
                    </div>
                  )}
                  <div className="text-slate-500">
                    {[inq.city, inq.preferred_date, inq.preferred_slot].filter(Boolean).join(" • ")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Category Tabs */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        <button
          type="button"
          onClick={() => setSelectedCategory("ALL")}
          className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
            selectedCategory === "ALL"
              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
        >
          All Services
        </button>
        {catalog.map((cat) => {
          const active = selectedCategory === cat.service_code;
          return (
            <button
              key={cat.service_code}
              type="button"
              onClick={() => setSelectedCategory(cat.service_code)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <span>{SERVICE_ICONS[cat.service_code] || "🔧"}</span>
              <span>{cat.title}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Category Summary Banner */}
      {activeCategoryObj && (
        <div className="mt-3 p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg">
                {SERVICE_ICONS[activeCategoryObj.service_code] || "🔧"}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{activeCategoryObj.title}</h3>
              {activeCategoryObj.badge && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200">
                  {activeCategoryObj.badge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">{activeCategoryObj.description}</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            {activeCategoryObj.starting_price && (
              <div>
                <span className="text-slate-500 block text-[10px]">Typical Starting</span>
                <span className="font-bold text-emerald-700">
                  {activeCategoryObj.starting_price}
                </span>
              </div>
            )}
            {activeCategoryObj.turnaround_time && (
              <div>
                <span className="text-slate-500 block text-[10px]">Turnaround / SLA</span>
                <span className="font-semibold text-slate-900">
                  {activeCategoryObj.turnaround_time}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center bg-slate-50 p-3.5 rounded-xl border border-slate-200">
        <div className="lg:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search provider, service, locality..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
            aria-label="Filter by city"
          >
            <option value="">All Cities</option>
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
            aria-label="Sort providers"
          >
            <option value="top_rated">Sort: Top Rated</option>
            <option value="lowest_price">Sort: Lowest Price</option>
            <option value="most_experienced">Sort: Most Experienced</option>
          </select>
        </div>

        <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-2">
          <button
            type="button"
            onClick={() => setVerifiedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors w-full lg:w-auto justify-center ${
              verifiedOnly
                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Only
          </button>
        </div>
      </div>

      {/* Error State */}
      {fetchError && (
        <div className="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            onClick={fetchFilteredProviders}
            className="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Providers Grid */}
      <div className="mt-6">
        {loadingCatalog || loadingProviders ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-72 rounded-xl border border-slate-200 bg-slate-50 animate-pulse p-5"
              />
            ))}
          </div>
        ) : sortedProviders.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            <span className="text-3xl block mb-2">🏢</span>
            <h3 className="text-sm font-bold text-slate-900">
              No matching service providers found
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              No live providers are currently listed for your selected filters. You can reset
              filters or submit a Best-Match Quote request to get connected with an authorized
              partner.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                Request Best-Match Quote
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedProviders.map((provider) => {
              const whatsappUrl = normalizeWhatsappUrl(provider.whatsapp_number);
              const websiteUrl = normalizeWebsiteUrl(provider.website_url);
              const isCompared = compareProviders.some((p) => p.id === provider.id);
              const categoryMeta = catalog.find(
                (c) => c.service_code === provider.category
              );

              return (
                <div
                  key={provider.id}
                  className="p-5 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 min-w-0">
                        {provider.logo_url ? (
                          <Image
                            src={provider.logo_url}
                            alt={provider.name}
                            width={44}
                            height={44}
                            unoptimized
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-lg shrink-0">
                            {SERVICE_ICONS[provider.category] || "🔧"}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {provider.name}
                            </h3>
                            {provider.is_verified && (
                              <span
                                title="Verified Service Provider"
                                className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                              >
                                <ShieldCheck className="w-3 h-3" />
                                Verified
                              </span>
                            )}
                            {provider.is_featured && (
                              <span
                                title="Featured Service Provider"
                                className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200"
                              >
                                ★ {t("Featured")}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {(Array.isArray(provider.categories) && provider.categories.length > 0
                              ? provider.categories
                              : provider.category
                                ? [provider.category]
                                : []
                            ).map((catCode) => {
                              const catMeta = catalog.find((c) => c.service_code === catCode);
                              return (
                                <span
                                  key={`${provider.id}-cat-${catCode}`}
                                  className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold"
                                >
                                  {catMeta?.title || catCode}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {provider.badge && (
                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          {provider.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {Number(provider.rating || 0).toFixed(1)}
                        <span className="text-slate-500 font-normal">
                          ({provider.reviews_count || 0} reviews)
                        </span>
                      </span>
                      {provider.experience_years ? (
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          {provider.experience_years} yrs exp
                        </span>
                      ) : null}
                    </div>

                    {provider.description && (
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {provider.description}
                      </p>
                    )}

                    <div className="space-y-1.5 text-[11px] text-slate-600">
                      {(provider.city || provider.address) && (
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>
                            {[provider.address, provider.city].filter(Boolean).join(", ")}
                          </span>
                        </div>
                      )}
                      {provider.working_hours && (
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{provider.working_hours}</span>
                        </div>
                      )}
                    </div>

                    {Array.isArray(provider.services_offered) &&
                      provider.services_offered.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {provider.services_offered.slice(0, 4).map((srvTag, idx) => (
                            <span
                              key={`${provider.id}-tag-${idx}`}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                            >
                              {srvTag}
                            </span>
                          ))}
                        </div>
                      )}

                    {(() => {
                      const pkgs = Array.isArray(provider.packages)
                        ? provider.packages
                        : Array.isArray(provider.packages_json)
                          ? provider.packages_json
                          : [];
                      if (pkgs.length === 0) return null;
                      return (
                        <div className="pt-1 space-y-1">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                            Tiered Packages
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {pkgs.slice(0, 3).map((pkg, pIdx) => (
                              <span
                                key={`${provider.id}-pkg-${pIdx}`}
                                title={pkg.description || ""}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold"
                              >
                                {pkg.name}{pkg.price ? ` · ${pkg.price}` : ""}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1.5">
                        Direct Contact
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {provider.contact_phone && (
                          <a
                            href={`tel:${provider.contact_phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 text-[11px] transition-colors"
                          >
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span>{provider.contact_phone}</span>
                          </a>
                        )}
                        {whatsappUrl && (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] transition-colors"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        )}
                        {provider.contact_email && (
                          <a
                            href={`mailto:${provider.contact_email}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 text-[11px] transition-colors"
                          >
                            <Mail className="w-3 h-3 text-indigo-600" />
                            <span>Email</span>
                          </a>
                        )}
                        {websiteUrl && (
                          <a
                            href={websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 text-[11px] transition-colors"
                          >
                            <Globe className="w-3 h-3 text-sky-600" />
                            <span>Website</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Starting from</span>
                      <span className="text-sm font-bold text-emerald-700">
                        {provider.starting_price || "On Request"}
                      </span>
                      {provider.price_unit && (
                        <span className="text-[10px] text-slate-500 ms-1">
                          {provider.price_unit}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(provider)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                          isCompared
                            ? "bg-amber-50 text-amber-700 border-amber-300"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {isCompared ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Scale className="w-3 h-3" />
                        )}
                        {isCompared ? "Added" : "Compare"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openBookingModal({ provider })}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
                      >
                        Book / Quote
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
        </>
      )}

      {/* Multi-Provider Comparison Bar */}
      {compareProviders.length > 0 && (
        <div className="mt-6 p-3.5 rounded-xl bg-white border border-indigo-300 flex flex-wrap items-center justify-between gap-3 sticky bottom-3 z-30 shadow-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              Compare ({compareProviders.length}/3):
            </span>
            {compareProviders.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200"
              >
                {p.name}
                <button
                  type="button"
                  onClick={() => toggleCompare(p)}
                  className="text-slate-500 hover:text-slate-900"
                  aria-label={`Remove ${p.name} from comparison`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareProviders([])}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-900"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Compare Side-by-Side
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {isCompareOpen && compareProviders.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-4xl rounded-2xl shadow-2xl p-6 text-slate-900 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-indigo-600" />
                Provider Comparison ({compareProviders.length})
              </h3>
              <button
                type="button"
                onClick={() => setIsCompareOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-2.5 pr-4 text-slate-500 font-semibold w-36">
                      Criteria
                    </th>
                    {compareProviders.map((p) => (
                      <th key={p.id} className="py-2.5 px-3 text-slate-900 font-bold">
                        <div className="flex items-center gap-1.5">
                          <span>{p.name}</span>
                          {p.is_verified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Starting Price</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-bold text-emerald-700">
                        {p.starting_price || "On Request"}{" "}
                        <span className="text-[10px] text-slate-500 font-normal">
                          {p.price_unit || ""}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Rating</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-amber-600 font-semibold">
                        ★ {Number(p.rating || 0).toFixed(1)} ({p.reviews_count || 0})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Experience</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        {p.experience_years ? `${p.experience_years} years` : "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Location</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-700">
                        {[p.address, p.city].filter(Boolean).join(", ") || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Working Hours</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-700">
                        {p.working_hours || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Contact</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3 space-y-1">
                        {p.contact_phone && (
                          <a
                            href={`tel:${p.contact_phone}`}
                            className="block text-emerald-700 hover:underline"
                          >
                            {p.contact_phone}
                          </a>
                        )}
                        {p.contact_email && (
                          <a
                            href={`mailto:${p.contact_email}`}
                            className="block text-indigo-600 hover:underline"
                          >
                            {p.contact_email}
                          </a>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-slate-500 font-medium">Action</td>
                    {compareProviders.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsCompareOpen(false);
                            openBookingModal({ provider: p });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                        >
                          Book / Quote
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Quote / Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl p-6 text-slate-900 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Book Service / Request Quote
                </h3>
                <p className="text-[11px] text-slate-500">
                  Submit your requirements to receive an instant reference &amp; callback.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedResult ? (
              <div className="text-center py-5 space-y-4">
                <span className="text-4xl block">🎉</span>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Booking / Quote Request Confirmed!
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Reference Code:{" "}
                    <span className="font-mono text-emerald-700 font-bold">
                      {submittedResult.lead?.lead_code || "SUBMITTED"}
                    </span>
                  </p>
                </div>

                {submittedResult.provider && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
                    <div className="font-bold text-slate-900">
                      Assigned Provider: {submittedResult.provider.name}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {submittedResult.provider.contact_phone && (
                        <a
                          href={`tel:${submittedResult.provider.contact_phone}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-emerald-700 border border-slate-200"
                        >
                          <Phone className="w-3 h-3" />
                          {submittedResult.provider.contact_phone}
                        </a>
                      )}
                      {normalizeWhatsappUrl(submittedResult.provider.whatsapp_number) && (
                        <a
                          href={normalizeWhatsappUrl(
                            submittedResult.provider.whatsapp_number
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"
                        >
                          <MessageCircle className="w-3 h-3" />
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3 text-xs">
                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Service Category *</label>
                    <select
                      required
                      value={inquiryData.service_type}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, service_type: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">Select category</option>
                      {catalog.map((cat) => (
                        <option key={cat.service_code} value={cat.service_code}>
                          {cat.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Preferred Provider</label>
                    <select
                      value={inquiryData.provider_id}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, provider_id: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">Best Match / Any Verified Provider</option>
                      {providers.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                          {p.name} ({p.city || "Multi-city"})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      value={inquiryData.customer_name}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, customer_name: e.target.value })
                      }
                      placeholder="Full Name"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={inquiryData.customer_phone}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, customer_phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={inquiryData.customer_email}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, customer_email: e.target.value })
                      }
                      placeholder="you@domain.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">City</label>
                    <input
                      type="text"
                      value={inquiryData.city}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, city: e.target.value })
                      }
                      placeholder="e.g. Ahmedabad"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">{t("Property Size / BHK")}</label>
                    <select
                      value={inquiryData.property_size}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, property_size: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{t("Select property size")}</option>
                      {serviceOptions.property_sizes.map((size) => (
                        <option key={size.id || size.label} value={size.label}>
                          {size.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">{t("Budget Range")}</label>
                    <select
                      value={inquiryData.budget_range}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, budget_range: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{t("Select budget range")}</option>
                      {serviceOptions.budget_ranges.map((range) => (
                        <option key={range.id || range.label} value={range.label}>
                          {range.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {t("Preferred Date")}
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={inquiryData.preferred_date}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, preferred_date: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">{t("Preferred Time Slot")}</label>
                    <select
                      value={inquiryData.preferred_slot}
                      onChange={(e) =>
                        setInquiryData({ ...inquiryData, preferred_slot: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{t("Select time slot")}</option>
                      {serviceOptions.time_slots.map((slot) => (
                        <option key={slot.id || slot.label} value={slot.label}>
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Requirements / Specific Notes
                  </label>
                  <textarea
                    rows={2}
                    value={inquiryData.notes}
                    onChange={(e) =>
                      setInquiryData({ ...inquiryData, notes: e.target.value })
                    }
                    placeholder="Describe scope, floor/lift availability, or timeline..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                >
                  {submitting ? "Submitting Request..." : "Confirm Booking / Request Quote"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Provider Self-Registration Modal */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl p-6 text-slate-900 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Register as Service Provider")}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {t("Submit your business details to join our verified home services directory.")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRegisterOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {registeredProvider ? (
              <div className="text-center py-6 space-y-3 text-xs">
                <span className="text-4xl block">✅</span>
                <h4 className="text-base font-bold text-slate-900">
                  {t("Registration Submitted for Approval!")}
                </h4>
                <p className="text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {t("Your provider profile is currently pending Admin review and will appear in the live directory once approved.")}
                </p>
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(false)}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
                {registerError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{registerError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Business / Provider Name")} *
                  </label>
                  <input
                    type="text"
                    required
                    value={registerData.name}
                    onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                    placeholder="e.g. Apex Movers & Packers"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1.5">
                    {t("Service Categories (Select Multiple)")} *
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {catalog.map((cat) => {
                      const active = registerData.categories.includes(cat.service_code);
                      return (
                        <button
                          key={cat.service_code}
                          type="button"
                          onClick={() => handleToggleRegisterCategory(cat.service_code)}
                          className={`px-2.5 py-1 rounded-xl border text-[11px] font-semibold transition-colors ${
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={registerData.city}
                      onChange={(e) => setRegisterData({ ...registerData, city: e.target.value })}
                      placeholder="e.g. Ahmedabad"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Contact Phone *</label>
                    <input
                      type="tel"
                      required
                      value={registerData.contact_phone}
                      onChange={(e) => setRegisterData({ ...registerData, contact_phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">WhatsApp Number</label>
                    <input
                      type="tel"
                      value={registerData.whatsapp_number}
                      onChange={(e) => setRegisterData({ ...registerData, whatsapp_number: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Business Email</label>
                    <input
                      type="email"
                      value={registerData.contact_email}
                      onChange={(e) => setRegisterData({ ...registerData, contact_email: e.target.value })}
                      placeholder="contact@company.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Website URL</label>
                    <input
                      type="url"
                      value={registerData.website_url}
                      onChange={(e) => setRegisterData({ ...registerData, website_url: e.target.value })}
                      placeholder="https://company.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Address</label>
                    <input
                      type="text"
                      value={registerData.address}
                      onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                      placeholder="Office / Branch address"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Starting Price</label>
                    <input
                      type="text"
                      value={registerData.starting_price}
                      onChange={(e) => setRegisterData({ ...registerData, starting_price: e.target.value })}
                      placeholder="e.g. ₹4,999"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Experience (Yrs)</label>
                    <input
                      type="number"
                      min={0}
                      value={registerData.experience_years}
                      onChange={(e) => setRegisterData({ ...registerData, experience_years: e.target.value })}
                      placeholder="e.g. 5"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Working Hours</label>
                    <input
                      type="text"
                      value={registerData.working_hours}
                      onChange={(e) => setRegisterData({ ...registerData, working_hours: e.target.value })}
                      placeholder="9 AM - 7 PM"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Services Offered (comma-separated)")}
                  </label>
                  <input
                    type="text"
                    value={registerData.services_offered}
                    onChange={(e) => setRegisterData({ ...registerData, services_offered: e.target.value })}
                    placeholder="e.g. Local Shifting, Packing, Car Transport"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={registerData.description}
                    onChange={(e) => setRegisterData({ ...registerData, description: e.target.value })}
                    placeholder="Brief overview of your team, certifications, and service area..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={registering}
                  className="w-full mt-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                >
                  {registering ? "Submitting..." : t("Submit Provider Registration")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Provider Lead Status & Quote Modal */}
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

            <form onSubmit={handleLeadStatusSubmit} className="space-y-3 text-xs">
              {leadUpdateError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                  {leadUpdateError}
                </div>
              )}

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Lead Status</label>
                <select
                  value={leadUpdateForm.status}
                  onChange={(e) =>
                    setLeadUpdateForm({ ...leadUpdateForm, status: e.target.value })
                  }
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
                  value={leadUpdateForm.quoted_amount}
                  onChange={(e) =>
                    setLeadUpdateForm({ ...leadUpdateForm, quoted_amount: e.target.value })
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
                  value={leadUpdateForm.provider_notes}
                  onChange={(e) =>
                    setLeadUpdateForm({ ...leadUpdateForm, provider_notes: e.target.value })
                  }
                  placeholder="Include scope breakdown, timeline, or terms..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={updatingLead}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-60"
              >
                {updatingLead ? "Saving..." : t("Update Status & Send Quote")}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
