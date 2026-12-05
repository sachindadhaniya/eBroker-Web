"use client";

import React, { useState, useEffect } from "react";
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
  Globe,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { v1Get, v1Post, portalError } from "@/api/portalApi";

export default function BuilderProfilePage() {
  const userData = useSelector((state) => state?.User?.data);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: userData?.name || "",
    brand_name: "",
    rera_number: userData?.rera_number || "",
    email: userData?.email || "",
    mobile: userData?.mobile || "",
    city: userData?.city || "",
    address: userData?.address || "",
    about: userData?.about || "",
    cin_number: "",
    gstin: "",
    trust_score: userData?.is_builder_verified ? 100 : 0,
    is_verified: Boolean(userData?.is_builder_verified)
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await v1Get("builders/profile");
      if (data) {
        setProfile((prev) => ({
          ...prev,
          name: data.company_name || data.name || prev.name,
          brand_name: data.brand_name || data.company_name || prev.brand_name,
          rera_number: data.rera_number || prev.rera_number,
          email: data.email || prev.email,
          mobile: data.phone || data.mobile || prev.mobile,
          address: data.office_address || data.address || prev.address,
          about: data.about || prev.about,
          cin_number: data.cin || prev.cin_number,
          gstin: data.gstin || prev.gstin,
          is_verified: Boolean(data.is_verified ?? data.kyc_status === "APPROVED"),
          trust_score: data.is_verified ? 98 : 85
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
      await v1Post("builders/onboarding", {
        company_name: profile.name,
        about: profile.about,
        email: profile.email,
        phone: profile.mobile,
        office_address: profile.address,
        rera_number: profile.rera_number,
        cin: profile.cin_number,
        gstin: profile.gstin
      });
      setIsEditing(false);
      toast.success("Developer corporate profile updated successfully!");
    } catch (err) {
      toast.error(portalError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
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
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border border-border bg-card hover:bg-muted text-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isEditing ? <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Edit3 className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
          {isEditing ? "Cancel Editing" : "Edit Profile"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Summary Card */}
        <div className="p-6 bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-6">
          <div className="text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-600 to-yellow-600 text-white font-extrabold text-3xl flex items-center justify-center mx-auto shadow-md">
              {profile.brand_name.charAt(0)}
            </div>
            <h2 className="text-lg font-bold text-foreground mt-3">{profile.name}</h2>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{profile.rera_number}</p>
            <div className="mt-3 flex justify-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> RERA Developer Verified
              </span>
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Trust Score</span>
              <span className="font-extrabold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-md">{profile.trust_score}%</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Corporate CIN</span>
              <span className="font-mono font-semibold text-foreground">{profile.cin_number}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>GSTIN</span>
              <span className="font-mono font-semibold text-foreground">{profile.gstin}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Fields Form */}
        <div className="lg:col-span-2 p-6 bg-card text-card-foreground rounded-2xl border border-border shadow-card">
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-foreground mb-1">Company / Developer Name</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">Brand Name / Group</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.brand_name}
                  onChange={(e) => setProfile({ ...profile, brand_name: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">RERA Registration Number</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.rera_number}
                  onChange={(e) => setProfile({ ...profile, rera_number: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground font-mono disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">Headquarters City</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">Official Inquiry Email</label>
                <input
                  type="email"
                  disabled={!isEditing}
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">Sales Desk Contact</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={profile.mobile}
                  onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">Registered Corporate Address</label>
              <textarea
                rows={2}
                disabled={!isEditing}
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">Developer Biography & Vision</label>
              <textarea
                rows={3}
                disabled={!isEditing}
                value={profile.about}
                onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {isEditing && (
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition inline-flex items-center gap-1.5 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

