"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamscannerPage() {
  return (
    <div>
      <MetaData
        title="Gate-Pass QR Scanner & PIN Check-in | Square29 Builder Team"
        description="Gate-Pass QR Scanner & PIN Check-in for site sales and field operations."
        pageName="builder-team-scanner"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="scanner" />
      </BuilderTeamLayout>
    </div>
  );
}