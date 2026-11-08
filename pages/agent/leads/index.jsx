"use client";
import Layout from "@/components/agent-layout/VerticleLayout";
import PortalLeadDesk from "@/components/portal/PortalLeadDesk";
export default function Page() {
  return (
    <Layout>
      <PortalLeadDesk role="agent" />
    </Layout>
  );
}
