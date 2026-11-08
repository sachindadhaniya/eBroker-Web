"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamfollowupsPage() {
  return (
    <div>
      <MetaData
        title="Lead Follow-up Reminders | Square29 Builder Team"
        description="Lead Follow-up Reminders for site sales and field operations."
        pageName="builder-team-followups"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="followups" />
      </BuilderTeamLayout>
    </div>
  );
}