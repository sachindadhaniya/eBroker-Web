"use client";

import React, { useState, useEffect } from "react";
import {
  Webhook,
  Plus,
  Send,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Activity,
  Key,
  Globe,
  RefreshCw,
  Copy,
  ExternalLink
} from "lucide-react";
import toast from "react-hot-toast";
import CrmWebhookInspector from "../crm/CrmWebhookInspector";

export default function BuilderCrmWebhooksPage() {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testingId, setTestingId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    crm_type: "sell_do",
    webhook_url: "",
    api_key: "",
    secret_key: "",
    retry_limit: 5,
    is_active: true
  });

  const fetchWebhooks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/builder/webhooks", {
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      if (data && !data.error && Array.isArray(data.data)) {
        setWebhooks(data.data);
      } else {
        setWebhooks([]);
      }
    } catch (e) {
      console.error("Failed to fetch CRM webhooks:", e);
      setWebhooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebhooks();
  }, []);

  const handleCreateWebhook = async (e) => {
    e.preventDefault();
    if (!formData.webhook_url.trim()) {
      toast.error("Please enter a valid webhook destination URL.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/builder/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      if (result && !result.error) {
        toast.success(result.message || "CRM Webhook registered successfully!");
        setShowAddModal(false);
        setFormData({
          crm_type: "sell_do",
          webhook_url: "",
          api_key: "",
          secret_key: "",
          retry_limit: 5,
          is_active: true
        });
        fetchWebhooks();
      } else {
        toast.error(result.message || "Failed to register webhook.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while registering webhook.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestWebhook = async (id) => {
    setTestingId(id);
    try {
      const res = await fetch(`/api/v1/builder/webhooks/${id}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const result = await res.json();
      if (result && !result.error) {
        toast.success("Test payload delivered successfully! CRM response: HTTP 200 OK");
        fetchWebhooks();
      } else {
        toast.error(result.message || "Webhook delivery failed or timed out.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Test delivery request failed.");
    } finally {
      setTestingId(null);
    }
  };

  const handleDeleteWebhook = async (id) => {
    if (!confirm("Are you sure you want to delete this CRM webhook integration?")) return;
    try {
      const res = await fetch(`/api/v1/builder/webhooks/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      const result = await res.json();
      if (result && !result.error) {
        toast.success("Webhook deleted successfully.");
        fetchWebhooks();
      } else {
        toast.error(result.message || "Failed to delete webhook.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting webhook.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-3">
            <Webhook className="w-3.5 h-3.5 text-indigo-400" />
            Outbound CRM Integration Engine
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Enterprise CRM Webhooks & Real-Time Sync
          </h1>
          <p className="text-sm text-indigo-200/80 leading-relaxed">
            Automatically stream verified inquiries, 15-minute SLA buyer leads, site visit appointments, and CLP demand events to your external ERP or CRM systems (Sell.Do, LeadSquared, Zoho, Salesforce).
          </p>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Active Webhook Subscriptions</h2>
          <p className="text-xs text-slate-500">Live outbound event streaming endpoints</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchWebhooks}
            className="p-2 text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition shadow-xs"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-600" : ""}`} />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add CRM Webhook
          </button>
        </div>
      </div>

      {/* Webhooks Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
          <p className="text-xs text-slate-500">Loading webhook subscriptions...</p>
        </div>
      ) : webhooks.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Webhook className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Webhooks Configured</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Connect Sell.Do, LeadSquared, or Zoho to push buyer inquiries directly into your sales team pipeline the second they are submitted.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" /> Configure First Webhook
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {webhooks.map((w) => (
            <div key={w.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800">
                    <Globe className="w-3 h-3 text-indigo-600" />
                    {w.crm_type?.replace("_", ".")}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-2 truncate max-w-xs">{w.webhook_url}</h3>
                </div>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    w.is_active
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  {w.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Delivery Telemetry */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Total</span>
                  <span className="text-xs font-black text-slate-800">{w.deliveries_count ?? 0}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-emerald-600">Delivered</span>
                  <span className="text-xs font-black text-emerald-700">{w.successful_deliveries_count ?? 0}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-rose-500">Failed</span>
                  <span className="text-xs font-black text-rose-600">{w.failed_deliveries_count ?? 0}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => handleTestWebhook(w.id)}
                  disabled={testingId === w.id}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition disabled:opacity-50"
                >
                  <Send className={`w-3.5 h-3.5 ${testingId === w.id ? "animate-pulse" : ""}`} />
                  {testingId === w.id ? "Pinging..." : "Test Ping"}
                </button>

                <button
                  onClick={() => handleDeleteWebhook(w.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Delete Webhook"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Webhook Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b">
              <div className="flex items-center gap-2">
                <Webhook className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Add Outbound CRM Webhook</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateWebhook} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">CRM Target System</label>
                <select
                  value={formData.crm_type}
                  onChange={(e) => setFormData({ ...formData, crm_type: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="sell_do">Sell.Do Real Estate CRM</option>
                  <option value="leadsquared">LeadSquared Real Estate Edition</option>
                  <option value="zoho">Zoho CRM Enterprise</option>
                  <option value="custom">Custom Webhook Endpoint / API</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Webhook Destination URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://api.yourcrm.com/v1/inbound-leads"
                  value={formData.webhook_url}
                  onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">API Authorization Key (Optional)</label>
                <input
                  type="text"
                  placeholder="Bearer token or API secret"
                  value={formData.api_key}
                  onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="block text-xs font-bold text-slate-800">Auto-Retry on Failure</span>
                  <span className="block text-[11px] text-slate-500">Retries up to 5 times with exponential backoff</span>
                </div>
                <span className="text-xs font-bold text-indigo-700">5 Retries</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition disabled:opacity-50"
                >
                  {isSubmitting ? "Connecting..." : "Save & Activate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="mt-8">
        <CrmWebhookInspector builderId={1} />
      </div>
    </div>
  );
}
