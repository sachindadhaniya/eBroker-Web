"use client";
import Layout from "@/components/builder-layout/BuilderLayout";
import PortalLeadDesk from "@/components/portal/PortalLeadDesk";
export default function Page() {
  return (
    <Layout>
      <PortalLeadDesk role="builder" />
    </Layout>
  );
}
