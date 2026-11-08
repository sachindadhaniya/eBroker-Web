"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamchatPage() {
  return (
    <div>
      <MetaData
        title="Site Sales & Team Chat | Square29 Builder Team"
        description="Site Sales & Team Chat for site sales and field operations."
        pageName="builder-team-chat"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="chat" />
      </BuilderTeamLayout>
    </div>
  );
}