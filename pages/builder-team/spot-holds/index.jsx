"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamspotholdsPage() {
  return (
    <div>
      <MetaData
        title="Spot Unit Holding Desk | Square29 Builder Team"
        description="Spot Unit Holding Desk for site sales and field operations."
        pageName="builder-team-spot-holds"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="spot-holds" />
      </BuilderTeamLayout>
    </div>
  );
}