"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeamprojectsPage() {
  return (
    <div>
      <MetaData
        title="Assigned Site Projects | Square29 Builder Team"
        description="Assigned Site Projects for site sales and field operations."
        pageName="builder-team-projects"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="projects" />
      </BuilderTeamLayout>
    </div>
  );
}