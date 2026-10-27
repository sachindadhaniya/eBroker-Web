import React from "react";
import MetaData from "@/components/meta/MetaData";
import Layout from "@/components/layout/Layout";
import OwnerDashboard from "@/components/owner/OwnerDashboard";

const OwnerDashboardPage = () => {
  return (
    <Layout>
      <MetaData
        title="Owner Dashboard - 2 Free Listings & Resale Management"
        description="Manage your free resale and rental properties with zero brokerage on eBroker."
        keywords="owner dashboard, free property listing, zero brokerage resale, post flat free"
        pageName="owner-dashboard"
      />
      <div className="min-h-screen bg-slate-50/60 dark:bg-gray-950">
        <OwnerDashboard />
      </div>
    </Layout>
  );
};

export default OwnerDashboardPage;
