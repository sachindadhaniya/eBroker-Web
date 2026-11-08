"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamDashboardIndexPage() {
  return (
    <div>
      <MetaData
        title="Builder Team & Site Operations | Square29"
        description="Assigned site inventory, tower stack unit holds, gate-pass QR check-in, and team lead CRM."
        keywords="builder team, site operations, gate-pass check-in, unit stack matrix, site sales"
        pageName="builder-team-dashboard"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="all" />
      </BuilderTeamLayout>
    </div>
  );
}
