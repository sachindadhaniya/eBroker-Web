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
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <Link
          href="/agency/agents"
          className="p-2 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">Invite Fleet Agent</h1>
          <p className="text-xs text-muted-foreground">
            Send an onboarding invitation link for an agent to join your brokerage team.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="p-8 bg-card border border-border rounded-2xl text-center space-y-4 shadow-card">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Invitation Sent Successfully!</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            An email with the agency join credentials has been dispatched to <strong className="text-foreground">{formData.email}</strong>. Once they accept, they will appear in your fleet roster.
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
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-muted hover:bg-muted/80 text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Invite Another Agent
            </button>
            <Link
              href="/agency/agents"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Back to Fleet Roster
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-4">
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-foreground block">Agent Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Vikram Sharma"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-foreground block mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="agent@brokerage.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">Mobile Number</label>
              <input
                type="text"
                required
                placeholder="+91 98250 12345"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-foreground block mb-1">Assigned Branch Office</label>
              <select
                value={formData.branch}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Headquarters (Main)">Headquarters (Main Office)</option>
                <option value="West City Branch">West City Branch</option>
                <option value="Corporate Ring Road">Corporate Ring Road</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">Commission Split Tier</label>
              <select
                value={formData.commission_split}
                onChange={(e) => setFormData({ ...formData, commission_split: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="70/30 (Agent 70% / Agency 30%)">70/30 (Agent 70% / Agency 30%)</option>
                <option value="60/40 (Agent 60% / Agency 40%)">60/40 (Agent 60% / Agency 40%)</option>
                <option value="50/50 (Equal Split)">50/50 (Equal Split)</option>
                <option value="80/20 (Top Performer)">80/20 (Top Performer)</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-foreground block mb-1">Pooled Listing Allowance</label>
            <select
              value={formData.quota_allowance}
              onChange={(e) => setFormData({ ...formData, quota_allowance: e.target.value })}
              className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="10 Listings">Up to 10 Active Listings</option>
              <option value="25 Listings">Up to 25 Active Listings</option>
              <option value="Unlimited Pool">Unlimited (Share full pooled agency quota)</option>
            </select>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
            <Link
              href="/agency/agents"
              className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

