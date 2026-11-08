"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeammatrixPage() {
  return (
    <div>
      <MetaData
        title="Tower Stack Unit Matrix | Square29 Builder Team"
        description="Tower Stack Unit Matrix for site sales and field operations."
        pageName="builder-team-matrix"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="matrix" />
      </BuilderTeamLayout>
    </div>
  );
}