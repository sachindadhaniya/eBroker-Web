"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyNriConciergePage = dynamic(() => import("@/components/agency/AgencyNriConciergePage"), { ssr: false });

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
        title="NRI Video Concierge | Square29"
        description="Global timezone NRI virtual video showings."
        pageName="agency-nri-concierge"
      />
      <Layout>
        <AgencyNriConciergePage  />
      </Layout>
    </div>
  );
}
