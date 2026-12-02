import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  getBillingConfigApi,
  applyBillingCouponApi,
  initiateBillingCheckoutApi,
} from '@/api/apiRoutes';

const DEFAULT_GST_RATE = 18; // 18% standard Indian GST for real estate SaaS services
const DEFAULT_SAC_CODE = '997222'; // Real Estate & Portal Software Services

export default function CheckoutModal({ isOpen, onClose, packageData, onSuccess }) {
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const [billingConfig, setBillingConfig] = useState(null);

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

  const [buyerState, setBuyerState] = useState('Gujarat');
  const [isB2B, setIsB2B] = useState(false);
  const [buyerGstin, setBuyerGstin] = useState('');
  const [gstinError, setGstinError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !packageData) return null;

  const basePrice = Number(packageData.price || 0);
  const taxableAmount = Math.max(0, basePrice - couponDiscount);
  const isInterstate = buyerState.toLowerCase().trim() !== 'gujarat';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {isGstRegistered ? 'Checkout & GST Tax Invoice' : 'Checkout & Bill of Supply'}
            </h3>
            <p className="text-xs text-gray-500">
              Service Accounting Code (SAC): {sacCode}
              {!isGstRegistered && ' • Bill of Supply (0% GST)'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Package Summary */}
        <div className="mt-4 rounded-xl bg-gray-50 p-4 border border-gray-100">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-800">{packageData.name}</span>
            <span className="text-lg font-bold text-gray-900">₹{basePrice.toLocaleString('en-IN')}</span>
          </div>
          <p className="mt-1 text-xs text-gray-500">Duration: {packageData.duration || 30} Days | Role: {packageData.user_type || 'General'}</p>
        </div>

        {/* Coupon Code */}
        <div className="mt-4">
          <label className="block text-xs font-semibold text-gray-700">Apply Promo Code</label>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              placeholder="e.g. FESTIVE20"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={isVerifyingCoupon || !couponCode.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isVerifyingCoupon ? 'Applying...' : 'Apply'}
            </button>
          </div>
          {couponMsg.text && (
            <p className={`mt-1 text-xs font-medium ${couponMsg.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>{couponMsg.text}</p>
          )}
        </div>

        {/* State & B2B GSTIN */}
        <div className={`mt-4 ${isGstRegistered ? 'grid grid-cols-2 gap-3' : ''}`}>
          <div>
            <label className="block text-xs font-semibold text-gray-700">Billing State</label>
            <select
              value={buyerState}
              onChange={(e) => setBuyerState(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-xs focus:border-indigo-500 focus:outline-none"
            >
              <option value="Gujarat">Gujarat {isGstRegistered ? '(Intra-state: CGST+SGST)' : ''}</option>
              <option value="Maharashtra">Maharashtra {isGstRegistered ? '(Inter-state: IGST)' : ''}</option>
              <option value="Karnataka">Karnataka {isGstRegistered ? '(Inter-state: IGST)' : ''}</option>
              <option value="Delhi">Delhi {isGstRegistered ? '(Inter-state: IGST)' : ''}</option>
              <option value="Haryana">Haryana {isGstRegistered ? '(Inter-state: IGST)' : ''}</option>
              <option value="Uttar Pradesh">Uttar Pradesh {isGstRegistered ? '(Inter-state: IGST)' : ''}</option>
              <option value="Rajasthan">Rajasthan {isGstRegistered ? '(Inter-state: IGST)' : ''}</option>
            </select>
          </div>
          {isGstRegistered ? (
            <div>
              <label className="block text-xs font-semibold text-gray-700">GST Input Credit (B2B)</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="b2bToggle"
                  checked={isB2B}
                  onChange={(e) => setIsB2B(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600"
                />
                <label htmlFor="b2bToggle" className="text-xs text-gray-600 cursor-pointer">Claim B2B Input Tax Credit (Have GSTIN?)</label>
              </div>
            </div>
          ) : null}
        </div>

        {/* Pre-GST Note: B2B ITC disclaimer */}
        {!isGstRegistered && (
          <div className="mt-3 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            <div className="flex items-center gap-1.5 font-semibold text-amber-800">
              <span>ℹ️</span>
              <span>B2B Input Tax Credit Not Applicable</span>
            </div>
            <p className="mt-1 text-[11px] text-amber-700 leading-relaxed">
              B2B Input Tax Credit is not applicable as supplier is currently unregistered under GST (turnover below threshold). A statutory Bill of Supply will be issued without tax.
            </p>
          </div>
        )}

        {isGstRegistered && isB2B && (
          <div className="mt-3">
            <label className="block text-xs font-semibold text-gray-700">Company GSTIN</label>
            <input
              type="text"
              placeholder="24AABCS1429B1Z2"
              value={buyerGstin}
              onChange={(e) => {
                setBuyerGstin(e.target.value.toUpperCase());
                validateGstin(e.target.value);
              }}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-xs font-mono uppercase focus:border-indigo-500 focus:outline-none"
            />
            {gstinError && <p className="mt-1 text-xs text-red-500">{gstinError}</p>}
          </div>
        )}

        {/* Price Breakdown */}
        <div className="mt-5 rounded-xl border border-dashed border-gray-300 p-4 space-y-2 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>Base Fee</span>
            <span>₹{basePrice.toFixed(2)}</span>
          </div>

          {couponDiscount > 0 && (
            <div className="flex justify-between text-green-600 font-medium">
              <span>Coupon Discount</span>
              <span>-₹{couponDiscount.toFixed(2)}</span>
            </div>
          )}

          {isGstRegistered ? (
            <>
              <div className="flex justify-between font-medium text-gray-700 border-t pt-1">
                <span>Taxable Amount</span>
                <span>₹{taxableAmount.toFixed(2)}</span>
              </div>

              {!isInterstate ? (
                <>
                  <div className="flex justify-between text-gray-500">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span>₹{cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span>₹{sgst.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-gray-500">
                  <span>IGST ({gstRate}%)</span>
                  <span>₹{igst.toFixed(2)}</span>
                </div>
              )}
            </>
          ) : (
            <div className="flex justify-between text-gray-500 border-t pt-1">
              <span>GST (Unregistered Supplier - 0%)</span>
              <span>₹0.00</span>
            </div>
          )}

          <div className="flex justify-between border-t pt-2 text-sm font-bold text-gray-900">
            <span>{isGstRegistered ? `Total Payable (incl. ${gstRate}% GST)` : 'Total Payable'}</span>
            <span className="text-indigo-600">₹{totalPayable.toFixed(2)}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-300 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleInitiatePayment}
            disabled={isProcessing || (isGstRegistered && isB2B && !!gstinError)}
            className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3 text-sm font-bold text-white shadow-lg hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : `Pay ₹${totalPayable.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
