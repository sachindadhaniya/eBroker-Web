"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserPlus, Mail, Phone, Building, Percent, Send, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { v1Post, portalError } from "@/api/portalApi";

export default function AgencyInvitePage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    branch: "Headquarters (Main)",
    commission_split: "70/30 (Agent 70% / Agency 30%)",
    quota_allowance: "10 Listings"
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [inviteToken, setInviteToken] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.mobile) {
      toast.error("Please fill in agent name, email, and phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await v1Post("agency/agents/invite", {
        email: formData.email,
        role: "AGENT",
        name: formData.name,
        mobile: formData.mobile
      });

      const token = res?.invitation_token || res?.data?.invitation_token;
      if (token) setInviteToken(token);

      setSubmitted(true);
      toast.success(`Invitation generated and sent to ${formData.email}!`);
    } catch (err) {
      toast.error(portalError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <Link
          href="/agency/agents"
          className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Invite Fleet Agent</h1>
          <p className="text-xs text-slate-500">
            Send an onboarding invitation link for an agent to join your brokerage team.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Invitation Sent Successfully!</h3>
          <p className="text-xs text-slate-600 max-w-sm mx-auto">
            An email with the agency join credentials has been dispatched to <strong>{formData.email}</strong>. Once they accept, they will appear in your fleet roster.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  name: "",
                  email: "",
                  mobile: "",
                  branch: "Headquarters (Main)",
                  commission_split: "70/30 (Agent 70% / Agency 30%)",
                  quota_allowance: "10 Listings"
                });
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              Invite Another Agent
            </button>
            <Link
              href="/agency/agents"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition shadow-sm"
            >
              Back to Fleet Roster
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-slate-700 block">Agent Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Vikram Sharma"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="agent@brokerage.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Mobile Number</label>
              <input
                type="text"
                required
                placeholder="+91 98250 12345"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Assigned Branch Office</label>
              <select
                value={formData.branch}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none"
              >
                <option value="Headquarters (Main)">Headquarters (Main Office)</option>
                <option value="West City Branch">West City Branch</option>
                <option value="Corporate Ring Road">Corporate Ring Road</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Commission Split Tier</label>
              <select
                value={formData.commission_split}
                onChange={(e) => setFormData({ ...formData, commission_split: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none"
              >
                <option value="70/30 (Agent 70% / Agency 30%)">70/30 (Agent 70% / Agency 30%)</option>
                <option value="60/40 (Agent 60% / Agency 40%)">60/40 (Agent 60% / Agency 40%)</option>
                <option value="50/50 (Equal Split)">50/50 (Equal Split)</option>
                <option value="80/20 (Top Performer)">80/20 (Top Performer)</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-slate-700 block mb-1">Pooled Listing Allowance</label>
            <select
              value={formData.quota_allowance}
              onChange={(e) => setFormData({ ...formData, quota_allowance: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none"
            >
              <option value="10 Listings">Up to 10 Active Listings</option>
              <option value="25 Listings">Up to 25 Active Listings</option>
              <option value="Unlimited Pool">Unlimited (Share full pooled agency quota)</option>
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <Link
              href="/agency/agents"
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              {loading ? "Sending..." : "Dispatch Invite Link"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

