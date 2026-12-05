"use client";

import React, { useState, useEffect, useRef } from "react";
import api from "@/api/axiosMiddleware";
import { useTranslation } from "@/components/context/TranslationContext";
import LocationPicker from "@/components/common/LocationPicker";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import {
    FaHome,
    FaMapMarkerAlt,
    FaRupeeSign,
    FaCamera,
    FaShieldAlt,
    FaCheck,
    FaArrowRight,
    FaArrowLeft,
    FaTrashAlt,
} from "react-icons/fa";

const DRAFT_STORAGE_KEY = "ebroker_owner_listing_draft_v1";

const initialFormData = {
    // Step 1: Purpose & Category
    purpose: "SELL", // 'SELL' | 'RENT' | 'LEASE'
    propertyType: "residential", // 'residential' | 'commercial' | 'plot'
    category: "Apartment",

    // Step 2: Location
    location: null, // { city_id, locality_id, society_id, display_name }
    address: "",

    // Step 3: Pricing & Specs
    price: "",
    depositAmount: "",
    maintenanceMonthly: "",
    carpetArea: "",
    superBuiltupArea: "",
    naStatus: "NON_AGRICULTURAL",
    tenantPreference: "FAMILY",

    // Step 4: Media
    images: [],

    // Step 5: Contact & Privacy
    maskPhoneNumber: false,
    whatsappLeads: true,
};

const OwnerListingWizard = ({ propertyId = null, onListingSubmitted, userQuota = { active: 0, max: 2 } }) => {
    const t = useTranslation();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState(initialFormData);
    const [hasRestoredDraft, setHasRestoredDraft] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const autosaveTimerRef = useRef(null);

    // 1. Restore local draft on mount
    useEffect(() => {
        try {
            const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
            if (savedDraft) {
                const parsed = JSON.parse(savedDraft);
                setFormData(parsed.formData || initialFormData);
                setCurrentStep(parsed.currentStep || 1);
                setHasRestoredDraft(true);
            }
        } catch (e) {
            console.error("Error restoring draft:", e);
        }
    }, []);

    // 2. Autosave to localStorage every 15 seconds
    useEffect(() => {
        autosaveTimerRef.current = setInterval(() => {
            try {
                localStorage.setItem(
                    DRAFT_STORAGE_KEY,
                    JSON.stringify({
                        formData,
                        currentStep,
                        savedAt: new Date().toISOString(),
                    })
                );
            } catch (e) {
                console.error("Autosave error:", e);
            }
        }, 15000);

        return () => {
            if (autosaveTimerRef.current) clearInterval(autosaveTimerRef.current);
        };
    }, [formData, currentStep]);

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const discardDraft = () => {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        setFormData(initialFormData);
        setCurrentStep(1);
        setHasRestoredDraft(false);
        toast.success("Draft cleared.");
    };

    // Validation per step
    const canProceed = () => {
        if (currentStep === 1) return !!formData.purpose && !!formData.propertyType;
        if (currentStep === 2) return !!formData.location?.city_id;
        if (currentStep === 3) return !!formData.price;
        return true;
    };

    const nextStep = () => {
        if (!canProceed()) {
            toast.error("Please fill required fields before proceeding.");
            return;
        }
        setCurrentStep((prev) => Math.min(prev + 1, 5));
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const payload = {
                transaction_type: formData.purpose === "SELL" ? "BUY" : formData.purpose,
                propery_type: formData.purpose === "SELL" ? "0" : "1",
                price: formData.price,
                location_city_id: formData.location?.city_id,
                location_locality_id: formData.location?.locality_id,
                location_society_id: formData.location?.society_id,
                address: formData.address || formData.location?.display_name,
                carpet_area: formData.carpetArea,
                super_builtup_area: formData.superBuiltupArea,
                deposit_amount: formData.depositAmount,
                maintenance_monthly: formData.maintenanceMonthly,
                na_status: formData.propertyType === "plot" ? formData.naStatus : null,
                tenant_preference: formData.tenantPreference,
                mask_phone_number: formData.maskPhoneNumber,
            };

            let targetId = propertyId;
            if (!targetId) {
                const draftRes = await api.post("v1/properties/draft", {
                    draft_step: 5,
                    payload,
                });
                targetId = draftRes.data?.data?.draft_id;
            }

            if (!targetId) {
                throw new Error("Unable to resolve property ID for publishing.");
            }

            const res = await api.post(`v1/owner/properties/${targetId}/publish`, payload);

            if (res.data?.error === false) {
                localStorage.removeItem(DRAFT_STORAGE_KEY);
                toast.success("Property published successfully under your Free Owner Quota!");
                if (onListingSubmitted) onListingSubmitted(res.data.data);
            }
        } catch (err) {
            const message = err.response?.data?.message || "Failed to publish listing.";
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const steps = [
        { num: 1, title: "Purpose", icon: FaHome },
        { num: 2, title: "Location", icon: FaMapMarkerAlt },
        { num: 3, title: "Pricing & Specs", icon: FaRupeeSign },
        { num: 4, title: "Photos", icon: FaCamera },
        { num: 5, title: "Contact & Privacy", icon: FaShieldAlt },
    ];

    return (
        <div className="max-w-3xl mx-auto bg-card text-card-foreground rounded-2xl shadow-card border border-border overflow-hidden">
            {/* Top Quota & Autosave Alert */}
            <div className="bg-primary/10 px-6 py-3 border-b border-border flex justify-between items-center text-xs">
                <span className="font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    <span>Free Owner Listing ({userQuota.active} of {userQuota.max} used)</span>
                </span>
                {hasRestoredDraft && (
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Draft auto-saved</span>
                        <button
                            type="button"
                            onClick={discardDraft}
                            className="text-destructive hover:text-destructive/80 flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <FaTrashAlt className="w-3 h-3" />
                            <span>Discard</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Stepper Header */}
            <div className="px-6 py-4 bg-muted/50 border-b border-border">
                <div className="flex justify-between items-center">
                    {steps.map((s) => {
                        const isDone = currentStep > s.num;
                        const isCurrent = currentStep === s.num;

                        return (
                            <div key={s.num} className="flex items-center gap-2">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                                        isDone
                                            ? "bg-success text-success-foreground"
                                            : isCurrent
                                            ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                                            : "bg-muted text-muted-foreground border border-border"
                                    }`}
                                >
                                    {isDone ? <FaCheck className="w-3 h-3" /> : s.num}
                                </div>
                                <span
                                    className={`hidden sm:inline text-xs font-medium ${
                                        isCurrent ? "text-primary font-bold" : "text-muted-foreground"
                                    }`}
                                >
                                    {s.title}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Step Body */}
            <div className="p-6">
                {/* STEP 1: PURPOSE & CATEGORY */}
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-foreground mb-2">
                                What would you like to do?
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                                {["SELL", "RENT", "LEASE"].map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => updateField("purpose", p)}
                                        className={`py-3 px-4 rounded-xl border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                            formData.purpose === p
                                                ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                                                : "border-border bg-background hover:bg-muted text-foreground"
                                        }`}
                                    >
                                        {p === "SELL" ? "Sell Property" : p === "RENT" ? "Rent Out" : "Lease"}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-foreground mb-2">
                                Property Category
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { id: "residential", label: "Residential" },
                                    { id: "commercial", label: "Commercial" },
                                    { id: "plot", label: "Land / Plot" },
                                ].map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => updateField("propertyType", cat.id)}
                                        className={`py-3 px-4 rounded-xl border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                            formData.propertyType === cat.id
                                                ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                                                : "border-border bg-background hover:bg-muted text-foreground"
                                        }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 2: LOCATION */}
                {currentStep === 2 && (
                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-foreground mb-1">
                                Search Locality or Society
                            </label>
                            <LocationPicker
                                value={formData.location}
                                onLocationSelect={(loc) => updateField("location", loc)}
                                placeholder="Type city, locality, or society (e.g. Rajkot, Kalawad Road)..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-foreground mb-1">
                                Street Address / Landmark
                            </label>
                            <textarea
                                rows={2}
                                value={formData.address}
                                onChange={(e) => updateField("address", e.target.value)}
                                placeholder="House / Flat No., Wing, Landmark..."
                                className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>
                    </div>
                )}

                {/* STEP 3: PRICING & SPECS */}
                {currentStep === 3 && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-1">
                                    Expected Price (₹) *
                                </label>
                                <input
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) => updateField("price", e.target.value)}
                                    placeholder="e.g. 4500000"
                                    className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                            </div>

                            {formData.purpose !== "SELL" && (
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-1">
                                        Security Deposit (₹)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.depositAmount}
                                        onChange={(e) => updateField("depositAmount", e.target.value)}
                                        placeholder="e.g. 50000"
                                        className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-1">
                                    Carpet Area (sq. ft.)
                                </label>
                                <input
                                    type="number"
                                    value={formData.carpetArea}
                                    onChange={(e) => updateField("carpetArea", e.target.value)}
                                    placeholder="e.g. 1150"
                                    className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-1">
                                    Super Built-up Area (sq. ft.)
                                </label>
                                <input
                                    type="number"
                                    value={formData.superBuiltupArea}
                                    onChange={(e) => updateField("superBuiltupArea", e.target.value)}
                                    placeholder="e.g. 1500"
                                    className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                            </div>
                        </div>

                        {formData.propertyType === "plot" && (
                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-1">
                                    NA Status
                                </label>
                                <select
                                    value={formData.naStatus}
                                    onChange={(e) => updateField("naStatus", e.target.value)}
                                    className="w-full px-3 py-2 border border-input bg-background text-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <option value="NON_AGRICULTURAL">Non-Agricultural (NA)</option>
                                    <option value="AGRICULTURAL">Agricultural</option>
                                    <option value="INDUSTRIAL">Industrial</option>
                                </select>
                            </div>
                        )}
                    </div>
                )}

                {/* STEP 4: PHOTOS */}
                {currentStep === 4 && (
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center bg-muted/40 hover:bg-muted/70 transition cursor-pointer">
                            <FaCamera className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm font-semibold text-foreground">Upload Property Photos</p>
                            <p className="text-xs text-muted-foreground mt-1">High quality photos receive 5x more buyer enquiries.</p>
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                className="hidden"
                                id="ownerPhotoInput"
                            />
                            <label
                                htmlFor="ownerPhotoInput"
                                className="mt-4 inline-block px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-xl cursor-pointer hover:bg-primary/90 transition"
                            >
                                Choose Files
                            </label>
                        </div>
                    </div>
                )}

                {/* STEP 5: CONTACT & PRIVACY */}
                {currentStep === 5 && (
                    <div className="space-y-6">
                        <div className="bg-primary/10 p-4 rounded-2xl border border-primary/20 flex items-start gap-3">
                            <FaShieldAlt className="w-5 h-5 text-primary mt-0.5" />
                            <div>
                                <h4 className="text-sm font-bold text-foreground">Lead Privacy Settings</h4>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Protect your privacy against spam calls from unverified brokers.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="flex items-center gap-3 p-3 border border-border rounded-xl cursor-pointer hover:bg-muted/50 transition">
                                <input
                                    type="checkbox"
                                    checked={formData.maskPhoneNumber}
                                    onChange={(e) => updateField("maskPhoneNumber", e.target.checked)}
                                    className="w-4 h-4 accent-[hsl(var(--primary))] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                                <div>
                                    <span className="text-sm font-semibold text-foreground">
                                        Mask My Telephone Number
                                    </span>
                                    <p className="text-xs text-muted-foreground">
                                        Buyers connect via verified in-app chat or scheduled visits first.
                                    </p>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 p-3 border border-border rounded-xl cursor-pointer hover:bg-muted/50 transition">
                                <input
                                    type="checkbox"
                                    checked={formData.whatsappLeads}
                                    onChange={(e) => updateField("whatsappLeads", e.target.checked)}
                                    className="w-4 h-4 accent-[hsl(var(--primary))] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                                <div>
                                    <span className="text-sm font-semibold text-foreground">
                                        Receive WhatsApp Enquiries
                                    </span>
                                    <p className="text-xs text-muted-foreground">
                                        Instant notifications when serious buyers show interest.
                                    </p>
                                </div>
                            </label>
                        </div>
                    </div>
                )}
            </div>

            {/* Stepper Footer */}
            <div className="px-6 py-4 bg-muted/50 border-t border-border flex justify-between items-center">
                <Button
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1 || isSubmitting}
                    className="flex items-center gap-2 text-xs rounded-xl"
                >
                    <FaArrowLeft className="w-3 h-3 rtl:rotate-180" />
                    <span>Back</span>
                </Button>

                {currentStep < 5 ? (
                    <Button
                        onClick={nextStep}
                        className="flex items-center gap-2 text-xs font-semibold rounded-xl"
                    >
                        <span>Next</span>
                        <FaArrowRight className="w-3 h-3 rtl:rotate-180" />
                    </Button>
                ) : (
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="bg-success hover:bg-success/90 text-success-foreground flex items-center gap-2 text-xs font-bold rounded-xl"
                    >
                        <span>{isSubmitting ? "Publishing..." : "Publish Free Listing"}</span>
                        <FaCheck className="w-3 h-3" />
                    </Button>
                )}
            </div>
        </div>
    );
};

export default OwnerListingWizard;
