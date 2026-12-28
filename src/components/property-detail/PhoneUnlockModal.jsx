"use client";

import React, { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { getApiBaseUrl } from "@/utils/apiBase";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";

export default function PhoneUnlockModal({
  isOpen,
  onClose,
  propertyId,
  propertyTitle,
  initialMaskedPhone = "",
  sellerName = "Verified Seller",
  onContactUnlocked,
}) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [step, setStep] = useState(1); // 1: Input Mobile, 2: Input OTP, 3: Unlocked
  const [mobile, setMobile] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [primeRequired, setPrimeRequired] = useState(false);
  const [unlockedData, setUnlockedData] = useState(null);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!mobile || mobile.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${getApiBaseUrl()}/v1/leads/request-otp`, { mobile });
      if (!res.data.error) {
        setStep(2);
      } else {
        setError(res.data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to send OTP code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!otp || otp.length < 4) {
      setError("Please enter the verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${getApiBaseUrl()}/v1/leads/unlock-contact`, {
        property_id: propertyId,
        mobile,
        otp,
        buyer_name: buyerName,
      });

      if (!res.data.error) {
        setUnlockedData(res.data.data);
        setStep(3);
        if (onContactUnlocked) {
          onContactUnlocked(res.data.data);
        }
      } else {
        setError(res.data.message || "Verification failed.");
      }
    } catch (err) {
      if (err?.response?.status === 403 && err?.response?.data?.prime_required) {
        setPrimeRequired(true);
        setError(
          err?.response?.data?.message ||
            "This is a Prime Exclusive owner listing. Upgrade to Buyer Prime to unlock direct owner contact."
        );
      } else if (err?.response?.status === 429) {
        setError("Daily contact unlock limit reached (15/day). Please try again tomorrow.");
      } else {
        setError(err?.response?.data?.message || "Invalid OTP code.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="phone-unlock-modal-title"
        className="bg-card rounded-2xl shadow-soft-lg max-w-md w-full overflow-hidden border border-border transition-all"
      >
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-primary/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
            <div>
              <h3 id="phone-unlock-modal-title" className="font-bold text-foreground text-base">Verified Seller Contact</h3>
              <p className="text-[11px] text-muted-foreground">Anti-Scraper Protected (15 Free Unlocks/Day)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground rounded-lg p-1.5 hover:bg-accent transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-destructive/15 text-destructive text-xs border border-destructive/30 space-y-2">
              <div className="flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
              {primeRequired && (
                <Link
                  href="/subscription-plan?tab=buyer"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                >
                  Upgrade to Buyer Prime →
                </Link>
              )}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-background border border-border flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Owner / Seller</span>
                  <p className="text-sm font-bold text-foreground">{sellerName}</p>
                </div>
                <div className="text-end">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Phone Status</span>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono tracking-wider">{initialMaskedPhone}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Your Full Name (Optional)</label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Your 10-Digit Mobile Number *</label>
                <div className="relative flex items-center">
                  <span className="absolute start-3.5 text-sm font-semibold text-muted-foreground">+91</span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    placeholder="98250 12345"
                    className="w-full ps-12 pe-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                  />
                </div>
                <span className="text-[11px] text-muted-foreground mt-1 block">
                  We will send a 6-digit WhatsApp & SMS verification code.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-soft-sm transition disabled:opacity-50 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {loading ? "Sending Code..." : "Send Verification Code"}
                <span className="rtl:rotate-180">→</span>
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center pb-2">
                <span className="text-2xl">📱</span>
                <h4 className="font-bold text-foreground mt-1">Enter Verification Code</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Code sent via WhatsApp to <strong className="text-foreground">+91 {mobile}</strong>
                </p>
              </div>

              <div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.trim())}
                  placeholder="Enter 6-digit OTP"
                  className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground text-center text-xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-soft-sm transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {loading ? "Verifying..." : "Verify & Unlock Contact"}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded py-1"
              >
                ← Change Mobile Number
              </button>
            </form>
          )}

          {step === 3 && unlockedData && (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto text-xl">
                ✓
              </div>

              <div>
                <h4 className="font-bold text-foreground text-base">Contact Revealed!</h4>
                <p className="text-xs text-muted-foreground">{unlockedData.seller_name}</p>
                <div className="mt-2 text-2xl font-black text-foreground tracking-wider font-mono">
                  {unlockedData.seller_phone}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <a
                  href={`tel:${unlockedData.seller_phone}`}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-foreground hover:opacity-90 text-background flex items-center justify-center gap-1.5 shadow-soft-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>📞</span> Call Now
                </a>

                {unlockedData.whatsapp_deep_link && (
                  <a
                    href={unlockedData.whatsapp_deep_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl font-bold text-xs bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-1.5 shadow-soft-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>💬</span> WhatsApp
                  </a>
                )}
              </div>

              <div className="pt-2 text-[11px] text-muted-foreground">
                You have {unlockedData.unlocks_remaining} of {unlockedData.daily_limit} free unlocks remaining today.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
