import React from "react";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import SocietyRedevelopmentDesk from "@/components/redevelopment/SocietyRedevelopmentDesk";

export default function RedevelopmentJvPage() {
  return (
    <Layout>
      <MetaData
        title="Society Redevelopment & Land JV Desk | Square29"
        description="Post society redevelopment or land joint-venture tenders and receive RERA-verified builder proposals with transparent corpus, rent, and carpet area increments."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[
            { label: "Society Redevelopment & Land JV", href: "/redevelopment-jv" },
          ]}
        />
      </div>
      <div className="container mx-auto px-4 pb-12">
        <SocietyRedevelopmentDesk />
      </div>
    </Layout>
  );
}
