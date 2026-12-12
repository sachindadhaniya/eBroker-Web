import React from "react";
import { useRouter } from "next/router";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import HomeServicesHubSection from "@/components/services/HomeServicesHubSection";

export default function HomeServicesMarketplacePage() {
  const router = useRouter();
  const city = typeof router.query.city === "string" ? router.query.city : "";
  const propertyId =
    typeof router.query.property_id === "string" ? router.query.property_id : null;

  return (
    <Layout>
      <MetaData
        title="Home Services Marketplace | Verified Movers, Interiors, Solar & Legal"
        description="Compare verified home service providers for relocation, turnkey interiors, rooftop solar, legal title verification, civil inspection, and vastu consultation."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[
            { label: "Home Services Marketplace", href: "/home-services" },
          ]}
        />
      </div>
      <div className="container mx-auto px-4 pb-12">
        <HomeServicesHubSection city={city} propertyId={propertyId} isFullPage />
      </div>
    </Layout>
  );
}
