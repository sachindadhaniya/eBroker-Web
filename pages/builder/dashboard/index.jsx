"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderLayout from "@/components/builder-layout/BuilderLayout";
import BuilderDashboard from "@/components/builder/BuilderDashboard";

const BuilderDashboardIndexPage = () => {
  return (
    <div>
      <MetaData
        title="Builder Enterprise Portal | Square29"
        description="Master portfolio management, towers, units, CLP payment plans, and developer team RBAC."
        keywords="builder dashboard, developer portal, RERA project management, inventory matrix, CLP schedule"
        pageName="builder-dashboard"
      />
      <BuilderLayout>
        <BuilderDashboard />
      </BuilderLayout>
    </div>
  );
};

export default BuilderDashboardIndexPage;
