"use client";
import React, { useState } from "react";
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar";
import BuilderTeamSidebar from "./BuilderTeamSidebar";
import BuilderTeamHeader from "./BuilderTeamHeader";
import withRoleGuard from "@/hooks/withRoleGuard";

function BuilderTeamLayout({ children }) {
  const [isMobile, setIsMobile] = useState(false);

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-background text-foreground w-full font-sans">
        <Sidebar
          side="left"
          variant="sidebar"
          collapsible="icon"
          className="border-e border-border bg-card flex-shrink-0"
        >
          <BuilderTeamSidebar isMobile={isMobile} />
        </Sidebar>

        <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-hidden bg-background">
          <header className="flex-shrink-0 relative z-50">
            <BuilderTeamHeader isMobile={isMobile} />
          </header>

          <main className="flex-1 overflow-y-auto bg-background relative p-4 sm:p-6 lg:p-7">
            <div className="max-w-7xl mx-auto w-full">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default withRoleGuard(
  BuilderTeamLayout,
  ["builder_team", "builder", "developer", "admin"],
  "/"
);

