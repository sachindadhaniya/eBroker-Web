import React, { useState } from 'react';

export default function PayRentModal({ isOpen, onClose, tenantId = 1 }) {
  const [formData, setFormData] = useState({
    landlord_name: '',
    landlord_pan: '',
    landlord_bank_account: '',
    landlord_bank_ifsc: '',
    landlord_upi_id: '',
    property_address: '',
    rent_month_year: 'October 2026',
    rent_amount: 25000,
    payment_method: 'CREDIT_CARD',
  });

  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const rent = parseFloat(formData.rent_amount) || 0;
  const feePct = formData.payment_method === 'CREDIT_CARD' ? 1.5 : 0;
  const feeAmount = (rent * feePct) / 100;
  const totalAmount = rent + feeAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/rent-pay/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tenant_id: tenantId,
        }),
      });

      const json = await res.json();
      if (!json.error) {
        setReceipt(json.receipt);
      } else {
        setErrorMsg(json.message || 'Payment failed.');
      }
    } catch (e) {
      setErrorMsg('Network error while processing rent payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden text-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-xl font-bold">
              💳
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Pay Monthly Rent & Get HRA Receipt</h2>
              <p className="text-xs text-slate-400">Earn credit card reward points + Instant Section 10(13A) Tax Receipt</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg text-lg">✕</button>
        </div>

        {receipt ? (
          /* Receipt Screen */
          <div className="p-6 space-y-5">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm flex items-center gap-2">
              <span className="text-lg">🎉</span>
              <div>
                <strong>Payment Successful!</strong>
                <p className="text-xs text-emerald-400 mt-0.5">Rent has been transferred to Landlord. Official Income Tax HRA Receipt generated.</p>
              </div>
            </div>

            {/* Official HRA Receipt Box */}
            <div className="p-6 bg-slate-950 border border-slate-800 rounded-xl font-serif text-slate-200 space-y-3 relative overflow-hidden">
              <div className="absolute top-2 right-2 px-2 py-0.5 border border-emerald-500/40 text-emerald-400 text-[10px] font-sans font-bold uppercase rounded">
                Verified HRA Receipt
              </div>
              <h3 className="text-center font-bold text-base text-white tracking-wide border-b border-slate-800 pb-2">
                HOUSE RENT RECEIPT (U/S 10(13A) IT ACT)
              </h3>
              <div className="text-xs grid grid-cols-2 gap-2 font-sans pt-1">
                <div>Receipt No: <strong className="text-white font-mono">{receipt.receipt_number}</strong></div>
                <div>Date: <strong>{receipt.receipt_date}</strong></div>
                <div>For Month: <strong>{receipt.rent_month_year}</strong></div>
                <div>Landlord PAN: <strong className="font-mono">{receipt.landlord_pan}</strong></div>
              </div>
              <p className="text-xs font-sans text-slate-300 pt-2 border-t border-slate-800/60 leading-relaxed">
                Received with thanks a sum of <strong className="text-white">₹{receipt.rent_amount?.toLocaleString('en-IN')}</strong> from Tenant towards house rent for residential premises situated at: <br/>
                <span className="text-slate-400 italic">{receipt.property_address}</span>
              </p>
              <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs font-sans">
                <div>
                  <span className="text-slate-400 block text-[10px]">Landlord Signature:</span>
                  <span className="font-semibold text-white">{receipt.landlord_name}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 text-[10px] block">Payment Ref: {receipt.gateway_reference}</span>
                  <span className="text-emerald-400 font-bold">PAID DIGITAL RECEIPT</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-all"
              >
                🖨️ Print / Download PDF
              </button>
              <button
                onClick={() => setReceipt(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl transition-all"
              >
                Pay Another
              </button>
            </div>
          </div>
        ) : (
          /* Payment Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Landlord Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.landlord_name}
                  onChange={(e) => setFormData({ ...formData, landlord_name: e.target.value })}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Landlord PAN (Required if &gt; ₹1L/year)</label>
                <input
                  type="text"
                  maxLength={10}
                  value={formData.landlord_pan}
                  onChange={(e) => setFormData({ ...formData, landlord_pan: e.target.value.toUpperCase() })}
                  placeholder="e.g. ABCDE1234F"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Rented Property Address *</label>
              <input
                type="text"
                required
                value={formData.property_address}
                onChange={(e) => setFormData({ ...formData, property_address: e.target.value })}
                placeholder="Flat 402, Shivalik Parkview, Shela, Ahmedabad"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Rent Month / Period</label>
                <input
                  type="text"
                  required
                  value={formData.rent_month_year}
                  onChange={(e) => setFormData({ ...formData, rent_month_year: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Monthly Rent Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="100"
                  value={formData.rent_amount}
                  onChange={(e) => setFormData({ ...formData, rent_amount: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="text-xs pt-1">
              <label className="block text-slate-400 mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payment_method: 'CREDIT_CARD' })}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between ${
                    formData.payment_method === 'CREDIT_CARD'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-800/40 border-slate-700 text-slate-400'
                  }`}
                >
                  <div>
                    <span className="font-semibold block text-xs">Credit Card</span>
                    <span className="text-[10px] text-slate-400">1.5% Fee • 45 Days Free Credit</span>
                  </div>
                  <span>💳</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payment_method: 'UPI' })}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between ${
                    formData.payment_method === 'UPI'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-800/40 border-slate-700 text-slate-400'
                  }`}
                >
                  <div>
                    <span className="font-semibold block text-xs">UPI / Direct NetBanking</span>
                    <span className="text-[10px] text-emerald-400">0% Convenience Fee</span>
                  </div>
                  <span>⚡</span>
                </button>
              </div>
            </div>

            {/* Breakdown summary */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Rent Amount:</span>
                <span>₹{rent.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Convenience Fee ({feePct}%):</span>
                <span>₹{feeAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-white font-bold pt-2 border-t border-slate-800 text-sm">
                <span>Total Payable:</span>
                <span className="text-emerald-400">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg transition-all"
            >
              {loading ? 'Processing Payment...' : `Pay ₹${totalAmount.toLocaleString('en-IN')} & Issue Receipt`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
