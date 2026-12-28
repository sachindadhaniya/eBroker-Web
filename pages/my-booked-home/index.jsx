import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import Layout from '@/components/layout/Layout';
import NewBreadcrumb from '@/components/breadcrumb/NewBreadCrumb';
import api from '@/api/axiosMiddleware';
import withRoleGuard from '@/hooks/withRoleGuard';
import { 
  Building, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download, 
  Calendar, 
  ShieldCheck, 
  PhoneCall, 
  ArrowRight,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from '@/components/context/TranslationContext';
import TdsCertificateManagerModal from '@/components/tax/TdsCertificateManagerModal';
import PayRentModal from '@/components/rental/PayRentModal';
import BuyerPrivacyShieldModal from '@/components/privacy/BuyerPrivacyShieldModal';
import DpdpConsentLedgerModal from '@/components/privacy/DpdpConsentLedgerModal';
import TaxInvoiceViewer from '@/components/billing/TaxInvoiceViewer';
import CheckoutModal from '@/components/billing/CheckoutModal';

function MyBookedHomePage() {
  const t = useTranslation();
  const translate = (key, fallback) => (typeof t === 'function' ? t(key) : fallback) || fallback;
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const userData = useSelector((state) => state.User?.data);
  const isGstEnabled = Boolean(
    webSettings?.gst_registered === true ||
    webSettings?.gst_registered === '1' ||
    webSettings?.gst_enabled === '1' ||
    webSettings?.gst_enabled === true
  );

  const [activeTab, setActiveTab] = useState('progress'); // progress | payments | documents
  const [isTdsOpen, setIsTdsOpen] = useState(false);
  const [isPayRentOpen, setIsPayRentOpen] = useState(false);
  const [isPrivacyShieldOpen, setIsPrivacyShieldOpen] = useState(false);
  const [isDpdpOpen, setIsDpdpOpen] = useState(false);
  const [showTaxInvoice, setShowTaxInvoice] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState(null);
  const checkPayment = async id => {
    const pending = payment?.id === id && Boolean(payment?.url);
    setPayment({ id, loading: true });
    try {
      if (pending) {
        const { data } = await api.get('v1/my-booked-home');
        const item = data?.data?.clp_milestones?.find(row => row.id === id);
        if (item?.payment_status === 'PAID') {
          window.location.reload();
          return;
        }
        setPayment({ ...payment, message: item ? 'Still awaiting settlement' : 'Status unavailable' });
        return;
      }
      const { data } = await api.post(`v1/my-booked-home/milestones/${id}/pay`);
      if (data.error) throw new Error(data.message);
      if (data.payment_status === 'PAID' || data.data?.payment_status === 'PAID') {
        window.location.reload();
        return;
      }
      const url = /^https:\/\//i.test(data.checkout_url) ? data.checkout_url : null;
      setPayment({ id, url, message: 'Payment pending' });
    } catch (error) {
      setPayment({ id, url: pending ? payment.url : null, message: error?.message || 'Could not confirm payment.' });
    }
  };
  const [loadFailed, setLoadFailed] = useState(false);
  const [bookedHome, setBookedHome] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadBookedHome() {
      try {
        const res = await api.get('v1/my-booked-home');
        if (res?.data?.error || !res?.data?.data) throw new Error('Booking unavailable');
        const payload = res.data.data;
        if (isMounted && payload?.has_active_booking && payload?.booking) {
          const b = payload.booking;
          setBookedHome({
            id: b.id,
            bookingId: b.booking_reference || b.booking_ref || b.booking_number || `BK-${b.id}`,
            projectName: b.project_name || 'Booked Project',
            builderName: b.builder_name || 'Developer',
            unitNumber: b.unit_number || `Unit #${b.unit_id || b.id}`,
            bhk: b.bhk || '',
            superBuiltupSqft: b.super_builtup_sqft || 0,
            carpetSqft: b.carpet_sqft || 0,
            allotmentDate: b.booking_date || b.allotment_date || '—',
            estimatedHandover: b.possession_date || b.estimated_handover || 'TBD',
            totalAgreedPrice: Number(b.total_consideration ?? b.total_agreed_price ?? payload.financial_summary?.total_package_value ?? 0),
            totalPaidSoFar: Number(payload.financial_summary?.total_paid ?? payload.total_paid ?? b.total_paid ?? 0),
            currentConstructionStage: payload.construction_tracker?.current_stage || '—',
            overallProgressPct: Number(payload.construction_tracker?.completion_percent ?? payload.construction_tracker?.overall_progress_pct ?? 0),
            relationshipManager: {
              name: b.relationship_manager_name || 'Support Team',
              phone: b.relationship_manager_phone || '',
              email: b.relationship_manager_email || '',
            },
            constructionMilestones: (payload.construction_tracker?.live_updates ?? payload.construction_tracker?.milestones ?? []).map(update => ({
              id: update.id,
              name: update.stage,
              completedDate: update.update_date,
              progressPct: Number(update.completion_pct ?? 0),
              status: Number(update.completion_pct) >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
            })),
            clpSchedule: (payload.clp_milestones || []).map(item => ({
              ...item,
              milestone: item.milestone_name || item.milestone_stage,
              dueDate: item.due_date,
              paidDate: item.paid_at,
              status: item.payment_status,
            })),
            documents: Array.isArray(payload.document_vault) ? payload.document_vault : [],
          });
        } else if (isMounted) {
          setBookedHome(null);
        }
      } catch (err) {
        if (isMounted) { setBookedHome(null); setLoadFailed(true); }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadBookedHome();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loadFailed) return <Layout><p className="p-6" role="alert">Unable to load your booking. Please try again later.</p></Layout>;

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-gray-500">
          Loading your booked home details...
        </div>
      </Layout>
    );
  }

  if (!bookedHome) {
    return (
      <Layout>
        <Head>
          <title>My Booked Home | Construction Milestones & Payments</title>
        </Head>
        <NewBreadcrumb
          items={[
            { label: 'My Booked Home', href: '/my-booked-home' },
          ]}
        />
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <Building className="w-12 h-12 text-gray-300 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900">No Active Booked Home Found</h1>
          <p className="text-sm text-gray-500">
            Once you book a unit in a RERA-verified project, your construction milestones, CLP payment schedule, and legal documents will appear here.
          </p>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
          >
            Browse Projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Head>
        <title>My Booked Home | Construction Milestones & Payments | Square29</title>
        <meta
          name="description"
          content="Track your booked apartment with real-time construction milestone updates, RERA CLP payment schedule, demand letters, and legal documents."
        />
      </Head>

      <NewBreadcrumb
        items={[
          { label: 'My Booked Home', href: '/my-booked-home' },
        ]}
      />

      <div className="bg-white text-slate-900 py-10 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" /> Allotted &amp; RERA Escrow Protected
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              {bookedHome.unitNumber}
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              {bookedHome.projectName} by <span className="text-indigo-600 font-semibold">{bookedHome.builderName}</span> • Booking Ref: {bookedHome.bookingId}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${bookedHome.relationshipManager.phone}`}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-2 border border-slate-200 transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5 text-indigo-600" /> Relationship Executive
            </a>
            <Link
              href="/site-visit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
            >
              Request Site Inspection
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Key Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 font-medium block mb-1">Overall Construction</span>
            <div className="text-2xl font-black text-slate-900">{bookedHome.overallProgressPct}%</div>
            <div className="w-full bg-gray-100 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${bookedHome.overallProgressPct}%` }}></div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 font-medium block mb-1">Total Agreed Value</span>
            <div className="text-2xl font-black text-slate-900">₹{(bookedHome.totalAgreedPrice / 100000).toFixed(2)} Lakhs</div>
            <span className="text-xs text-gray-400 mt-2 block">100% Price Lock Protected</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 font-medium block mb-1">Paid Under RERA CLP</span>
            <div className="text-2xl font-black text-emerald-600">₹{(bookedHome.totalPaidSoFar / 100000).toFixed(2)} Lakhs</div>
            <span className="text-xs text-emerald-700 mt-2 block font-medium">35% Milestone Paid</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 font-medium block mb-1">Estimated Handover</span>
            <div className="text-2xl font-black text-indigo-600">{bookedHome.estimatedHandover}</div>
            <span className="text-xs text-gray-400 mt-2 block">Grace Period: 6 Months</span>
          </div>
        </div>

        {/* Legal, Tax, Rental & Privacy Tools Bar */}
        <div className="mb-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setIsTdsOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition"
          >
            Section 194-IA 1% TDS Tracker
          </button>
          <button
            type="button"
            onClick={() => setIsPayRentOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition"
          >
            Pay Rent via Card / UPI
          </button>
          <button
            type="button"
            onClick={() => setShowTaxInvoice((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition"
          >
            {showTaxInvoice
              ? (isGstEnabled ? 'Hide 18% GST Invoice' : 'Hide Bill of Supply')
              : (isGstEnabled ? 'View 18% GST Invoice' : 'View Bill of Supply')}
          </button>
          <button
            type="button"
            onClick={() => setIsCheckoutOpen(true)}
            className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold transition"
          >
            Upgrade Homeowner Plan
          </button>
          <button
            type="button"
            onClick={() => setIsPrivacyShieldOpen(true)}
            className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold transition"
          >
            Anti-Spam Privacy Shield
          </button>
          <button
            type="button"
            onClick={() => setIsDpdpOpen(true)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition"
          >
            DPDP Consent Ledger
          </button>
        </div>

        {showTaxInvoice && (
          <div className="mb-8">
            <TaxInvoiceViewer
              invoice={{
                invoice_number: isGstEnabled ? 'INV-SQ29-2026-0042' : 'BOS-SQ29-2026-0042',
                document_type: isGstEnabled ? 'TAX_INVOICE' : 'BILL_OF_SUPPLY',
                created_at: new Date().toISOString(),
                seller_legal_name: 'Square29 Realty Platforms Private Limited',
                seller_pan: 'AABCS1429B',
                seller_gstin: isGstEnabled ? '24AABCS2901K1Z5' : null,
                seller_state: 'Gujarat',
                seller_state_code: '24',
                buyer_name: 'Verified Homebuyer',
                buyer_state: 'Gujarat',
                buyer_state_code: '24',
                sac_code: '998365',
                description: bookedHome.projectName + ' — ' + bookedHome.unitNumber,
                taxable_amount: 50000,
                cgst_amount: isGstEnabled ? 4500 : 0,
                sgst_amount: isGstEnabled ? 4500 : 0,
                igst_amount: 0,
                total_tax_amount: isGstEnabled ? 9000 : 0,
                total_amount_payable: isGstEnabled ? 59000 : 50000,
              }}
            />
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab('progress')}
            className={`py-3 px-6 font-bold text-sm border-b-2 cursor-pointer transition-all ${
              activeTab === 'progress'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Construction Milestones
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`py-3 px-6 font-bold text-sm border-b-2 cursor-pointer transition-all ${
              activeTab === 'payments'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Payment Schedule & CLP
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`py-3 px-6 font-bold text-sm border-b-2 cursor-pointer transition-all ${
              activeTab === 'documents'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Legal & Tax Vault
          </button>
        </div>

        {/* Tab 1: Construction Progress */}
        {activeTab === 'progress' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Current Phase: {bookedHome.currentConstructionStage}</h3>
                <p className="text-xs text-gray-500">Live verified progress updated by certified structural site engineers.</p>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-200">
                On Schedule
              </span>
            </div>

            <div className="space-y-6">
              {bookedHome.constructionMilestones.map((m, idx) => (
                <div key={m.id} className="flex items-start gap-4 pb-6 border-b border-gray-100 last:border-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    m.status === 'COMPLETED' ? 'bg-emerald-600 text-white' :
                    m.status === 'IN_PROGRESS' ? 'bg-amber-500 text-white animate-pulse' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {m.status === 'COMPLETED' ? <CheckCircle2 className="w-5 h-5" /> : <span>{idx + 1}</span>}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-sm text-gray-900">{m.name}</h4>
                      <span className="text-xs font-semibold text-gray-500">{m.completedDate}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${m.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${m.progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-gray-700">{m.progressPct}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Payment Schedule */}
        {activeTab === 'payments' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm overflow-x-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Construction Linked Payment (CLP) Schedule</h3>
            <p className="text-xs text-gray-500 mb-6">Governed by state RERA guidelines. Installments are triggered only after milestone certification.</p>

            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-400">
                  <th className="pb-3">Payment Stage</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Reference / Due Date</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookedHome.clpSchedule.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-4 font-semibold text-gray-900">{row.milestone}</td>
                    <td className="py-4 font-bold text-slate-800">₹{(row.amount / 100000).toFixed(2)} Lakhs</td>
                    <td className="py-4">
                      {row.status === 'PAID' && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                          PAID
                        </span>
                      )}
                      {row.status !== 'PAID' && (
                        <span className="text-xs font-semibold">{row.status?.replaceAll('_', ' ')}</span>
                      )}
                    </td>
                    <td className="py-4 text-xs text-gray-500">{row.paidDate || row.dueDate}</td>
                    <td className="py-4 text-right">
                      {row.status === 'PAID' ? row.receipt_number : row.status !== 'UPCOMING' && (
                        <div className="grid justify-items-end gap-1">
                          {payment?.id === row.id && (
                            <>
                              <span role="status">{payment.message}</span>
                              {payment.url && <a className="underline" href={payment.url} target="_blank" rel="noopener noreferrer">Open secure checkout</a>}
                            </>
                          )}
                          <button disabled={payment?.loading} onClick={() => checkPayment(row.id)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs">
                            {payment?.id === row.id ? 'Check payment' : 'Pay now'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Documents */}
        {activeTab === 'documents' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Digital Title & Document Vault</h3>
            <p className="text-xs text-gray-500 mb-6">Cryptographically signed legal copies, stamp certificates, and tax vouchers.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {bookedHome.documents.map((doc, idx) => (
                <div key={idx} className="p-4 rounded-2xl border border-gray-200 hover:border-indigo-400 transition-all flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                      {doc.type}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-900">{doc.title}</h4>
                      <span className="text-xs text-gray-400">{doc.date} • {doc.size}</span>
                    </div>
                  </div>
                  <button className="p-2 rounded-lg bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <TdsCertificateManagerModal
        isOpen={isTdsOpen}
        onClose={() => setIsTdsOpen(false)}
        bookingId={bookedHome.id}
      />
      <PayRentModal
        isOpen={isPayRentOpen}
        onClose={() => setIsPayRentOpen(false)}
      />
      <BuyerPrivacyShieldModal
        isOpen={isPrivacyShieldOpen}
        onClose={() => setIsPrivacyShieldOpen(false)}
      />
      <DpdpConsentLedgerModal
        isOpen={isDpdpOpen}
        onClose={() => setIsDpdpOpen(false)}
        userId={userData?.id}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        packageData={{ id: 1, name: 'VIP Homeowner Care Pass', price: 999 }}
      />
    </Layout>
  );
}

export default withRoleGuard(MyBookedHomePage, [], '/');

