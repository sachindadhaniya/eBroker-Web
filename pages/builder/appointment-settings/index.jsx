"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const AgentAppointmentConfiguration = dynamic(() => import("@/components/agent/AgentAppointmentConfiguration"), { ssr: false });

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
        title="Visit Settings | Square29"
        description="Site visit hours and scheduling configuration."
        pageName="builder-appointment-settings"
      />
      <Layout>
        <AgentAppointmentConfiguration  />
      </Layout>
    </div>
  );
}
