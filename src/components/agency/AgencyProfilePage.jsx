"use client";

import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { 
  Building, 
  ShieldCheck, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  Edit3, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { v1Get, v1Post, portalError } from "@/api/portalApi";

export default function AgencyProfilePage() {
  const userData = useSelector((state) => state?.User?.data);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: userData?.name || "",
    rera_number: userData?.rera_number || "",
    email: userData?.email || "",
    mobile: userData?.mobile || "",
    city: userData?.city || "",
    address: userData?.address || "",
    about: userData?.about || "",
    cin_number: "",
    gstin: "",
    is_verified: Boolean(userData?.is_agency_verified)
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await v1Get("agency/profile");
      if (data) {
        setProfile((prev) => ({
          ...prev,
          name: data.name || prev.name,
          rera_number: data.rera_number || prev.rera_number,
          email: data.email || prev.email,
          mobile: data.phone || data.mobile || prev.mobile,
          address: data.address || prev.address,
          about: data.about || prev.about,
          is_verified: Boolean(data.status === "ACTIVE" || data.status === "APPROVED" || prev.is_verified)
        }));
      }
    } catch (err) {
      // Keep existing data or user fallback
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await v1Post("agency/profile", {
        name: profile.name,
        rera_number: profile.rera_number,
        email: profile.email,
        phone: profile.mobile,
        address: profile.address,
        about: profile.about
      });
      setIsEditing(false);
      toast.success("Brokerage profile updated successfully!");
    } catch (err) {
      toast.error(portalError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Brokerage Profile</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" /> Agency Identity
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official agency registration credentials, RERA license details, and public contact address.
          </p>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-sm transition"
        >
          <Edit3 className="w-3.5 h-3.5" /> {isEditing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Organization Card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-md">
              {profile.name.charAt(0)}
            </div>
            <h3 className="font-bold text-base text-slate-900 mt-3">{profile.name}</h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{profile.rera_number}</p>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center gap-2">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                profile.is_verified 
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                  : "bg-amber-100 text-amber-800 border border-amber-200"
              }`}>
                {profile.is_verified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {profile.is_verified ? "RERA Verified Agency" : "Verification Pending"}
              </span>
            </div>
          </div>

          <div className="bg-purple-50 p-5 rounded-2xl border border-purple-100 text-xs text-purple-900 space-y-2">
            <div className="font-bold text-purple-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-700" /> Agency Verification Seal
            </div>
            <p className="text-purple-800">
              Verified agencies receive priority placement on MLS co-broking feeds and can pool listing quotas across their agent fleet.
            </p>
          </div>
        </div>

        {/* Right Columns: Profile Fields */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Agency Legal Name</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">RERA Agency License Number</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.rera_number}
                onChange={(e) => setProfile({ ...profile, rera_number: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Corporate Email</label>
              <input
                type="email"
                disabled={!isEditing}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Official Mobile / Helpline</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.mobile}
                onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Corporate PAN / CIN</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.cin_number}
                onChange={(e) => setProfile({ ...profile, cin_number: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">GSTIN Identification</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.gstin}
                onChange={(e) => setProfile({ ...profile, gstin: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-slate-700 block mb-1">Registered Office Address</label>
            <input
              type="text"
              disabled={!isEditing}
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="text-xs">
            <label className="font-semibold text-slate-700 block mb-1">About Brokerage Firm</label>
            <textarea
              rows={3}
              disabled={!isEditing}
              value={profile.about}
              onChange={(e) => setProfile({ ...profile, about: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 disabled:bg-slate-100 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {isEditing && (
            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

