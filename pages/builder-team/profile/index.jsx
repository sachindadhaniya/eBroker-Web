"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamprofilePage() {
  return (
    <div>
      <MetaData
        title="Executive Profile | Square29 Builder Team"
        description="Executive Profile for site sales and field operations."
        pageName="builder-team-profile"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="profile" />
      </BuilderTeamLayout>
    </div>
  );
}