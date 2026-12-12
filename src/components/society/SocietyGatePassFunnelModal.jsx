import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';

/**
 * SocietyGatePassFunnelModal
 * Resident-facing Digital Gate Pass generator & Captive Resale/Rental Funnel.
 * 
 * Captive Flywheel:
 * - Generates digital visitor / mover passes with encrypted QR token and PIN.
 * - When pass type is MOVER_PACKER or moving out is selected:
 *   Automatically triggers the Captive Vacating Alert Funnel:
 *   "Moving out? List your flat for 0 Brokerage on eBroker and connect with verified buyers/tenants."
 */
export default function SocietyGatePassFunnelModal({
  isOpen,
  onClose,
  defaultSocietyName = '',
  defaultFlatNumber = '',
}) {
  const [passType, setPassType] = useState('VISITOR');
  const [societyName, setSocietyName] = useState(defaultSocietyName);
  const [flatNumber, setFlatNumber] = useState(defaultFlatNumber);
  const [wing, setWing] = useState('');
  const [residentName, setResidentName] = useState('');
  const [residentPhone, setResidentPhone] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [isVacating, setIsVacating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatedPass, setGeneratedPass] = useState(null);
  const [funnelConverted, setFunnelConverted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [funnelError, setFunnelError] = useState('');

  if (!isOpen) return null;

  const handlePassTypeChange = (type) => {
    setPassType(type);
    if (type === 'MOVER_PACKER') {
      setIsVacating(true);
    }
  };

  const handleGeneratePass = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        society_name: societyName,
        flat_number: flatNumber,
        wing: wing,
        resident_name: residentName || 'Resident',
        resident_phone: residentPhone,
        visitor_name: visitorName,
        visitor_phone: visitorPhone,
        vehicle_number: vehicleNumber,
        pass_type: passType,
        is_vacating: isVacating || passType === 'MOVER_PACKER',
      };

      const res = await api.post('v1/society/gate-pass/generate', payload);
      if (res.data && !res.data.error && res.data.data) {
        setGeneratedPass(res.data.data);
      } else {
        setErrorMsg(res.data?.message || 'Unable to generate gate pass. Please verify details and try again.');
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to connect to gate pass service. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConvertResidentListing = async (listingType = 'RENT') => {
    setFunnelError('');
    try {
      if (!generatedPass?.id) {
        setFunnelError('Missing gate pass reference. Please generate a pass first.');
        return;
      }
      const res = await api.post('v1/society/gate-pass/convert-intent', {
        gate_pass_id: generatedPass.id,
        listing_type: listingType,
        expected_price: listingType === 'RENT' ? 25000 : 7500000,
      });
      if (res.data && !res.data.error) {
        setFunnelConverted(true);
      } else {
        setFunnelError(res.data?.message || 'Unable to submit concierge request. Please try again.');
      }
    } catch (err) {
      setFunnelError(
        err?.response?.data?.message ||
        'Unable to submit concierge request. Please try again.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl bg-card text-card-foreground rounded-2xl shadow-card border border-border overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-primary text-primary-foreground flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <svg className="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold">Society Digital Gate Pass</h2>
              <p className="text-xs text-primary-foreground/80">Fast QR Entry for Visitors & Captive Resident Services</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-5">
          {!generatedPass ? (
            <form onSubmit={handleGeneratePass} className="space-y-4">
              {/* Pass Type Selector */}
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  Select Entry Type
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'VISITOR', label: 'Guest', icon: '👤' },
                    { id: 'DELIVERY', label: 'Delivery', icon: '📦' },
                    { id: 'CAB', label: 'Cab', icon: '🚕' },
                    { id: 'HANDYMAN', label: 'Services', icon: '🔧' },
                    { id: 'MOVER_PACKER', label: 'Shifting', icon: '🚚' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handlePassTypeChange(t.id)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        passType === t.id
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-soft-xs'
                          : 'border-border bg-background hover:bg-muted text-foreground'
                      }`}
                    >
                      <span className="text-xl mb-1">{t.icon}</span>
                      <span className="text-xs">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Society & Flat Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Residential Society *</label>
                  <input
                    type="text"
                    required
                    value={societyName}
                    onChange={(e) => setSocietyName(e.target.value)}
                    placeholder="e.g. Godrej Garden City"
                    className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Wing / Tower</label>
                    <input
                      type="text"
                      value={wing}
                      onChange={(e) => setWing(e.target.value)}
                      placeholder="e.g. Block A"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Flat No *</label>
                    <input
                      type="text"
                      required
                      value={flatNumber}
                      onChange={(e) => setFlatNumber(e.target.value)}
                      placeholder="e.g. 704"
                      className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </div>
              </div>

              {/* Resident Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Resident Name</label>
                  <input
                    type="text"
                    value={residentName}
                    onChange={(e) => setResidentName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Resident Phone *</label>
                  <input
                    type="tel"
                    required
                    value={residentPhone}
                    onChange={(e) => setResidentPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              {/* Visitor Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Visitor / Vendor Name *</label>
                  <input
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Name"
                    className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Visitor Phone *</label>
                  <input
                    type="tel"
                    required
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="10-digit phone"
                    className="w-full px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              {/* Captive Vacating Checkbox */}
              <div className="p-3 bg-warning-soft rounded-xl border border-warning/30">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVacating || passType === 'MOVER_PACKER'}
                    onChange={(e) => setIsVacating(e.target.checked)}
                    className="mt-0.5 rounded text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-foreground block">
                      Are you moving out or shifting from this flat?
                    </span>
                    <span className="text-muted-foreground">
                      Check this box to unlock complimentary zero-brokerage resale / rental listing assistance on eBroker!
                    </span>
                  </div>
                </label>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
                >
                  <span>{errorMsg}</span>
                  <button
                    type="submit"
                    disabled={loading}
                    className="shrink-0 font-semibold underline hover:no-underline disabled:opacity-50"
                  >
                    Retry
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-soft-md transition disabled:opacity-50 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {loading ? (
                  <span>Generating Gate Pass...</span>
                ) : (
                  <>
                    <span>Generate Instant QR Gate Pass</span>
                    <svg className="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Digital Pass QR Card View */
            <div className="space-y-4">
              <div className="p-5 bg-slate-900 dark:bg-slate-950 text-white rounded-2xl shadow-card border border-border text-center relative overflow-hidden">
                <div className="inline-block px-3 py-1 bg-success/20 text-success rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                  Verified Gate Pass
                </div>
                <h3 className="text-xl font-black">{generatedPass.society_name}</h3>
                <p className="text-xs text-white/75">Flat: {generatedPass.flat_number} {wing ? `(Wing ${wing})` : ''}</p>

                {/* Simulated QR Code Canvas */}
                <div className="my-4 mx-auto w-40 h-40 bg-white p-2.5 rounded-xl flex flex-col items-center justify-center shadow-inner">
                  <div className="w-32 h-32 border-4 border-slate-900 grid grid-cols-4 grid-rows-4 gap-1 p-1 bg-slate-100">
                    <div className="bg-slate-900 col-span-2 row-span-2 rounded-sm" />
                    <div className="bg-slate-900" />
                    <div className="bg-slate-900" />
                    <div className="bg-slate-900" />
                    <div className="bg-slate-900 col-span-2 row-span-2 rounded-sm" />
                    <div className="bg-slate-900" />
                    <div className="bg-slate-900" />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-4 text-xs font-mono">
                  <div>
                    <span className="text-white/60 block">SECURITY PIN</span>
                    <span className="text-xl font-bold text-warning tracking-widest">{generatedPass.gate_pass_pin}</span>
                  </div>
                  <div className="border-s border-white/20 ps-4">
                    <span className="text-white/60 block">PASS TYPE</span>
                    <span className="text-sm font-bold text-white uppercase">{generatedPass.pass_type}</span>
                  </div>
                </div>
                <p className="text-[11px] text-white/60 mt-3">Visitor: {generatedPass.visitor_name} | Valid for Today</p>
              </div>

              {/* Captive Funnel Trigger: Vacating Resident CTA */}
              {generatedPass.vacating_detected && (
                <div className="p-4 bg-warning-soft rounded-2xl border border-warning/30">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🏡</span>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-foreground">Moving Out? Free Listing On eBroker</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Avoid high brokerage fees! List your flat at {generatedPass.society_name} directly with verified buyers & tenants.
                      </p>
                      {!funnelConverted ? (
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleConvertResidentListing('RENT')}
                              className="px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              List for Rent (0 Brokerage)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConvertResidentListing('SALE')}
                              className="px-3 py-1.5 bg-success hover:bg-success/90 text-success-foreground text-xs font-bold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              List for Resale
                            </button>
                          </div>
                          {funnelError && (
                            <p role="alert" className="text-xs text-destructive font-medium">
                              {funnelError}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="mt-2.5 p-2 bg-success-soft text-success rounded-xl text-xs font-semibold flex items-center gap-2">
                          <span>✓ Concierge request submitted! An eBroker specialist will assist your free listing.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGeneratedPass(null)}
                  className="flex-1 py-2 text-xs font-semibold text-foreground border border-border rounded-xl hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Create Another Pass
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
