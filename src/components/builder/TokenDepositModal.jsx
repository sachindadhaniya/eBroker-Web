import React, { useState } from 'react';
import { 
  ShieldCheck, Lock, CheckCircle2, CreditCard, 
  Smartphone, Building, ArrowRight, X, AlertCircle, FileCheck 
} from 'lucide-react';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

const DEPOSIT_TIERS = [
  { amount: 21000, label: '₹21,000', title: 'Token Hold', desc: 'Locks unit for 7 days against any other buyer.' },
  { amount: 51000, label: '₹51,000', title: 'Priority Booking', desc: 'Guarantees floor preference & launch discounts.' },
  { amount: 100000, label: '₹1,00,000', title: 'VIP Builder Allocation', desc: 'Includes complimentary parking reservation.' },
];

export default function TokenDepositModal({
  isOpen,
  onClose,
  unit = null,
  property = null,
  onDepositConfirmed
}) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [selectedTier, setSelectedTier] = useState(DEPOSIT_TIERS[0].amount);
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI', 'CARD', 'NETBANKING'
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  if (!isOpen) return null;

  const unitNumber = unit?.unit_number || unit?.unitNumber || '';
  const unitConfig = unit?.configuration || (unit?.bhk ? `${unit.bhk} BHK` : '');
  const unitFloor = unit?.floor_number || unit?.floorNumber || null;
  const unitPrice = unit?.total_price || unit?.totalPrice || 0;

  const handlePay = async () => {
    setErrorMsg(null);
    if (typeof onDepositConfirmed !== 'function') {
      setErrorMsg('Payment gateway handler is not configured.');
      return;
    }

    setIsProcessing(true);

    try {
      const payload = {
        unit_id: unit?.id || null,
        property_id: property?.id || null,
        amount: selectedTier,
        payment_gateway: 'RAZORPAY',
        payment_method: paymentMethod,
      };

      const result = await onDepositConfirmed(payload);
      if (result && result.booking_reference) {
        setConfirmedBooking(result);
      } else if (result === false) {
        setErrorMsg('Token deposit could not be confirmed.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Payment initiation failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Token Deposit"
        className="bg-card text-card-foreground rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-border relative"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 end-4 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="w-5 h-5" />
        </button>

        {errorMsg && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {confirmedBooking ? (
          /* Success Receipt Screen */
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-extrabold text-gray-900 mb-1">
              Token Deposit Locked in Escrow!
            </h4>
            <p className="text-xs text-gray-500 mb-4">
              Your unit reservation is legally protected under Square29 Escrow Guarantee.
            </p>

            <div className="bg-gray-50 rounded-2xl p-4 text-left border border-gray-100 mb-6 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Escrow Booking Ref:</span>
                <span className="font-mono font-bold text-gray-900">{confirmedBooking.booking_reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Reserved Unit:</span>
                <span className="font-bold text-gray-800">Unit {unitNumber} (Floor {unitFloor})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Earnest Amount:</span>
                <span className="font-extrabold text-emerald-700">₹{selectedTier.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-gray-400">100% Refundable Until:</span>
                <span className="font-bold text-blue-700">7 Days from Today</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl font-bold text-xs bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20"
            >
              Done & View In Inventory Matrix
            </button>
          </div>
        ) : (
          /* Checkout & Escrow Details */
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Square29 Escrow Protection
              </span>
              <span className="text-[10px] text-gray-400">• 100% Refund Guarantee</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900">Lock Unit with Earnest Token</h3>
            <p className="text-xs text-gray-500 mb-4">
              Funds are safely held in an Escrow ledger until agreement execution.
            </p>

            {/* Selected Unit Summary */}
            <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-extrabold text-gray-900 block">Unit {unitNumber} ({unitConfig})</span>
                <span className="text-[10px] text-gray-500">Floor {unitFloor} • RERA Compliant</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block uppercase">Base Price</span>
                <span className="text-xs font-extrabold text-blue-700">
                  ₹{(unitPrice / 100000).toFixed(2)} Lakhs
                </span>
              </div>
            </div>

            {/* Deposit Tier Selector */}
            <div className="space-y-2 mb-4">
              <label className="text-xs font-bold text-gray-700 block">Select Token Amount</label>
              <div className="grid grid-cols-3 gap-2">
                {DEPOSIT_TIERS.map((tier) => {
                  const isSelected = selectedTier === tier.amount;
                  return (
                    <div
                      key={tier.amount}
                      onClick={() => setSelectedTier(tier.amount)}
                      className={`p-2.5 rounded-xl border cursor-pointer text-center transition ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-1 ring-blue-500'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-bold text-xs text-gray-900">{tier.label}</div>
                      <div className="text-[9px] text-gray-500 truncate">{tier.title}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 mb-5">
              <label className="text-xs font-bold text-gray-700 block">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold ${
                    paymentMethod === 'UPI' ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold' : 'border-gray-200 text-gray-700'
                  }`}
                >
                  <Smartphone className="w-4 h-4 mb-1 text-emerald-600" /> UPI / QR
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CARD')}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold ${
                    paymentMethod === 'CARD' ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold' : 'border-gray-200 text-gray-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mb-1 text-blue-600" /> Cards
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('NETBANKING')}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold ${
                    paymentMethod === 'NETBANKING' ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold' : 'border-gray-200 text-gray-700'
                  }`}
                >
                  <Building className="w-4 h-4 mb-1 text-indigo-600" /> NetBanking
                </button>
              </div>
            </div>

            {/* Trust Terms */}
            <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200/80 mb-5 text-[11px] text-emerald-900 flex items-start gap-2">
              <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Zero Risk Guarantee:</strong> If you change your mind within 7 days, 100% of your deposit is refunded automatically with 0 cancellation deduction.
              </span>
            </div>

            {/* Pay Button */}
            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-500/20 hover:from-emerald-700 hover:to-teal-800 transition flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {isProcessing ? 'Connecting to Escrow Gateway...' : `Pay ₹${selectedTier.toLocaleString('en-IN')} & Secure Unit`}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
