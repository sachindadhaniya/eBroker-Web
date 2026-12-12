"use client";

import React from "react";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import HomeServicesHubSection from "@/components/services/HomeServicesHubSection";
import { useTranslation } from "@/components/context/TranslationContext";

export default function HomeServicesProviderDeskPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  return (
    <Layout>
      <MetaData
        title={t("Service Provider Desk | Home Services Marketplace")}
        description={t("Manage incoming home service requests, send quotes, and update your provider availability.")}
        pageName="/home-services/provider-desk"
      />
      <NewBreadcrumb
        items={[
          { label: t("Home Services Marketplace"), href: "/home-services" },
          { label: t("Provider Desk"), href: "/home-services/provider-desk" },
        ]}
      />
      <div className="bg-white min-h-screen py-8">
        <div className="container mx-auto px-4">
          <HomeServicesHubSection isFullPage initialView="provider_desk" />
        </div>
      </div>
    </Layout>
  );
}
