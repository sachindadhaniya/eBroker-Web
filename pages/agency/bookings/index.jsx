"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyBookingsPage = dynamic(() => import("@/components/agency/AgencyBookingsPage"), { ssr: false });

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
        title="Client Bookings | Square29"
        description="Client property visits and bookings desk."
        pageName="agency-bookings"
      />
      <Layout>
        <AgencyBookingsPage  />
      </Layout>
    </div>
  );
}
