"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderTeamPage = dynamic(() => import("@/components/builder/BuilderTeamPage"), { ssr: false });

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
        title="Sales Team Roster | Square29"
        description="Sales staff and role-based permissions."
        pageName="builder-team"
      />
      <Layout>
        <BuilderTeamPage  />
      </Layout>
    </div>
  );
}
