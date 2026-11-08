"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const PortalBookingDesk = dynamic(() => import("@/components/portal/PortalBookingDesk"), { ssr: false });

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
        title="Unit Bookings Desk | Square29"
        description="Unit bookings and customer installment slips."
        pageName="builder-bookings"
      />
      <Layout>
        <PortalBookingDesk role="builder" />
      </Layout>
    </div>
  );
}
