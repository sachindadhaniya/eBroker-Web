"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamfloorplansPage() {
  return (
    <div>
      <MetaData
        title="Floor Plans & Unit Specs | Square29 Builder Team"
        description="Floor Plans & Unit Specs for site sales and field operations."
        pageName="builder-team-floor-plans"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="floor-plans" />
      </BuilderTeamLayout>
    </div>
  );
}