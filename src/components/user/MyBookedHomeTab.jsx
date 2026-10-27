import React, { useState, useEffect } from 'react';

export default function MyBookedHomeTab({ customerId = 1 }) {
    const [activeTab, setActiveTab] = useState('construction');
    const [loading, setLoading] = useState(false);
    const [portalData, setPortalData] = useState({
        has_active_booking: true,
        booking: {
            id: 101,
            booking_reference: 'BKG-2026-X8910',
            unit_number: 'Tower B - Unit 1402',
            applicant_name: 'Aditya Sharma',
            booking_date: '2026-03-15',
            possession_date: '2027-12-31',
            status: 'CONFIRMED',
            total_consideration: 9500000,
        },
        financial_summary: {
            total_package_value: 9500000,
            total_paid: 2850000,
            total_due: 6650000,
            overdue_amount: 0,
            next_due_date: '2026-11-15',
        },
        construction_tracker: {
            current_stage: '14th Floor Slab Casting',
            completion_percent: 62,
            live_updates: [
                {
                    id: 1,
                    title: '14th Floor Slab Casting in Progress',
                    stage: 'SLAB_WORK',
                    completion_pct: 62,
                    photo_urls: ['/images/construction_slab_14.jpg'],
                    update_date: '2026-10-20',
                    notes: 'Concrete pouring completed for Tower B high-rise block.',
                },
                {
                    id: 2,
                    title: 'Plumbing & Electrical Conduit Line Fitting',
                    stage: 'BRICKWORK',
                    completion_pct: 55,
                    photo_urls: ['/images/construction_plumbing.jpg'],
                    update_date: '2026-09-28',
                    notes: 'Completed up to 10th floor internal partitions.',
                }
            ]
        },
        clp_milestones: [
            {
                id: 1,
                milestone_name: 'Booking Advance Token (10%)',
                milestone_stage: 'BOOKING',
                percentage: 10,
                amount: 950000,
                amount_paid: 950000,
                due_date: '2026-03-15',
                payment_status: 'PAID',
                receipt_number: 'RCP-2026-0941',
                payment_receipt_url: '/receipts/RCP-2026-0941.pdf'
            },
            {
                id: 2,
                milestone_name: 'Completion of Plinth Level (15%)',
                milestone_stage: 'PLINTH',
                percentage: 15,
                amount: 1425000,
                amount_paid: 1425000,
                due_date: '2026-06-30',
                payment_status: 'PAID',
                receipt_number: 'RCP-2026-1892',
                payment_receipt_url: '/receipts/RCP-2026-1892.pdf'
            },
            {
                id: 3,
                milestone_name: 'Casting of 10th Floor Slab (10%)',
                milestone_stage: 'SLAB_WORK',
                percentage: 10,
                amount: 950000,
                amount_paid: 475000,
                due_date: '2026-11-15',
                payment_status: 'PARTIALLY_PAID',
                receipt_number: null,
                payment_receipt_url: null
            },
            {
                id: 4,
                milestone_name: 'On Brickwork & Internal Plaster (15%)',
                milestone_stage: 'BRICKWORK',
                percentage: 15,
                amount: 1425000,
                amount_paid: 0,
                due_date: '2027-03-31',
                payment_status: 'PENDING',
                receipt_number: null,
                payment_receipt_url: null
            },
            {
                id: 5,
                milestone_name: 'Key Handover & Possession (5%)',
                milestone_stage: 'POSSESSION',
                percentage: 5,
                amount: 475000,
                amount_paid: 0,
                due_date: '2027-12-31',
                payment_status: 'PENDING',
                receipt_number: null,
                payment_receipt_url: null
            }
        ],
        document_vault: [
            { id: 1, title: 'Official Unit Allotment Letter', doc_type: 'ALLOTMENT_LETTER', file_size_kb: 840, verified_at: '2026-03-18' },
            { id: 2, title: 'Standard All-Inclusive Cost Sheet', doc_type: 'COST_SHEET', file_size_kb: 420, verified_at: '2026-03-15' },
            { id: 3, title: 'Registered Agreement for Sale (B-Copy)', doc_type: 'SALE_AGREEMENT', file_size_kb: 3420, verified_at: '2026-04-10' },
            { id: 4, title: 'State RERA Compliance Disclosure Certificate', doc_type: 'RERA_DECLARATION', file_size_kb: 1150, verified_at: '2026-03-10' }
        ]
    });

    const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden my-6">
            {/* Header Badge & Hero */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-500/30">
                            Active Booking Verified
                        </span>
                        <span className="text-xs text-slate-400 font-mono">Ref: {portalData.booking?.booking_reference}</span>
                    </div>
                    <h2 className="text-2xl font-bold mt-1 text-white tracking-tight">
                        {portalData.booking?.unit_number}
                    </h2>
                    <p className="text-sm text-slate-300">
                        Allotted to: <span className="font-semibold text-white">{portalData.booking?.applicant_name}</span> • Target Possession: <span className="text-amber-300 font-medium">{portalData.booking?.possession_date}</span>
                    </p>
                </div>

                {/* Financial Summary Pill */}
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 text-right min-w-[200px]">
                    <span className="text-xs text-slate-300 block">Total Paid So Far</span>
                    <span className="text-xl font-bold text-emerald-400 block">
                        {formatINR(portalData.financial_summary?.total_paid)}
                    </span>
                    <span className="text-xs text-slate-400">
                        of {formatINR(portalData.financial_summary?.total_package_value)} total
                    </span>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-6">
                <button
                    onClick={() => setActiveTab('construction')}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 ${
                        activeTab === 'construction'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    🏗️ Construction Progress ({portalData.construction_tracker?.completion_percent}%)
                </button>
                <button
                    onClick={() => setActiveTab('clp')}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 ${
                        activeTab === 'clp'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    💰 Construction-Linked Payments (CLP)
                </button>
                <button
                    onClick={() => setActiveTab('vault')}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 ${
                        activeTab === 'vault'
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    📁 Document Vault ({portalData.document_vault?.length})
                </button>
            </div>

            {/* Tab Contents */}
            <div className="p-6">
                {/* 1. Construction Progress Tab */}
                {activeTab === 'construction' && (
                    <div className="space-y-6">
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-semibold text-slate-700">
                                    Current Stage: <span className="text-indigo-600 font-bold">{portalData.construction_tracker?.current_stage}</span>
                                </span>
                                <span className="text-sm font-bold text-slate-900">
                                    {portalData.construction_tracker?.completion_percent}% Complete
                                </span>
                            </div>
                            <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${portalData.construction_tracker?.completion_percent}%` }}
                                />
                            </div>
                        </div>

                        <h4 className="text-base font-bold text-slate-800">📸 Verified On-Site Construction Updates</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {portalData.construction_tracker?.live_updates.map((update) => (
                                <div key={update.id} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded">
                                            {update.stage}
                                        </span>
                                        <span className="text-xs text-slate-400">{update.update_date}</span>
                                    </div>
                                    <h5 className="font-semibold text-slate-900 text-sm mb-1">{update.title}</h5>
                                    <p className="text-xs text-slate-600 mb-3">{update.notes}</p>
                                    <div className="bg-slate-100 rounded-lg p-2 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                                        <span>📷 Site Inspection Photo Verified</span>
                                        <span className="font-semibold text-indigo-600 cursor-pointer hover:underline">View HD Photo</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 2. CLP Payments Tab */}
                {activeTab === 'clp' && (
                    <div className="space-y-6">
                        {portalData.financial_summary?.next_due_date && (
                            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                                <div>
                                    <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">Upcoming Installment Due</span>
                                    <span className="text-sm font-semibold text-slate-900">
                                        Next milestone payment due on <strong className="text-amber-900">{portalData.financial_summary?.next_due_date}</strong>
                                    </span>
                                </div>
                                <button className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow">
                                    Pay Online via UPI / NetBanking
                                </button>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr className="bg-slate-100 text-slate-700 text-xs font-semibold">
                                        <th className="p-3 rounded-l-lg">Milestone Name</th>
                                        <th className="p-3">Percentage</th>
                                        <th className="p-3">Demanded</th>
                                        <th className="p-3">Paid Amount</th>
                                        <th className="p-3">Due Date</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3 rounded-r-lg text-right">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {portalData.clp_milestones.map((milestone) => (
                                        <tr key={milestone.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="p-3 font-medium text-slate-900">{milestone.milestone_name}</td>
                                            <td className="p-3 text-slate-600">{milestone.percentage}%</td>
                                            <td className="p-3 font-semibold text-slate-900">{formatINR(milestone.amount)}</td>
                                            <td className="p-3 text-emerald-600 font-semibold">{formatINR(milestone.amount_paid)}</td>
                                            <td className="p-3 text-slate-500 text-xs">{milestone.due_date}</td>
                                            <td className="p-3">
                                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                                    milestone.payment_status === 'PAID'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : milestone.payment_status === 'PARTIALLY_PAID'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-slate-100 text-slate-700'
                                                }`}>
                                                    {milestone.payment_status}
                                                </span>
                                            </td>
                                            <td className="p-3 text-right">
                                                {milestone.payment_receipt_url ? (
                                                    <a
                                                        href={milestone.payment_receipt_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold underline"
                                                    >
                                                        Receipt #{milestone.receipt_number}
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-slate-400">Pending Payment</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 3. Document Vault Tab */}
                {activeTab === 'vault' && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="text-base font-bold text-slate-800">🔒 Official Buyer Document Vault</h4>
                            <span className="text-xs text-slate-500">Tamper-Proof Digital Storage</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {portalData.document_vault.map((doc) => (
                                <div key={doc.id} className="border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:border-indigo-300 hover:shadow-sm transition-all bg-white">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                            PDF
                                        </div>
                                        <div>
                                            <h5 className="font-semibold text-slate-900 text-sm">{doc.title}</h5>
                                            <span className="text-xs text-slate-400">
                                                {doc.file_size_kb} KB • Verified on {doc.verified_at}
                                            </span>
                                        </div>
                                    </div>
                                    <button className="text-xs font-semibold text-indigo-600 hover:bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg transition-colors">
                                        Download
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
