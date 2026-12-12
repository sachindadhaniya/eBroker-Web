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
    cin_number: userData?.cin_number || "",
    gstin: userData?.gstin || "",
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
          cin_number: data.cin_number || prev.cin_number,
          gstin: data.gstin || prev.gstin,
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
        about: profile.about,
        cin_number: profile.cin_number,
        gstin: profile.gstin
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Brokerage Profile</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Agency Identity
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Official agency registration credentials, RERA license details, and public contact address.
          </p>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-border bg-card hover:bg-muted text-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Edit3 className="w-3.5 h-3.5" /> {isEditing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Organization Card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-card text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 text-primary-foreground font-extrabold text-2xl flex items-center justify-center mx-auto shadow-md">
              {profile.name.charAt(0)}
            </div>
            <h3 className="font-bold text-base text-foreground mt-3">{profile.name}</h3>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{profile.rera_number}</p>

            <div className="mt-4 pt-4 border-t border-border flex items-center justify-center gap-2">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                profile.is_verified 
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20" 
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
              }`}>
                {profile.is_verified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {profile.is_verified ? "RERA Verified Agency" : "Verification Pending"}
              </span>
            </div>
          </div>

          <div className="bg-primary/10 p-5 rounded-2xl border border-primary/20 text-xs text-foreground space-y-2">
            <div className="font-bold text-primary flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-primary" /> Agency Verification Seal
            </div>
            <p className="text-muted-foreground">
              Verified agencies receive priority placement on MLS co-broking feeds and can pool listing quotas across their agent fleet.
            </p>
          </div>
        </div>

        {/* Right Columns: Profile Fields */}
        <div className="lg:col-span-2 bg-card p-6 rounded-2xl border border-border shadow-card space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-foreground block mb-1">Agency Legal Name</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">RERA Agency License Number</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.rera_number}
                onChange={(e) => setProfile({ ...profile, rera_number: e.target.value })}
                className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground font-mono font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">Corporate Email</label>
              <input
                type="email"
                disabled={!isEditing}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">Official Mobile / Helpline</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.mobile}
                onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">Corporate PAN / CIN</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.cin_number}
                onChange={(e) => setProfile({ ...profile, cin_number: e.target.value })}
                className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">GSTIN Identification</label>
              <input
                type="text"
                disabled={!isEditing}
                value={profile.gstin}
                onChange={(e) => setProfile({ ...profile, gstin: e.target.value })}
                className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-foreground block mb-1">Registered Office Address</label>
            <input
              type="text"
              disabled={!isEditing}
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="text-xs">
            <label className="font-semibold text-foreground block mb-1">About Brokerage Firm</label>
            <textarea
              rows={3}
              disabled={!isEditing}
              value={profile.about}
              onChange={(e) => setProfile({ ...profile, about: e.target.value })}
              className="w-full px-3 py-2 bg-background disabled:bg-muted border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {isEditing && (
            <div className="pt-3 border-t border-border flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

