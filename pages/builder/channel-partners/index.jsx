"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderPartnersPage = dynamic(() => import("@/components/builder/BuilderPartnersPage"), { ssr: false });

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return { props: {} };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default function Page() {
  return (
    <div>
      <MetaData
        title="Channel Partner Fleet | Square29"
        description="Channel partners and broker commission slabs."
        pageName="builder-channel-partners"
      />
      <Layout>
        <BuilderPartnersPage  />
      </Layout>
    </div>
  );
}
