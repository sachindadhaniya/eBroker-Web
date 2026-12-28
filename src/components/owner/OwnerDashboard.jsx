"use client";
import ListingPerformanceCard from '@/components/analytics/ListingPerformanceCard';
import OwnerOcrUploadWidget from './OwnerOcrUploadWidget';

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { getApiBaseUrl } from "@/utils/apiBase";
import {
  canAccessRoleProgram,
  getLockedExclusiveRole,
  getRoleDisplayName,
} from "@/utils/roleExclusivity";
import {
  FaHome,
  FaCheckCircle,
  FaRedoAlt,
  FaWhatsapp,
  FaShieldAlt,
  FaRocket,
  FaCrown,
  FaPlus,
  FaLock,
} from "react-icons/fa";

function quotaCount(value) {
  if (typeof value === "string" && /^\d+$/.test(value)) value = Number(value);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export default function OwnerDashboard() {
  const router = useRouter();
  const userData = useSelector((state) => state.User?.data);
  const token = useSelector((state) => state.User?.jwtToken);
  const baseUrl = getApiBaseUrl();

  const isOwnerAllowed = canAccessRoleProgram(userData, "owner");
  const lockedRole = getLockedExclusiveRole(userData);
  const lockedPortalRoute =
    lockedRole === "agent"
      ? "/agent/dashboard"
      : lockedRole === "agency"
      ? "/agency/dashboard"
      : lockedRole === "builder"
      ? "/builder/dashboard"
      : lockedRole === "builder_team"
      ? "/builder-team/dashboard"
      : "/";

  const [loading, setLoading] = useState(true);
  const [quotaData, setQuotaData] = useState(null);
  const active = quotaCount(quotaData?.active_listings_count);
  const limit = quotaCount(quotaData?.max_free_listings);
  const remaining = quotaCount(quotaData?.remaining_free_slots);
  const validity = quotaCount(quotaData?.validity_days);
  const currentRequest = React.useRef(null);
  const [propertiesUnavailable, setPropertiesUnavailable] = useState(true);

  const [ownerProperties, setOwnerProperties] = useState([]);
  const [renewingId, setRenewingId] = useState(null);
  const [updatingPrivacyId, setUpdatingPrivacyId] = useState(null);

  // Fetch Quota Status
  const fetchQuotaAndProperties = useCallback(async () => {
    currentRequest.current?.abort();
    setQuotaData(null);
    setOwnerProperties([]);
    setPropertiesUnavailable(true);
    if (!isOwnerAllowed || (!userData?.id && !token)) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    currentRequest.current = controller;
    const options = {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      params: userData?.id ? { user_id: userData.id } : {},
      signal: controller.signal,
      timeout: 15000,
    };
    const [quota, properties] = await Promise.allSettled([
      axios.get(`${baseUrl}/v1/owner/properties/quota`, options),
      axios.get(`${baseUrl}/get-property-list`, options),
    ]);
    if (controller.signal.aborted) return;
    if (quota.status === "fulfilled" && !quota.value.data?.error) {
      setQuotaData(quota.value.data?.data ?? null);
    }
    if (properties.status === "fulfilled" && !properties.value.data?.error && Array.isArray(properties.value.data?.data)) {
      setOwnerProperties(properties.value.data.data.slice(0, 5));
      setPropertiesUnavailable(false);
    }
    setLoading(false);
  }, [baseUrl, isOwnerAllowed, token, userData?.id]);

  useEffect(() => {
    fetchQuotaAndProperties();
    return () => currentRequest.current?.abort();
  }, [fetchQuotaAndProperties]);

  // Handle listing renewal
  const handleRenewListing = async (propertyId) => {
    try {
      setRenewingId(propertyId);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const payload = userData?.id ? { user_id: userData.id } : {};
      const res = await axios.post(
        `${baseUrl}/v1/owner/properties/${propertyId}/renew`,
        payload,
        { headers }
      );

      if (res.data && !res.data.error) {
        toast.success(res.data.message || "Listing renewed successfully!");
        fetchQuotaAndProperties();
      } else {
        toast.error(res.data?.message || "Renewal failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to renew property.");
    } finally {
      setRenewingId(null);
    }
  };

  // Toggle Phone Number Masking (Lead Privacy)
  const handleTogglePrivacy = async (propertyId, currentMaskStatus) => {
    try {
      setUpdatingPrivacyId(propertyId);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const payload = {
        mask_phone_number: !currentMaskStatus,
        ...(userData?.id ? { user_id: userData.id } : {}),
      };
      const res = await axios.post(
        `${baseUrl}/v1/owner/properties/${propertyId}/lead-privacy`,
        payload,
        { headers }
      );

      if (res.data && !res.data.error) {
        toast.success(
          !currentMaskStatus
            ? "Phone masked: Direct calls forwarded via secure virtual number."
            : "Phone unmasked: Visible to buyers."
        );
        setOwnerProperties((prev) =>
          prev.map((p) =>
            p.id === propertyId ? { ...p, mask_phone_number: !currentMaskStatus } : p
          )
        );
      }
    } catch (err) {
      toast.error("Failed to update privacy settings.");
    } finally {
      setUpdatingPrivacyId(null);
    }
  };

  if (userData && !isOwnerAllowed) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-warning/10 border border-warning/30 rounded-2xl p-6 shadow-card text-foreground">
          <div className="flex items-start gap-3">
            <FaLock className="w-6 h-6 text-warning mt-0.5 shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Owner Dashboard Locked Under Single-Role Policy
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Your account is currently assigned to{" "}
                <strong className="text-foreground">{getRoleDisplayName(lockedRole)}</strong> access. Under the
                1 Account = 1 Exclusive Role policy, only Buyer browsing and your{" "}
                {getRoleDisplayName(lockedRole)} workspace are enabled.
              </p>
              <button
                type="button"
                onClick={() => router.push(lockedPortalRoute)}
                className="mt-4 px-5 py-2.5 bg-warning hover:bg-warning/90 text-warning-foreground text-xs font-bold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Go to {getRoleDisplayName(lockedRole)} Portal →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-card mb-8 relative overflow-hidden">
        <div className="absolute end-0 top-0 bottom-0 opacity-10 flex items-center pe-10 pointer-events-none">
          <FaShieldAlt className="w-64 h-64" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold tracking-wider uppercase mb-3">
              <FaCheckCircle className="text-emerald-400" />
              <span>Verified Individual Owner Workspace</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Individual Owner Dashboard
            </h1>
            <p className="text-teal-100 text-sm mt-1 max-w-xl">
              Manage your property listings, available slots and buyer leads.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {(userData?.is_builder || userData?.is_agent || userData?.is_agency) && (
              <button
                type="button"
                onClick={() => router.push("/developer/crm")}
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold text-sm backdrop-blur-md flex items-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>📊 Pipeline CRM</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/post-property")}
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-900/30 flex items-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FaPlus /> Post Property
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Quota Meter & Property Management (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Houzez-Parity Listing Performance & Impressions */}
          {ownerProperties[0] && <ListingPerformanceCard property={ownerProperties[0]} />}

          {/* Free Quota Meter Card */}
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <FaHome className="text-teal-600 dark:text-teal-400" /> Free Listing Quota Meter
              </h2>
              <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/25">
                {loading ? "Loading quota…" : active === null || limit === null
                  ? "Quota unavailable"
                  : `${active} of ${limit} Free Slots Used`}
              </span>
            </div>

            {/* Progress Bar */}
            {active !== null && limit > 0 && (
              <div className="w-full bg-muted h-3.5 rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full transition-all duration-500 ${
                    remaining === null ? "bg-muted-foreground" : remaining > 0 ? "bg-teal-500" : "bg-warning"
                  }`}
                  style={{ width: `${Math.min(100, (active / limit) * 100)}%` }}
                />
              </div>
            )}
            {!loading && quotaData && (
              <div className="flex flex-wrap gap-2 justify-between text-xs text-muted-foreground">
                <span>Free slots remaining: {remaining ?? "Unavailable"}</span>
                <span>Listing validity: {validity === null ? "Unavailable" : `${validity} days`}</span>
              </div>
            )}
          </div>

          {/* Active Listings List */}
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            <h2 className="text-lg font-bold text-foreground mb-4">
              My Active Resale / Rental Properties
            </h2>

            {loading || propertiesUnavailable ? (
              <p role="status">{loading ? "Loading properties…" : "Properties unavailable."}</p>
            ) : ownerProperties.length === 0 ? (
              <div className="text-center py-10 border-2 border-dashed border-border rounded-2xl">
                <FaHome className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm font-semibold text-foreground">
                  No active properties listed yet.
                </p>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  List your flat, villa or plot directly for buyers.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/post-property")}
                  className="mt-4 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Post Property
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {ownerProperties.map((prop) => (
                  <div
                    key={prop.id}
                    className="p-4 rounded-xl border border-border hover:border-primary/40 transition bg-muted/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-success/15 text-success">
                          Active Free Listing
                        </span>
                        <span className="text-xs text-muted-foreground">Ref #{prop.id}</span>
                      </div>
                      <h3 className="font-bold text-sm text-foreground line-clamp-1">
                        {prop.title}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                        <span>₹{Number(prop.price).toLocaleString()}</span>
                        <span className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-medium">
                          <FaWhatsapp /> Leads: {quotaCount(prop.whatsapp_leads_count) ?? "Unavailable"}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {/* Privacy toggle */}
                      <button
                        type="button"
                        onClick={() => handleTogglePrivacy(prop.id, prop.mask_phone_number)}
                        disabled={updatingPrivacyId === prop.id}
                        title="Toggle Phone Number Masking"
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          prop.mask_phone_number
                            ? "bg-primary/10 border-primary/30 text-primary"
                            : "border-border bg-card text-foreground hover:bg-muted"
                        }`}
                      >
                        <FaLock className="w-3 h-3" />
                        <span>{prop.mask_phone_number ? "Masked" : "Direct Phone"}</span>
                      </button>

                      {/* Listing renewal */}
                      <button
                        type="button"
                        onClick={() => handleRenewListing(prop.id)}
                        disabled={renewingId === prop.id}
                        className="px-3.5 py-2 rounded-xl bg-teal-500/10 border border-teal-500/25 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <FaRedoAlt className={renewingId === prop.id ? "animate-spin" : ""} />
                        <span>Renew listing</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upsell & Boost Cards (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Boost Card (₹99) */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-card relative overflow-hidden">
            <div className="flex justify-between items-start mb-3">
              <span className="px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider">
                Instant Visibility
              </span>
              <FaRocket className="w-6 h-6 opacity-80" />
            </div>
            <h3 className="text-xl font-extrabold">Boost Property</h3>
            <p className="text-xs text-amber-100 mt-1">
              Double your buyer inquiries with 2x search ranking & instant SMS alerts in your locality.
            </p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold">₹99</span>
              <span className="text-xs opacity-80">/ one-time</span>
            </div>
            <button
              type="button"
              onClick={() => router.push("/payment?plan=boost_listing")}
              className="mt-4 w-full py-2.5 bg-white text-orange-600 hover:bg-orange-50 font-bold text-xs rounded-xl transition shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Boost Active Property Now
            </button>
          </div>

          {/* Owner Plus Card (₹299/mo) */}
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            <div className="flex justify-between items-center mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300">
                RECOMMENDED
              </span>
              <FaCrown className="w-5 h-5 text-warning" />
            </div>
            <h3 className="text-lg font-bold text-foreground">
              Owner Plus Plan
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              For property owners with multiple flats or villas.
            </p>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-foreground">₹299</span>
              <span className="text-xs text-muted-foreground">/ month</span>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-teal-500 w-3.5 h-3.5" />
                <span>Post up to 5 properties simultaneously</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-teal-500 w-3.5 h-3.5" />
                <span>Verified Owner Gold Trust Badge</span>
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-teal-500 w-3.5 h-3.5" />
                <span>Priority WhatsApp Buyer Lead Alerts</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => router.push("/payment?plan=owner_plus")}
              className="mt-5 w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Upgrade to Owner Plus
            </button>
          </div>

          {/* Owner OCR Verification Widget */}
          <OwnerOcrUploadWidget />

          {/* Switch to Agent Card */}
          <div className="p-4 rounded-2xl border border-border bg-muted/40 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">
              Are you a professional commercial agent?
            </p>
            <p className="text-[11px] text-muted-foreground mb-3">
              Commercial brokers masquerading as home owners are automatically converted by our anti-abuse engine.
            </p>
            <button
              type="button"
              onClick={() => router.push("/become-agent")}
              className="text-teal-600 dark:text-teal-400 font-bold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Enroll as Verified Channel Partner →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
