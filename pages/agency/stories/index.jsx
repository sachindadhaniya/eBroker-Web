"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyStoriesPage = dynamic(() => import("@/components/agency/AgencyStoriesPage"), { ssr: false });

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
        title="Brokerage Stories | Square29"
        description="Brokerage stories and visual marketing."
        pageName="agency-stories"
      />
      <Layout>
        <AgencyStoriesPage  />
      </Layout>
    </div>
  );
}
