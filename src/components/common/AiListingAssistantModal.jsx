import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

export default function AiListingAssistantModal({ isOpen, onClose, onApplyDraft, initialData = {} }) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [bhk, setBhk] = useState(initialData.bhk || '3');
  const [propertyType, setPropertyType] = useState(initialData.property_type || 'Apartment');
  const [locality, setLocality] = useState(initialData.locality || '');
  const [carpetArea, setCarpetArea] = useState(initialData.carpet_area || '');
  const [furnishing, setFurnishing] = useState(initialData.furnishing || 'Semi-Furnished');
  const [facing, setFacing] = useState(initialData.facing || 'East');
  const [language, setLanguage] = useState('en');
  const [amenitiesInput, setAmenitiesInput] = useState('Clubhouse, Swimming Pool, 24/7 Security');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState(null);

  if (!isOpen) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!locality) return;

    setIsLoading(true);
    try {
      const res = await api.post('v1/ai/listing/draft', {
        bhk,
        property_type: propertyType,
        locality,
        carpet_area: carpetArea ? Number(carpetArea) : null,
        furnishing_status: furnishing,
        facing,
        amenities: amenitiesInput.split(',').map(s => s.trim()).filter(Boolean),
        language,
      });

      const data = res.data || {};
      if (data.success) {
        setGeneratedDraft(data.data);
      } else {
        alert(data.message || 'AI drafting failed');
      }
    } catch (err) {
      console.error('AI draft generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-listing-assistant-modal-title"
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-card text-card-foreground p-6 shadow-card border border-border"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-lg">
              ✨
            </span>
            <div>
              <h2 id="ai-listing-assistant-modal-title" className="text-lg font-black text-foreground tracking-tight">AI Listing Assistant (Trilingual)</h2>
              <p className="text-xs text-muted-foreground">Draft grounded, high-converting property descriptions in EN, HI, or GU.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleGenerate} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-foreground mb-1">Configuration (BHK)</label>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="w-full rounded-xl border border-input bg-background text-foreground p-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
                <option value="5">5+ BHK</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full rounded-xl border border-input bg-background text-foreground p-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa / Bungalow</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Plot">Residential Plot</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Output Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-primary/30 bg-primary/10 p-2 font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-foreground mb-1">Locality / Area</label>
              <input
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. SG Highway, Gota"
                className="w-full rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Carpet Area (Sq.Ft)</label>
              <input
                type="number"
                value={carpetArea}
                onChange={(e) => setCarpetArea(e.target.value)}
                placeholder="e.g. 1450"
                className="w-full rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Facing</label>
              <select
                value={facing}
                onChange={(e) => setFacing(e.target.value)}
                className="w-full rounded-xl border border-input bg-background text-foreground p-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="East">East (Vastu Preferred)</option>
                <option value="North">North</option>
                <option value="North-East">North-East (Ishanya)</option>
                <option value="West">West</option>
                <option value="South">South</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-foreground mb-1">Amenities (Comma separated)</label>
            <input
              type="text"
              value={amenitiesInput}
              onChange={(e) => setAmenitiesInput(e.target.value)}
              placeholder="e.g. Gym, Clubhouse, 24/7 Security"
              className="w-full rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading || !locality}
              className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isLoading ? 'Generating Draft...' : '✨ Generate AI Listing Draft'}
            </button>
          </div>
        </form>

        {/* Output Preview */}
        {generatedDraft && (
          <div className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Generated Draft ({generatedDraft.language.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={() => {
                  if (onApplyDraft) onApplyDraft(generatedDraft);
                  onClose();
                }}
                className="rounded-xl bg-success px-3 py-1.5 text-xs font-bold text-success-foreground hover:bg-success/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Use This Draft
              </button>
            </div>

            <div>
              <p className="text-xs font-bold text-foreground">{generatedDraft.title}</p>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90 whitespace-pre-line bg-background p-3 rounded-xl border border-border">
                {generatedDraft.description}
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
