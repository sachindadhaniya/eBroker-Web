"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamvisitsPage() {
  return (
    <div>
      <MetaData
        title="Today's Scheduled Site Visits Queue | Square29 Builder Team"
        description="Today's Scheduled Site Visits Queue for site sales and field operations."
        pageName="builder-team-visits"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="visits" />
      </BuilderTeamLayout>
    </div>
  );
}