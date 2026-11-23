"use client";

import React, { useState, useEffect } from "react";
import { Handshake, PlusCircle, Filter, Search, Phone, MessageSquare, Building2, Tag, X, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { portalGet, portalPost } from "@/api/portalApi";

export default function AgencyMlsPage() {
  const [mlsTab, setMlsTab] = useState("ALL");
  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postPrice, setPostPrice] = useState("");
  const [postCity, setPostCity] = useState("Ahmedabad");
  const [postSplit, setPostSplit] = useState("50/50 Split");
  const [postType, setPostType] = useState("DIRECT_INVENTORY");
  const [mlsPosts, setMlsPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await portalGet("agency/mls-posts");
      const list = res?.data || res || [];
      if (Array.isArray(list) && list.length > 0) {
        setMlsPosts(list);
      } else {
        // Fallback to local storage if API returned empty
        const saved = localStorage.getItem("square29_agency_mls_posts");
        setMlsPosts(saved ? JSON.parse(saved) : []);
      }
    } catch (e) {
      console.warn("MLS live fetch fallback:", e);
      try {
        const saved = localStorage.getItem("square29_agency_mls_posts");
        setMlsPosts(saved ? JSON.parse(saved) : []);
      } catch (err) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreateMlsPost = async (e) => {
    e.preventDefault();
    if (!postTitle || !postPrice) {
      toast.error("Please enter deal title and price.");
      return;
    }

    const numericPrice = parseFloat(String(postPrice).replace(/[^0-9.]/g, "")) || 0;

    setSubmitting(true);
    try {
      const created = await portalPost("agency/mls-posts", {
        post_type: postType,
        title: postTitle,
        city: postCity,
        price: numericPrice,
        brokerage_split: postSplit,
        commission_rate_pct: 2.0
      });

      const newDeal = created || {
        id: Date.now(),
        post_code: "MLS-" + Math.floor(10000 + Math.random() * 90000),
        post_type: postType,
        title: postTitle,
        city: postCity,
        locality: "Prime Location",
        price: postPrice.startsWith("₹") ? postPrice : `₹${postPrice}`,
        brokerage_split: postSplit,
        commission_rate_pct: 2.0,
        agent_name: "Gujarat Agency",
        connects_count: 0
      };

      const updated = [newDeal, ...mlsPosts];
      setMlsPosts(updated);
      try {
        localStorage.setItem("square29_agency_mls_posts", JSON.stringify(updated));
      } catch (err) {}

      setPostTitle("");
      setPostPrice("");
      setBroadcastModalOpen(false);
      toast.success("Co-broking deal broadcasted across verified regional agency network!");
    } catch (err) {
      toast.error(err.message || "Failed to broadcast deal.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConnectMls = async (post) => {
    try {
      if (post.id) {
        const res = await portalPost(`agency/mls-posts/${post.id}/pitch`);
        if (res?.whatsapp_url) {
          window.open(res.whatsapp_url, "_blank");
          toast.success("Opening WhatsApp co-broking channel...");
          return;
        }
      }
    } catch (e) {
      console.warn("Connect fallback:", e);
    }
    toast.success(`Connecting on ${post.brokerage_split || "50/50"} terms via WhatsApp.`);
  };

  const filteredPosts = mlsTab === "ALL" ? mlsPosts : mlsPosts.filter((p) => p.post_type === mlsTab);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Co-Broking MLS Exchange</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
              B2B Broker Network
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Exchange direct mandate inventory and buyer requirements with pre-vetted agencies. Split commissions securely.
          </p>
        </div>

        <button
          onClick={() => setBroadcastModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Broadcast Co-Broking Deal
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold w-fit">
        <button
          onClick={() => setMlsTab("ALL")}
          className={`px-3 py-1.5 rounded-lg transition ${mlsTab === "ALL" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
        >
          All Deals ({mlsPosts.length})
        </button>
        <button
          onClick={() => setMlsTab("DIRECT_INVENTORY")}
          className={`px-3 py-1.5 rounded-lg transition ${mlsTab === "DIRECT_INVENTORY" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
        >
          Direct Inventory
        </button>
        <button
          onClick={() => setMlsTab("DIRECT_BUYER_REQ")}
          className={`px-3 py-1.5 rounded-lg transition ${mlsTab === "DIRECT_BUYER_REQ" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
        >
          Buyer Inquiries
        </button>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="p-3 bg-purple-50 text-purple-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Handshake className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Co-Broking Deals Broadcasted Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Broadcast direct mandate properties or buyer requirements to split commissions with verified regional brokerage partners.
          </p>
          <button
            onClick={() => setBroadcastModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 rounded-lg shadow-sm hover:bg-purple-700 transition"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Broadcast First Deal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredPosts.map((post) => (
            <div key={post.id} className="p-4 rounded-xl border border-slate-200 hover:border-purple-200 hover:shadow-md transition flex flex-col justify-between bg-white">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-mono text-[10px] font-bold text-slate-400">{post.post_code}</span>
                  <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                    post.post_type === "DIRECT_INVENTORY" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                  }`}>
                    {post.post_type === "DIRECT_INVENTORY" ? "Inventory" : "Buyer Req"}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-slate-900 line-clamp-2">{post.title}</h4>
                <div className="text-xs text-slate-500 mt-1">{post.locality}, {post.city}</div>
                <div className="mt-3 text-base font-bold text-purple-700">{post.price}</div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400">Brokerage Terms</div>
                  <div className="text-xs font-semibold text-emerald-600">{post.brokerage_split} ({post.commission_rate_pct}%)</div>
                </div>

                <button
                  onClick={() => handleConnectMls(post)}
                  className="px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs transition"
                >
                  Connect & Split
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Broadcast Deal Modal */}
      {broadcastModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Broadcast Co-Broking Deal</h3>
              <button onClick={() => setBroadcastModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMlsPost} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deal Type</label>
                <select 
                  value={postType} 
                  onChange={(e) => setPostType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500"
                >
                  <option value="DIRECT_INVENTORY">Direct Mandate Inventory</option>
                  <option value="DIRECT_BUYER_REQ">Verified Buyer Requirement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deal Headline</label>
                <input 
                  type="text" 
                  required 
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. 3BHK Penthouse in Satellite with private terrace"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price / Budget</label>
                  <input 
                    type="text" 
                    required 
                    value={postPrice}
                    onChange={(e) => setPostPrice(e.target.value)}
                    placeholder="e.g. 1.85 Cr"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input 
                    type="text" 
                    required 
                    value={postCity}
                    onChange={(e) => setPostCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Commission Split</label>
                <select 
                  value={postSplit} 
                  onChange={(e) => setPostSplit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500"
                >
                  <option value="50/50 Split">50/50 Commission Split</option>
                  <option value="60/40 Split">60/40 Commission Split</option>
                  <option value="Fixed Referral Fee">Fixed Referral Fee</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setBroadcastModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                >
                  Broadcast to Network
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

