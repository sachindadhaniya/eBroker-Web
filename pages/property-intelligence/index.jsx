import React from "react";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import PropertyIntelligenceHub from "@/components/intelligence/PropertyIntelligenceHub";

export default function PropertyIntelligencePage() {
  return (
    <Layout>
      <MetaData
        title="Property Intelligence & Diligence Hub | Square29"
        description="Compare live bank home loan rates, estimate Jantri and circle rate stamp duty, verify RERA registrations, and inspect verified locality insights."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[
            { label: "Property Intelligence & Diligence", href: "/property-intelligence" },
          ]}
        />
      </div>
      <div className="container mx-auto px-4 pb-12">
        <PropertyIntelligenceHub />
      </div>
    </Layout>
  );
}
