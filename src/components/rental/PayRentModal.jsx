import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

export default function PayRentModal({ isOpen, onClose }) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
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
  const [paymentStatus, setPaymentStatus] = useState(null);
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
      const res = await api.post('v1/rent-pay/checkout', {
        ...formData,
      });

      const json = res.data || {};
      const status = json.transaction?.payment_status ?? json.payment_status ?? null;
      if (!json.error && (json.receipt || status)) {
        setPaymentStatus(status);
        setReceipt(json.receipt || null);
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-rent-modal-title"
        className="bg-card border border-border w-full max-w-2xl rounded-2xl shadow-card overflow-hidden text-card-foreground animate-in fade-in zoom-in duration-200"
      >
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xl font-bold">
              💳
            </div>
            <div>
              <h2 id="pay-rent-modal-title" className="text-xl font-semibold text-foreground">Pay Monthly Rent & Get HRA Receipt</h2>
              <p className="text-xs text-muted-foreground">Receipts become available after settlement</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-muted-foreground hover:text-foreground hover:bg-muted p-2 rounded-xl text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {(() => {
          const normalizedStatus = paymentStatus ? String(paymentStatus).toUpperCase() : null;
          const isSettledStatus = !normalizedStatus || ['PAID', 'SUCCESS', 'COMPLETED', 'SETTLED'].includes(normalizedStatus);
          const isConfirmedReceipt = Boolean(receipt && receipt.is_valid_hra_proof === true && isSettledStatus);
          if ((receipt || paymentStatus) && !isConfirmedReceipt) {
            return (
              <div className="p-6 space-y-3" role="status">
                <strong>Pending Settlement</strong>
                <p>{receipt?.message || 'Check the payment status before retrying. A valid paid HRA receipt is unavailable until settlement.'}</p>
                {paymentStatus && <p className="text-xs text-muted-foreground">Status: {paymentStatus}</p>}
                {(receipt?.receipt_number || receipt?.gateway_reference) && (
                  <p className="text-xs text-muted-foreground">Reference: {receipt.receipt_number || receipt.gateway_reference}</p>
                )}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setReceipt(null); setPaymentStatus(null); }}
                    className="px-5 py-2.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-semibold text-xs rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Close
                  </button>
                </div>
              </div>
            );
          }
          if (isConfirmedReceipt) {
            return (
          /* Receipt Screen */
          <div className="p-6 space-y-5">
            <div className="p-4 bg-success-soft border border-success/30 rounded-xl text-success text-sm flex items-center gap-2">
              <span className="text-lg">🎉</span>
              <div>
                <strong>Payment Successful!</strong>
                <p className="text-xs text-success/90 mt-0.5">Rent has been transferred to Landlord. Official Income Tax HRA Receipt generated.</p>
              </div>
            </div>

            {/* Official HRA Receipt Box */}
            <div className="p-6 bg-muted/40 border border-border rounded-2xl font-serif text-foreground space-y-3 relative overflow-hidden">
              <div className="absolute top-2 end-2 px-2 py-0.5 border border-success/40 bg-success-soft text-success text-[10px] font-sans font-bold uppercase rounded-lg">
                Verified HRA Receipt
              </div>
              <h3 className="text-center font-bold text-base text-foreground tracking-wide border-b border-border pb-2">
                HOUSE RENT RECEIPT (U/S 10(13A) IT ACT)
              </h3>
              <div className="text-xs grid grid-cols-2 gap-2 font-sans pt-1">
                <div>Receipt No: <strong className="text-foreground font-mono">{receipt.receipt_number}</strong></div>
                <div>Date: <strong>{receipt.receipt_date}</strong></div>
                <div>For Month: <strong>{receipt.rent_month_year}</strong></div>
                <div>Landlord PAN: <strong className="font-mono">{receipt.landlord_pan}</strong></div>
              </div>
              <p className="text-xs font-sans text-muted-foreground pt-2 border-t border-border leading-relaxed">
                Received with thanks a sum of <strong className="text-foreground">₹{receipt.rent_amount?.toLocaleString('en-IN')}</strong> from Tenant towards house rent for residential premises situated at: <br/>
                <span className="text-muted-foreground italic">{receipt.property_address}</span>
              </p>
              <div className="pt-3 border-t border-border flex justify-between items-center text-xs font-sans">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Landlord Signature:</span>
                  <span className="font-semibold text-foreground">{receipt.landlord_name}</span>
                </div>
                <div className="text-end">
                  <span className="text-muted-foreground text-[10px] block">Payment Ref: {receipt.gateway_reference}</span>
                  <span className="text-success font-bold">PAID DIGITAL RECEIPT</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-xl shadow-soft-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                🖨️ Print / Download PDF
              </button>
              <button
                type="button"
                onClick={() => { setReceipt(null); setPaymentStatus(null); }}
                className="px-5 py-2.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-semibold text-xs rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Pay Another
              </button>
            </div>
          </div>
            );
          }
          return (
          /* Payment Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 bg-danger-soft border border-destructive/30 rounded-xl text-destructive text-xs">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-muted-foreground mb-1">Landlord Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.landlord_name}
                  onChange={(e) => setFormData({ ...formData, landlord_name: e.target.value })}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1">Landlord PAN (Required if &gt; ₹1L/year)</label>
                <input
                  type="text"
                  maxLength={10}
                  value={formData.landlord_pan}
                  onChange={(e) => setFormData({ ...formData, landlord_pan: e.target.value.toUpperCase() })}
                  placeholder="e.g. ABCDE1234F"
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground font-mono uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-muted-foreground mb-1">Rented Property Address *</label>
              <input
                type="text"
                required
                value={formData.property_address}
                onChange={(e) => setFormData({ ...formData, property_address: e.target.value })}
                placeholder="Flat 402, Shivalik Parkview, Shela, Ahmedabad"
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-muted-foreground mb-1">Rent Month / Period</label>
                <input
                  type="text"
                  required
                  value={formData.rent_month_year}
                  onChange={(e) => setFormData({ ...formData, rent_month_year: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1">Monthly Rent Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="100"
                  value={formData.rent_amount}
                  onChange={(e) => setFormData({ ...formData, rent_amount: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="text-xs pt-1">
              <label className="block text-muted-foreground mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payment_method: 'CREDIT_CARD' })}
                  className={`p-3 rounded-xl border text-start flex items-center justify-between transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    formData.payment_method === 'CREDIT_CARD'
                      ? 'bg-primary/10 border-primary text-foreground'
                      : 'bg-muted/40 border-border text-muted-foreground hover:bg-muted/60'
                  }`}
                >
                  <div>
                    <span className="font-semibold block text-xs">Credit Card</span>
                    <span className="text-[10px] text-muted-foreground">1.5% Fee • 45 Days Free Credit</span>
                  </div>
                  <span>💳</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payment_method: 'UPI' })}
                  className={`p-3 rounded-xl border text-start flex items-center justify-between transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    formData.payment_method === 'UPI'
                      ? 'bg-primary/10 border-primary text-foreground'
                      : 'bg-muted/40 border-border text-muted-foreground hover:bg-muted/60'
                  }`}
                >
                  <div>
                    <span className="font-semibold block text-xs">UPI / Direct NetBanking</span>
                    <span className="text-[10px] text-success">0% Convenience Fee</span>
                  </div>
                  <span>⚡</span>
                </button>
              </div>
            </div>

            {/* Breakdown summary */}
            <div className="p-4 bg-muted/50 rounded-xl border border-border text-xs space-y-1.5 font-mono">
              <div className="flex justify-between text-muted-foreground">
                <span>Rent Amount:</span>
                <span>₹{rent.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Convenience Fee ({feePct}%):</span>
                <span>₹{feeAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-foreground font-bold pt-2 border-t border-border text-sm">
                <span>Total Payable:</span>
                <span className="text-success">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm rounded-xl shadow-soft-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {loading ? 'Processing Payment...' : `Pay ₹${totalAmount.toLocaleString('en-IN')} & Issue Receipt`}
            </button>
          </form>
          );
        })()}
      </div>
    </div>
  );
}
