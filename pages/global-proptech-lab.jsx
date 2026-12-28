'use client';

import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import GeoMediaAndArScannerPanel from '../src/components/phase3/GeoMediaAndArScannerPanel';
import SunlightVastuAndSmartTourPanel from '../src/components/phase3/SunlightVastuAndSmartTourPanel';
import GlobalComplianceAndWhiteLabelPanel from '../src/components/phase3/GlobalComplianceAndWhiteLabelPanel';

export default function GlobalPropTechLabPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('spatial');

  useEffect(() => {
    const qTab = router?.query?.tab;
    if (qTab === 'spatial' || qTab === 'sun_iot' || qTab === 'global') {
      setActiveTab(qTab);
    }
  }, [router?.query?.tab]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Head>
        <title>Global PropTech Lab (Phase 3) | Square29</title>
      </Head>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">Phase 3 Global Uniqueness &amp; Scale</span>
            <h1 className="text-2xl md:text-3xl font-black mt-1">Geo-Trust, AR Blueprints, Smart Tours &amp; Multi-Country SaaS</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'spatial', label: 'Geo Verify & AR 3D' },
              { id: 'sun_iot', label: 'Sunlight, Vastu & Smart Locks' },
              { id: 'global', label: 'Global Tax Packs & White-Label' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === t.id ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'spatial' && <GeoMediaAndArScannerPanel />}
        {activeTab === 'sun_iot' && <SunlightVastuAndSmartTourPanel />}
        {activeTab === 'global' && <GlobalComplianceAndWhiteLabelPanel />}
      </main>
    </div>
  );
}
