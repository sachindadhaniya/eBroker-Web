import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

const GST_RATE = 18; // 18% standard Indian GST for real estate SaaS services
const SAC_CODE = '998365';

export default function CheckoutModal({ isOpen, onClose, packageData, onSuccess }) {
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const isGstEnabled = webSettings?.gst_enabled === '1' || webSettings?.gst_enabled === true;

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

  // Tax calculation (Zero if GST disabled)
  const cgst = isGstEnabled && !isInterstate ? (taxableAmount * 9) / 100 : 0;
  const sgst = isGstEnabled && !isInterstate ? (taxableAmount * 9) / 100 : 0;
  const igst = isGstEnabled && isInterstate ? (taxableAmount * 18) / 100 : 0;
  const totalTax = cgst + sgst + igst;
  const totalPayable = taxableAmount + totalTax;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsVerifyingCoupon(true);
    setCouponMsg({ text: '', type: '' });

    try {
      const res = await axios.post('/api/v1/billing/coupons/apply', {
        code: couponCode.trim(),
        amount: basePrice,
      });

      if (res.data?.is_valid) {
        setCouponDiscount(Number(res.data.discount_amount || 0));
        setCouponMsg({ text: `Coupon '${couponCode.toUpperCase()}' applied! Saved ₹${res.data.discount_amount}`, type: 'success' });
      } else {
        setCouponDiscount(0);
        setCouponMsg({ text: res.data?.message || 'Invalid coupon code.', type: 'error' });
      }
    } catch (err) {
      setCouponDiscount(0);
      setCouponMsg({ text: err.response?.data?.message || 'Failed to validate coupon.', type: 'error' });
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
    if (isB2B && buyerGstin && !validateGstin(buyerGstin)) {
      return;
    }

    setIsProcessing(true);
    try {
      const res = await axios.post('/api/v1/billing/checkout/initiate', {
        package_id: packageData.id,
        base_amount: basePrice,
        coupon_code: couponDiscount > 0 ? couponCode.trim() : null,
        buyer_state: buyerState,
        buyer_gstin: isB2B && buyerGstin ? buyerGstin.toUpperCase().trim() : null,
      });

      if (res.data?.status === 'success') {
        if (onSuccess) onSuccess(res.data);
        onClose();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initiate checkout.');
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
            <h3 className="text-xl font-bold text-gray-900">Checkout & GST Tax Invoice</h3>
            <p className="text-xs text-gray-500">Service Accounting Code (SAC): {SAC_CODE}</p>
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
            <p className={`mt-1 text-xs font-medium ${couponMsg.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
              {couponMsg.text}
            </p>
          )}
        </div>

        {/* State & B2B GSTIN */}
        <div className={`mt-4 ${isGstEnabled ? 'grid grid-cols-2 gap-3' : ''}`}>
          <div>
            <label className="block text-xs font-semibold text-gray-700">Billing State</label>
            <select
              value={buyerState}
              onChange={(e) => setBuyerState(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-xs focus:border-indigo-500 focus:outline-none"
            >
              <option value="Gujarat">Gujarat {isGstEnabled ? '(Intra-state: CGST+SGST)' : ''}</option>
              <option value="Maharashtra">Maharashtra {isGstEnabled ? '(Inter-state: IGST)' : ''}</option>
              <option value="Karnataka">Karnataka {isGstEnabled ? '(Inter-state: IGST)' : ''}</option>
              <option value="Delhi">Delhi {isGstEnabled ? '(Inter-state: IGST)' : ''}</option>
              <option value="Haryana">Haryana {isGstEnabled ? '(Inter-state: IGST)' : ''}</option>
              <option value="Uttar Pradesh">Uttar Pradesh {isGstEnabled ? '(Inter-state: IGST)' : ''}</option>
              <option value="Rajasthan">Rajasthan {isGstEnabled ? '(Inter-state: IGST)' : ''}</option>
            </select>
          </div>
          {isGstEnabled && (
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
                <label htmlFor="b2bToggle" className="text-xs text-gray-600 cursor-pointer">Have GSTIN?</label>
              </div>
            </div>
          )}
        </div>

        {isGstEnabled && isB2B && (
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

          {isGstEnabled && (
            <>
              <div className="flex justify-between font-medium text-gray-700 border-t pt-1">
                <span>Taxable Amount</span>
                <span>₹{taxableAmount.toFixed(2)}</span>
              </div>

              {!isInterstate ? (
                <>
                  <div className="flex justify-between text-gray-500">
                    <span>CGST (9%)</span>
                    <span>₹{cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>SGST (9%)</span>
                    <span>₹{sgst.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-gray-500">
                  <span>IGST (18%)</span>
                  <span>₹{igst.toFixed(2)}</span>
                </div>
              )}
            </>
          )}

          <div className="flex justify-between border-t pt-2 text-sm font-bold text-gray-900">
            <span>{isGstEnabled ? 'Total Payable (incl. 18% GST)' : 'Total Payable'}</span>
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
            disabled={isProcessing || (isB2B && !!gstinError)}
            className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3 text-sm font-bold text-white shadow-lg hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : `Pay ₹${totalPayable.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
