import React from "react";
import MetaData from "@/components/meta/MetaData";
import Layout from "@/components/layout/Layout";
import OwnerDashboard from "@/components/owner/OwnerDashboard";
import withRoleGuard from "@/hooks/withRoleGuard";

const OwnerDashboardPage = () => {
  const brand = process.env.NEXT_PUBLIC_APPLICATION_NAME || process.env.NEXT_PUBLIC_APP_NAME || "Square29";
  return (
    <Layout>
      <MetaData
        title={`Owner Dashboard - ${brand}`}
        description={`Manage your resale and rental properties on ${brand}.`}
        keywords="owner dashboard, free property listing, zero brokerage resale, post flat free"
        pageName="owner-dashboard"
      />
      <div className="min-h-screen bg-slate-50/60 dark:bg-gray-950">
        <OwnerDashboard />
      </div>
    </Layout>
  );
};

export default withRoleGuard(OwnerDashboardPage, ["owner", "admin"], "/");
