"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamleadsPage() {
  return (
    <div>
      <MetaData
        title="Assigned Buyer Leads CRM | Square29 Builder Team"
        description="Assigned Buyer Leads CRM for site sales and field operations."
        pageName="builder-team-leads"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="leads" />
      </BuilderTeamLayout>
    </div>
  );
}