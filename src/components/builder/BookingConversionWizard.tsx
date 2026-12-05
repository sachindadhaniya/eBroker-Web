import React, { useState } from 'react';
import { store } from '@/redux/store';
import {
  CheckCircle2, AlertTriangle, ShieldAlert, ArrowRight, ArrowLeft,
  Building, User, CreditCard, Calendar, FileText, Check, Percent, Sparkles
} from 'lucide-react';

interface UnitDetails {
  id: number;
  unit_number: string;
  bhk_type?: string;
  carpet_area_sqft?: number;
  tower_name?: string;
  floor_number?: number;
  base_price?: number;
  price?: number;
  floor_rise_charge?: number;
  plc_charge?: number;
  parking_charge?: number;
  clubhouse_charge?: number;
  other_charges?: number;
}

interface Props {
  unit: UnitDetails;
  builderId: number;
  projectId: number;
  onSuccess?: (bookingResult: any) => void;
  onCancel?: () => void;
}

export const BookingConversionWizard: React.FC<Props> = ({
  unit,
  builderId,
  projectId,
  onSuccess,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Financials
  const basePrice = unit.base_price || unit.price || 7500000;
  const floorRise = unit.floor_rise_charge || 150000;
  const plcCharge = unit.plc_charge || 200000;
  const parkingCharge = unit.parking_charge || 300000;
  const clubhouseCharge = unit.clubhouse_charge || 150000;
  const otherCharges = unit.other_charges || 100000;
  const subtotal = basePrice + floorRise + plcCharge + parkingCharge + clubhouseCharge + otherCharges;
  const gstAmount = Math.round(subtotal * 0.05);
  const totalSaleConsideration = subtotal + gstAmount;

  // RERA Section 13(1) Limit (10% max statutory advance prior to agreement for sale)
  const maxAllowedAdvance = Math.round(totalSaleConsideration * 0.10);

  // Form State
  const [applicantName, setApplicantName] = useState<string>('');
  const [applicantPhone, setApplicantPhone] = useState<string>('');
  const [applicantEmail, setApplicantEmail] = useState<string>('');
  const [applicantPan, setApplicantPan] = useState<string>('');
  const [applicantAadhar, setApplicantAadhar] = useState<string>('');

  const [tokenAmount, setTokenAmount] = useState<number>(maxAllowedAdvance);
  const [paymentMode, setPaymentMode] = useState<string>('NEFT');
  const [enforceReraCap, setEnforceReraCap] = useState<boolean>(true);

  const [channelPartnerCode, setChannelPartnerCode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        return sessionStorage.getItem('square29_cp_code') || '';
      } catch (e) {}
    }
    return '';
  });
  const [channelPartnerName, setChannelPartnerName] = useState<string>('');
  const [cpCommissionPct, setCpCommissionPct] = useState<number>(2.0);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState<any | null>(null);

  // Validation
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  const isPanValid = !applicantPan || panRegex.test(applicantPan.toUpperCase());
  const isTokenExceedingRera = tokenAmount > maxAllowedAdvance;
  const excessAmount = Math.max(0, tokenAmount - maxAllowedAdvance);

  const formatPrice = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  const handleNext = () => {
    setErrorMsg(null);
    if (currentStep === 1) {
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!applicantName || !applicantPhone) {
        setErrorMsg('Please enter applicant name and phone number.');
        return;
      }
      if (applicantPan && !panRegex.test(applicantPan.toUpperCase())) {
        setErrorMsg('Invalid PAN format (e.g. ABCDE1234F).');
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (tokenAmount <= 0) {
        setErrorMsg('Please enter a valid token amount.');
        return;
      }
      setCurrentStep(4);
    }
  };

  const handleSubmitBooking = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    const payload = {
      unit_id: unit.id,
      builder_id: builderId,
      project_id: projectId,
      base_price: basePrice,
      floor_rise_charge: floorRise,
      plc_charge: plcCharge,
      parking_charge: parkingCharge,
      clubhouse_charge: clubhouseCharge,
      other_charges: otherCharges,
      gst_rate: 5.0,
      applicant_name: applicantName,
      applicant_phone: applicantPhone,
      applicant_email: applicantEmail,
      applicant_pan: applicantPan.toUpperCase(),
      applicant_aadhar: applicantAadhar,
      token_amount: tokenAmount,
      token_amount_paid: tokenAmount,
      enforce_rera_cap: enforceReraCap,
      payment_mode: paymentMode,
      channel_partner_code: channelPartnerCode || null,
      channel_partner_name: channelPartnerName || null,
      broker_commission_percentage: cpCommissionPct,
    };

    try {
      const token = store.getState()?.User?.jwtToken;
      const res = await fetch('/api/v1/builder/bookings/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.message || 'Failed to convert unit booking.');
      }

      setBookingConfirmed(json.data);
      if (onSuccess) onSuccess(json.data);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during booking conversion.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (bookingConfirmed) {
    return (
      <div className="bg-card text-card-foreground rounded-2xl p-8 border border-border shadow-soft-lg max-w-2xl mx-auto text-center space-y-6 animate-fadeIn">
        <div className="w-16 h-16 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
            Booking Successfully Converted
          </span>
          <h2 className="text-2xl font-black text-foreground mt-1">
            Unit {bookingConfirmed.unit_number} is now BOOKED!
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Booking Reference: <span className="font-mono font-bold text-foreground">{bookingConfirmed.booking_reference}</span>
          </p>
        </div>

        {bookingConfirmed.rera_advance_warning && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-start text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">RERA Section 13(1) Notice</span>
              <span>{bookingConfirmed.rera_warning_message}</span>
            </div>
          </div>
        )}

        <div className="bg-muted/50 rounded-2xl p-4 border border-border text-start space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Applicant Name:</span>
            <span className="font-bold text-foreground">{applicantName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Agreed Price:</span>
            <span className="font-bold text-foreground">{formatPrice(totalSaleConsideration)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Token Advance Paid:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatPrice(bookingConfirmed.token_amount_paid)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Balance Consideration:</span>
            <span className="font-bold text-primary">{formatPrice(bookingConfirmed.balance_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">CLP Milestones Generated:</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">6 Stages (100% total)</span>
          </div>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          View Bookings Ledger
        </button>
      </div>
    );
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-soft-lg overflow-hidden max-w-3xl mx-auto">
      {/* Wizard Header */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
              Unit Booking & CLP Generator (Domain D10)
            </span>
            <h2 className="text-xl font-black">
              Unit {unit.unit_number} • {unit.bhk_type || 'Selected Unit'}
            </h2>
          </div>
          <div className="text-end">
            <span className="text-xs text-slate-400 block">All-Inclusive Consideration</span>
            <span className="text-lg font-black text-emerald-400">{formatPrice(totalSaleConsideration)}</span>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2 mt-6">
          {[
            { num: 1, label: 'Pricing' },
            { num: 2, label: 'Applicant KYC' },
            { num: 3, label: 'RERA 10% Guard' },
            { num: 4, label: 'CLP & CP Lock' },
          ].map((s) => (
            <div key={s.num} className="text-center">
              <div
                className={`h-1.5 rounded-full mb-1 transition-all ${
                  currentStep >= s.num ? 'bg-blue-500' : 'bg-slate-700'
                }`}
              />
              <span className={`text-[10px] font-bold ${currentStep >= s.num ? 'text-blue-300' : 'text-slate-400'}`}>
                {s.num}. {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="p-6 space-y-6">
        {errorMsg && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-xl text-xs text-destructive flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Unit & Pricing Configuration */}
        {currentStep === 1 && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Building className="w-4 h-4 text-primary" /> Commercial Price Breakdown
            </h3>
            <div className="bg-muted/50 rounded-2xl p-4 border border-border grid grid-cols-2 gap-3 text-xs">
              <div className="flex justify-between border-b border-border pb-1.5">
                <span className="text-muted-foreground">Base Unit Consideration:</span>
                <span className="font-semibold text-foreground">{formatPrice(basePrice)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5">
                <span className="text-muted-foreground">Floor Rise Charges:</span>
                <span className="font-semibold text-foreground">{formatPrice(floorRise)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5">
                <span className="text-muted-foreground">Preferential Location (PLC):</span>
                <span className="font-semibold text-foreground">{formatPrice(plcCharge)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5">
                <span className="text-muted-foreground">Exclusive Parking:</span>
                <span className="font-semibold text-foreground">{formatPrice(parkingCharge)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5">
                <span className="text-muted-foreground">Clubhouse & Amenities:</span>
                <span className="font-semibold text-foreground">{formatPrice(clubhouseCharge)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5">
                <span className="text-muted-foreground">Other Infra / Legal Charges:</span>
                <span className="font-semibold text-foreground">{formatPrice(otherCharges)}</span>
              </div>
              <div className="flex justify-between col-span-2 pt-1 font-bold text-foreground">
                <span>Subtotal (Taxable):</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between col-span-2 text-indigo-600 dark:text-indigo-400 font-semibold">
                <span>Applicable GST (5%):</span>
                <span>{formatPrice(gstAmount)}</span>
              </div>
              <div className="flex justify-between col-span-2 pt-2 border-t border-border text-sm font-black text-emerald-600 dark:text-emerald-400">
                <span>Total Agreed Sale Consideration:</span>
                <span>{formatPrice(totalSaleConsideration)}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Applicant KYC & Identification */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-primary" /> Primary Applicant Identification & KYC
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Applicant Full Name *</label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full p-2.5 bg-background border border-input text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Applicant Phone *</label>
                <input
                  type="text"
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  placeholder="e.g. 98250 12345"
                  className="w-full p-2.5 bg-background border border-input text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Applicant Email</label>
                <input
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="e.g. rajesh@example.com"
                  className="w-full p-2.5 bg-background border border-input text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Indian PAN Card Number</label>
                <input
                  type="text"
                  maxLength={10}
                  value={applicantPan}
                  onChange={(e) => setApplicantPan(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                  className={`w-full p-2.5 bg-background border rounded-xl font-mono uppercase focus-visible:outline-none focus-visible:ring-2 ${
                    isPanValid ? 'border-input text-foreground focus-visible:ring-ring' : 'border-destructive text-destructive focus-visible:ring-destructive'
                  }`}
                />
                {!isPanValid && (
                  <span className="text-[10px] text-destructive">Must follow 5 letters, 4 numbers, 1 letter</span>
                )}
              </div>
              <div className="space-y-1 col-span-2">
                <label className="font-semibold text-foreground">Aadhaar Card (Optional 12-digit)</label>
                <input
                  type="text"
                  maxLength={12}
                  value={applicantAadhar}
                  onChange={(e) => setApplicantAadhar(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX"
                  className="w-full p-2.5 bg-background border border-input text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Token Advance & RERA 10% Statutory Guardrail */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary" /> Token Advance & RERA Statutory Limit
            </h3>

            {/* RERA Section 13(1) Ceiling Card */}
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                  RERA Section 13(1) Statutory 10% Limit
                </span>
                <span className="text-xs text-muted-foreground">
                  Maximum advance allowed prior to registered Agreement for Sale.
                </span>
              </div>
              <span className="text-lg font-black text-foreground">
                {formatPrice(maxAllowedAdvance)}
              </span>
            </div>

            {/* Token Input */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground block">
                Token / Advance Amount to Accept (₹)
              </label>
              <input
                type="number"
                value={tokenAmount}
                onChange={(e) => setTokenAmount(Number(e.target.value))}
                className="w-full p-3 bg-background border border-input rounded-xl text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {/* RERA Violation Warning Banner */}
            {isTokenExceedingRera && (
              <div className="p-4 bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl text-xs text-amber-800 dark:text-amber-200 space-y-2 animate-pulse">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>RERA Section 13(1) Violation Guardrail</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  The requested token ({formatPrice(tokenAmount)}) exceeds the statutory 10% advance limit ({formatPrice(maxAllowedAdvance)}) by <span className="font-bold text-destructive">{formatPrice(excessAmount)}</span>.
                  Under Indian Real Estate (Regulation and Development) Act Section 13(1), a promoter cannot accept more than 10% of the cost of the property as an advance payment without first entering into a written agreement for sale.
                </p>
                <label className="flex items-center gap-2 pt-1 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enforceReraCap}
                    onChange={(e) => setEnforceReraCap(e.target.checked)}
                    className="w-4 h-4 text-primary rounded"
                  />
                  <span>Cap accepted token at 10% ({formatPrice(maxAllowedAdvance)}) and defer excess into Agreement milestone.</span>
                </label>
              </div>
            )}

            {/* Payment Mode */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground block">Payment Mode</label>
              <div className="grid grid-cols-4 gap-2">
                {['NEFT', 'RTGS', 'UPI', 'CHEQUE'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`py-2 text-xs font-bold rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      paymentMode === mode
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background border-border text-foreground hover:bg-muted'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Channel Partner & CLP Installment Preview */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-fadeIn">
            {/* Channel Partner Tagging */}
            <div className="bg-muted/50 rounded-2xl p-4 border border-border space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                Channel Partner (Broker) Tagging & 30-Day Protection Lock
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-muted-foreground block mb-1">CP Code / RERA No</label>
                  <input
                    type="text"
                    value={channelPartnerCode}
                    onChange={(e) => setChannelPartnerCode(e.target.value)}
                    placeholder="e.g. CP-9901"
                    className="w-full p-2 border border-input rounded-lg bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Agency Name</label>
                  <input
                    type="text"
                    value={channelPartnerName}
                    onChange={(e) => setChannelPartnerName(e.target.value)}
                    placeholder="e.g. Apex Realty"
                    className="w-full p-2 border border-input rounded-lg bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Brokerage %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={cpCommissionPct}
                    onChange={(e) => setCpCommissionPct(Number(e.target.value))}
                    className="w-full p-2 border border-input rounded-lg bg-background text-foreground font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>
            </div>

            {/* CLP Schedule 6-Stage Preview */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-foreground uppercase tracking-wider block">
                Auto-Generated Construction Linked Payment (CLP) Schedule
              </span>
              <div className="border border-border rounded-xl overflow-hidden divide-y divide-border text-xs">
                {[
                  { name: '1. Booking Advance (Statutory 10%)', pct: 10, days: 0 },
                  { name: '2. Registered Agreement for Sale (BBA)', pct: 10, days: 30 },
                  { name: '3. Foundation & Plinth Completion', pct: 15, days: 90 },
                  { name: '4. Superstructure & Slabs Casting', pct: 35, days: 210 },
                  { name: '5. Internal Flooring & Finishing', pct: 20, days: 360 },
                  { name: '6. Notice of Possession & Handover', pct: 10, days: 450 },
                ].map((st, i) => {
                  const amt = Math.round((totalSaleConsideration * st.pct) / 100);
                  return (
                    <div key={i} className="p-2.5 flex justify-between items-center bg-card hover:bg-muted/40">
                      <div>
                        <span className="font-semibold text-foreground block">{st.name}</span>
                        <span className="text-[10px] text-muted-foreground">Due in {st.days} days</span>
                      </div>
                      <div className="text-end">
                        <span className="font-bold text-foreground block">{formatPrice(amt)}</span>
                        <span className="text-[10px] font-semibold text-primary">{st.pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="p-4 bg-muted/40 border-t border-border flex items-center justify-between">
        {currentStep > 1 ? (
          <button
            onClick={() => setCurrentStep(currentStep - 1)}
            disabled={isSubmitting}
            className="py-2.5 px-4 bg-background border border-border text-foreground font-semibold rounded-xl text-xs flex items-center gap-1.5 hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> Back
          </button>
        ) : (
          <button
            onClick={onCancel}
            className="py-2.5 px-4 text-muted-foreground font-semibold text-xs hover:text-foreground transition rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Cancel
          </button>
        )}

        {currentStep < 4 ? (
          <button
            onClick={handleNext}
            className="py-2.5 px-5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Next Step <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        ) : (
          <button
            onClick={handleSubmitBooking}
            disabled={isSubmitting}
            className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isSubmitting ? 'Locking Unit...' : 'Confirm Booking & Lock Unit'}
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingConversionWizard;
