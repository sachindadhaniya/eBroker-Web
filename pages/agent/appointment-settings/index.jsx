"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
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
        title="Appointment Settings | Square29"
        description="Agent appointment scheduling availability."
        pageName="agent-appointment-settings"
      />
      <Layout>
        <AgentAppointmentConfiguration  />
      </Layout>
    </div>
  );
}
