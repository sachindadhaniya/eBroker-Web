'use client';

import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import AiLegalAuditorModal from '../src/components/legal/AiLegalAuditorModal';
import NegotiationOfferRoomModal from '../src/components/negotiation/NegotiationOfferRoomModal';
import InstantPreApprovalAndEscrowPanel from '../src/components/fintech/InstantPreApprovalAndEscrowPanel';

export default function AiFintechHubPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('legal');

  useEffect(() => {
    const qTab = router?.query?.tab;
    if (qTab === 'legal' || qTab === 'negotiation' || qTab === 'fintech') {
      setActiveTab(qTab);
    }
  }, [router?.query?.tab]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Head>
        <title>AI &amp; Fintech Moats Hub | Square29</title>
      </Head>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Phase 2 AI &amp; Fintech Engines</span>
            <h1 className="text-2xl md:text-3xl font-black mt-1">Legal Auditor, Live Offer Rooms &amp; 90s Pre-Approval</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'legal', label: 'AI Legal Auditor' },
              { id: 'negotiation', label: 'Offer Negotiation Room' },
              { id: 'fintech', label: '90s Loan & 1% TDS Split' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === t.id ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'legal' && <AiLegalAuditorModal embedded />}
        {activeTab === 'negotiation' && <NegotiationOfferRoomModal embedded />}
        {activeTab === 'fintech' && <InstantPreApprovalAndEscrowPanel />}
      </main>
    </div>
  );
}
