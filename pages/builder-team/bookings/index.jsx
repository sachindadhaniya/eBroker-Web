"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import BuilderTeamLayout from "@/components/builder-team-layout/BuilderTeamLayout";
import BuilderTeamDashboard from "@/components/portal/BuilderTeamDashboard";

export default function BuilderTeambookingsPage() {
  return (
    <div>
      <MetaData
        title="Client Bookings Desk | Square29 Builder Team"
        description="Client Bookings Desk for site sales and field operations."
        pageName="builder-team-bookings"
      />
      <BuilderTeamLayout>
        <BuilderTeamDashboard activeView="bookings" />
      </BuilderTeamLayout>
    </div>
  );
}