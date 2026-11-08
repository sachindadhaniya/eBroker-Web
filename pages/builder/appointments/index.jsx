"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderAppointmentsPage = dynamic(() => import("@/components/builder/BuilderAppointmentsPage"), { ssr: false });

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
        title="Site Visit Gate Passes | Square29"
        description="Site visit bookings and visitor gate passes."
        pageName="builder-appointments"
      />
      <Layout>
        <BuilderAppointmentsPage  />
      </Layout>
    </div>
  );
}
