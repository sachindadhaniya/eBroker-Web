"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentAppointmentBookings = dynamic(() => import("@/components/agent/AgentAppointmentBookings"), { ssr: false });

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
        title="Bookings | Square29"
        description="Client appointment bookings."
        pageName="agent-bookings"
      />
      <Layout>
        <AgentAppointmentBookings  />
      </Layout>
    </div>
  );
}
