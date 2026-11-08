"use client";
import React from 'react';
import MetaData from '@/components/meta/MetaData';
import dynamic from 'next/dynamic';

const AgencyLayout = dynamic(() => import('@/components/agency-layout/AgencyLayout'), { ssr: false });
const AgencyDashboard = dynamic(() => import('@/components/agency/AgencyDashboard'), { ssr: false });

export default function AgencyDashboardIndexPage() {
  return (
    <div>
      <MetaData
        title="Agency Enterprise Portal | Square29"
        description="Manage pooled listing quota, agent fleet roster, branch offices, and agency-level CRM leads."
        keywords="agency dashboard, brokerage fleet, pooled quota, B2B MLS co-broking"
        pageName="agency-dashboard"
      />
      <AgencyLayout>
        <AgencyDashboard />
      </AgencyLayout>
    </div>
  );
}
