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
        <div className="my-6 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            {/* Header Badge & Hero */}
            <div className="flex flex-col items-start justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white md:flex-row md:items-center">
                <div>
                    <div className="flex items-center gap-3">
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                            Active Booking Verified
                        </span>
                        <span className="font-mono text-xs text-slate-400">Ref: {portalData.booking?.booking_reference}</span>
                    </div>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
                        {portalData.booking?.unit_number}
                    </h2>
                    <p className="text-sm text-slate-300">
                        Allotted to: <span className="font-semibold text-white">{portalData.booking?.applicant_name}</span> • Target Possession: <span className="font-medium text-amber-300">{portalData.booking?.possession_date}</span>
                    </p>
                </div>

                {/* Financial Summary Pill */}
                <div className="min-w-[200px] rounded-xl border border-white/10 bg-white/10 p-3 text-end backdrop-blur-md">
                    <span className="block text-xs text-slate-300">Total Paid So Far</span>
                    <span className="block text-xl font-bold text-emerald-400">
                        {formatINR(portalData.financial_summary?.total_paid)}
                    </span>
                    <span className="text-xs text-slate-400">
                        of {formatINR(portalData.financial_summary?.total_package_value)} total
                    </span>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-6 overflow-x-auto border-b border-border bg-muted/40 px-6 pt-3">
                <button
                    onClick={() => setActiveTab('construction')}
                    className={`whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === 'construction'
                            ? 'primaryBorderColor primaryColor'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    🏗️ Construction Progress ({portalData.construction_tracker?.completion_percent}%)
                </button>
                <button
                    onClick={() => setActiveTab('clp')}
                    className={`whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === 'clp'
                            ? 'primaryBorderColor primaryColor'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    💰 Construction-Linked Payments (CLP)
                </button>
                <button
                    onClick={() => setActiveTab('vault')}
                    className={`whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === 'vault'
                            ? 'primaryBorderColor primaryColor'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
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
                        <div className="rounded-xl border border-border bg-muted/40 p-4">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-sm font-semibold text-foreground">
                                    Current Stage: <span className="primaryColor font-bold">{portalData.construction_tracker?.current_stage}</span>
                                </span>
                                <span className="text-sm font-bold text-foreground">
                                    {portalData.construction_tracker?.completion_percent}% Complete
                                </span>
                            </div>
                            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                                    style={{ width: `${portalData.construction_tracker?.completion_percent}%` }}
                                />
                            </div>
                        </div>

                        <h4 className="text-base font-bold text-foreground">📸 Verified On-Site Construction Updates</h4>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {portalData.construction_tracker?.live_updates.map((update) => (
                                <div key={update.id} className="rounded-xl border border-border bg-card p-4 shadow-soft-xs transition-shadow hover:shadow-card">
                                    <div className="mb-2 flex items-start justify-between">
                                        <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                                            {update.stage}
                                        </span>
                                        <span className="text-xs text-muted-foreground">{update.update_date}</span>
                                    </div>
                                    <h5 className="mb-1 text-sm font-semibold text-foreground">{update.title}</h5>
                                    <p className="mb-3 text-xs text-muted-foreground">{update.notes}</p>
                                    <div className="flex items-center justify-center gap-2 rounded-lg bg-muted/60 p-2 text-center text-xs text-muted-foreground">
                                        <span>📷 Site Inspection Photo Verified</span>
                                        <span className="primaryColor cursor-pointer font-semibold hover:underline">View HD Photo</span>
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
                            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 md:flex-row md:items-center">
                                <div>
                                    <span className="block text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Upcoming Installment Due</span>
                                    <span className="text-sm font-semibold text-foreground">
                                        Next milestone payment due on <strong className="text-amber-800 dark:text-amber-300">{portalData.financial_summary?.next_due_date}</strong>
                                    </span>
                                </div>
                                <button className="primaryBg rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-soft-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    Pay Online via UPI / NetBanking
                                </button>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-start text-sm">
                                <thead>
                                    <tr className="bg-muted/60 text-xs font-semibold text-muted-foreground">
                                        <th className="rounded-s-lg p-3">Milestone Name</th>
                                        <th className="p-3">Percentage</th>
                                        <th className="p-3">Demanded</th>
                                        <th className="p-3">Paid Amount</th>
                                        <th className="p-3">Due Date</th>
                                        <th className="p-3">Status</th>
                                        <th className="rounded-e-lg p-3 text-end">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {portalData.clp_milestones.map((milestone) => (
                                        <tr key={milestone.id} className="transition-colors hover:bg-muted/40">
                                            <td className="p-3 font-medium text-foreground">{milestone.milestone_name}</td>
                                            <td className="p-3 text-muted-foreground">{milestone.percentage}%</td>
                                            <td className="p-3 font-semibold text-foreground">{formatINR(milestone.amount)}</td>
                                            <td className="p-3 font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(milestone.amount_paid)}</td>
                                            <td className="p-3 text-xs text-muted-foreground">{milestone.due_date}</td>
                                            <td className="p-3">
                                                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                                    milestone.payment_status === 'PAID'
                                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                                        : milestone.payment_status === 'PARTIALLY_PAID'
                                                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}>
                                                    {milestone.payment_status}
                                                </span>
                                            </td>
                                            <td className="p-3 text-end">
                                                {milestone.payment_receipt_url ? (
                                                    <a
                                                        href={milestone.payment_receipt_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="primaryColor text-xs font-semibold underline hover:opacity-80"
                                                    >
                                                        Receipt #{milestone.receipt_number}
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">Pending Payment</span>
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
                        <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-base font-bold text-foreground">🔒 Official Buyer Document Vault</h4>
                            <span className="text-xs text-muted-foreground">Tamper-Proof Digital Storage</span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {portalData.document_vault.map((doc) => (
                                <div key={doc.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-soft-xs">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                                            PDF
                                        </div>
                                        <div>
                                            <h5 className="text-sm font-semibold text-foreground">{doc.title}</h5>
                                            <span className="text-xs text-muted-foreground">
                                                {doc.file_size_kb} KB • Verified on {doc.verified_at}
                                            </span>
                                        </div>
                                    </div>
                                    <button className="primaryColor rounded-xl border border-border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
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
