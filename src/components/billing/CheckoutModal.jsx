import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  getBillingConfigApi,
  applyBillingCouponApi,
  initiateBillingCheckoutApi,
} from '@/api/apiRoutes';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';
import { useStatesList } from '@/hooks/useStatesList';

const DEFAULT_GST_RATE = 18; // 18% standard Indian GST for real estate SaaS services
const DEFAULT_SAC_CODE = '997222'; // Real Estate & Portal Software Services

export default function CheckoutModal({ isOpen, onClose, packageData, onSuccess }) {
  const dialogRef = useAccessibleDialog(isOpen && Boolean(packageData), onClose);
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const [billingConfig, setBillingConfig] = useState(null);
  const { states: billingStates, loading: statesLoading, error: statesError } = useStatesList('locations', isOpen);

  // Fetch dynamic billing & GST configuration from backend when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    getBillingConfigApi()
      .then((res) => {
        if (isMounted && res?.data) {
          setBillingConfig(res.data);
          if (res.data?.seller_state) {
            setBuyerState(res.data.seller_state);
          }
        }
      })
      .catch(() => {
        // Fallback gracefully to webSettings or pre-GST defaults (0% tax)
      });
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Dynamic GST determination:
  // Pre-GST mode: gst_registered is false or missing (defaults gracefully to unregistered: 0% tax)
  // Post-GST mode: gst_registered is explicitly true, or gst_enabled is '1'/true with valid registration
  const isGstRegistered = Boolean(
    billingConfig?.gst_registered ?? (
      webSettings?.gst_registered === true ||
      webSettings?.gst_registered === '1' ||
      webSettings?.gst_enabled === '1' ||
      webSettings?.gst_enabled === true
    )
  );

  const gstRate = isGstRegistered ? Number(billingConfig?.tax_rate ?? DEFAULT_GST_RATE) : 0;

  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState({ text: '', type: '' });
  const [isVerifyingCoupon, setIsVerifyingCoupon] = useState(false);

  const [buyerState, setBuyerState] = useState(webSettings?.state || '');
  const [isB2B, setIsB2B] = useState(false);
  const [buyerGstin, setBuyerGstin] = useState('');
  const [gstinError, setGstinError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !packageData) return null;

  const basePrice = Number(packageData.price || 0);
  const taxableAmount = Math.max(0, basePrice - couponDiscount);
  const sellerState = billingConfig?.seller_state || webSettings?.state || '';
  const isInterstate =
    Boolean(buyerState.trim()) &&
    Boolean(sellerState.trim()) &&
    buyerState.toLowerCase().trim() !== sellerState.toLowerCase().trim();
  const durationDays = packageData.duration_days
    ? Number(packageData.duration_days)
    : packageData.duration
      ? Math.ceil(Number(packageData.duration) / 24)
      : 30;

  // Tax calculation:
  // In pre-GST mode: tax is 0.00%, do NOT add 18% GST to base price
  // In post-GST mode: 18% GST split into CGST/SGST (intra-state) or IGST (inter-state)
  const cgst = isGstRegistered && !isInterstate ? (taxableAmount * (gstRate / 2)) / 100 : 0;
  const sgst = isGstRegistered && !isInterstate ? (taxableAmount * (gstRate / 2)) / 100 : 0;
  const igst = isGstRegistered && isInterstate ? (taxableAmount * gstRate) / 100 : 0;
  const totalTax = cgst + sgst + igst;
  const totalPayable = taxableAmount + totalTax;

  const sacCode = billingConfig?.sac_code || DEFAULT_SAC_CODE;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsVerifyingCoupon(true);
    setCouponMsg({ text: '', type: '' });

    try {
      const res = await applyBillingCouponApi({
        code: couponCode.trim(),
        amount: basePrice,
      });

      if (res?.is_valid) {
        setCouponDiscount(Number(res.discount_amount || 0));
        setCouponMsg({ text: `Coupon '${couponCode.toUpperCase()}' applied! Saved ₹${res.discount_amount}`, type: 'success' });
      } else {
        setCouponDiscount(0);
        setCouponMsg({ text: res?.message || 'Invalid coupon code.', type: 'error' });
      }
    } catch (err) {
      setCouponDiscount(0);
      setCouponMsg({ text: err?.response?.data?.message || err?.message || 'Failed to validate coupon.', type: 'error' });
    } finally {
      setIsVerifyingCoupon(false);
    }
  };

  const validateGstin = (value) => {
    const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!value) {
      setGstinError('');
      return true;
    }
    if (!regex.test(value.toUpperCase())) {
      setGstinError('Invalid Indian GSTIN format (e.g. 24AABCS1429B1Z2)');
      return false;
    }
    setGstinError('');
    return true;
  };

  const handleInitiatePayment = async () => {
    if (isGstRegistered && isB2B && buyerGstin && !validateGstin(buyerGstin)) {
      return;
    }

    setIsProcessing(true);
    try {
      const res = await initiateBillingCheckoutApi({
        package_id: packageData.id,
        base_amount: basePrice,
        coupon_code: couponDiscount > 0 ? couponCode.trim() : null,
        buyer_state: buyerState,
        buyer_gstin: isGstRegistered && isB2B && buyerGstin ? buyerGstin.toUpperCase().trim() : null,
      });

      if (res?.status === 'success') {
        if (onSuccess) onSuccess(res);
        onClose();
      }
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || 'Failed to initiate checkout.');
    } finally {
      setIsProcessing(false);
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
        aria-labelledby="checkout-modal-title"
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-soft-lg transition-all"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h3 id="checkout-modal-title" className="text-xl font-bold text-foreground">
              {isGstRegistered ? 'Checkout & GST Tax Invoice' : 'Checkout & Bill of Supply'}
            </h3>
            <p className="text-xs text-muted-foreground">
              Service Accounting Code (SAC): {sacCode}
              {!isGstRegistered && ' • Bill of Supply (0% GST)'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Package Summary */}
        <div className="mt-4 rounded-xl bg-muted/50 p-4 border border-border">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-foreground">{packageData.name}</span>
            <span className="text-lg font-bold text-foreground">₹{basePrice.toLocaleString('en-IN')}</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Duration: {durationDays} Days | Role: {packageData.user_type || 'General'}</p>
        </div>

        {/* Coupon Code */}
        <div className="mt-4">
          <label className="block text-xs font-semibold text-foreground">Apply Promo Code</label>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              placeholder="e.g. FESTIVE20"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground uppercase placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={isVerifyingCoupon || !couponCode.trim()}
              className="rounded-xl primaryBg px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isVerifyingCoupon ? 'Applying...' : 'Apply'}
            </button>
          </div>
          {couponMsg.text && (
            <p className={`mt-1 text-xs font-medium ${couponMsg.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>{couponMsg.text}</p>
          )}
        </div>

        {/* State & B2B GSTIN */}
        <div className={`mt-4 ${isGstRegistered ? 'grid grid-cols-2 gap-3' : ''}`}>
          <div>
            <label className="block text-xs font-semibold text-foreground">Billing State</label>
            <select
              value={buyerState}
              onChange={(e) => setBuyerState(e.target.value)}
              disabled={statesLoading}
              className="mt-1 w-full rounded-xl border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              <option value="">
                {statesLoading ? 'Loading states...' : 'Select billing state'}
              </option>
              {billingStates.map((st) => (
                <option key={st.id || st.name} value={st.name}>
                  {st.name}
                </option>
              ))}
            </select>
            {statesError && (
              <p className="mt-1 text-[11px] text-destructive">{statesError}</p>
            )}
            {!statesLoading && !statesError && billingStates.length === 0 && (
              <p className="mt-1 text-[11px] text-muted-foreground">No states available.</p>
            )}
          </div>
          {isGstRegistered ? (
            <div>
              <label className="block text-xs font-semibold text-foreground">GST Input Credit (B2B)</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="b2bToggle"
                  checked={isB2B}
                  onChange={(e) => setIsB2B(e.target.checked)}
                  className="h-4 w-4 rounded border-input text-primary focus-visible:ring-2 focus-visible:ring-ring"
                />
                <label htmlFor="b2bToggle" className="text-xs text-muted-foreground cursor-pointer">Claim B2B Input Tax Credit (Have GSTIN?)</label>
              </div>
            </div>
          ) : null}
        </div>

        {/* Pre-GST Note: B2B ITC disclaimer */}
        {!isGstRegistered && (
          <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-800 dark:text-amber-300">
            <div className="flex items-center gap-1.5 font-semibold">
              <span>ℹ️</span>
              <span>B2B Input Tax Credit Not Applicable</span>
            </div>
            <p className="mt-1 text-[11px] opacity-90 leading-relaxed">
              B2B Input Tax Credit is not applicable as supplier is currently unregistered under GST (turnover below threshold). A statutory Bill of Supply will be issued without tax.
            </p>
          </div>
        )}

        {isGstRegistered && isB2B && (
          <div className="mt-3">
            <label className="block text-xs font-semibold text-foreground">Company GSTIN</label>
            <input
              type="text"
              placeholder="24AABCS1429B1Z2"
              value={buyerGstin}
              onChange={(e) => {
                setBuyerGstin(e.target.value.toUpperCase());
                validateGstin(e.target.value);
              }}
              className="mt-1 w-full rounded-xl border border-input bg-background p-2 text-xs font-mono text-foreground uppercase placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {gstinError && <p className="mt-1 text-xs text-destructive">{gstinError}</p>}
          </div>
        )}

        {/* Price Breakdown */}
        <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/20 p-4 space-y-2 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Base Fee</span>
            <span>₹{basePrice.toFixed(2)}</span>
          </div>

          {couponDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
              <span>Coupon Discount</span>
              <span>-₹{couponDiscount.toFixed(2)}</span>
            </div>
          )}

          {isGstRegistered ? (
            <>
              <div className="flex justify-between font-medium text-foreground border-t border-border pt-1">
                <span>Taxable Amount</span>
                <span>₹{taxableAmount.toFixed(2)}</span>
              </div>

              {!isInterstate ? (
                <>
                  <div className="flex justify-between text-muted-foreground">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span>₹{cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span>₹{sgst.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-muted-foreground">
                  <span>IGST ({gstRate}%)</span>
                  <span>₹{igst.toFixed(2)}</span>
                </div>
              )}
            </>
          ) : (
            <div className="flex justify-between text-muted-foreground border-t border-border pt-1">
              <span>GST (Unregistered Supplier - 0%)</span>
              <span>₹0.00</span>
            </div>
          )}

          <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
            <span>{isGstRegistered ? `Total Payable (incl. ${gstRate}% GST)` : 'Total Payable'}</span>
            <span className="primaryColor">₹{totalPayable.toFixed(2)}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-background py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Cancel
          </button>
          <button
            onClick={handleInitiatePayment}
            disabled={isProcessing || (isGstRegistered && isB2B && !!gstinError)}
            className="flex-1 rounded-xl primaryBg py-3 text-sm font-bold text-white shadow-soft-md hover:opacity-90 disabled:opacity-50 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isProcessing ? 'Processing...' : `Pay ₹${totalPayable.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
