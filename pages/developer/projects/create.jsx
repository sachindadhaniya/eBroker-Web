import React from 'react';
import MetaData from '@/components/meta/MetaData';
import dynamic from 'next/dynamic';
import Layout from '@/components/layout/Layout';

const BuilderProjectWizard = dynamic(
  () => import('@/components/builder/BuilderProjectWizard'),
  { ssr: false }
);

export default function CreateBuilderProjectPage() {
  return (
    <Layout>
      <MetaData
        title="10-Step Builder Project Wizard | eBroker Builder Portal"
        description="Create and publish RERA-compliant builder projects with master layout plans, brochures, scannable QR compliance and construction milestone tracking."
        keywords="builder project creation, rera qr, clp payment plan, construction tracker"
        pageName="/developer/projects/create"
      />
      <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6">
        <BuilderProjectWizard />
      </div>
    </Layout>
  );
}
