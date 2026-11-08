"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { 
  Building2, 
  ShieldCheck, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  Edit3, 
  Save, 
  CheckCircle2, 
  Sparkles,
  Award,
  Globe
} from "lucide-react";
import toast from "react-hot-toast";

export default function BuilderProfilePage() {
  const userData = useSelector((state) => state?.User?.data);

  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: userData?.name || "Sunrise Infrastructure Developers Ltd",
    brand_name: "Sunrise Group",
    rera_number: userData?.rera_number || "RERA-BUILDER-GJ-2026-0812",
    email: userData?.email || "developer@square29.com",
    mobile: userData?.mobile || "+91 98250 11111",
    city: userData?.city || "Ahmedabad",
    address: userData?.address || "Sunrise Heights, Corporate Hub, SG Highway, Ahmedabad, Gujarat",
    about: userData?.about || "Premier real estate development firm established in 2012, known for luxury high-rises, sustainable gated villa townships, and Grade-A commercial office plazas.",
    cin_number: "L45200GJ2012PLC078912",
    gstin: "24AAACS8912B1Z4",
    trust_score: userData?.is_builder_verified ? 98 : 85,
    is_verified: Boolean(userData?.is_builder_verified)
  });

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    toast.success("Developer corporate profile updated successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            Developer Corporate Identity
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Developer Corporate Profile & Credentials
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Official developer identity, RERA registration numbers, corporate CIN, GSTIN, and public contact address shown across all project brochures and public microsites.
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-sm transition"
        >
          {isEditing ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Edit3 className="w-4 h-4 text-amber-600" />}
          {isEditing ? "Cancel Editing" : "Edit Profile"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Summary Card */}
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-600 to-yellow-600 text-white font-extrabold text-3xl flex items-center justify-center mx-auto shadow-md">
              {profile.brand_name.charAt(0)}
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-3">{profile.name}</h2>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{profile.rera_number}</p>
            <div className="mt-3 flex justify-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" /> RERA Developer Verified
              </span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-slate-400">Trust Score</span>
              <span className="font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">{profile.trust_score}%</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-slate-400">Corporate CIN</span>
              <span className="font-mono font-semibold text-slate-800">{profile.cin_number}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-slate-400">GSTIN</span>
              <span className="font-mono font-semibold text-slate-800">{profile.gstin}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Fields Form */}
        <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company / Developer Name</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Brand Name / Group</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.brand_name}
                  onChange={(e) => setProfile({ ...profile, brand_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">RERA Registration Number</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.rera_number}
                  onChange={(e) => setProfile({ ...profile, rera_number: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Headquarters City</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official Inquiry Email</label>
                <input
                  type="email"
                  disabled={!isEditing}
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sales Desk Contact</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.mobile}
                  onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Registered Corporate Address</label>
              <textarea
                rows={2}
                disabled={!isEditing}
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Developer Biography & Vision</label>
              <textarea
                rows={3}
                disabled={!isEditing}
                value={profile.about}
                onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 disabled:opacity-75 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {isEditing && (
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition"
                >
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

