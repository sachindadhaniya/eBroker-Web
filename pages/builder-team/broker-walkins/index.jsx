"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeambrokerwalkinsPage() {
  return (
    <div>
      <MetaData
        title="Channel Partner Broker Walk-ins | Square29 Builder Team"
        description="Channel Partner Broker Walk-ins for site sales and field operations."
        pageName="builder-team-broker-walkins"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="broker-walkins" />
      </BuilderTeamLayout>
    </div>
  );
}