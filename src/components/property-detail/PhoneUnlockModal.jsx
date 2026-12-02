"use client";

import React, { useState } from "react";
import axios from "axios";
import { getApiBaseUrl } from "@/utils/apiBase";

export default function PhoneUnlockModal({
  isOpen,
  onClose,
  propertyId,
  propertyTitle,
  initialMaskedPhone = "+91 98765 *****",
  sellerName = "Verified Seller",
  onContactUnlocked,
}) {
  const [step, setStep] = useState(1); // 1: Input Mobile, 2: Input OTP, 3: Unlocked
  const [mobile, setMobile] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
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
      if (err?.response?.status === 429) {
        setError("Daily contact unlock limit reached (15/day). Please try again tomorrow.");
      } else {
        setError(err?.response?.data?.message || "Invalid OTP code.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 transition-all">
        {/* Header */}
        <div className="p-5 border-b flex items-center justify-between bg-gradient-to-r from-emerald-50 to-teal-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">Verified Seller Contact</h3>
              <p className="text-[11px] text-gray-500">Anti-Scraper Protected (15 Free Unlocks/Day)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-gray-400 hover:text-gray-600 rounded-lg p-1 hover:bg-gray-100 transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">Owner / Seller</span>
                  <p className="text-sm font-bold text-gray-800">{sellerName}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Phone Status</span>
                  <p className="text-sm font-bold text-emerald-700 font-mono tracking-wider">{initialMaskedPhone}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Full Name (Optional)</label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your 10-Digit Mobile Number *</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-sm font-semibold text-gray-500">+91</span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    placeholder="98250 12345"
                    className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <span className="text-[11px] text-gray-400 mt-1 block">
                  We will send a 6-digit WhatsApp & SMS verification code.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? "Sending Code..." : "Send Verification Code"}
                <span>→</span>
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center pb-2">
                <span className="text-2xl">📱</span>
                <h4 className="font-bold text-gray-900 mt-1">Enter Verification Code</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Code sent via WhatsApp to <strong>+91 {mobile}</strong>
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
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 text-center text-xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify & Unlock Contact"}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-center text-xs text-gray-500 hover:text-gray-700"
              >
                ← Change Mobile Number
              </button>
            </form>
          )}

          {step === 3 && unlockedData && (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl">
                ✓
              </div>

              <div>
                <h4 className="font-bold text-gray-900 text-base">Contact Revealed!</h4>
                <p className="text-xs text-gray-500">{unlockedData.seller_name}</p>
                <div className="mt-2 text-2xl font-black text-gray-900 tracking-wider font-mono">
                  {unlockedData.seller_phone}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <a
                  href={`tel:${unlockedData.seller_phone}`}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-gray-900 hover:bg-black text-white flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>📞</span> Call Now
                </a>

                {unlockedData.whatsapp_deep_link && (
                  <a
                    href={unlockedData.whatsapp_deep_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>💬</span> WhatsApp
                  </a>
                )}
              </div>

              <div className="pt-2 text-[11px] text-gray-400">
                You have {unlockedData.unlocks_remaining} of {unlockedData.daily_limit} free unlocks remaining today.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
