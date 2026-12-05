import React, { useState } from 'react';

/**
 * HoardingQrGeneratorCard
 * 
 * Outdoor Hoarding & Newspaper Print Ad WhatsApp Shortcode & QR Code Generator
 * Captures HOARDING_QR_WHATSAPP leads with instant digital brochure/plans dispatch.
 */
const HoardingQrGeneratorCard = ({ propertyId, projectId, defaultTitle = 'Outdoor Billboard & Print Campaign' }) => {
  const [formData, setFormData] = useState({
    title: defaultTitle,
    mediaType: 'BILLBOARD_HOARDING',
    locationDescription: 'SG Highway / Ring Road Flyover Junction',
    newspaperName: '',
    editionCity: 'Ahmedabad',
    phoneOverride: '',
  });

  const [loading, setLoading] = useState(false);
  const [campaign, setCampaign] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/v1/marketing/hoarding-shortcodes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          property_id: propertyId || null,
          project_id: projectId || null,
          campaign_title: formData.title,
          media_type: formData.mediaType,
          location_description: formData.locationDescription,
          newspaper_name: formData.mediaType === 'NEWSPAPER_PRINT_AD' ? formData.newspaperName : null,
          edition_city: formData.editionCity,
          inbound_whatsapp_number: formData.phoneOverride || undefined,
        }),
      });

      const resData = await response.json();
      if (!response.ok || !resData.success) {
        throw new Error(resData.message || 'Failed to generate hoarding shortcode & QR');
      }

      setCampaign(resData.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyShortcode = () => {
    if (!campaign?.shortcode) return;
    navigator.clipboard.writeText(`WhatsApp "INFO ${campaign.shortcode}" to ${campaign.inbound_whatsapp_number}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border overflow-hidden transition-all duration-300 text-start">
      {/* Header */}
      <div className="bg-primary p-6 text-primary-foreground border-b border-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-primary-foreground/15 backdrop-blur-md rounded-xl text-2xl">
              📢
            </span>
            <div>
              <h3 className="text-xl font-bold tracking-tight">Print &amp; Outdoor Ad Lead Generator</h3>
              <p className="text-xs text-primary-foreground/80 font-medium">
                Shortcodes &amp; Printable Vector QRs for Billboards &amp; Newspaper Inserts
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-foreground/15 border border-primary-foreground/25 text-primary-foreground uppercase tracking-wider">
            WhatsApp Direct
          </span>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Creation Form */}
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                Campaign Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-background border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g. Navratri Special SG Highway Billboard"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                Media Channel
              </label>
              <select
                value={formData.mediaType}
                onChange={(e) => setFormData({ ...formData, mediaType: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-background border border-input rounded-xl text-sm text-foreground font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="BILLBOARD_HOARDING">Billboard / Outdoor Hoarding</option>
                <option value="NEWSPAPER_PRINT_AD">Newspaper Print / Front Page Ad</option>
                <option value="SITE_GANTRY">Project Main Entrance Gantry</option>
                <option value="EXPO_STALL_BACKDROP">Property Expo Stall Backdrop</option>
                <option value="BUS_SHELTER_AD">Bus Shelter / Metro Pillar Display</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                Display Location / Landmark
              </label>
              <input
                type="text"
                value={formData.locationDescription}
                onChange={(e) => setFormData({ ...formData, locationDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-background border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="e.g. Iscon Flyover Pillar #14"
              />
            </div>

            {formData.mediaType === 'NEWSPAPER_PRINT_AD' ? (
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                  Newspaper Name
                </label>
                <input
                  type="text"
                  value={formData.newspaperName}
                  onChange={(e) => setFormData({ ...formData, newspaperName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-background border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="e.g. Divya Bhaskar / Times Property"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                  Target City
                </label>
                <input
                  type="text"
                  value={formData.editionCity}
                  onChange={(e) => setFormData({ ...formData, editionCity: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-background border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all shadow-soft-xs disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Generating Vector Shortcode...</span>
              </>
            ) : (
              <>
                <span>Generate Outdoor Shortcode &amp; High-Res QR</span>
                <span className="text-lg">✨</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-danger-soft border border-destructive/25 text-destructive rounded-xl text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Campaign Preview Card */}
        {campaign && (
          <div className="mt-6 border-2 border-dashed border-warning/40 bg-warning-soft rounded-2xl p-6 space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-start">
                <span className="text-xs font-bold text-warning uppercase tracking-widest bg-background/80 px-2.5 py-1 rounded-xl border border-warning/30">
                  Active Outdoor Shortcode
                </span>
                <div className="mt-2 text-3xl font-extrabold text-foreground tracking-tight flex items-center justify-center sm:justify-start gap-2">
                  <span>{campaign.shortcode}</span>
                  <button
                    type="button"
                    onClick={handleCopyShortcode}
                    title="Copy Shortcode SMS/WhatsApp hook"
                    className="p-1.5 text-xs text-warning hover:bg-background/80 rounded-xl transition-colors border border-warning/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copied ? '✅ Copied' : '📋 Copy'}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Ad Readers text: <strong className="font-mono text-foreground">INFO {campaign.shortcode}</strong> to{' '}
                  <strong className="text-foreground">{campaign.inbound_whatsapp_number}</strong>
                </p>
              </div>

              {/* Vector QR Preview */}
              <div className="p-3 bg-white rounded-xl shadow-soft-sm border border-border text-center">
                <img
                  src={campaign.qr_code_svg}
                  alt={`QR Code for ${campaign.shortcode}`}
                  className="w-32 h-32 mx-auto object-contain"
                />
                <span className="block mt-1 text-[10px] text-slate-600 font-semibold uppercase">
                  Scan for Instant PDF
                </span>
              </div>
            </div>

            {/* Campaign Analytics Snapshot */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-warning/25 text-center">
              <div className="bg-card/90 p-2.5 rounded-xl border border-border">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase">Total Scans</span>
                <p className="text-xl font-bold text-foreground">{campaign.total_scans_count || 0}</p>
              </div>
              <div className="bg-card/90 p-2.5 rounded-xl border border-border">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase">Leads Captured</span>
                <p className="text-xl font-bold text-success">{campaign.leads_generated_count || 0}</p>
              </div>
              <div className="bg-card/90 p-2.5 rounded-xl border border-border">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase">Channel</span>
                <p className="text-xs font-bold text-warning mt-1 truncate">
                  {campaign.media_type?.replace(/_/g, ' ')}
                </p>
              </div>
            </div>

            {/* Print Instructions */}
            <div className="bg-card/80 border border-warning/25 p-3 rounded-xl text-xs text-foreground flex items-start gap-2">
              <span className="text-base">💡</span>
              <p>
                <strong>Print Vendor Instructions:</strong> Include the shortcode with font height ≥ 18 inches on outdoor 
                flex hoardings for clear drive-by visibility. WhatsApp bot immediately delivers high-res brochure PDF, 
                carpet layouts, and GPS site pins to inbound callers.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HoardingQrGeneratorCard;
