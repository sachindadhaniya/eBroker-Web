import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function HomeServicesHubSection({ city = 'Ahmedabad', propertyId = null }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [inquiryData, setInquiryData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    notes: '',
  });
  const [submittedLead, setSubmittedLead] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/home-services/services`);
      if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
        return;
      }
      const json = await res.json();
      if (!json.error) {
        setServices(json.catalog);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/home-services/inquire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...inquiryData,
          service_type: selectedService?.service_code,
          property_id: propertyId,
          city: city,
        }),
      });

      if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
        return;
      }
      const json = await res.json();
      if (!json.error) {
        setSubmittedLead(json.lead);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const icons = {
    PACKERS_MOVERS: '📦',
    TURNKEY_INTERIOR: '🛋️',
    SURYA_GUJARAT_SOLAR: '☀️',
    LEGAL_TITLE_VERIFICATION: '⚖️',
    CIVIL_INSPECTION: '🔍',
    VASTU_CONSULTATION: '🧭',
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 my-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🛠️</span>
            <h3 className="text-xl font-bold text-white">Home Services Marketplace</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Verified turnkey relocation, interiors, solar subsidies & legal title verification in {city}.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          ✓ 100% Verified Vendors
        </span>
      </div>

      {/* Grid of Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-400 text-sm">Loading available services...</div>
        ) : services.length === 0 ? (
          <div className="col-span-full text-center py-8 text-slate-400 text-sm">
            No home services available right now.
            <button
              type="button"
              onClick={fetchServices}
              className="ms-2 text-primary underline hover:opacity-80"
            >
              Retry
            </button>
          </div>
        ) : (
          services.map((srv) => (
            <div
              key={srv.service_code}
              className="p-5 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800/70 hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-2xl p-2 rounded-lg bg-slate-800 border border-slate-700">
                    {icons[srv.service_code] || '🔧'}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {srv.badge}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mb-1">{srv.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{srv.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Starting from</span>
                  <span className="text-xs font-bold text-emerald-400">{srv.starting_price}</span>
                </div>
                <button
                  onClick={() => {
                    setSelectedService(srv);
                    setSubmittedLead(null);
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
                >
                  Get Free Quote
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Inquiry Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-4">
              <h4 className="text-base font-bold text-white">
                Request Quote: {selectedService.title}
              </h4>
              <button onClick={() => setSelectedService(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {submittedLead ? (
              <div className="text-center py-6 space-y-3">
                <span className="text-4xl block">🎉</span>
                <h5 className="text-sm font-bold text-white">Inquiry Received!</h5>
                <p className="text-xs text-slate-400">
                  Lead Ref: <span className="font-mono text-emerald-400 font-bold">{submittedLead.lead_code}</span>. Our verified specialist will call you shortly.
                </p>
                <button
                  onClick={() => setSelectedService(null)}
                  className="mt-4 px-6 py-2 bg-indigo-600 text-white font-medium text-xs rounded-xl"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={inquiryData.customer_name}
                    onChange={(e) => setInquiryData({ ...inquiryData, customer_name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Phone Number (For WhatsApp / Call) *</label>
                  <input
                    type="tel"
                    required
                    value={inquiryData.customer_phone}
                    onChange={(e) => setInquiryData({ ...inquiryData, customer_phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Requirements / Specific Notes</label>
                  <textarea
                    rows={2}
                    value={inquiryData.notes}
                    onChange={(e) => setInquiryData({ ...inquiryData, notes: e.target.value })}
                    placeholder="e.g. 3BHK full home shifting or 5kW rooftop solar"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
                >
                  {submitting ? 'Submitting...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
