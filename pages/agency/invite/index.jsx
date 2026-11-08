"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyInvitePage = dynamic(() => import("@/components/agency/AgencyInvitePage"), { ssr: false });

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
        title="Invite Fleet Agent | Square29"
        description="Onboard licensed real estate agents to fleet."
        pageName="agency-invite"
      />
      <Layout>
        <AgencyInvitePage  />
      </Layout>
    </div>
  );
}
