"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const InterestedUsersTable = dynamic(() => import("@/components/agent/InterestedUsersTable"), { ssr: false });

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
        title="Interested Inquiries | Square29"
        description="Direct inquiries and interested buyers table."
        pageName="agent-interested"
      />
      <Layout>
        <InterestedUsersTable  />
      </Layout>
    </div>
  );
}
