"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { 
  Building2, MapPin, Layers, ShieldCheck, FileText, Image as ImageIcon, 
  Sparkles, CheckCircle, ArrowRight, ArrowLeft, Upload, QrCode, 
  Calendar, Info, AlertCircle, FileSpreadsheet, Check
} from 'lucide-react';
import api from '@/api/axiosMiddleware';
import toast from 'react-hot-toast';

const STAGES = [
  { id: 'PRE_LAUNCH', label: 'Pre-Launch / Expression of Interest', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300' },
  { id: 'NEW_LAUNCH', label: 'Newly Launched', color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  { id: 'UNDER_CONSTRUCTION', label: 'Under Construction', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { id: 'NEAR_POSSESSION', label: 'Near Possession (Within 6 Mos)', color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { id: 'READY_TO_MOVE', label: 'Ready to Move', color: 'bg-green-500/15 text-green-700 dark:text-green-300' },
  { id: 'COMPLETED', label: 'Completed / Handover Ready', color: 'bg-muted text-muted-foreground' },
];

const DEFAULT_AMENITIES = [
  'Grand Clubhouse', 'Swimming Pool & Kids Pool', 'Fully Equipped Gymnasium',
  'Landscaped Zen Garden', 'Children Play Zone', '24x7 Multi-Tier Security',
  'EV Vehicle Charging Stations', '100% DG Power Backup', 'Rainwater Harvesting',
  'Senior Citizen Seating Alcove', 'Jogging & Cycling Track', 'Badminton Court'
];

const DEFAULT_CLP_MILESTONES = [
  { milestone_name: 'Booking Token / EOI', percentage: 10, trigger_stage: 'BOOKING' },
  { milestone_name: 'On Execution of Agreement', percentage: 10, trigger_stage: 'AGREEMENT' },
  { milestone_name: 'Completion of Excavation & Foundation', percentage: 15, trigger_stage: 'FOUNDATION' },
  { milestone_name: 'Completion of Plinth Level', percentage: 15, trigger_stage: 'PLINTH' },
  { milestone_name: 'Casting of Intermediate Slabs', percentage: 20, trigger_stage: 'SLAB_CASTING' },
  { milestone_name: 'Brickwork & Internal Plaster', percentage: 15, trigger_stage: 'BRICKWORK' },
  { milestone_name: 'Flooring, Glazing & External Finishing', percentage: 10, trigger_stage: 'PAINTING_FINISHING' },
  { milestone_name: 'On Notice of Possession / Handover', percentage: 5, trigger_stage: 'COMPLETED' },
];

export default function BuilderProjectWizard({ initialData = null, onSaved = null }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    id: initialData?.id || null,
    title: initialData?.title || '',
    project_stage: initialData?.project_stage || 'NEW_LAUNCH',
    category_id: initialData?.category_id || 1,
    description: initialData?.description || '',
    city: initialData?.city || 'Rajkot',
    state: initialData?.state || 'Gujarat',
    country: initialData?.country || 'India',
    location: initialData?.location || '',
    latitude: initialData?.latitude || '22.2858',
    longitude: initialData?.longitude || '70.7766',
    total_land_area: initialData?.total_land_area || '50000',
    total_land_area_unit: initialData?.total_land_area_unit || 'SQFT',
    total_towers: initialData?.total_towers || 2,
    total_units: initialData?.total_units || 120,
    launch_date: initialData?.launch_date || '2026-11-01',
    possession_date: initialData?.possession_date || '2028-12-31',
    rera_number: initialData?.rera_number || '',
    rera_state_portal_url: initialData?.rera_state_portal_url || '',
    rera_qr_code_url: initialData?.rera_qr_code_image || '',
    master_plan_url: initialData?.master_plan_image || '',
    brochure_url: initialData?.brochure_pdf || '',
    price_sheet_url: initialData?.price_sheet_pdf || '',
    video_link: initialData?.video_link || '',
    amenities: initialData?.amenities_json || DEFAULT_AMENITIES.slice(0, 6),
    specifications: initialData?.specifications_json || {
      structure: 'Earthquake resistant RCC shear-wall framework structure.',
      flooring: '800x800mm double-charged nano vitrified tiles throughout.',
      electrical: 'Concealed copper wiring with Finolex / RR Kabel and Legrand modular switches.',
      plumbing: 'Astral CPVC / UPVC piping with Kohler / Jaquar sanitary fittings.'
    },
    clp_milestones: initialData?.clp_payment_plan_json || DEFAULT_CLP_MILESTONES,
  });

  // Local File Previews
  const [files, setFiles] = useState({
    image: null,
    rera_qr_code_image: null,
    master_plan_image: null,
    brochure_pdf: null,
    price_sheet_pdf: null,
  });

  const [previews, setPreviews] = useState({
    image: initialData?.image || null,
    rera_qr: initialData?.rera_qr_code_image || null,
    master_plan: initialData?.master_plan_image || null,
  });

  const steps = [
    { number: 1, title: 'Identity & Stage', icon: Building2 },
    { number: 2, title: 'Location & Map', icon: MapPin },
    { number: 3, title: 'Land & Layout', icon: Layers },
    { number: 4, title: 'RERA QR Compliance', icon: QrCode },
    { number: 5, title: 'Plans & Brochures', icon: FileText },
    { number: 6, title: 'Media & Virtual Tour', icon: ImageIcon },
    { number: 7, title: 'Amenities', icon: Sparkles },
    { number: 8, title: 'Specifications', icon: FileSpreadsheet },
    { number: 9, title: 'Payment Plan (CLP)', icon: Calendar },
    { number: 10, title: 'Review & Publish', icon: CheckCircle },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, fieldKey) => {
    const file = e.target.files[0];
    if (file) {
      setFiles(prev => ({ ...prev, [fieldKey]: file }));
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setPreviews(prev => ({ ...prev, [fieldKey]: url }));
      }
    }
  };

  const toggleAmenity = (item) => {
    setFormData(prev => {
      const exists = prev.amenities.includes(item);
      return {
        ...prev,
        amenities: exists 
          ? prev.amenities.filter(a => a !== item)
          : [...prev.amenities, item]
      };
    });
  };

  const calculateTotalClpPercentage = () => {
    return formData.clp_milestones.reduce((sum, m) => sum + Number(m.percentage || 0), 0);
  };

  const handleMilestonePctChange = (index, newPct) => {
    const updated = [...formData.clp_milestones];
    updated[index].percentage = Number(newPct);
    setFormData(prev => ({ ...prev, clp_milestones: updated }));
  };

  const handleSubmit = async (isDraft = false) => {
    setLoading(true);
    try {
      const payload = new FormData();
      if (formData.id) payload.append('id', formData.id);
      payload.append('title', formData.title);
      payload.append('project_stage', formData.project_stage);
      payload.append('category_id', formData.category_id);
      payload.append('description', formData.description);
      payload.append('city', formData.city);
      payload.append('state', formData.state);
      payload.append('country', formData.country);
      payload.append('location', formData.location);
      payload.append('latitude', formData.latitude);
      payload.append('longitude', formData.longitude);
      payload.append('total_land_area', formData.total_land_area);
      payload.append('total_land_area_unit', formData.total_land_area_unit);
      payload.append('total_towers', formData.total_towers);
      payload.append('total_units', formData.total_units);
      payload.append('launch_date', formData.launch_date);
      payload.append('possession_date', formData.possession_date);
      payload.append('rera_number', formData.rera_number);
      payload.append('rera_state_portal_url', formData.rera_state_portal_url);
      payload.append('video_link', formData.video_link);
      payload.append('status', isDraft ? '0' : '1');

      payload.append('amenities_json', JSON.stringify(formData.amenities));
      payload.append('specifications_json', JSON.stringify(formData.specifications));
      payload.append('clp_payment_plan_json', JSON.stringify(formData.clp_milestones));

      // Append files
      if (files.image) payload.append('image', files.image);
      if (files.rera_qr_code_image) payload.append('rera_qr_code_image', files.rera_qr_code_image);
      if (files.master_plan_image) payload.append('master_plan_image', files.master_plan_image);
      if (files.brochure_pdf) payload.append('brochure_pdf', files.brochure_pdf);
      if (files.price_sheet_pdf) payload.append('price_sheet_pdf', files.price_sheet_pdf);

      // Submit to backend
      const res = await api.post('v1/builder/projects/wizard', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (!res.data.error) {
        toast.success(isDraft ? 'Project saved as draft!' : 'Project published successfully!');
        if (onSaved) onSaved(res.data.data);
      } else {
        toast.error(res.data.message || 'Failed to save project.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error occurred while saving project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-card text-card-foreground rounded-2xl shadow-soft-lg border border-border overflow-hidden">
      {/* Header Stepper Navigation */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-900/60 px-3 py-1 rounded-full border border-indigo-700/50">
              Builder Enterprise Studio • Domain D08
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
              {formData.id ? 'Edit Builder Project' : '10-Step Builder Project Wizard'}
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              RERA Compliant Master Architecture, Scannable QR & Construction Milestone Tracker
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 font-medium">Step {currentStep} of 10</span>
            <div className="w-32 bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-indigo-500 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / 10) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stepper Dots */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2 border-t border-slate-800">
          {steps.map(s => {
            const Icon = s.icon;
            const isDone = s.number < currentStep;
            const isCurrent = s.number === currentStep;
            return (
              <button
                key={s.number}
                type="button"
                onClick={() => setCurrentStep(s.number)}
                className={`flex flex-col items-center text-center p-2 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isCurrent 
                    ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400' 
                    : isDone 
                      ? 'bg-slate-800/80 text-emerald-400 hover:bg-slate-800' 
                      : 'bg-slate-900/40 text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-center w-7 h-7 rounded-lg mb-1">
                  {isDone ? <Check className="w-4 h-4 text-emerald-400" /> : <Icon className="w-4 h-4" />}
                </div>
                <span className="text-[11px] leading-tight line-clamp-1">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wizard Form Body */}
      <div className="p-6 sm:p-10 min-h-[460px]">
        {/* Step 1: Identity & Stage */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" /> Step 1: Project Identity & Current Development Stage
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Project Name / Marketing Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Imperial Heights Luxury Residences"
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Development Stage *</label>
                <select
                  name="project_stage"
                  value={formData.project_stage}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {STAGES.map(st => (
                    <option key={st.id} value={st.id}>{st.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Project Overview & Description</label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the architectural concept, lifestyle highlights, tower configurations, and township specifications..."
                className="w-full px-4 py-3 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        )}

        {/* Step 2: Location & Map */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" /> Step 2: Location, Society & Spatial Hierarchy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Locality / Landmark</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g. Kalawad Road, Near Nana Mava Circle"
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Latitude Coordinate</label>
                <input
                  type="text"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Longitude Coordinate</label>
                <input
                  type="text"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Land & Layout */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" /> Step 3: Land Area, Towers & Units Overview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Total Land Parcel Area</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    name="total_land_area"
                    value={formData.total_land_area}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <select
                    name="total_land_area_unit"
                    value={formData.total_land_area_unit}
                    onChange={handleInputChange}
                    className="w-32 px-3 py-2.5 bg-muted text-foreground border border-input rounded-xl font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="SQFT">Sq. Ft.</option>
                    <option value="SQYD_VAAR">Sq. Yards (Vaar)</option>
                    <option value="ACRE">Acres</option>
                    <option value="HECTARE">Hectares</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Total Planned Towers / Wings</label>
                <input
                  type="number"
                  name="total_towers"
                  value={formData.total_towers}
                  onChange={handleInputChange}
                  min={1}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Total Residential/Commercial Units</label>
                <input
                  type="number"
                  name="total_units"
                  value={formData.total_units}
                  onChange={handleInputChange}
                  min={0}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Official Launch Date</label>
                <input
                  type="date"
                  name="launch_date"
                  value={formData.launch_date}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">Target Possession Date</label>
                <input
                  type="date"
                  name="possession_date"
                  value={formData.possession_date}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: RERA QR Compliance */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" /> Step 4: State RERA Compliance & Scannable QR Code
            </h2>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex gap-3 text-amber-800 dark:text-amber-200 text-sm">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Mandatory Regulatory Requirement</p>
                <p className="text-xs opacity-90 mt-0.5">
                  Under Section 11(2) of Real Estate (Regulation and Development) Act, every registered project advertisement must display the state RERA registration number and a valid scannable QR Code leading to the official government portal.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">RERA Registration Number *</label>
                <input
                  type="text"
                  name="rera_number"
                  value={formData.rera_number}
                  onChange={handleInputChange}
                  placeholder="e.g. PR/GJ/RAJKOT/RAJKOT/Others/RAA10023/251026"
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1">State RERA Portal URL</label>
                <input
                  type="url"
                  name="rera_state_portal_url"
                  value={formData.rera_state_portal_url}
                  onChange={handleInputChange}
                  placeholder="https://gujrera.gujarat.gov.in"
                  className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-sm"
                />
              </div>
            </div>

            {/* QR Code Upload & Preview */}
            <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center hover:border-primary transition-colors">
              <label className="cursor-pointer block">
                {previews.rera_qr ? (
                  <div className="flex flex-col items-center">
                    <Image src={previews.rera_qr} alt="RERA QR Preview" width={144} height={144} unoptimized className="w-36 h-36 object-contain rounded-xl border border-border shadow-md mb-3 bg-white p-1" />
                    <span className="text-xs text-primary font-semibold hover:underline">Click to change QR Code Image</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-3">
                      <QrCode className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-bold text-foreground">Upload Official Scannable RERA QR Code</span>
                    <span className="text-xs text-muted-foreground mt-1">PNG, JPG, or WebP up to 5MB</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'rera_qr_code_image')}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        {/* Step 5: Plans & Brochures */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" /> Step 5: Master Plan, Brochure & Official Price Sheet PDF
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Master Plan */}
              <div className="border border-border rounded-2xl p-5 bg-muted/40 hover:bg-muted/70 transition-all">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Master Layout Plan</span>
                <label className="cursor-pointer block border border-dashed border-border rounded-xl p-4 text-center">
                  {previews.master_plan ? (
                    <Image src={previews.master_plan} alt="Master Plan" width={240} height={112} unoptimized className="h-28 w-auto mx-auto object-cover rounded-lg" />
                  ) : (
                    <div className="py-4">
                      <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1" />
                      <span className="text-xs font-semibold text-foreground">Upload Image</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'master_plan_image')} className="hidden" />
                </label>
              </div>

              {/* Brochure PDF */}
              <div className="border border-border rounded-2xl p-5 bg-muted/40 hover:bg-muted/70 transition-all">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Marketing Brochure (PDF)</span>
                <label className="cursor-pointer block border border-dashed border-border rounded-xl p-4 text-center">
                  <FileText className="w-8 h-8 text-primary mx-auto mb-2" />
                  <span className="text-xs font-semibold text-foreground block">
                    {files.brochure_pdf ? files.brochure_pdf.name : 'Upload PDF Document'}
                  </span>
                  <input type="file" accept="application/pdf" onChange={(e) => handleFileChange(e, 'brochure_pdf')} className="hidden" />
                </label>
              </div>

              {/* Price Sheet PDF */}
              <div className="border border-border rounded-2xl p-5 bg-muted/40 hover:bg-muted/70 transition-all">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Official Price Sheet (PDF)</span>
                <label className="cursor-pointer block border border-dashed border-border rounded-xl p-4 text-center">
                  <FileSpreadsheet className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
                  <span className="text-xs font-semibold text-foreground block">
                    {files.price_sheet_pdf ? files.price_sheet_pdf.name : 'Upload Price Sheet PDF'}
                  </span>
                  <input type="file" accept="application/pdf" onChange={(e) => handleFileChange(e, 'price_sheet_pdf')} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Media & Virtual Tour */}
        {currentStep === 6 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary" /> Step 6: Hero Banner Image & 3D Virtual Tour
            </h2>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Title / Banner Showcase Image *</label>
              <label className="cursor-pointer block border-2 border-dashed border-border rounded-2xl p-6 text-center hover:border-primary transition-colors">
                {previews.image ? (
                  <Image src={previews.image} alt="Hero Banner Preview" width={360} height={176} unoptimized className="h-44 w-auto mx-auto object-cover rounded-xl shadow-md" />
                ) : (
                  <div>
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <span className="text-sm font-bold text-foreground">Upload High-Resolution Showcase Photo</span>
                    <span className="text-xs text-muted-foreground block mt-1">Recommended: 1920x1080 WebP/JPG</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'image')} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Virtual Walkthrough / Video Tour URL</label>
              <input
                type="url"
                name="video_link"
                value={formData.video_link}
                onChange={handleInputChange}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        )}

        {/* Step 7: Amenities */}
        {currentStep === 7 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> Step 7: Amenities & Lifestyle Facilities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {DEFAULT_AMENITIES.map(amenity => {
                const isSelected = formData.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`p-3.5 rounded-xl border text-start text-xs font-semibold flex items-center justify-between transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? 'bg-primary/10 border-primary text-primary shadow-sm'
                        : 'bg-background border-border text-foreground hover:border-primary/50'
                    }`}
                  >
                    <span>{amenity}</span>
                    {isSelected && <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 ms-2" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 8: Specifications */}
        {currentStep === 8 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-primary" /> Step 8: Specifications & Material Standards
            </h2>
            <div className="space-y-4">
              {Object.entries(formData.specifications).map(([key, val]) => (
                <div key={key}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    {key.replace('_', ' ')}
                  </label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => {
                      const updated = { ...formData.specifications, [key]: e.target.value };
                      setFormData(prev => ({ ...prev, specifications: updated }));
                    }}
                    className="w-full px-4 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 9: Payment Plan (CLP) */}
        {currentStep === 9 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" /> Step 9: Construction-Linked Payment (CLP) Schedule
              </h2>
              <div className={`px-4 py-1.5 rounded-full font-bold text-xs ${
                calculateTotalClpPercentage() === 100 
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' 
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}>
                Total Split: {calculateTotalClpPercentage()}% / 100%
              </div>
            </div>

            <div className="border border-border rounded-2xl overflow-hidden">
              <table className="w-full text-start text-sm">
                <thead className="bg-muted/60 border-b border-border text-xs font-bold text-muted-foreground uppercase">
                  <tr>
                    <th className="p-3 text-start">#</th>
                    <th className="p-3 text-start">Milestone Stage Description</th>
                    <th className="p-3 text-start">Stage Code</th>
                    <th className="p-3 text-end">Payment %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {formData.clp_milestones.map((m, idx) => (
                    <tr key={idx} className="hover:bg-muted/40">
                      <td className="p-3 text-muted-foreground font-mono text-xs">{idx + 1}</td>
                      <td className="p-3 font-semibold text-foreground">{m.milestone_name}</td>
                      <td className="p-3 font-mono text-xs text-primary">{m.trigger_stage}</td>
                      <td className="p-3 text-end">
                        <input
                          type="number"
                          value={m.percentage}
                          onChange={(e) => handleMilestonePctChange(idx, e.target.value)}
                          className="w-20 px-2 py-1 bg-background border border-input rounded-lg text-end font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Step 10: Review & Publish */}
        {currentStep === 10 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Step 10: Final Review & Project Publication
            </h2>

            <div className="bg-muted/50 border border-border rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h3 className="text-xl font-extrabold text-foreground">{formData.title || 'Untitled Project'}</h3>
                  <p className="text-sm text-muted-foreground">{formData.location}, {formData.city}, {formData.state}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/15 text-primary w-fit">
                  {formData.project_stage}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground block">RERA Number:</span>
                  <span className="font-mono font-bold text-foreground">{formData.rera_number}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Total Towers:</span>
                  <span className="font-bold text-foreground">{formData.total_towers} Towers</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Total Units:</span>
                  <span className="font-bold text-foreground">{formData.total_units} Units</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Target Possession:</span>
                  <span className="font-bold text-foreground">{formData.possession_date}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wizard Footer Controls */}
      <div className="bg-muted/40 border-t border-border p-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
          disabled={currentStep === 1}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> Previous
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Save as Draft
          </button>

          {currentStep < 10 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(prev => Math.min(10, prev + 1))}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Next Step <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={loading}
              className="inline-flex items-center gap-2 px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {loading ? 'Publishing...' : 'Publish Project Live'} <CheckCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
