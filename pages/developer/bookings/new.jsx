import React, { useState } from 'react';
import Head from 'next/head';
import BookingConversionWizard from '../../../src/components/builder/BookingConversionWizard';
import { Building, ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewBookingPage() {
  const [selectedUnit, setSelectedUnit] = useState({
    id: 101,
    unit_number: 'A-1204',
    bhk_type: '3 BHK Luxury Sky Residence',
    carpet_area_sqft: 1450,
    tower_name: 'Tower A - Signature Heights',
    floor_number: 12,
    base_price: 8500000,
    floor_rise_charge: 180000,
    plc_charge: 250000,
    parking_charge: 350000,
    clubhouse_charge: 150000,
    other_charges: 120000,
  });

  return (
    <>
      <Head>
        <title>New Unit Booking & RERA CLP Conversion | eBroker Developer</title>
        <meta name="description" content="Unit booking conversion wizard with RERA 10% advance limit guardrail and automated Construction Linked Payment (CLP) milestones." />
      </Head>

      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/developer/crm"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to CRM Pipeline
            </Link>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100/70 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> RERA Section 13(1) Protected
            </div>
          </div>

          <BookingConversionWizard
            unit={selectedUnit}
            builderId={1}
            projectId={1}
            onCancel={() => window.history.back()}
          />
        </div>
      </div>
    </>
  );
}
