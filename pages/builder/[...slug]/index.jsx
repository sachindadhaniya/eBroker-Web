"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const BuilderLayout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderRoot = dynamic(() => import("@/components/builder/BuilderRoot"), { ssr: false });

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return { props: {} };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default function BuilderCatchAllPage() {
  return (
    <div>
      <MetaData
        title="Builder Enterprise Portal | Square29"
        description="Master portfolio management, towers, units, CLP payment plans, and developer team RBAC."
        keywords="builder dashboard, developer portal, RERA project management, inventory matrix, CLP schedule"
        pageName="builder"
      />
      <BuilderLayout>
        <BuilderRoot />
      </BuilderLayout>
    </div>
  );
}

