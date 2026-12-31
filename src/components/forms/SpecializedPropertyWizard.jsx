import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { getApiBaseUrl } from '@/utils/apiBase';
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaLightbulb,
  FaCalculator,
  FaCloudUploadAlt,
  FaSyncAlt,
  FaSave,
  FaArrowRight,
  FaArrowLeft,
} from 'react-icons/fa';
import DynamicSchemaFormRenderer from './DynamicSchemaFormRenderer';

const INDIAN_AREA_UNITS = [
  { code: 'SQFT', label: 'Sq.Ft (Square Feet)', short: 'sq.ft' },
  { code: 'SQYD_VAAR', label: 'Sq.Yard / Vaar (વાર)', short: 'sq.yd' },
  { code: 'SQM', label: 'Sq.Meter (ચો.મી.)', short: 'sq.m' },
  { code: 'VIGHA_GUJ', label: 'Vigha Gujarat (વીઘા - 17,424 sqft)', short: 'vigha' },
  { code: 'GUNTHA', label: 'Guntha (ગૂંઠા - 1,089 sqft)', short: 'guntha' },
  { code: 'ACRE', label: 'Acre (એકર - 43,560 sqft)', short: 'acre' },
  { code: 'HECTARE', label: 'Hectare (હેક્ટર)', short: 'ha' },
];

const FORM_OPTIONS = [
  { code: 'PROP_RESIDENTIAL_BUY', label: 'Residential - Sell / Resale', category: 'RESIDENTIAL', intent: 'BUY_RESALE' },
  { code: 'PROP_RESIDENTIAL_RENT', label: 'Residential - Rent / Lease', category: 'RESIDENTIAL', intent: 'RENT' },
  { code: 'PROP_PLOT_LAND', label: 'Plot & Agricultural Land', category: 'LAND_PLOT', intent: 'PLOT_LAND' },
  { code: 'PROP_COMMERCIAL_BUY_LEASE', label: 'Commercial Office / Retail', category: 'COMMERCIAL', intent: 'COMMERCIAL_LEASE' },
  { code: 'PROP_INDUSTRIAL_SHED', label: 'Industrial Shed & Warehouse', category: 'INDUSTRIAL', intent: 'COMMERCIAL_LEASE' },
  { code: 'PROP_PG_COLIVING', label: 'PG & Co-Living', category: 'PG_HOSTEL', intent: 'PG_COLIVING' },
];

export default function SpecializedPropertyWizard({
  initialFormCode = 'PROP_RESIDENTIAL_BUY',
  locale = 'en',
  onPropertyCreated,
}) {
  const router = useRouter();
  const baseUrl = getApiBaseUrl();

  const [selectedFormCode, setSelectedFormCode] = useState(initialFormCode);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    property_category: 'RESIDENTIAL',
    listing_intent: 'BUY_RESALE',
    price: '',
    display_area: '',
    display_area_unit: 'SQFT',
    carpet_area: '',
    super_builtup_area: '',
    possession_status: 'READY_TO_MOVE',
    rera_status: 'NOT_APPLICABLE',
    bhk_type: '2 BHK',
    furnishing_status: 'SEMI_FURNISHED',
    photos_count: 0,
    has_floor_plan: false,
    has_video: false,
    latitude: null,
    longitude: null,
    location_state_id: null,
    location_city_id: null,
    location_locality_id: null,
    location_society_id: null,
  });

  const [draftId, setDraftId] = useState(null);
  const [draftStep, setDraftStep] = useState(1);
  const [isDraftSaving, setIsDraftSaving] = useState(false);
  const [lastDraftSavedAt, setLastDraftSavedAt] = useState(null);

  // Area conversion preview
  const [areaPreview, setAreaPreview] = useState(null);
  // Quality Score state (populated by API)
  const [qualityScore, setQualityScore] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Handle Form Code change
  const handleFormSelect = (opt) => {
    setSelectedFormCode(opt.code);
    setFormData((prev) => ({
      ...prev,
      property_category: opt.category,
      listing_intent: opt.intent,
    }));
  };

  // Recalculate Area & Rates
  const recalculateArea = useCallback(async (area, unit, price) => {
    if (!area || isNaN(area) || parseFloat(area) <= 0) return;
    try {
      const res = await axios.post(`${baseUrl}/v1/properties/calculate-area`, {
        area: parseFloat(area),
        unit: unit || 'SQFT',
        price: parseFloat(price) || 0,
      });
      if (res.data && res.data.data) {
        setAreaPreview(res.data.data);
      }
    } catch (e) {
      // quiet fallback
    }
  }, [baseUrl]);

  // Recalculate Live Quality Score
  const recalculateQuality = useCallback(async (currentData) => {
    try {
      const res = await axios.post(`${baseUrl}/v1/properties/quality-score-preview`, currentData);
      if (res.data && res.data.data) {
        setQualityScore(res.data.data);
      }
    } catch (e) {
      // quiet fallback
    }
  }, [baseUrl]);

  // Debounced Auto-Draft Saver
  const autoSaveTimerRef = useRef(null);
  const triggerAutoDraft = useCallback((currentData, step) => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        setIsDraftSaving(true);
        const res = await axios.post(`${baseUrl}/v1/properties/draft`, {
          draft_id: draftId,
          step: step,
          form_code: selectedFormCode,
          payload: currentData,
        });
        if (res.data && res.data.data) {
          if (!draftId && res.data.data.draft_id) {
            setDraftId(res.data.data.draft_id);
          }
          setLastDraftSavedAt(new Date().toLocaleTimeString());
        }
      } catch (err) {
        // silent fail for background draft
      } finally {
        setIsDraftSaving(false);
      }
    }, 1500);
  }, [baseUrl, draftId, selectedFormCode]);

  // Handle field change
  const handleFieldChange = (field, value) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);

    if (field === 'display_area' || field === 'display_area_unit' || field === 'price') {
      recalculateArea(
        field === 'display_area' ? value : updated.display_area,
        field === 'display_area_unit' ? value : updated.display_area_unit,
        field === 'price' ? value : updated.price
      );
    }

    recalculateQuality(updated);
    triggerAutoDraft(updated, draftStep);
  };

  // Submit Final Property
  const handleSubmitFinal = async (e) => {
    if (e) e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        ...formData,
        id: draftId,
        form_code: selectedFormCode,
      };
      const res = await axios.post(`${baseUrl}/v1/properties/specialized`, payload);
      if (res.data && !res.data.error) {
        setSubmitSuccess(res.data.data);
        if (onPropertyCreated) onPropertyCreated(res.data.data);
      } else {
        setErrorMsg(res.data.message || 'Submission failed.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Server error saving specialized property.');
    } finally {
      setSubmitting(false);
    }
  };

  // Grade color helper
  const getGradeBadge = (grade) => {
    switch (grade) {
      case 'EXCELLENT':
        return 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300';
      case 'VERY_GOOD':
        return 'bg-blue-500/15 text-blue-700 border-blue-500/30 dark:text-blue-300';
      case 'GOOD':
        return 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300';
      default:
        return 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header & Intent Selector */}
      <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border p-6 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/10 text-teal-700 dark:text-teal-300 rounded-full text-xs font-semibold mb-2">
              <FaSyncAlt className={`w-3 h-3 ${isDraftSaving ? 'animate-spin' : ''}`} />
              {isDraftSaving ? 'Auto-saving draft...' : lastDraftSavedAt ? `Draft saved at ${lastDraftSavedAt}` : 'Live Auto-Draft Active'}
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Specialized Property Posting Wizard
            </h1>
            <p className="text-sm text-muted-foreground">
              Zero-code dynamic schema fields, Indian area normalization & real-time quality scoring.
            </p>
          </div>

          {/* Draft ID status */}
          {draftId && (
            <div className="text-end">
              <span className="text-xs text-muted-foreground">Draft Ref:</span>
              <p className="font-mono text-sm font-semibold text-foreground">#{draftId}</p>
            </div>
          )}
        </div>

        {/* Property Intent & Form Selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
            Select Property Category & Posting Form
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {FORM_OPTIONS.map((opt) => {
              const active = selectedFormCode === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleFormSelect(opt)}
                  className={`p-3 rounded-xl border text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/20 font-semibold'
                      : 'border-border bg-background hover:bg-muted text-foreground'
                  }`}
                >
                  <p className="text-xs leading-snug">{opt.label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Wizard Form Body (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {submitSuccess ? (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-8 text-center">
              <FaCheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                Property Listed Successfully!
              </h2>
              <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-2 max-w-md mx-auto">
                Your specialized property #{submitSuccess.property?.id} has been published with quality grade{' '}
                <strong className="underline">{submitSuccess.quality_grade}</strong>.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={() => router.push(`/property/${submitSuccess.property?.slug_id || submitSuccess.property?.id}`)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  View Property Listing
                </button>
                <button
                  onClick={() => {
                    setSubmitSuccess(null);
                    setDraftId(null);
                  }}
                  className="px-5 py-2.5 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl font-medium text-sm hover:bg-emerald-500/15 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Post Another Property
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitFinal} className="flex flex-col gap-6">
              {/* Core Details Card */}
              <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border p-6 flex flex-col gap-4">
                <h2 className="text-lg font-bold text-foreground border-b border-border pb-3">
                  1. Basic & Pricing Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-foreground mb-1">
                      Listing Title <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => handleFieldChange('title', e.target.value)}
                      placeholder="e.g. Luxurious 3 BHK Sun Real Homes with Garden View"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">
                      Total Asking Price (₹) <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.price}
                      onChange={(e) => handleFieldChange('price', e.target.value)}
                      placeholder="e.g. 8500000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    {areaPreview?.formatted_price && (
                      <p className="text-xs font-bold text-teal-600 dark:text-teal-400 mt-1">
                        Formatted: {areaPreview.formatted_price}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">
                      Area & Measurement Unit <span className="text-destructive">*</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.display_area}
                        onChange={(e) => handleFieldChange('display_area', e.target.value)}
                        placeholder="e.g. 1500"
                        className="w-1/2 px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <select
                        value={formData.display_area_unit}
                        onChange={(e) => handleFieldChange('display_area_unit', e.target.value)}
                        className="w-1/2 px-3 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {INDIAN_AREA_UNITS.map((u) => (
                          <option key={u.code} value={u.code}>
                            {u.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Live Area Normalization Banner */}
                {areaPreview && (
                  <div className="bg-muted/60 rounded-xl p-3 border border-border mt-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-foreground mb-2">
                      <span className="flex items-center gap-1.5 text-teal-700 dark:text-teal-400">
                        <FaCalculator className="w-3.5 h-3.5" /> Indian Unit Normalization
                      </span>
                      <span>
                        Rate: <strong>₹{areaPreview.normalized_price_per_sqft?.toLocaleString()}/sq.ft</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-card p-2 rounded-lg border border-border text-center">
                        <span className="text-muted-foreground block text-[10px]">Base Sq.Ft</span>
                        <strong className="text-foreground font-mono">
                          {areaPreview.normalized_base_sqft?.toLocaleString()}
                        </strong>
                      </div>
                      <div className="bg-card p-2 rounded-lg border border-border text-center">
                        <span className="text-muted-foreground block text-[10px]">Vaar / Sq.Yd</span>
                        <strong className="text-foreground font-mono">
                          {areaPreview.conversions?.SQYD_VAAR?.toLocaleString()}
                        </strong>
                      </div>
                      <div className="bg-card p-2 rounded-lg border border-border text-center">
                        <span className="text-muted-foreground block text-[10px]">Vigha (Guj)</span>
                        <strong className="text-foreground font-mono">
                          {areaPreview.conversions?.VIGHA_GUJ?.toFixed(3)}
                        </strong>
                      </div>
                      <div className="bg-card p-2 rounded-lg border border-border text-center">
                        <span className="text-muted-foreground block text-[10px]">Guntha</span>
                        <strong className="text-foreground font-mono">
                          {areaPreview.conversions?.GUNTHA?.toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Schema Form Step Integration */}
              <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border p-6 flex flex-col gap-4">
                <h2 className="text-lg font-bold text-foreground border-b border-border pb-3">
                  2. Detailed Specifications (Dynamic Schema)
                </h2>
                <DynamicSchemaFormRenderer
                  formCode={selectedFormCode}
                  initialValues={formData}
                  locale={locale}
                  onSubmit={(values) => {
                    setFormData((prev) => ({ ...prev, ...values }));
                    recalculateQuality({ ...formData, ...values });
                  }}
                />
              </div>

              {/* Submit Buttons */}
              {errorMsg && (
                <div className="p-4 bg-destructive/10 text-destructive text-sm rounded-xl border border-destructive/20">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={() => triggerAutoDraft(formData, draftStep)}
                  className="px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-medium text-foreground hover:bg-muted flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <FaSave /> Save Draft
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground rounded-xl font-bold text-base shadow-card flex items-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {submitting ? 'Publishing...' : 'Publish Specialized Property'}
                  <FaArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Quality Score Meter & Indian Optimization Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Real-time Quality Score Card */}
          <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border p-6 sticky top-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground">
                Listing Quality Meter
              </h3>
              {qualityScore?.grade && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getGradeBadge(qualityScore.grade)}`}>
                  {qualityScore.grade.replace('_', ' ')}
                </span>
              )}
            </div>

            {!qualityScore ? (
              <p className="text-xs text-muted-foreground">
                Fill in your property details to calculate your live quality score.
              </p>
            ) : (
            <>
            {/* Score circle & bar */}
            <div className="flex items-center gap-4 mb-5">
              <div className="text-4xl font-extrabold text-primary">
                {qualityScore.total_score ?? 0}%
              </div>
              <div className="flex-1">
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      (qualityScore.total_score ?? 0) >= 80
                        ? 'bg-emerald-500'
                        : (qualityScore.total_score ?? 0) >= 60
                        ? 'bg-blue-500'
                        : (qualityScore.total_score ?? 0) >= 40
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${qualityScore.total_score ?? 0}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {qualityScore.is_search_boosted
                    ? '✨ 2x Search Boost Active!'
                    : 'Reach 80% to unlock 2x Search Ranking boost'}
                </p>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="space-y-2 text-xs border-t border-border pt-4">
              <div className="flex justify-between text-muted-foreground">
                <span>Photos & Media</span>
                <span className="font-mono text-foreground">{qualityScore.category_scores?.photos || 0}/20 pts</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Carpet Area & Floor Plan</span>
                <span className="font-mono text-foreground">
                  {(qualityScore.category_scores?.carpet_area || 0) + (qualityScore.category_scores?.floor_plan || 0)}/25 pts
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Map Coordinates</span>
                <span className="font-mono text-foreground">{qualityScore.category_scores?.coordinates || 0}/15 pts</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Society Directory Link</span>
                <span className="font-mono text-foreground">{qualityScore.category_scores?.society_link || 0}/15 pts</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Dynamic Specifications</span>
                <span className="font-mono text-foreground">{qualityScore.category_scores?.dynamic_specifications || 0}/10 pts</span>
              </div>
            </div>

            {/* Improvement Suggestions */}
            {qualityScore.suggestions && qualityScore.suggestions.length > 0 && (
              <div className="mt-5 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 mb-2">
                  <FaLightbulb className="w-3.5 h-3.5" /> High-Impact Suggestions
                </div>
                <ul className="space-y-1.5 text-xs text-amber-800 dark:text-amber-200">
                  {qualityScore.suggestions.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-500 mt-0.5">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
