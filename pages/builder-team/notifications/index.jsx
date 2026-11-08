"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamnotificationsPage() {
  return (
    <div>
      <MetaData
        title="Team Notifications | Square29 Builder Team"
        description="Team Notifications for site sales and field operations."
        pageName="builder-team-notifications"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="notifications" />
      </BuilderTeamLayout>
    </div>
  );
}