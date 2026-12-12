import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import BookingConversionWizard from '../../../src/components/builder/BookingConversionWizard';
import withRoleGuard from '@/hooks/withRoleGuard';
import { Building, ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function NewBookingPage() {
  const router = useRouter();
  const { unit_id, unit_number, bhk_type, carpet_area_sqft, tower_name, floor_number, base_price, builder_id, project_id } = router.query;

  const hasUnit = Boolean(unit_id);
  const selectedUnit = hasUnit
    ? {
        id: Number(unit_id),
        unit_number: unit_number || `Unit #${unit_id}`,
        bhk_type: bhk_type || '',
        carpet_area_sqft: Number(carpet_area_sqft || 0),
        tower_name: tower_name || '',
        floor_number: Number(floor_number || 0),
        base_price: Number(base_price || 0),
        floor_rise_charge: 0,
        plc_charge: 0,
        parking_charge: 0,
        clubhouse_charge: 0,
        other_charges: 0,
      }
    : null;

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

          {selectedUnit ? (
            <BookingConversionWizard
              unit={selectedUnit}
              builderId={builder_id ? Number(builder_id) : undefined}
              projectId={project_id ? Number(project_id) : undefined}
              onCancel={() => window.history.back()}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-3">
              <Building className="w-8 h-8 text-gray-400 mx-auto" />
              <h2 className="text-base font-bold text-gray-900">No Unit Selected for Booking</h2>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Select an available unit from the Builder Inventory Matrix to start a RERA-compliant booking conversion.
              </p>
              <Link
                href="/builder/matrix"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
              >
                Open Inventory Matrix
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default withRoleGuard(
  NewBookingPage,
  ['builder', 'builder_team', 'developer', 'agency', 'agent', 'admin'],
  '/'
);
