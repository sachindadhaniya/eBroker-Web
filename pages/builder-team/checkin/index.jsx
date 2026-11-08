"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamcheckinPage() {
  return (
    <div>
      <MetaData
        title="Gate-Pass Check-In Verification | Square29 Builder Team"
        description="Gate-Pass Check-In Verification for site sales and field operations."
        pageName="builder-team-checkin"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="checkin" />
      </BuilderTeamLayout>
    </div>
  );
}